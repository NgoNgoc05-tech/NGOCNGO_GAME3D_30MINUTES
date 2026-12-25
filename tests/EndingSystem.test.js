import assert from 'node:assert/strict';
import test from 'node:test';
import { CHAPTERS } from '../src/data/chapters/index.js';
import { ChapterManager } from '../src/systems/ChapterManager.js';
import { DialogueRunner } from '../src/systems/DialogueRunner.js';
import { evaluateEnding } from '../src/systems/EndingSystem.js';
import { SaveManager } from '../src/systems/SaveManager.js';

function playFullGame(scriptByNode) {
  const npcManager = { loaded: [], loadNpcs(l) { this.loaded = l; }, clearNpcs() { this.loaded = []; } };
  const lightingMood = { setMood() {} };
  let endingEvent = null;
  let activeSnapshot = null;

  const dialogueRunner = new DialogueRunner({
    onDialogueChange: (s) => {
      activeSnapshot = s;
    },
  });

  const chapterManager = new ChapterManager({
    chapters: CHAPTERS,
    npcManager,
    dialogueRunner,
    lightingMood,
    onChapterTransition: (t) => {
      if (t.mode === 'ending_ready') {
        endingEvent = t;
      }
    },
  });

  chapterManager.loadChapter('chapter_1');

  for (let c = 0; c < CHAPTERS.length; c += 1) {
    const chapter = chapterManager.currentChapter;
    const npcIds = Object.keys(chapter.dialogues.entryNodes);

    // First talk to every NPC once, then re-visit any NPC that unlocked a wrap-up/final node
    for (let round = 0; round < 3; round += 1) {
      for (const npcId of npcIds) {
        dialogueRunner.startDialogue(npcId);
        if (activeSnapshot && activeSnapshot.choices.length > 0) {
          const desiredType = scriptByNode[activeSnapshot.nodeId] || 'AGREE';
          const idx = activeSnapshot.choices.findIndex((ch) => ch.type === desiredType);
          assert.notEqual(idx, -1, `Missing ${desiredType} on ${activeSnapshot.nodeId}`);
          dialogueRunner.chooseOption(idx);
        }
        while (dialogueRunner.isActive) {
          dialogueRunner.advance();
        }
      }
    }

    const q = chapterManager.evaluateProgress();
    assert.equal(q.isChapterComplete, true, `${chapter.id} should be complete`);
    if (c < CHAPTERS.length - 1) {
      chapterManager.goToNextChapter();
    }
  }

  assert.ok(endingEvent, 'Ending event should fire after Chapter 5');
  const ending = evaluateEnding(endingEvent.endingInput);
  return { ending, endingEvent, dialogueRunner, chapterManager };
}

test('Đạt được kết thúc 1: "Tương lai rộng mở"', () => {
  const { ending } = playFullGame({
    tuan_entry: 'PROPOSE_ALTERNATIVE',
    lan_entry: 'AGREE',
    huong_entry: 'SEEK_HELP',
    ch2_tuan_entry: 'PROPOSE_ALTERNATIVE',
    ch2_lan_entry: 'AGREE',
    ch2_huong_entry: 'SEEK_HELP',
    ch2_tuan_wrap_entry: 'PROPOSE_ALTERNATIVE',
    ch3_tuan_entry: 'REFUSE',
    ch3_lan_entry: 'AGREE',
    ch3_huong_entry: 'AGREE',
    ch3_tuan_wrap_entry: 'PROPOSE_ALTERNATIVE',
    ch4_tuan_entry: 'REFUSE',
    ch4_lan_entry: 'AGREE',
    ch4_huong_entry: 'PROPOSE_ALTERNATIVE',
    ch4_tuan_wrap_entry: 'PROPOSE_ALTERNATIVE',
    ch5_tuan_entry: 'PROPOSE_ALTERNATIVE',
    ch5_lan_entry: 'AGREE',
    ch5_huong_entry: 'AGREE',
    ch5_final_entry: 'AGREE',
  });

  assert.equal(ending.id, 'bright_future');
  assert.equal(ending.title, 'Tương lai rộng mở');
  assert.equal(ending.stats.length, 5);
  assert.ok(ending.keyDecisions.length >= 6);
  assert.equal(ending.metrics.pulledTuanOut, true);
});

test('Đạt được kết thúc 2: "Cơ hội làm lại" khi từng chọn sai nhưng biết tìm giúp đỡ', () => {
  const { ending } = playFullGame({
    tuan_entry: 'AGREE',
    lan_entry: 'REFUSE',
    huong_entry: 'REFUSE',
    ch2_tuan_entry: 'AGREE',
    ch2_lan_entry: 'REFUSE',
    ch2_huong_entry: 'REFUSE',
    ch2_tuan_wrap_entry: 'AGREE',
    ch3_tuan_entry: 'AGREE', // lỡ sập bẫy tiền bạc
    ch3_lan_entry: 'SEEK_HELP', // dừng lại nhờ Lan
    ch3_huong_entry: 'SEEK_HELP', // tìm Cô Hương hỗ trợ
    ch3_tuan_wrap_entry: 'SEEK_HELP',
    ch4_tuan_entry: 'AGREE', // lỡ nhượng bộ ép uống
    ch4_lan_entry: 'SEEK_HELP', // gọi Lan giúp
    ch4_huong_entry: 'SEEK_HELP', // nhờ Cô Hương
    ch4_tuan_wrap_entry: 'SEEK_HELP',
    ch5_tuan_entry: 'AGREE',
    ch5_lan_entry: 'SEEK_HELP',
    ch5_huong_entry: 'SEEK_HELP',
    ch5_final_entry: 'SEEK_HELP',
  });

  assert.ok(
    ending.id === 'second_chance' || ending.id === 'bright_future',
    `Expected recovery/good ending, got ${ending.id}`
  );
  assert.equal(ending.metrics.recoveredAfterMistake, true);
  assert.ok(ending.metrics.seekHelpCount >= 5);

  // Kiểm chứng cụ thể trường hợp stats trung bình -> chính xác second_chance
  const explicitSecondChance = evaluateEnding({
    flags: ['ch3_tried_quick_money', 'ch4_caved_to_pressure', 'ch3_advisor_recovery_plan', 'ch5_final_restart'],
    stats: { study: 52, finance: 48, health: 56, relationship: 60, safety: 58 },
    choiceHistory: [
      { npcId: 'tuan', nodeId: 'ch3_tuan_entry', type: 'AGREE', text: 'Thử' },
      { npcId: 'co_huong', nodeId: 'ch3_huong_entry', type: 'SEEK_HELP', text: 'Nhờ cô' },
      { npcId: 'co_huong', nodeId: 'ch5_final_entry', type: 'SEEK_HELP', text: 'Làm lại' },
    ],
  });
  assert.equal(explicitSecondChance.id, 'second_chance');
  assert.equal(explicitSecondChance.title, 'Cơ hội làm lại');
});

test('Đạt được kết thúc 3: "Đánh mất phương hướng"', () => {
  const { ending } = playFullGame({
    tuan_entry: 'AGREE',
    lan_entry: 'REFUSE',
    huong_entry: 'REFUSE',
    ch2_tuan_entry: 'AGREE',
    ch2_lan_entry: 'REFUSE',
    ch2_huong_entry: 'REFUSE',
    ch2_tuan_wrap_entry: 'AGREE',
    ch3_tuan_entry: 'AGREE',
    ch3_lan_entry: 'REFUSE',
    ch3_huong_entry: 'REFUSE',
    ch3_tuan_wrap_entry: 'AGREE',
    ch4_tuan_entry: 'AGREE',
    ch4_lan_entry: 'REFUSE',
    ch4_huong_entry: 'REFUSE',
    ch4_tuan_wrap_entry: 'REFUSE',
    ch5_tuan_entry: 'REFUSE',
    ch5_lan_entry: 'REFUSE',
    ch5_huong_entry: 'REFUSE',
    ch5_final_entry: 'REFUSE',
  });

  assert.equal(ending.id, 'lost_direction');
  assert.equal(ending.title, 'Đánh mất phương hướng');
});

test('Đạt được kết thúc 4: "Tương lai chưa định đoạt"', () => {
  const { ending } = playFullGame({
    tuan_entry: 'REFUSE',
    lan_entry: 'REFUSE',
    huong_entry: 'REFUSE',
    ch2_tuan_entry: 'AGREE',
    ch2_lan_entry: 'REFUSE',
    ch2_huong_entry: 'AGREE',
    ch2_tuan_wrap_entry: 'REFUSE',
    ch3_tuan_entry: 'REFUSE',
    ch3_lan_entry: 'REFUSE',
    ch3_huong_entry: 'REFUSE',
    ch3_tuan_wrap_entry: 'REFUSE',
    ch4_tuan_entry: 'REFUSE',
    ch4_lan_entry: 'REFUSE',
    ch4_huong_entry: 'REFUSE',
    ch4_tuan_wrap_entry: 'AGREE',
    ch5_tuan_entry: 'REFUSE',
    ch5_lan_entry: 'REFUSE',
    ch5_huong_entry: 'PROPOSE_ALTERNATIVE',
    ch5_final_entry: 'PROPOSE_ALTERNATIVE',
  });

  assert.equal(ending.id, 'uncertain_future');
  assert.equal(ending.title, 'Tương lai chưa định đoạt');
});

test('Tải lại sau khi hoàn thành Chương 5 vẫn hiện lại đúng màn kết', () => {
  const { ending, dialogueRunner, chapterManager } = playFullGame({
    tuan_entry: 'PROPOSE_ALTERNATIVE',
    lan_entry: 'AGREE',
    huong_entry: 'SEEK_HELP',
    ch2_tuan_entry: 'PROPOSE_ALTERNATIVE',
    ch2_lan_entry: 'AGREE',
    ch2_huong_entry: 'SEEK_HELP',
    ch2_tuan_wrap_entry: 'PROPOSE_ALTERNATIVE',
    ch3_tuan_entry: 'REFUSE',
    ch3_lan_entry: 'AGREE',
    ch3_huong_entry: 'AGREE',
    ch3_tuan_wrap_entry: 'PROPOSE_ALTERNATIVE',
    ch4_tuan_entry: 'REFUSE',
    ch4_lan_entry: 'AGREE',
    ch4_huong_entry: 'PROPOSE_ALTERNATIVE',
    ch4_tuan_wrap_entry: 'PROPOSE_ALTERNATIVE',
    ch5_tuan_entry: 'PROPOSE_ALTERNATIVE',
    ch5_lan_entry: 'AGREE',
    ch5_huong_entry: 'AGREE',
    ch5_final_entry: 'AGREE',
  });

  const store = new Map();
  const storage = {
    getItem: (k) => (store.has(k) ? store.get(k) : null),
    setItem: (k, v) => store.set(k, v),
    removeItem: (k) => store.delete(k),
  };
  const saveManager = new SaveManager({ storage });
  saveManager.save({
    chapterId: chapterManager.currentChapterId,
    currentChapter: 'hopeRecovery',
    playerPosition: { x: 0, y: 0.12, z: -8 },
    ...dialogueRunner.getSaveState(),
  });

  // Giả lập tải lại trang
  const loadedSave = saveManager.load();
  const runner2 = new DialogueRunner();
  runner2.restoreState(loadedSave);

  let reloadedEndingEvent = null;
  const manager2 = new ChapterManager({
    chapters: CHAPTERS,
    npcManager: { loadNpcs() {}, clearNpcs() {} },
    dialogueRunner: runner2,
    lightingMood: { setMood() {} },
    onChapterTransition: (t) => {
      if (t.mode === 'ending_ready') {
        reloadedEndingEvent = t;
      }
    },
  });

  manager2.loadChapter(loadedSave.chapterId, {
    immediateMood: true,
    showTransition: true,
    emitCompletion: false,
    showCompletionIfComplete: true,
  });

  assert.ok(reloadedEndingEvent, 'Ending must trigger again after reload');
  const reloadedEnding = evaluateEnding(reloadedEndingEvent.endingInput);
  assert.equal(reloadedEnding.id, ending.id);
  assert.equal(reloadedEnding.averageStat, ending.averageStat);
  assert.equal(reloadedEnding.keyDecisions.length, ending.keyDecisions.length);
});
