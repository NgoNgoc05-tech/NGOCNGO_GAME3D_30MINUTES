import { CHAPTER4_DIALOGUE_NODES, CHAPTER4_ENTRY_NODES } from '../dialogues/chapter4Dialogues.js';

/**
 * Chương 4: Vượt qua giới hạn (~6 phút chơi).
 * Mood key references MOOD_PRESETS.lateTension.
 */
export const chapter4 = Object.freeze({
  id: 'chapter_4',
  number: 4,
  title: 'Vượt qua giới hạn',
  locationName: 'Sân đêm sau buổi tụ tập',
  mood: 'lateTension',
  spawn: Object.freeze({ x: 0, y: 0.12, z: 13.5, facingYaw: 0 }),
  npcs: Object.freeze([
    Object.freeze({
      id: 'tuan',
      spawn: Object.freeze({ x: 3.8, y: 0.12, z: 11.2 }),
      facingYaw: -0.6,
    }),
    Object.freeze({
      id: 'lan',
      spawn: Object.freeze({ x: -4.2, y: 0.14, z: 2.2 }),
      facingYaw: 0.8,
    }),
    Object.freeze({
      id: 'co_huong',
      spawn: Object.freeze({ x: 1.8, y: 0.14, z: -10.8 }),
      facingYaw: -0.25,
    }),
  ]),
  dialogues: Object.freeze({
    entryNodes: CHAPTER4_ENTRY_NODES,
    nodes: CHAPTER4_DIALOGUE_NODES,
  }),
  quests: Object.freeze([
    Object.freeze({
      id: 'q_ch4_tuan',
      title: 'Đối mặt áp lực buổi tụ tập cùng Tuấn',
      requireResolvedNodes: Object.freeze(['ch4_tuan_entry']),
    }),
    Object.freeze({
      id: 'q_ch4_lan',
      title: 'Tìm Lan ở khu vực sáng đèn',
      requireResolvedNodes: Object.freeze(['ch4_lan_entry']),
    }),
    Object.freeze({
      id: 'q_ch4_huong',
      title: 'Báo tình hình an toàn với Cô Hương',
      requireResolvedNodes: Object.freeze(['ch4_huong_entry']),
    }),
    Object.freeze({
      id: 'q_ch4_tuan_wrap',
      title: 'Kiểm tra Tuấn và kết thúc đêm tụ tập',
      requireResolvedNodes: Object.freeze(['ch4_tuan_wrap_entry']),
    }),
  ]),
  completion: Object.freeze({
    requireAllQuests: true,
    requireFlags: Object.freeze([]),
    requireResolvedNodes: Object.freeze([
      'ch4_tuan_entry',
      'ch4_lan_entry',
      'ch4_huong_entry',
      'ch4_tuan_wrap_entry',
    ]),
    nextChapterId: 'chapter_5',
    summary: 'Giữ vững ranh giới, biết rời khỏi môi trường rủi ro và gọi người hỗ trợ là cách bảo vệ chính mình trước áp lực đám đông.',
  }),
});
