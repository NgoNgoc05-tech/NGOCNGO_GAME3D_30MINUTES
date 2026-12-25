import assert from 'node:assert/strict';
import test from 'node:test';
import { CHAPTERS } from '../src/data/chapters/index.js';
import { chapter1 } from '../src/data/chapters/chapter1.js';
import { chapter2 } from '../src/data/chapters/chapter2.js';
import { chapter3 } from '../src/data/chapters/chapter3.js';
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
    npcManager,
    lightingMood,
    dialogueRunner,
    chapterManager,
    getSnapshot: () => snapshot,
    getQuests: () => quests,
    transitions,
  };
}

test('Chương 2 và Chương 3 khai báo mood hợp lệ, 4 nhiệm vụ và liên kết đúng chuỗi Ch.1 -> Ch.2 -> Ch.3', () => {
  assert.equal(CHAPTERS.length, 5);
  assert.equal(chapter1.completion.nextChapterId, 'chapter_2');
  assert.equal(chapter2.completion.nextChapterId, 'chapter_3');
  assert.equal(chapter3.completion.nextChapterId, 'chapter_4');

  assert.ok(MOOD_PRESETS[chapter2.mood]);
  assert.ok(MOOD_PRESETS[chapter3.mood]);
  assert.equal(chapter2.quests.length, 4);
  assert.equal(chapter3.quests.length, 4);
});

test('Chơi liền mạch Ch.1 -> Ch.2 -> Ch.3, lời thoại đổi theo cờ chương trước và giữ nguyên stats/flags', () => {
  const ctx = createMocks();
  const { chapterManager, dialogueRunner, lightingMood, getSnapshot, getQuests, transitions } = ctx;

  // --- Chương 1 ---
  chapterManager.loadChapter('chapter_1');
  dialogueRunner.startDialogue('tuan');
  dialogueRunner.chooseOption(0); // AGREE -> tuan_agreed_hangout
  while (dialogueRunner.isActive) dialogueRunner.advance();

  dialogueRunner.startDialogue('lan');
  dialogueRunner.chooseOption(0); // AGREE -> lan_study_buddy
  while (dialogueRunner.isActive) dialogueRunner.advance();

  dialogueRunner.startDialogue('co_huong');
  dialogueRunner.chooseOption(0); // SEEK_HELP -> asked_advisor_help
  while (dialogueRunner.isActive) dialogueRunner.advance();

  chapterManager.evaluateProgress();
  assert.equal(getQuests().isChapterComplete, true);
  assert.equal(transitions.at(-1).nextChapterId, 'chapter_2');
  const statsEndCh1 = { ...dialogueRunner.stats };

  // --- Chuyển sang Chương 2 ---
  chapterManager.goToNextChapter();
  assert.equal(chapterManager.currentChapterId, 'chapter_2');
  assert.equal(lightingMood.lastMood, 'eveningSocial');
  assert.deepEqual(dialogueRunner.stats, statsEndCh1);
  assert.equal(dialogueRunner.flags.has('tuan_agreed_hangout'), true);

  // Tuấn đổi thoại theo cờ tuan_agreed_hangout từ Chương 1
  dialogueRunner.startDialogue('tuan');
  assert.match(getSnapshot().text, /Hôm trước đi chung vui quá/);
  dialogueRunner.chooseOption(0); // AGREE -> ch2_joined_party
  while (dialogueRunner.isActive) dialogueRunner.advance();

  // Lan đổi thoại theo cờ ch2_joined_party
  dialogueRunner.startDialogue('lan');
  assert.match(getSnapshot().text, /tụ tập tối nay/);
  dialogueRunner.chooseOption(1); // SEEK_HELP -> ch2_asked_lan_support
  while (dialogueRunner.isActive) dialogueRunner.advance();

  // Cô Hương đổi thoại theo cờ asked_advisor_help từ Chương 1
  dialogueRunner.startDialogue('co_huong');
  assert.match(getSnapshot().text, /tuần trước/);
  dialogueRunner.chooseOption(0); // SEEK_HELP -> ch2_got_balance_plan
  while (dialogueRunner.isActive) dialogueRunner.advance();

  // Sau khi xong 3 NPC đầu, quay lại Tuấn tự mở ch2_tuan_wrap_entry
  dialogueRunner.startDialogue('tuan');
  assert.equal(getSnapshot().nodeId, 'ch2_tuan_wrap_entry');
  assert.equal(getSnapshot().choices.length, 5);
  dialogueRunner.chooseOption(1); // SEEK_HELP -> ch2_wrap_steady
  while (dialogueRunner.isActive) dialogueRunner.advance();

  chapterManager.evaluateProgress();
  assert.equal(getQuests().completedCount, 4);
  assert.equal(getQuests().isChapterComplete, true);
  assert.equal(transitions.at(-1).nextChapterId, 'chapter_3');

  // --- Chuyển sang Chương 3 ---
  chapterManager.goToNextChapter();
  assert.equal(chapterManager.currentChapterId, 'chapter_3');
  assert.equal(lightingMood.lastMood, 'lateTension');

  // Tuấn nhắc lại cờ ch2_joined_party từ Chương 2
  dialogueRunner.startDialogue('tuan');
  assert.match(getSnapshot().text, /tiền tháng này bay nhanh quá/);

  // Người chơi lỡ chọn AGREE (ch3_tried_quick_money) -> KHÔNG khóa game
  dialogueRunner.chooseOption(0);
  assert.equal(dialogueRunner.flags.has('ch3_tried_quick_money'), true);
  const safetyAfterTrap = dialogueRunner.stats.safety;
  while (dialogueRunner.isActive) dialogueRunner.advance();

  // Lối dừng lại và phục hồi ở Lan
  dialogueRunner.startDialogue('lan');
  assert.match(getSnapshot().text, /DỪNG LẠI/);
  const lanHelpIdx = getSnapshot().choices.findIndex((c) => c.type === 'SEEK_HELP');
  dialogueRunner.chooseOption(lanHelpIdx);
  assert.ok(dialogueRunner.stats.safety > safetyAfterTrap);
  while (dialogueRunner.isActive) dialogueRunner.advance();

  // Lối phục hồi ở Cô Hương
  dialogueRunner.startDialogue('co_huong');
  assert.match(getSnapshot().text, /DỪNG NGAY/);
  const huongHelpIdx = getSnapshot().choices.findIndex((c) => c.type === 'SEEK_HELP');
  dialogueRunner.chooseOption(huongHelpIdx);
  while (dialogueRunner.isActive) dialogueRunner.advance();

  // Quay lại Tuấn chốt ranh giới (entryOverrides -> ch3_tuan_wrap_entry)
  dialogueRunner.startDialogue('tuan');
  assert.equal(getSnapshot().nodeId, 'ch3_tuan_wrap_entry');
  dialogueRunner.chooseOption(0); // SEEK_HELP -> ch3_pulled_tuan_out
  assert.equal(dialogueRunner.flags.has('ch3_pulled_tuan_out'), true);
  while (dialogueRunner.isActive) dialogueRunner.advance();

  chapterManager.evaluateProgress();
  assert.equal(getQuests().completedCount, 4);
  assert.equal(getQuests().isChapterComplete, true);
  assert.equal(transitions.at(-1).nextChapterId, 'chapter_4');

  chapterManager.dispose();
  dialogueRunner.dispose();
});

test('Không lặp lại lựa chọn cho mọi node không phải LEAVE ở Chương 2 và Chương 3', () => {
  for (const chapter of [chapter2, chapter3]) {
    const entryNodeIds = Object.values(chapter.dialogues.entryNodes);
    for (const nodeId of entryNodeIds) {
      const entryNode = chapter.dialogues.nodes[nodeId];
      const nonLeaveIndexes = entryNode.choices
        .map((c, idx) => (c.type !== 'LEAVE' ? idx : -1))
        .filter((idx) => idx !== -1);

      for (const idx of nonLeaveIndexes) {
        let snapshot = null;
        const runner = new DialogueRunner({
          dialogues: chapter.dialogues,
          onDialogueChange: (s) => {
            snapshot = s;
          },
        });

        const npcId = Object.keys(chapter.dialogues.entryNodes).find(
          (k) => chapter.dialogues.entryNodes[k] === nodeId
        );
        runner.startDialogue(npcId);
        runner.chooseOption(idx);
        const statsOnce = { ...runner.stats };
        while (runner.isActive) runner.advance();

        runner.startDialogue(npcId);
        assert.notEqual(snapshot.text, entryNode.text, `${chapter.id} ${npcId} choice ${idx} missing variant`);
        assert.equal(snapshot.choices.length, 0);
        assert.equal(runner.chooseOption(0), false);
        assert.deepEqual(runner.stats, statsOnce);
        runner.dispose();
      }
    }
  }
});
