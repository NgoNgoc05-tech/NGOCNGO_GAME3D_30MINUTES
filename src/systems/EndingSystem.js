import { CHARACTERS, CHOICE_TYPES, STAT_LABELS } from '../data/characters.js';

export const ENDING_DEFINITIONS = Object.freeze({
  bright_future: Object.freeze({
    id: 'bright_future',
    title: 'Tương lai rộng mở',
    subtitle: 'Bản lĩnh tuổi mười tám',
    message:
      'Suốt năm chương thử thách, Minh đã giữ vững được ranh giới, biết cân bằng giữa học tập, tài chính, sức khỏe và tình bạn. Những lựa chọn tỉnh táo hôm nay đang mở ra phía trước một chặng đường đại học vững vàng.',
    reflection:
      'Thành công không đến từ việc chưa bao giờ gặp cám dỗ, mà đến từ khả năng chủ động quyết định tương lai của chính mình.',
    accentColor: '#5ee0a8',
    tone: 'positive',
  }),
  second_chance: Object.freeze({
    id: 'second_chance',
    title: 'Cơ hội làm lại',
    subtitle: 'Dũng cảm dừng lại đúng lúc',
    message:
      'Minh đã có lúc dao động hoặc chọn sai trước áp lực hòa nhập và khó khăn tài chính. Nhưng điều quan trọng nhất là bạn đã không chọn im lặng chịu đựng — bạn đã dừng lại, tìm đến Lan và Cô Hương, và sẵn sàng bắt đầu lại từ hôm nay.',
    reflection:
      'Mỗi lần vấp ngã đều có thể trở thành bước ngoặt trưởng thành khi ta dám đối diện và tìm sự hỗ trợ.',
    accentColor: '#6ca6e0',
    tone: 'recovery',
  }),
  lost_direction: Object.freeze({
    id: 'lost_direction',
    title: 'Đánh mất phương hướng',
    subtitle: 'Cảnh báo cho chặng đường phía trước',
    message:
      'Chuỗi áp lực dồn dập khiến Minh dần rời xa mục tiêu học tập, sức khỏe suy giảm và tự khép lại cánh cửa hỗ trợ từ những người xung quanh. Mọi thứ lúc này trở nên nặng nề và khó kiểm soát.',
    reflection:
      'Ngay cả trong kết thúc này, cơ hội thay đổi vẫn chưa bao giờ biến mất hoàn toàn — bạn luôn có thể thử lại và tìm người đồng hành.',
    accentColor: '#e07a7a',
    tone: 'warning',
  }),
  uncertain_future: Object.freeze({
    id: 'uncertain_future',
    title: 'Tương lai chưa định đoạt',
    subtitle: 'Hành trình vẫn còn đang mở',
    message:
      'Lựa chọn của Minh đan xen giữa những lúc tỉnh táo và những khoảnh khắc còn do dự. Nền tảng hiện tại chưa quá tệ, nhưng cũng chưa đủ vững để yên tâm hoàn toàn — những quyết định tiếp theo sẽ là yếu tố quyết định.',
    reflection:
      'Khi còn băn khoăn, đi chậm lại một nhịp, giữ kết nối với người tốt và nhìn rõ hệ quả sẽ giúp bạn tìm ra hướng đi riêng.',
    accentColor: '#e7b96b',
    tone: 'neutral',
  }),
});

const KEY_DECISION_NODE_IDS = new Set([
  'tuan_entry',
  'lan_entry',
  'huong_entry',
  'ch2_tuan_entry',
  'ch2_lan_entry',
  'ch2_huong_entry',
  'ch2_tuan_wrap_entry',
  'ch3_tuan_entry',
  'ch3_lan_entry',
  'ch3_huong_entry',
  'ch3_tuan_wrap_entry',
  'ch4_tuan_entry',
  'ch4_lan_entry',
  'ch4_huong_entry',
  'ch4_tuan_wrap_entry',
  'ch5_tuan_entry',
  'ch5_lan_entry',
  'ch5_huong_entry',
  'ch5_final_entry',
]);

const MISTAKE_FLAGS = [
  'tuan_agreed_hangout',
  'ch2_joined_party',
  'ch2_dismissed_warning',
  'ch3_tried_quick_money',
  'ch3_refused_advisor',
  'ch4_caved_to_pressure',
  'ch4_kept_secret',
];

const RECOVERY_FLAGS = [
  'asked_advisor_help',
  'ch2_got_balance_plan',
  'ch2_asked_lan_support',
  'ch3_stopped_with_lan',
  'ch3_advisor_recovery_plan',
  'ch3_pulled_tuan_out',
  'ch4_safe_with_lan',
  'ch4_advisor_safety_plan',
  'ch4_ended_safely',
  'ch5_chose_recovery',
  'ch5_lan_restart_together',
  'ch5_final_restart',
];

const STAT_ORDER = ['study', 'finance', 'health', 'relationship', 'safety'];

function normalizeStats(rawStats = {}) {
  const defaults = { study: 50, finance: 50, health: 70, relationship: 50, safety: 65 };
  const result = {};
  for (const key of STAT_ORDER) {
    const val = rawStats[key];
    result[key] =
      typeof val === 'number' && Number.isFinite(val)
        ? Math.max(0, Math.min(100, Math.round(val)))
        : defaults[key];
  }
  return result;
}

function summarizeKeyDecisions(choiceHistory = []) {
  const filtered = choiceHistory.filter(
    (entry) => entry && entry.type !== 'LEAVE' && KEY_DECISION_NODE_IDS.has(entry.nodeId)
  );
  // Show the most impactful recent moments (up to 8 entries, always keeping the final decision)
  const trimmed = filtered.length > 8 ? [filtered[0], ...filtered.slice(-7)] : filtered;
  return trimmed.map((entry, idx) => {
    const npc = CHARACTERS[entry.npcId] || { name: entry.npcId };
    const typeMeta = CHOICE_TYPES[entry.type] || { label: entry.type, color: '#9aa7b8' };
    return {
      key: `${entry.nodeId}_${idx}`,
      npcName: npc.name,
      nodeId: entry.nodeId,
      type: entry.type,
      typeLabel: typeMeta.label,
      typeColor: typeMeta.color,
      text: entry.text,
    };
  });
}

/**
 * Evaluates endingInput ({ flags, stats, choiceHistory }) into one of the 4 GDD endings.
 * Pure JS with zero Vue or Three.js dependencies.
 */
export function evaluateEnding(endingInput = {}) {
  const flagSet = new Set(Array.isArray(endingInput.flags) ? endingInput.flags : []);
  const stats = normalizeStats(endingInput.stats);
  const choiceHistory = Array.isArray(endingInput.choiceHistory)
    ? endingInput.choiceHistory
    : [];

  const nonLeaveChoices = choiceHistory.filter((entry) => entry && entry.type !== 'LEAVE');
  const seekHelpCount = nonLeaveChoices.filter((entry) => entry.type === 'SEEK_HELP').length;
  const alternativeCount = nonLeaveChoices.filter(
    (entry) => entry.type === 'PROPOSE_ALTERNATIVE'
  ).length;
  const refuseCount = nonLeaveChoices.filter((entry) => entry.type === 'REFUSE').length;
  const agreeCount = nonLeaveChoices.filter((entry) => entry.type === 'AGREE').length;

  const avgStat = Math.round(
    STAT_ORDER.reduce((sum, key) => sum + stats[key], 0) / STAT_ORDER.length
  );

  const madeMistake = MISTAKE_FLAGS.some((flag) => flagSet.has(flag));
  const tookRecoveryAction =
    RECOVERY_FLAGS.some((flag) => flagSet.has(flag)) || seekHelpCount >= 1;
  const choseLostFinal = flagSet.has('ch5_final_lost');
  const choseRestartFinal = flagSet.has('ch5_final_restart');
  const chosePositiveFinal = flagSet.has('ch5_final_positive');
  const choseUncertainFinal = flagSet.has('ch5_final_uncertain');

  let endingId = 'uncertain_future';

  // 1. Lost direction: gave up at final crossroads or severely declined without seeking help
  if (
    choseLostFinal &&
    (avgStat < 62 || stats.safety < 55 || stats.study < 55 || seekHelpCount === 0)
  ) {
    endingId = 'lost_direction';
  } else if (
    (avgStat < 48 || (stats.safety < 45 && stats.study < 48)) &&
    !tookRecoveryAction
  ) {
    endingId = 'lost_direction';
  } else if (
    // 2. Bright future: strong balanced foundation (reachable even after early mistakes if recovered well!)
    avgStat >= 68 &&
    stats.safety >= 65 &&
    stats.study >= 60 &&
    stats.health >= 55 &&
    !choseLostFinal &&
    (!choseUncertainFinal || avgStat >= 74)
  ) {
    endingId = 'bright_future';
  } else if (
    // 3. Second chance: stumbled earlier or stats dipped, yet chose to stop and seek help / restart
    !choseLostFinal &&
    ((madeMistake && tookRecoveryAction) ||
      (choseRestartFinal && (seekHelpCount >= 1 || alternativeCount >= 1))) &&
    (avgStat >= 45 || choseRestartFinal || chosePositiveFinal)
  ) {
    endingId = 'second_chance';
  } else if (
    // Strong average with positive finish also unlocks bright future if slightly under thresholds
    chosePositiveFinal &&
    avgStat >= 64 &&
    stats.safety >= 60 &&
    !madeMistake
  ) {
    endingId = 'bright_future';
  } else {
    // 4. Uncertain future: mixed decisions & moderate stats
    endingId = 'uncertain_future';
  }

  const def = ENDING_DEFINITIONS[endingId];

  return {
    ...def,
    averageStat: avgStat,
    stats: STAT_ORDER.map((key) => ({
      key,
      label: STAT_LABELS[key] || key,
      value: stats[key],
    })),
    keyDecisions: summarizeKeyDecisions(choiceHistory),
    metrics: {
      totalChoices: nonLeaveChoices.length,
      seekHelpCount,
      alternativeCount,
      refuseCount,
      agreeCount,
      pulledTuanOut: flagSet.has('ch3_pulled_tuan_out') || flagSet.has('ch4_ended_safely'),
      recoveredAfterMistake: madeMistake && tookRecoveryAction,
    },
  };
}
