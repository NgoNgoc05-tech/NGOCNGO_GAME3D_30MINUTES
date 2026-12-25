import { CHAPTER2_DIALOGUE_NODES, CHAPTER2_ENTRY_NODES } from '../dialogues/chapter2Dialogues.js';

/**
 * Chương 2: Những cuộc vui (~6 phút chơi).
 * Mood key references MOOD_PRESETS.eveningSocial.
 */
export const chapter2 = Object.freeze({
  id: 'chapter_2',
  number: 2,
  title: 'Những cuộc vui',
  locationName: 'Quảng trường lúc tan học',
  mood: 'eveningSocial',
  spawn: Object.freeze({ x: 0, y: 0.12, z: 7.5, facingYaw: 0 }),
  npcs: Object.freeze([
    Object.freeze({
      id: 'tuan',
      spawn: Object.freeze({ x: 2.2, y: 0.12, z: 12.2 }),
      facingYaw: -0.2,
    }),
    Object.freeze({
      id: 'lan',
      spawn: Object.freeze({ x: 5.2, y: 0.14, z: -6.8 }),
      facingYaw: -0.8,
    }),
    Object.freeze({
      id: 'co_huong',
      spawn: Object.freeze({ x: -2.4, y: 0.14, z: -10.5 }),
      facingYaw: 0.35,
    }),
  ]),
  dialogues: Object.freeze({
    entryNodes: CHAPTER2_ENTRY_NODES,
    nodes: CHAPTER2_DIALOGUE_NODES,
  }),
  quests: Object.freeze([
    Object.freeze({
      id: 'q_ch2_tuan',
      title: 'Nghe lời rủ của Tuấn sau giờ tan học',
      requireResolvedNodes: Object.freeze(['ch2_tuan_entry']),
    }),
    Object.freeze({
      id: 'q_ch2_lan',
      title: 'Trao đổi bài tập nhóm với Lan',
      requireResolvedNodes: Object.freeze(['ch2_lan_entry']),
    }),
    Object.freeze({
      id: 'q_ch2_huong',
      title: 'Cập nhật tình hình học tập với Cô Hương',
      requireResolvedNodes: Object.freeze(['ch2_huong_entry']),
    }),
    Object.freeze({
      id: 'q_ch2_tuan_wrap',
      title: 'Quay lại chốt kế hoạch tối nay với Tuấn',
      requireResolvedNodes: Object.freeze(['ch2_tuan_wrap_entry']),
    }),
  ]),
  completion: Object.freeze({
    requireAllQuests: true,
    requireFlags: Object.freeze([]),
    requireResolvedNodes: Object.freeze([
      'ch2_tuan_entry',
      'ch2_lan_entry',
      'ch2_huong_entry',
      'ch2_tuan_wrap_entry',
    ]),
    nextChapterId: 'chapter_3',
    summary: 'Những cuộc vui đầu đời giúp bạn kết thêm bạn mới nhưng cũng đặt ra bài toán cân bằng thời gian, sức khỏe và chi tiêu.',
  }),
});
