import assert from 'node:assert/strict';
import test from 'node:test';
import { CHAPTERS } from '../src/data/chapters/index.js';
import { chapter5 } from '../src/data/chapters/chapter5.js';
import { MOOD_PRESETS } from '../src/engine/constants.js';
import { ChapterManager } from '../src/systems/ChapterManager.js';
import { DialogueRunner } from '../src/systems/DialogueRunner.js';

function createMocks() {
  const npcManager = {
    loaded: [],
    loadNpcs(list) {
      this.loaded = list;
    },
    clearNpcs() {
      this.loaded = [];
    },
  };
  const lightingMood = {
    lastMood: null,
    setMood(key) {
      this.lastMood = key;
    },
  };
  let snapshot = null;
  let quests = null;
  const transitions = [];

  const dialogueRunner = new DialogueRunner({
    onDialogueChange: (s) => {
      snapshot = s;
    },
  });

  const chapterManager = new ChapterManager({
    chapters: CHAPTERS,
    npcManager,
    dialogueRunner,
    lightingMood,
    onQuestsChange: (q) => {
      quests = q;
    },
    onChapterTransition: (t) => {
      transitions.push(t);
    },
  });

  return {
    lightingMood,
    dialogueRunner,
    chapterManager,
    getSnapshot: () => snapshot,
    getQuests: () => quests,
    transitions,
  };
}

test('Chương 5 khai báo đủ mood hopeRecovery, 4 nhiệm vụ và điểm nối ending_ready', () => {
  assert.equal(CHAPTERS.length, 5);
  assert.ok(MOOD_PRESETS[chapter5.mood]);
  assert.equal(chapter5.mood, 'hopeRecovery');
  assert.equal(chapter5.quests.length, 4);
  assert.equal(chapter5.completion.isFinalChapter, true);
  assert.equal(chapter5.completion.endingTrigger, 'evaluate_ending');
  assert.equal(chapter5.completion.nextChapterId, null);
});

test('Ch.5 đổi nhiệm vụ & lời thoại theo flags, stats, choiceHistory và phát ending_ready', () => {
  const { chapterManager, dialogueRunner, lightingMood, getSnapshot, getQuests, transitions } = createMocks();

  chapterManager.loadChapter('chapter_4');
  dialogueRunner.flags.add('ch3_pulled_tuan_out');
  dialogueRunner.flags.add('ch3_tried_quick_money');
  dialogueRunner.flags.add('ch4_ended_safely');
  dialogueRunner.stats.study = 42;
  dialogueRunner.stats.safety = 50;
  dialogueRunner.choiceHistory.push(
    { npcId: 'lan', nodeId: 'ch3_lan_entry', type: 'SEEK_HELP', text: 'Nhờ giúp' },
    { npcId: 'co_huong', nodeId: 'ch4_huong_entry', type: 'SEEK_HELP', text: 'Nhờ cô' },
    { npcId: 'tuan', nodeId: 'ch4_tuan_entry', type: 'PROPOSE_ALTERNATIVE', text: 'Về sớm' }
  );

  // Chuyển Ch.4 -> Ch.5
  chapterManager.goToNextChapter();
  assert.equal(chapterManager.currentChapterId, 'chapter_5');
  assert.equal(lightingMood.lastMood, 'hopeRecovery');

  // Nhiệm vụ đổi tiêu đề động theo flags và stats
  const quests = getQuests().items;
  assert.equal(quests.find((q) => q.id === 'q_ch5_tuan').title, 'Nghe Tuấn chia sẻ về bước ngoặt mới');
  assert.equal(quests.find((q) => q.id === 'q_ch5_lan').title, 'Cảm ơn Lan và bàn kế hoạch làm lại');
  assert.equal(quests.find((q) => q.id === 'q_ch5_huong').title, 'Chốt kế hoạch phục hồi cùng Cô Hương');

  // Tuấn thể hiện sự thay đổi rõ rệt
  dialogueRunner.startDialogue('tuan');
  assert.match(getSnapshot().text, /chặn hết mấy nhóm cũ|làm lại từ đầu/);
  dialogueRunner.chooseOption(1); // PROPOSE_ALTERNATIVE -> ch5_tuan_new_path
  while (dialogueRunner.isActive) dialogueRunner.advance();

  // Lan phản hồi dựa trên việc từng vấp ngã + có SEEK_HELP trong choiceHistory
  dialogueRunner.startDialogue('lan');
  assert.match(getSnapshot().text, /sảy chân|dám dừng lại và tìm người giúp/);
  dialogueRunner.chooseOption(2); // PROPOSE_ALTERNATIVE -> ch5_group_reformed
  while (dialogueRunner.isActive) dialogueRunner.advance();

  // Cô Hương phản hồi dựa trên choiceHistory (SEEK_HELP >= 2 && PROPOSE_ALTERNATIVE >= 1)
  dialogueRunner.startDialogue('co_huong');
  assert.match(getSnapshot().text, /tự hào|tìm người hỗ trợ đúng lúc/);
  dialogueRunner.chooseOption(0); // SEEK_HELP -> ch5_chose_recovery
  while (dialogueRunner.isActive) dialogueRunner.advance();

  // Quay lại Cô Hương -> tự mở quyết định cuối cùng ch5_final_entry
  dialogueRunner.startDialogue('co_huong');
  assert.equal(getSnapshot().nodeId, 'ch5_final_entry');
  assert.equal(getSnapshot().choices.length, 5);
  dialogueRunner.chooseOption(1); // SEEK_HELP -> ch5_final_restart
  assert.equal(dialogueRunner.flags.has('ch5_final_restart'), true);
  while (dialogueRunner.isActive) dialogueRunner.advance();

  chapterManager.evaluateProgress();
  assert.equal(getQuests().completedCount, 4);
  assert.equal(getQuests().isChapterComplete, true);

  const endingEvent = transitions.at(-1);
  assert.equal(endingEvent.mode, 'ending_ready');
  assert.equal(endingEvent.endingTrigger, 'evaluate_ending');
  assert.ok(endingEvent.endingInput);
  assert.ok(endingEvent.endingInput.flags.includes('ch5_final_restart'));
  assert.ok(endingEvent.endingInput.choiceHistory.length >= 4);
  assert.equal(typeof endingEvent.endingInput.stats.study, 'number');

  // Không phát lại ending_ready lần hai
  chapterManager.evaluateProgress();
  assert.equal(transitions.filter((t) => t.mode === 'ending_ready').length, 1);

  chapterManager.dispose();
  dialogueRunner.dispose();
});

test('Không lặp lại lựa chọn cho mọi node không phải LEAVE trong Chương 5', () => {
  const entryNodeIds = Object.values(chapter5.dialogues.entryNodes);
  for (const nodeId of entryNodeIds) {
    const entryNode = chapter5.dialogues.nodes[nodeId];
    const nonLeaveIndexes = entryNode.choices
      .map((c, idx) => (c.type !== 'LEAVE' ? idx : -1))
      .filter((idx) => idx !== -1);

    for (const idx of nonLeaveIndexes) {
      let snapshot = null;
      const runner = new DialogueRunner({
        dialogues: chapter5.dialogues,
        onDialogueChange: (s) => {
          snapshot = s;
        },
      });
      const npcId = Object.keys(chapter5.dialogues.entryNodes).find(
        (k) => chapter5.dialogues.entryNodes[k] === nodeId
      );
      runner.startDialogue(npcId);
      runner.chooseOption(idx);
      const statsOnce = { ...runner.stats };
      while (runner.isActive) runner.advance();

      runner.startDialogue(npcId);
      assert.notEqual(snapshot.text, entryNode.text, `ch5 ${npcId} choice ${idx} missing variant`);
      assert.equal(snapshot.choices.length, 0);
      assert.equal(runner.chooseOption(0), false);
      assert.deepEqual(runner.stats, statsOnce);
      runner.dispose();
    }
  }
});
