import assert from 'node:assert/strict';
import test from 'node:test';
import { DIALOGUE_NODES, NPC_ENTRY_NODES } from '../src/data/dialogues/campusIntroDialogues.js';
import { DialogueRunner } from '../src/systems/DialogueRunner.js';

function createRunner() {
  let latestSnapshot = null;
  const feedbacks = [];
  const runner = new DialogueRunner({
    dialogues: {
      entryNodes: NPC_ENTRY_NODES,
      nodes: DIALOGUE_NODES,
    },
    onDialogueChange: (snapshot) => {
      latestSnapshot = snapshot;
    },
    onChoiceFeedback: (feedback) => {
      feedbacks.push(feedback);
    },
  });

  return {
    runner,
    getSnapshot: () => latestSnapshot,
    feedbacks,
  };
}

test('không thể chọn lại hoặc cộng chỉ số lần hai sau khi đã quyết định với Tuấn', () => {
  const { runner, getSnapshot, feedbacks } = createRunner();

  runner.startDialogue('tuan');
  const initialStats = { ...runner.stats };
  assert.equal(getSnapshot().choices.length, 5);

  // Chọn AGREE (index 0)
  runner.chooseOption(0);
  const statsAfterFirstChoice = { ...runner.stats };
  assert.notDeepEqual(statsAfterFirstChoice, initialStats);
  assert.equal(feedbacks.length, 1);
  assert.equal(runner.choiceHistory.length, 1);

  // Kết thúc hội thoại lần 1
  runner.advance();
  runner.advance();
  assert.equal(runner.isActive, false);

  // Nói chuyện lại với Tuấn -> đáp theo variant đã có, không còn lựa chọn
  runner.startDialogue('tuan');
  const revisit = getSnapshot();
  assert.notEqual(revisit.text, DIALOGUE_NODES.tuan_entry.text);
  assert.match(revisit.text, /hẹn trước cổng|bỏ tiết/);
  assert.equal(revisit.choices.length, 0);
  assert.equal(revisit.canAdvance, true);
  assert.equal(revisit.isLastNode, true);

  // Cố tình gọi chooseOption lần 2 -> bị chặn, chỉ số & lịch sử không đổi
  const secondPick = runner.chooseOption(0);
  assert.equal(secondPick, false);
  assert.deepEqual(runner.stats, statsAfterFirstChoice);
  assert.equal(feedbacks.length, 1);
  assert.equal(runner.choiceHistory.length, 1);

  // Nhấn Enter / advance -> đóng hội thoại sạch
  const advanced = runner.advance();
  assert.equal(advanced, false);
  assert.equal(runner.isActive, false);

  runner.dispose();
});

test('chọn "Rời khỏi" vẫn giữ nguyên tình huống để quay lại chọn sau', () => {
  const { runner, getSnapshot, feedbacks } = createRunner();

  runner.startDialogue('tuan');
  const initialStats = { ...runner.stats };
  const leaveIndex = getSnapshot().choices.findIndex((c) => c.type === 'LEAVE');
  assert.notEqual(leaveIndex, -1);

  // Chọn LEAVE -> đóng hội thoại, không cộng/trừ chỉ số
  runner.chooseOption(leaveIndex);
  assert.equal(runner.isActive, false);
  assert.deepEqual(runner.stats, initialStats);
  assert.equal(feedbacks.length, 0);

  // Quay lại gặp Tuấn -> vẫn còn đủ 5 lựa chọn
  runner.startDialogue('tuan');
  assert.equal(getSnapshot().choices.length, 5);

  // Chọn PROPOSE_ALTERNATIVE -> được tính một lần và khóa lại
  const altIndex = getSnapshot().choices.findIndex((c) => c.type === 'PROPOSE_ALTERNATIVE');
  assert.notEqual(altIndex, -1);
  runner.chooseOption(altIndex);
  const statsAfterAlt = { ...runner.stats };
  assert.equal(statsAfterAlt.study, initialStats.study + 5);
  assert.equal(statsAfterAlt.relationship, initialStats.relationship + 7);
  assert.equal(statsAfterAlt.safety, initialStats.safety + 3);
  runner.advance();
  assert.equal(runner.isActive, false);

  // Quay lại lần nữa -> đáp variant cà phê, không còn lựa chọn
  runner.startDialogue('tuan');
  assert.match(getSnapshot().text, /cà phê/);
  assert.equal(getSnapshot().choices.length, 0);
  assert.equal(getSnapshot().isLastNode, true);

  runner.dispose();
});

test('cờ từ NPC trước vẫn đổi lời thoại NPC sau khi chưa giải quyết tình huống đó', () => {
  const { runner, getSnapshot } = createRunner();

  // Đồng ý đi chơi với Tuấn
  runner.startDialogue('tuan');
  runner.chooseOption(0);
  runner.advance();
  runner.advance();

  // Gặp Lan lần đầu -> Lan phản hồi theo cờ tuan_agreed_hangout nhưng vẫn có đủ 5 lựa chọn
  runner.startDialogue('lan');
  assert.match(getSnapshot().text, /Tuấn/);
  assert.equal(getSnapshot().choices.length, 5);

  // Chọn SEEK_HELP ở Lan -> khóa lựa chọn tại Lan, lần sau Lan đáp theo variant chia sẻ
  const helpIndex = getSnapshot().choices.findIndex((c) => c.type === 'SEEK_HELP');
  runner.chooseOption(helpIndex);
  const statsAfterLan = { ...runner.stats };
  runner.advance();

  runner.startDialogue('lan');
  assert.match(getSnapshot().text, /nghe cậu chia sẻ|Cô Hương/);
  assert.equal(getSnapshot().choices.length, 0);
  assert.equal(runner.chooseOption(0), false);
  assert.deepEqual(runner.stats, statsAfterLan);

  runner.dispose();
});

test('mọi lựa chọn khác "Rời khỏi" của Tuấn, Lan, Cô Hương đều chỉ tính 1 lần và có variant phản hồi', () => {
  for (const npcId of Object.keys(NPC_ENTRY_NODES)) {
    const entryNode = DIALOGUE_NODES[NPC_ENTRY_NODES[npcId]];
    const nonLeaveIndexes = entryNode.choices
      .map((choice, idx) => (choice.type !== 'LEAVE' ? idx : -1))
      .filter((idx) => idx !== -1);

    for (const idx of nonLeaveIndexes) {
      const { runner, getSnapshot } = createRunner();
      runner.startDialogue(npcId);
      runner.chooseOption(idx);
      const statsOnce = { ...runner.stats };

      // Đóng toàn bộ câu thoại tiếp theo (nếu có)
      while (runner.isActive) {
        runner.advance();
      }

      // Nói chuyện lại -> phải khác câu mặc định và không có lựa chọn
      runner.startDialogue(npcId);
      const revisit = getSnapshot();
      assert.notEqual(revisit.text, entryNode.text, `${npcId} choice ${idx} missing variant`);
      assert.equal(revisit.choices.length, 0, `${npcId} choice ${idx} should not repeat choices`);
      assert.equal(revisit.canAdvance, true);
      assert.equal(revisit.isLastNode, true);
      assert.equal(runner.chooseOption(0), false);
      assert.deepEqual(runner.stats, statsOnce);

      runner.dispose();
    }
  }
});

test('resetState() xóa sạch cờ và trạng thái đã chọn để chơi lại; dispose() dọn cả dữ liệu hội thoại', () => {
  const { runner, getSnapshot } = createRunner();

  runner.startDialogue('co_huong');
  runner.chooseOption(0);
  runner.advance();
  runner.advance();
  assert.equal(runner.resolvedChoiceNodes.size, 1);

  runner.resetState();
  assert.equal(runner.resolvedChoiceNodes.size, 0);
  assert.equal(runner.flags.size, 0);

  runner.startDialogue('co_huong');
  assert.equal(getSnapshot().choices.length, 5);

  runner.dispose();
  assert.equal(runner.startDialogue('co_huong'), false);
  assert.equal(runner.resolvedChoiceNodes.size, 0);
  assert.equal(runner.flags.size, 0);
});
