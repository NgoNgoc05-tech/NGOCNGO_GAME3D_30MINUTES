import assert from 'node:assert/strict';
import test from 'node:test';
import { chapter1 } from '../src/data/chapters/chapter1.js';
import { SAVE_KEY, SAVE_VERSION, SaveManager } from '../src/systems/SaveManager.js';
import { DialogueRunner } from '../src/systems/DialogueRunner.js';

function createMemoryStorage(initial = {}) {
  const map = new Map(Object.entries(initial));
  return {
    getItem: (key) => (map.has(key) ? map.get(key) : null),
    setItem: (key, value) => {
      map.set(key, String(value));
    },
    removeItem: (key) => {
      map.delete(key);
    },
    rawMap: map,
  };
}

test('lưu và khôi phục đầy đủ flags, stats, choiceHistory, chương và vị trí của Minh', () => {
  const storage = createMemoryStorage();
  const manager = new SaveManager({ storage });

  assert.equal(manager.hasSave(), false);

  const ok = manager.save({
    currentChapter: 'eveningSocial',
    playerPosition: { x: 3.25, y: 0.14, z: -4.5 },
    facingYaw: 1.15,
    flags: ['met_tuan', 'tuan_agreed_hangout', 'met_tuan'],
    resolvedChoiceNodes: ['tuan_entry'],
    stats: { study: 42, finance: 45, health: 70, relationship: 56, safety: 65 },
    choiceHistory: [
      {
        npcId: 'tuan',
        nodeId: 'tuan_entry',
        type: 'AGREE',
        text: 'Đi chung cho vui.',
      },
    ],
  });

  assert.equal(ok, true);
  assert.equal(manager.hasSave(), true);

  const loaded = manager.load();
  assert.equal(loaded.version, SAVE_VERSION);
  assert.equal(typeof loaded.savedAt, 'string');
  assert.equal(loaded.currentChapter, 'eveningSocial');
  assert.deepEqual(loaded.playerPosition, { x: 3.25, y: 0.14, z: -4.5 });
  assert.equal(loaded.facingYaw, 1.15);
  assert.deepEqual(loaded.flags, ['met_tuan', 'tuan_agreed_hangout']);
  assert.deepEqual(loaded.resolvedChoiceNodes, ['tuan_entry']);
  assert.deepEqual(loaded.stats, {
    study: 42,
    finance: 45,
    health: 70,
    relationship: 56,
    safety: 65,
  });
  assert.equal(loaded.choiceHistory.length, 1);

  assert.equal(manager.clear(), true);
  assert.equal(manager.load(), null);
});

test('không sập khi dữ liệu LocalStorage bị hỏng hoặc sai phiên bản', () => {
  const badValues = [
    '',
    'not valid json {{{',
    'null',
    '[]',
    '"just a string"',
    JSON.stringify({ version: SAVE_VERSION + 1, playerPosition: { x: 0, y: 0, z: 0 } }),
    JSON.stringify({ version: SAVE_VERSION, playerPosition: null }),
    JSON.stringify({ version: SAVE_VERSION, playerPosition: { x: 'bad', y: 0, z: 1 } }),
  ];

  for (const raw of badValues) {
    const storage = createMemoryStorage({ [SAVE_KEY]: raw });
    const manager = new SaveManager({ storage });
    assert.equal(manager.load(), null);
    assert.equal(manager.hasSave(), false);
  }
});

test('làm sạch stats/flags/choiceHistory hỏng một phần khi đúng version và tọa độ', () => {
  const partialSave = {
    version: SAVE_VERSION,
    currentChapter: 'chapter_khong_ton_tai',
    playerPosition: { x: 2, y: 0.14, z: 5 },
    flags: ['met_lan', 123, null, ''],
    resolvedChoiceNodes: ['lan_entry', 99],
    stats: { study: 999, finance: -20, health: 'NaN' },
    choiceHistory: [{ npcId: 'lan', bad: true }, { npcId: 'lan', nodeId: 'lan_entry', type: 'AGREE', text: 'OK' }],
  };

  const storage = createMemoryStorage({ [SAVE_KEY]: JSON.stringify(partialSave) });
  const manager = new SaveManager({ storage });
  const loaded = manager.load();

  assert.equal(loaded.currentChapter, 'morningCampus');
  assert.deepEqual(loaded.flags, ['met_lan']);
  assert.deepEqual(loaded.resolvedChoiceNodes, ['lan_entry']);
  assert.equal(loaded.stats.study, 100);
  assert.equal(loaded.stats.finance, 0);
  assert.equal(loaded.stats.health, 70);
  assert.equal(loaded.choiceHistory.length, 1);
});

test('không sập khi LocalStorage ném lỗi truy cập hoặc vượt dung lượng', () => {
  const brokenStorage = {
    getItem: () => {
      throw new Error('SecurityError');
    },
    setItem: () => {
      throw new Error('QuotaExceededError');
    },
    removeItem: () => {
      throw new Error('SecurityError');
    },
  };

  const manager = new SaveManager({ storage: brokenStorage });
  assert.equal(manager.load(), null);
  assert.equal(manager.hasSave(), false);
  assert.equal(manager.save({ currentChapter: 'morningCampus', playerPosition: { x: 0, y: 0, z: 0 } }), false);
  assert.equal(manager.clear(), false);
});

test('DialogueRunner khôi phục đúng flags, stats, choiceHistory và khóa lựa chọn đã giải quyết', () => {
  const storage = createMemoryStorage();
  const manager = new SaveManager({ storage });

  const runner1 = new DialogueRunner({ dialogues: chapter1.dialogues });
  runner1.startDialogue('tuan');
  runner1.chooseOption(0); // AGREE
  const savedStats = { ...runner1.stats };

  manager.save({
    chapterId: chapter1.id,
    currentChapter: 'morningCampus',
    playerPosition: { x: 1, y: 0.14, z: 2 },
    ...runner1.getSaveState(),
  });

  // Giả lập tải lại trang
  let snapshot = null;
  const runner2 = new DialogueRunner({
    dialogues: chapter1.dialogues,
    onDialogueChange: (s) => {
      snapshot = s;
    },
  });
  runner2.restoreState(manager.load());

  assert.deepEqual(runner2.stats, savedStats);
  assert.equal(runner2.flags.has('tuan_agreed_hangout'), true);
  assert.equal(runner2.choiceHistory.length, 1);

  runner2.startDialogue('tuan');
  assert.equal(snapshot.choices.length, 0);
  assert.match(snapshot.text, /hẹn trước cổng|bỏ tiết/);
  assert.equal(runner2.chooseOption(0), false);
  assert.deepEqual(runner2.stats, savedStats);

  runner2.resetState();
  assert.equal(runner2.flags.size, 0);
  assert.equal(runner2.choiceHistory.length, 0);
  assert.equal(runner2.resolvedChoiceNodes.size, 0);
  runner2.startDialogue('tuan');
  assert.equal(snapshot.choices.length, 5);
});
