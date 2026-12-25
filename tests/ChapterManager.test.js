import assert from 'node:assert/strict';
import test from 'node:test';
import { chapter1 } from '../src/data/chapters/chapter1.js';
import { chapter5 } from '../src/data/chapters/chapter5.js';
import { MOOD_PRESETS } from '../src/engine/constants.js';
import { CollisionWorld } from '../src/game/CollisionWorld.js';
import { ChapterManager } from '../src/systems/ChapterManager.js';
import { DialogueRunner } from '../src/systems/DialogueRunner.js';

function createMockNpcManager() {
  return {
    loaded: [],
    clearCount: 0,
    loadNpcs(list) {
      this.loaded = list;
    },
    clearNpcs() {
      this.clearCount += 1;
      this.loaded = [];
    },
  };
}

function createMockLightingMood() {
  return {
    lastMood: null,
    setMood(moodKey) {
      this.lastMood = moodKey;
    },
  };
}

test('Chương 1 khai báo mood hợp lệ trong MOOD_PRESETS, NPC, hội thoại, nhiệm vụ và điều kiện hoàn thành', () => {
  assert.ok(MOOD_PRESETS[chapter1.mood]);
  assert.equal(chapter1.npcs.length, 3);
  assert.equal(chapter1.quests.length, 3);
  assert.ok(chapter1.dialogues.entryNodes.tuan);
  assert.ok(chapter1.dialogues.entryNodes.lan);
  assert.ok(chapter1.dialogues.entryNodes.co_huong);
  assert.equal(chapter1.completion.nextChapterId, 'chapter_2');
});

test('ChapterManager nạp Chương 1, theo dõi nhiệm vụ và phát sự kiện hoàn thành đúng 1 lần', () => {
  const npcManager = createMockNpcManager();
  const lightingMood = createMockLightingMood();
  const dialogueRunner = new DialogueRunner();
  const transitions = [];
  let latestQuests = null;

  const manager = new ChapterManager({
    chapters: [chapter1],
    npcManager,
    dialogueRunner,
    lightingMood,
    onQuestsChange: (snapshot) => {
      latestQuests = snapshot;
    },
    onChapterTransition: (t) => {
      transitions.push(t);
    },
  });

  manager.loadChapter(chapter1.id, { showTransition: true });
  assert.equal(lightingMood.lastMood, chapter1.mood);
  assert.equal(npcManager.loaded.length, 3);
  assert.equal(latestQuests.completedCount, 0);
  assert.equal(latestQuests.totalCount, 3);
  assert.equal(transitions.length, 1);
  assert.equal(transitions[0].mode, 'intro');

  // Hoàn thành Tuấn
  dialogueRunner.startDialogue('tuan');
  dialogueRunner.chooseOption(2); // PROPOSE_ALTERNATIVE
  manager.evaluateProgress();
  assert.equal(latestQuests.completedCount, 1);

  // Hoàn thành Lan
  dialogueRunner.startDialogue('lan');
  dialogueRunner.chooseOption(0); // AGREE
  manager.evaluateProgress();
  assert.equal(latestQuests.completedCount, 2);

  // Hoàn thành Cô Hương -> hoàn thành Chương 1
  dialogueRunner.startDialogue('co_huong');
  dialogueRunner.chooseOption(0); // SEEK_HELP
  manager.evaluateProgress();
  assert.equal(latestQuests.completedCount, 3);
  assert.equal(latestQuests.isChapterComplete, true);
  assert.equal(transitions.length, 2);
  assert.equal(transitions[1].mode, 'complete');

  // Đánh giá lại không phát transition hoàn thành lần 2
  manager.evaluateProgress();
  assert.equal(transitions.length, 2);

  manager.dispose();
});

test('ChapterManager giữ lại flags, stats và choiceHistory khi dọn và nạp chương khác', () => {
  const dummyChapter2 = {
    id: 'chapter_test_2',
    number: 2,
    title: 'Chương kiểm thử',
    locationName: 'Khu test',
    mood: 'eveningSocial',
    npcs: [{ id: 'lan', spawn: { x: 0, y: 0.14, z: 0 }, facingYaw: 0 }],
    dialogues: { entryNodes: {}, nodes: {} },
    quests: [],
    completion: { requireAllQuests: false, nextChapterId: null },
  };

  const npcManager = createMockNpcManager();
  const lightingMood = createMockLightingMood();
  const dialogueRunner = new DialogueRunner();

  const manager = new ChapterManager({
    chapters: [chapter1, dummyChapter2],
    npcManager,
    dialogueRunner,
    lightingMood,
  });

  manager.loadChapter(chapter1.id);
  dialogueRunner.startDialogue('tuan');
  dialogueRunner.chooseOption(0);
  const statsAfterCh1 = { ...dialogueRunner.stats };
  const flagsAfterCh1 = Array.from(dialogueRunner.flags);
  const historyLen = dialogueRunner.choiceHistory.length;

  manager.loadChapter(dummyChapter2.id);
  assert.equal(lightingMood.lastMood, 'eveningSocial');
  assert.equal(npcManager.loaded.length, 1);
  assert.ok(npcManager.clearCount >= 2);
  assert.deepEqual(dialogueRunner.stats, statsAfterCh1);
  assert.deepEqual(Array.from(dialogueRunner.flags), flagsAfterCh1);
  assert.equal(dialogueRunner.choiceHistory.length, historyLen);

  manager.dispose();
});

test('CollisionWorld.removeByOwner chỉ xóa NPC, không xóa vật cản tĩnh', () => {
  const world = new CollisionWorld();
  world.addCenteredBox(0, -10, 4, 4, 5, true, 'campus');
  world.addCenteredBox(3, 2, 0.6, 0.6, 1.75, true, 'npc_manager');
  world.addInteractable({ id: 'sign', label: 'Biển', description: '', x: -4, z: 4, owner: 'campus' });
  world.addInteractable({ id: 'npc_tuan', type: 'npc', npcId: 'tuan', label: 'Tuấn', description: '', x: 3, z: 2, owner: 'npc_manager' });

  world.removeByOwner('npc_manager');
  assert.equal(world.obstacles.length, 1);
  assert.equal(world.cameraOccluders.length, 1);
  assert.equal(world.interactables.length, 1);
  assert.equal(world.interactables[0].id, 'sign');

  world.dispose();
});

test('tải lại khi đã xong Chương 1 (emitCompletion:false rồi evaluateProgress) vẫn không bị nuốt màn complete', () => {
  const npcManager = createMockNpcManager();
  const lightingMood = createMockLightingMood();
  const dialogueRunner = new DialogueRunner();
  const transitions = [];

  const manager = new ChapterManager({
    chapters: [chapter1],
    npcManager,
    dialogueRunner,
    lightingMood,
    onChapterTransition: (t) => {
      transitions.push(t);
    },
  });

  // Giả lập trạng thái save đã hoàn thành toàn bộ nhiệm vụ Chương 1
  dialogueRunner.resolvedChoiceNodes.add('tuan_entry');
  dialogueRunner.resolvedChoiceNodes.add('lan_entry');
  dialogueRunner.resolvedChoiceNodes.add('huong_entry');

  // Bước 1: gọi loadChapter giống continueGame() với emitCompletion: false
  manager.loadChapter(chapter1.id, {
    immediateMood: true,
    showTransition: true,
    emitCompletion: false,
    showCompletionIfComplete: true,
  });

  // Phải hiện ngay màn complete (không bị intro đè mất)
  assert.equal(transitions.length, 1);
  assert.equal(transitions[0].mode, 'complete');
  assert.equal(transitions[0].nextChapterId, 'chapter_2');

  // Gọi lại evaluateProgress() không được lặp lại complete
  manager.evaluateProgress({ emitCompletion: true });
  assert.equal(transitions.length, 1);

  manager.dispose();
});

test('gọi loadChapter với emitCompletion:false không được đánh dấu sớm completedChapterIds', () => {
  const npcManager = createMockNpcManager();
  const lightingMood = createMockLightingMood();
  const dialogueRunner = new DialogueRunner();
  const transitions = [];

  const manager = new ChapterManager({
    chapters: [chapter1],
    npcManager,
    dialogueRunner,
    lightingMood,
    onChapterTransition: (t) => {
      transitions.push(t);
    },
  });

  dialogueRunner.resolvedChoiceNodes.add('tuan_entry');
  dialogueRunner.resolvedChoiceNodes.add('lan_entry');
  dialogueRunner.resolvedChoiceNodes.add('huong_entry');

  manager.loadChapter(chapter1.id, { showTransition: false, emitCompletion: false });
  assert.equal(manager.completedChapterIds.has(chapter1.id), false);
  assert.equal(transitions.length, 0);

  // Sau đó evaluateProgress(emitCompletion:true) phải vẫn phát complete
  manager.evaluateProgress({ emitCompletion: true });
  assert.equal(transitions.length, 1);
  assert.equal(transitions[0].mode, 'complete');

  manager.dispose();
});

test('tải lại khi đã xong Chương 5 hiện thẳng ending_ready và không bị intro đè mất', () => {
  const npcManager = createMockNpcManager();
  const lightingMood = createMockLightingMood();
  const dialogueRunner = new DialogueRunner();
  const transitions = [];

  const manager = new ChapterManager({
    chapters: [chapter5],
    npcManager,
    dialogueRunner,
    lightingMood,
    onChapterTransition: (t) => {
      transitions.push(t);
    },
  });

  dialogueRunner.resolvedChoiceNodes.add('ch5_tuan_entry');
  dialogueRunner.resolvedChoiceNodes.add('ch5_lan_entry');
  dialogueRunner.resolvedChoiceNodes.add('ch5_huong_entry');
  dialogueRunner.resolvedChoiceNodes.add('ch5_final_entry');
  dialogueRunner.flags.add('ch5_final_positive');

  manager.loadChapter(chapter5.id, {
    immediateMood: true,
    showTransition: true,
    emitCompletion: false,
    showCompletionIfComplete: true,
  });

  assert.equal(transitions.length, 1);
  assert.equal(transitions[0].mode, 'ending_ready');
  assert.equal(transitions[0].endingTrigger, 'evaluate_ending');
  assert.ok(transitions[0].endingInput.flags.includes('ch5_final_positive'));

  manager.dispose();
});
