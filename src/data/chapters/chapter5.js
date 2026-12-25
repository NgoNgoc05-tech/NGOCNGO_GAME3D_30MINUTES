import { CHAPTER5_DIALOGUE_NODES, CHAPTER5_ENTRY_NODES } from '../dialogues/chapter5Dialogues.js';

/**
 * Chương 5: Ngã rẽ cuộc đời (~6 phút chơi).
 * Mood key references MOOD_PRESETS.hopeRecovery.
 * Connects cleanly to the Ending System via completion.endingTrigger.
 */
export const chapter5 = Object.freeze({
  id: 'chapter_5',
  number: 5,
  title: 'Ngã rẽ cuộc đời',
  locationName: 'Sân trường buổi bình minh',
  mood: 'hopeRecovery',
  spawn: Object.freeze({ x: 0, y: 0.12, z: 11.5, facingYaw: 0 }),
  npcs: Object.freeze([
    Object.freeze({
      id: 'tuan',
      spawn: Object.freeze({ x: 3.4, y: 0.14, z: 1.5 }),
      facingYaw: -0.55,
    }),
    Object.freeze({
      id: 'lan',
      spawn: Object.freeze({ x: -3.4, y: 0.14, z: -2.2 }),
      facingYaw: 0.65,
    }),
    Object.freeze({
      id: 'co_huong',
      spawn: Object.freeze({ x: 0.0, y: 0.14, z: -10.8 }),
      facingYaw: 0.0,
    }),
  ]),
  dialogues: Object.freeze({
    entryNodes: CHAPTER5_ENTRY_NODES,
    nodes: CHAPTER5_DIALOGUE_NODES,
  }),
  quests: Object.freeze([
    Object.freeze({
      id: 'q_ch5_tuan',
      title: 'Gặp lại Tuấn và nhìn lại chặng đường',
      titleVariants: Object.freeze([
        Object.freeze({
          requireAnyFlags: Object.freeze(['ch3_pulled_tuan_out', 'ch4_ended_safely']),
          title: 'Nghe Tuấn chia sẻ về bước ngoặt mới',
        }),
      ]),
      requireResolvedNodes: Object.freeze(['ch5_tuan_entry']),
    }),
    Object.freeze({
      id: 'q_ch5_lan',
      title: 'Chia sẻ định hướng với Lan',
      titleVariants: Object.freeze([
        Object.freeze({
          requireAnyFlags: Object.freeze(['ch3_tried_quick_money', 'ch4_caved_to_pressure']),
          title: 'Cảm ơn Lan và bàn kế hoạch làm lại',
        }),
      ]),
      requireResolvedNodes: Object.freeze(['ch5_lan_entry']),
    }),
    Object.freeze({
      id: 'q_ch5_huong',
      title: 'Trao đổi mục tiêu học kỳ tới với Cô Hương',
      titleVariants: Object.freeze([
        Object.freeze({
          requireStats: Object.freeze({ safety: Object.freeze({ max: 54 }) }),
          title: 'Chốt kế hoạch phục hồi cùng Cô Hương',
        }),
        Object.freeze({
          requireStats: Object.freeze({ study: Object.freeze({ max: 49 }) }),
          title: 'Chốt kế hoạch phục hồi cùng Cô Hương',
        }),
      ]),
      requireResolvedNodes: Object.freeze(['ch5_huong_entry']),
    }),
    Object.freeze({
      id: 'q_ch5_final',
      title: 'Đưa ra quyết định tại Ngã rẽ cuộc đời',
      requireResolvedNodes: Object.freeze(['ch5_final_entry']),
    }),
  ]),
  completion: Object.freeze({
    requireAllQuests: true,
    requireFlags: Object.freeze([]),
    requireResolvedNodes: Object.freeze([
      'ch5_tuan_entry',
      'ch5_lan_entry',
      'ch5_huong_entry',
      'ch5_final_entry',
    ]),
    isFinalChapter: true,
    endingTrigger: 'evaluate_ending',
    nextChapterId: null,
    summary: 'Hành trình 5 chương đã khép lại. Toàn bộ lựa chọn, chỉ số và các cờ sự kiện của bạn đã sẵn sàng chuyển sang hệ thống kết thúc.',
  }),
});
