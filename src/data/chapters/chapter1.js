import { DIALOGUE_NODES, NPC_ENTRY_NODES } from '../dialogues/campusIntroDialogues.js';

/**
 * Chương 1: Ngày đầu xa nhà (converted from the initial campus prototype).
 * Mood key references MOOD_PRESETS in src/engine/constants.js.
 */
export const chapter1 = Object.freeze({
  id: 'chapter_1',
  number: 1,
  title: 'Ngày đầu xa nhà',
  locationName: 'Sân trước Giảng đường A',
  mood: 'morningCampus',
  spawn: Object.freeze({ x: 0, y: 0.12, z: 9.0, facingYaw: 0 }),
  npcs: Object.freeze([
    Object.freeze({
      id: 'tuan',
      spawn: Object.freeze({ x: 3.6, y: 0.14, z: 2.0 }),
      facingYaw: -0.55,
    }),
    Object.freeze({
      id: 'lan',
      spawn: Object.freeze({ x: -3.5, y: 0.14, z: -2.8 }),
      facingYaw: 0.72,
    }),
    Object.freeze({
      id: 'co_huong',
      spawn: Object.freeze({ x: 2.0, y: 0.14, z: -10.8 }),
      facingYaw: -0.25,
    }),
  ]),
  dialogues: Object.freeze({
    entryNodes: NPC_ENTRY_NODES,
    nodes: DIALOGUE_NODES,
  }),
  quests: Object.freeze([
    Object.freeze({
      id: 'q_tuan',
      title: 'Đưa ra lựa chọn với Tuấn',
      requireResolvedNodes: Object.freeze(['tuan_entry']),
    }),
    Object.freeze({
      id: 'q_lan',
      title: 'Trò chuyện với Lan bên ghế đá',
      requireResolvedNodes: Object.freeze(['lan_entry']),
    }),
    Object.freeze({
      id: 'q_huong',
      title: 'Gặp Cô Hương trước Giảng đường',
      requireResolvedNodes: Object.freeze(['huong_entry']),
    }),
  ]),
  completion: Object.freeze({
    requireAllQuests: true,
    requireFlags: Object.freeze([]),
    requireResolvedNodes: Object.freeze(['tuan_entry', 'lan_entry', 'huong_entry']),
    nextChapterId: 'chapter_2',
    summary: 'Bạn đã làm quen với môi trường đại học ngày đầu và đưa ra những lựa chọn đầu tiên của riêng mình.',
  }),
});
