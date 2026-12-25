import { CHAPTER3_DIALOGUE_NODES, CHAPTER3_ENTRY_NODES } from '../dialogues/chapter3Dialogues.js';

/**
 * Chương 3: Cái bẫy tiền bạc (~6 phút chơi).
 * Mood key references MOOD_PRESETS.lateTension.
 */
export const chapter3 = Object.freeze({
  id: 'chapter_3',
  number: 3,
  title: 'Cái bẫy tiền bạc',
  locationName: 'Góc khuất sân trường về đêm',
  mood: 'lateTension',
  spawn: Object.freeze({ x: 0, y: 0.12, z: 14.0, facingYaw: 0 }),
  npcs: Object.freeze([
    Object.freeze({
      id: 'tuan',
      spawn: Object.freeze({ x: -2.2, y: 0.12, z: 10.5 }),
      facingYaw: 0.4,
    }),
    Object.freeze({
      id: 'lan',
      spawn: Object.freeze({ x: -5.4, y: 0.14, z: 1.8 }),
      facingYaw: 0.9,
    }),
    Object.freeze({
      id: 'co_huong',
      spawn: Object.freeze({ x: 2.2, y: 0.14, z: -10.5 }),
      facingYaw: -0.3,
    }),
  ]),
  dialogues: Object.freeze({
    entryNodes: CHAPTER3_ENTRY_NODES,
    nodes: CHAPTER3_DIALOGUE_NODES,
  }),
  quests: Object.freeze([
    Object.freeze({
      id: 'q_ch3_tuan',
      title: 'Nghe Tuấn kể về "cơ hội kiếm tiền nhanh"',
      requireResolvedNodes: Object.freeze(['ch3_tuan_entry']),
    }),
    Object.freeze({
      id: 'q_ch3_lan',
      title: 'Chia sẻ áp lực tiền bạc với Lan',
      requireResolvedNodes: Object.freeze(['ch3_lan_entry']),
    }),
    Object.freeze({
      id: 'q_ch3_huong',
      title: 'Trao đổi hướng xử lý với Cô Hương',
      requireResolvedNodes: Object.freeze(['ch3_huong_entry']),
    }),
    Object.freeze({
      id: 'q_ch3_tuan_wrap',
      title: 'Quay lại chốt ranh giới với Tuấn',
      requireResolvedNodes: Object.freeze(['ch3_tuan_wrap_entry']),
    }),
  ]),
  completion: Object.freeze({
    requireAllQuests: true,
    requireFlags: Object.freeze([]),
    requireResolvedNodes: Object.freeze([
      'ch3_tuan_entry',
      'ch3_lan_entry',
      'ch3_huong_entry',
      'ch3_tuan_wrap_entry',
    ]),
    nextChapterId: 'chapter_4',
    summary: 'Nhận diện dấu hiệu cảnh báo sớm, dám dừng lại và tìm sự hỗ trợ chính thống là chìa khóa thoát khỏi cái bẫy tiền bạc.',
  }),
});
