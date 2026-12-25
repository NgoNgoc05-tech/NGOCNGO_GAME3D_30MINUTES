import assert from 'node:assert/strict';
import test from 'node:test';
import { CHAPTERS } from '../src/data/chapters/index.js';
import { chapter4 } from '../src/data/chapters/chapter4.js';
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

test('Chương 4 có mood hợp lệ, 4 nhiệm vụ và đủ đường thoát an toàn ở tình huống chính', () => {
  assert.ok(MOOD_PRESETS[chapter4.mood]);
  assert.equal(chapter4.quests.length, 4);
  assert.equal(chapter4.completion.nextChapterId, 'chapter_5');

  const tuanChoices = chapter4.dialogues.nodes.ch4_tuan_entry.choices.map((c) => c.type);
  assert.ok(tuanChoices.includes('REFUSE'));
  assert.ok(tuanChoices.includes('PROPOSE_ALTERNATIVE'));
  assert.ok(tuanChoices.includes('SEEK_HELP'));
  assert.ok(tuanChoices.includes('LEAVE'));
});

test('Ch.4 đổi thoại theo cờ Ch.3 và luôn có đường thoát/phục hồi dù lỡ chọn AGREE', () => {
  const { chapterManager, dialogueRunner, lightingMood, getSnapshot, getQuests, transitions } = createMocks();

  chapterManager.loadChapter('chapter_3');
  dialogueRunner.flags.add('ch3_pulled_tuan_out');
  dialogueRunner.flags.add('ch3_advisor_recovery_plan');
  dialogueRunner.flags.add('ch3_stopped_with_lan');

  chapterManager.goToNextChapter();
  assert.equal(chapterManager.currentChapterId, 'chapter_4');
  assert.equal(lightingMood.lastMood, 'lateTension');

  // Tuấn phản hồi theo cờ ch3_pulled_tuan_out từ Chương 3
  dialogueRunner.startDialogue('tuan');
  assert.match(getSnapshot().text, /dừng chuyện tiền bạc/);

  // Giả lập lỡ nhượng bộ trước áp lực ép uống (AGREE)
  const agreeIdx = getSnapshot().choices.findIndex((c) => c.type === 'AGREE');
  dialogueRunner.chooseOption(agreeIdx);
  assert.equal(dialogueRunner.flags.has('ch4_caved_to_pressure'), true);
  const safetyAfterPressure = dialogueRunner.stats.safety;
  while (dialogueRunner.isActive) dialogueRunner.advance();

  // Lan trấn an và hỗ trợ đưa về chỗ an toàn
  dialogueRunner.startDialogue('lan');
  assert.match(getSnapshot().text, /nước ấm|chỗ an toàn/);
  const lanHelpIdx = getSnapshot().choices.findIndex((c) => c.type === 'SEEK_HELP');
  dialogueRunner.chooseOption(lanHelpIdx);
  assert.ok(dialogueRunner.stats.safety > safetyAfterPressure);
  while (dialogueRunner.isActive) dialogueRunner.advance();

  // Cô Hương ưu tiên an toàn & sức khỏe, không trách mắng
  dialogueRunner.startDialogue('co_huong');
  assert.match(getSnapshot().text, /không trách mắng|nơi an toàn/);
  const huongHelpIdx = getSnapshot().choices.findIndex((c) => c.type === 'SEEK_HELP');
  dialogueRunner.chooseOption(huongHelpIdx);
  while (dialogueRunner.isActive) dialogueRunner.advance();

  // Quay lại Tuấn tự mở ch4_tuan_wrap_entry qua entryOverrides
  dialogueRunner.startDialogue('tuan');
  assert.equal(getSnapshot().nodeId, 'ch4_tuan_wrap_entry');
  const wrapHelpIdx = getSnapshot().choices.findIndex((c) => c.type === 'SEEK_HELP');
  dialogueRunner.chooseOption(wrapHelpIdx);
  assert.equal(dialogueRunner.flags.has('ch4_ended_safely'), true);
  while (dialogueRunner.isActive) dialogueRunner.advance();

  chapterManager.evaluateProgress();
  assert.equal(getQuests().completedCount, 4);
  assert.equal(getQuests().isChapterComplete, true);
  assert.equal(transitions.at(-1).mode, 'complete');
  assert.equal(transitions.at(-1).nextChapterId, 'chapter_5');

  chapterManager.dispose();
  dialogueRunner.dispose();
});

test('Không lặp lại lựa chọn cho mọi node không phải LEAVE trong Chương 4', () => {
  const entryNodeIds = Object.values(chapter4.dialogues.entryNodes);
  for (const nodeId of entryNodeIds) {
    const entryNode = chapter4.dialogues.nodes[nodeId];
    const nonLeaveIndexes = entryNode.choices
      .map((c, idx) => (c.type !== 'LEAVE' ? idx : -1))
      .filter((idx) => idx !== -1);

    for (const idx of nonLeaveIndexes) {
      let snapshot = null;
      const runner = new DialogueRunner({
        dialogues: chapter4.dialogues,
        onDialogueChange: (s) => {
          snapshot = s;
        },
      });
      const npcId = Object.keys(chapter4.dialogues.entryNodes).find(
        (k) => chapter4.dialogues.entryNodes[k] === nodeId
      );
      runner.startDialogue(npcId);
      runner.chooseOption(idx);
      const statsOnce = { ...runner.stats };
      while (runner.isActive) runner.advance();

      runner.startDialogue(npcId);
      assert.notEqual(snapshot.text, entryNode.text, `ch4 ${npcId} choice ${idx} missing variant`);
      assert.equal(snapshot.choices.length, 0);
      assert.equal(runner.chooseOption(0), false);
      assert.deepEqual(runner.stats, statsOnce);
      runner.dispose();
    }
  }
});
