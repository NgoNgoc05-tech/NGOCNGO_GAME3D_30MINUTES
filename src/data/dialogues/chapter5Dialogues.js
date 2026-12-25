/**
 * Chương 5: "Ngã rẽ cuộc đời" branching dialogue data.
 * Follows approved branching diagram & GDD Section 9:
 * - Synthesizes consequences from Chapters 1–4 using flags, stats, and choiceHistory.
 * - Players who previously made mistakes still have clear paths to recover and restart.
 * - Tuấn can genuinely change depending on the journey.
 * - Final node feeds cleanly into the Ending System hook (endingTrigger: 'evaluate_ending').
 */
export const CHAPTER5_ENTRY_NODES = Object.freeze({
  tuan: 'ch5_tuan_entry',
  lan: 'ch5_lan_entry',
  co_huong: 'ch5_huong_entry',
});

export const CHAPTER5_DIALOGUE_NODES = Object.freeze({
  // ==================== TUẤN – LỰA CHỌN LỚN #1 (TUẤN CÓ THỂ THAY ĐỔI) ====================
  ch5_tuan_entry: {
    id: 'ch5_tuan_entry',
    speaker: 'tuan',
    text: 'Chào buổi sáng Minh. Lâu rồi tụi mình mới đứng lại nói chuyện tỉnh táo thế này... Nghĩ lại cả tháng đầu vừa qua đúng là nhiều chuyện thật. Cậu thấy hai đứa mình thay đổi thế nào?',
    variants: [
      {
        requireFlags: ['ch5_tuan_fresh_start'],
        text: 'Mình thấy nhẹ lòng hẳn rồi Minh ạ. Cậu qua gặp Lan với Cô Hương xong rồi quyết định hướng đi của mình nhé.',
      },
      {
        requireFlags: ['ch5_tuan_new_path'],
        text: 'Ý tưởng nhóm học lành mạnh nghe thích thật đấy! Đợi cậu nói chuyện với Lan và Cô Hương xong tụi mình bắt đầu luôn nhé.',
      },
      {
        requireFlags: ['ch5_tuan_seeks_advisor'],
        text: 'Cảm ơn cậu đã nhắc. Chút nữa tớ cũng sẽ mạnh dạn ghé phòng Cô Hương xin lời khuyên đàng hoàng.',
      },
      {
        requireFlags: ['ch5_tuan_distance'],
        text: 'Tớ tôn trọng quyết định của cậu. Chúc Minh học kỳ mới thật vững vàng nhé.',
      },
      {
        requireAnyFlags: ['ch3_pulled_tuan_out', 'ch4_ended_safely'],
        text: 'Minh này... sáng nay tớ chặn hết mấy nhóm cũ rồi. Thật lòng cảm ơn cậu đã không bỏ mặc tớ lúc rối nhất. Tớ đang định xin Cô Hương hỗ trợ học lại từ đầu cho tử tế, cậu nghĩ tụi mình vẫn kịp làm lại chứ?',
      },
      {
        requireFlags: ['tuan_declined_hangout', 'ch2_skipped_party'],
        text: 'Hồi đầu năm học tớ cứ tưởng cậu khó gần, nhưng giờ nhìn lại mới thấy cậu giữ vững được giới hạn của mình mới là bản lĩnh. Tớ cũng muốn sống gọn gàng hơn như cậu.',
      },
      {
        requireAnyFlags: ['ch3_lingering_stress', 'ch4_ended_shaken'],
        text: 'Sáng nay trời trong hơn rồi Minh ơi. Thú thật cả hai tụi mình đều hơi mệt và đi lệch một đoạn... nhưng tớ nghĩ vẫn chưa muộn để đổi hướng đâu. Cậu tính sao?',
      },
    ],
    choices: [
      {
        type: 'AGREE',
        text: 'Kịp chứ Tuấn! Mình bắt đầu lại đàng hoàng cùng nhau từ học kỳ này nhé.',
        next: 'ch5_tuan_fresh',
        setFlags: ['ch5_tuan_fresh_start'],
        clearFlags: ['ch5_tuan_new_path', 'ch5_tuan_seeks_advisor', 'ch5_tuan_distance'],
        effects: { relationship: 5, safety: 3, health: 2 },
      },
      {
        type: 'PROPOSE_ALTERNATIVE',
        text: 'Hay hai đứa mình đăng ký nhóm học cùng Lan hoặc một CLB thể thao lành mạnh để giữ nhịp tốt?',
        next: 'ch5_tuan_club',
        setFlags: ['ch5_tuan_new_path'],
        clearFlags: ['ch5_tuan_fresh_start', 'ch5_tuan_seeks_advisor', 'ch5_tuan_distance'],
        effects: { relationship: 4, study: 3, safety: 3 },
      },
      {
        type: 'SEEK_HELP',
        text: 'Nếu cậu thấy khó tự điều chỉnh một mình, mình cùng hẹn gặp Cô Hương để được hướng dẫn bài bản nhé.',
        next: 'ch5_tuan_advisor',
        setFlags: ['ch5_tuan_seeks_advisor'],
        clearFlags: ['ch5_tuan_fresh_start', 'ch5_tuan_new_path', 'ch5_tuan_distance'],
        effects: { relationship: 3, safety: 5, health: 2 },
      },
      {
        type: 'REFUSE',
        text: 'Mình vẫn muốn giữ khoảng cách một thời gian để tập trung ổn định cuộc sống riêng trước đã.',
        next: 'ch5_tuan_keep_distance',
        setFlags: ['ch5_tuan_distance'],
        clearFlags: ['ch5_tuan_fresh_start', 'ch5_tuan_new_path', 'ch5_tuan_seeks_advisor'],
        effects: { safety: 2, relationship: -6, health: -2 },
      },
      {
        type: 'LEAVE',
        text: 'Mình qua chào Lan chút rồi quay lại nói với cậu nhé.',
        next: null,
      },
    ],
  },
  ch5_tuan_fresh: {
    id: 'ch5_tuan_fresh',
    speaker: 'tuan',
    text: 'Nghe câu đó từ cậu ấm lòng thật sự. Hóa ra có một người bạn dám nói thật còn quý hơn chục cuộc vui thâu đêm.',
    next: null,
  },
  ch5_tuan_club: {
    id: 'ch5_tuan_club',
    speaker: 'tuan',
    text: 'Tớ đồng ý liền! Có lịch sinh hoạt lành mạnh thì vừa đỡ buồn vừa không bị kéo vào mấy chỗ mập mờ nữa.',
    next: null,
  },
  ch5_tuan_advisor: {
    id: 'ch5_tuan_advisor',
    speaker: 'tuan',
    text: 'Hồi trước tớ cứ ngại gặp cố vấn lắm... nhưng giờ tớ thấy hỏi người có kinh nghiệm mới là cách khôn ngoan nhất.',
    next: null,
  },
  ch5_tuan_keep_distance: {
    id: 'ch5_tuan_keep_distance',
    speaker: 'tuan',
    text: 'Tớ hiểu mà, cậu cần thời gian tự ổn định trước. Tớ vẫn sẽ cố gắng tự thay đổi từ phía mình.',
    next: null,
  },

  // ==================== LAN – LỰA CHỌN LỚN #2 (TÌNH BẠN & LÀM LẠI) ====================
  ch5_lan_entry: {
    id: 'ch5_lan_entry',
    speaker: 'lan',
    text: 'Buổi sáng hôm nay yên bình quá Minh nhỉ. Nhìn lại từ ngày đầu cậu còn bỡ ngỡ trước cổng trường tới giờ, cậu đã đi qua rất nhiều lựa chọn rồi đấy.',
    variants: [
      {
        requireFlags: ['ch5_lan_commit_study'],
        text: 'Hẹn cậu ở khu tự học kỳ tới nha Minh! Xong việc nhớ qua gặp Cô Hương để chốt định hướng của cậu.',
      },
      {
        requireFlags: ['ch5_lan_restart_together'],
        text: 'Đừng bao giờ nghĩ một lần vấp là hết cơ hội nhé. Tớ luôn đi cạnh ủng hộ cậu.',
      },
      {
        requireFlags: ['ch5_group_reformed'],
        text: 'Thấy Tuấn chịu thay đổi và cả nhóm lại ngồi học chung được là điều vui nhất tháng này đấy!',
      },
      {
        requireFlags: ['ch5_lan_uncertain'],
        text: 'Mình vẫn ở đây nếu cậu cần người nghe. Khi sẵn sàng thì qua gặp Cô Hương nhé.',
      },
      {
        requireAnyFlags: ['ch3_tried_quick_money', 'ch4_caved_to_pressure'],
        requireChoiceTypeCount: { SEEK_HELP: 1 },
        text: 'Minh ơi, ai mới lớn cũng có lúc sảy chân thôi. Điều đáng quý nhất là cậu đã dám dừng lại và tìm người giúp thay vì giấu một mình. Sáng nay cậu đã sẵn sàng bắt đầu lại theo cách vững vàng hơn chưa?',
      },
      {
        requireStats: { study: { min: 65 }, safety: { min: 65 } },
        text: 'Mình nể cậu thật sự đấy Minh! Cả tháng đầu nhiều cám dỗ mà cậu vẫn giữ được việc học và sự an toàn rất ổn định. Kỳ tới cậu định đặt mục tiêu gì?',
      },
      {
        requireStats: { health: { max: 49 } },
        text: 'Trông cậu vẫn hơi thiếu ngủ sau chuỗi ngày căng thẳng vừa rồi. Kỳ tới tụi mình ưu tiên chăm sóc sức khỏe và sắp lại lịch học vừa sức nhé?',
      },
      {
        requireStats: { study: { max: 44 } },
        text: 'Điểm số và tiến độ tháng này hơi chững một chút, nhưng chưa phải dấu chấm hết đâu Minh. Nếu bắt đầu lại từng bước nhỏ ngay hôm nay thì vẫn kịp mà.',
      },
    ],
    choices: [
      {
        type: 'AGREE',
        text: 'Mình muốn giữ vững nhịp học nhóm cùng Lan trong học kỳ tới.',
        next: 'ch5_lan_agree',
        setFlags: ['ch5_lan_commit_study'],
        clearFlags: ['ch5_lan_restart_together', 'ch5_group_reformed', 'ch5_lan_uncertain'],
        effects: { study: 5, relationship: 4 },
      },
      {
        type: 'SEEK_HELP',
        text: 'Mình từng vấp một vài lần, nhưng mình muốn làm lại tử tế. Lan đồng hành nhắc nhở mình nhé?',
        next: 'ch5_lan_restart',
        setFlags: ['ch5_lan_restart_together'],
        clearFlags: ['ch5_lan_commit_study', 'ch5_group_reformed', 'ch5_lan_uncertain'],
        effects: { study: 4, relationship: 5, health: 3, safety: 3 },
      },
      {
        type: 'PROPOSE_ALTERNATIVE',
        text: 'Mình rủ cả Tuấn vào nhóm học lành mạnh với tụi mình luôn — cho cậu ấy thêm cơ hội thay đổi.',
        next: 'ch5_lan_reform',
        setFlags: ['ch5_group_reformed'],
        clearFlags: ['ch5_lan_commit_study', 'ch5_lan_restart_together', 'ch5_lan_uncertain'],
        effects: { study: 3, relationship: 6, safety: 3 },
      },
      {
        type: 'REFUSE',
        text: 'Mình chưa chắc chắn điều gì lúc này, để mình tự thu mình suy nghĩ thêm đã.',
        next: 'ch5_lan_refuse',
        setFlags: ['ch5_lan_uncertain'],
        clearFlags: ['ch5_lan_commit_study', 'ch5_lan_restart_together', 'ch5_group_reformed'],
        effects: { relationship: -6, study: -5, health: -3 },
      },
      {
        type: 'LEAVE',
        text: 'Để mình nhìn quanh sân trường thêm chút rồi quay lại nhé.',
        next: null,
      },
    ],
  },
  ch5_lan_agree: {
    id: 'ch5_lan_agree',
    speaker: 'lan',
    text: 'Chốt nhé! Có kế hoạch rõ ràng và bạn cùng tiến thì bốn năm đại học sẽ nhẹ nhàng và đáng nhớ hơn nhiều.',
    next: null,
  },
  ch5_lan_restart: {
    id: 'ch5_lan_restart',
    speaker: 'lan',
    text: 'Tất nhiên rồi! Sai lầm không định nghĩa cả tương lai của cậu đâu — cách cậu đứng dậy hôm nay mới quan trọng nhất.',
    next: null,
  },
  ch5_lan_reform: {
    id: 'ch5_lan_reform',
    speaker: 'lan',
    text: 'Tớ rất thích cách cậu nhìn người bằng sự bao dung nhưng vẫn có ranh giới. Nhóm mình sẽ thật sự khác từ hôm nay!',
    next: null,
  },
  ch5_lan_refuse: {
    id: 'ch5_lan_refuse',
    speaker: 'lan',
    text: 'Không sao đâu Minh, ai cũng có lúc chênh vênh. Nhưng đừng khép cửa mãi nhé, bạn bè vẫn luôn ở đây.',
    next: null,
  },

  // ==================== CÔ HƯƠNG – LỰA CHỌN LỚN #3 (ĐỐI DIỆN HỆ QUẢ) ====================
  ch5_huong_entry: {
    id: 'ch5_huong_entry',
    speaker: 'co_huong',
    entryOverrides: [
      {
        requireResolvedNodes: ['ch5_final_entry'],
        nodeId: 'ch5_final_done',
      },
      {
        requireResolvedNodes: ['ch5_tuan_entry', 'ch5_lan_entry', 'ch5_huong_entry'],
        nodeId: 'ch5_final_entry',
      },
    ],
    text: 'Chào Minh. Sau một tháng đầu xa nhà, hôm nay cô trò mình cùng nhìn lại hành trình vừa qua nhé. Điều quan trọng không phải em đã hoàn hảo ra sao, mà là em chọn đi tiếp thế nào.',
    variants: [
      {
        requireFlags: ['ch5_chose_recovery'],
        text: 'Em qua nói chuyện xong với Tuấn và Lan rồi quay lại đây cùng cô chốt quyết định cuối cùng nhé.',
      },
      {
        requireFlags: ['ch5_clear_goal'],
        text: 'Mục tiêu em đặt ra rất rõ ràng. Xong việc với hai bạn thì quay lại gặp cô ở sảnh nhé.',
      },
      {
        requireFlags: ['ch5_needs_time'],
        text: 'Cứ thong thả trao đổi với Tuấn và Lan đi em, rồi quay lại chốt hướng đi cùng cô.',
      },
      {
        requireFlags: ['ch5_avoided_plan'],
        text: 'Cô vẫn đợi em ở đây khi em sẵn sàng nhìn thẳng vào lựa chọn của mình.',
      },
      {
        requireAnyFlags: ['ch4_kept_secret', 'ch3_refused_advisor', 'ch2_dismissed_warning'],
        text: 'Chào Minh. Trước đây em từng chọn tự gồng một mình và ngại nhờ hỗ trợ. Nhưng buổi sáng hôm nay, em vẫn còn nguyên cơ hội ngồi lại đối diện và mở ra một hướng đi an toàn hơn.',
      },
      {
        requireChoiceTypeCount: { SEEK_HELP: 2, PROPOSE_ALTERNATIVE: 1 },
        text: 'Cô thấy rất tự hào về cách em đối mặt với thử thách suốt bốn chương qua: biết cân bằng, biết đề xuất giải pháp lành mạnh và biết tìm người hỗ trợ đúng lúc.',
      },
      {
        requireAnyFlags: ['ch3_advisor_recovery_plan', 'ch4_advisor_safety_plan'],
        text: 'Em đã chứng minh mình đủ dũng cảm để dừng lại trước cám dỗ và tìm đến sự hỗ trợ kịp thời. Bây giờ là lúc mình củng cố kế hoạch cho chặng đường dài phía trước.',
      },
    ],
    choices: [
      {
        type: 'SEEK_HELP',
        text: 'Dạ em xin đăng ký kế hoạch phục hồi và đồng hành cùng cố vấn để sắp xếp lại học tập, tài chính ạ.',
        next: 'ch5_huong_recovery',
        setFlags: ['ch5_chose_recovery'],
        clearFlags: ['ch5_clear_goal', 'ch5_needs_time', 'ch5_avoided_plan'],
        effects: { study: 4, safety: 5, health: 4, finance: 3 },
      },
      {
        type: 'AGREE',
        text: 'Dạ em sẽ lập mục tiêu học tập, chi tiêu rõ ràng và giữ thói quen sinh hoạt lành mạnh cho kỳ tới ạ.',
        next: 'ch5_huong_goal',
        setFlags: ['ch5_clear_goal'],
        clearFlags: ['ch5_chose_recovery', 'ch5_needs_time', 'ch5_avoided_plan'],
        effects: { study: 5, finance: 4, safety: 3 },
      },
      {
        type: 'PROPOSE_ALTERNATIVE',
        text: 'Em xin thêm thời gian để tự cân chỉnh nhịp sống từ từ, nhưng sẽ giữ liên lạc với cô và Lan ạ.',
        next: 'ch5_huong_time',
        setFlags: ['ch5_needs_time'],
        clearFlags: ['ch5_chose_recovery', 'ch5_clear_goal', 'ch5_avoided_plan'],
        effects: { health: 2, study: 1, safety: 1 },
      },
      {
        type: 'REFUSE',
        text: 'Dạ em không muốn lập kế hoạch gì lúc này đâu cô, tới đâu hay tới đó ạ.',
        next: 'ch5_huong_avoid',
        setFlags: ['ch5_avoided_plan'],
        clearFlags: ['ch5_chose_recovery', 'ch5_clear_goal', 'ch5_needs_time'],
        effects: { study: -9, safety: -9, health: -6, finance: -3 },
      },
      {
        type: 'LEAVE',
        text: 'Dạ em xin phép quay lại gặp hai bạn chút rồi thưa chuyện tiếp với cô ạ.',
        next: null,
      },
    ],
  },
  ch5_huong_recovery: {
    id: 'ch5_huong_recovery',
    speaker: 'co_huong',
    text: 'Cô rất trân trọng sự trung thực của em. Chỉ cần em không bỏ cuộc, mỗi ngày tiến thêm một bước nhỏ cũng đủ đưa em trở lại đường ray vững chắc.',
    next: null,
  },
  ch5_huong_goal: {
    id: 'ch5_huong_goal',
    speaker: 'co_huong',
    text: 'Bản lĩnh tuổi mười tám chính là dám chịu trách nhiệm cho tương lai của mình. Cô tin em sẽ đi xa với sự chủ động đó.',
    next: null,
  },
  ch5_huong_time: {
    id: 'ch5_huong_time',
    speaker: 'co_huong',
    text: 'Được em ạ. Miễn là em đừng cô lập bản thân — hãy giữ những mối quan hệ lành mạnh xung quanh mình nhé.',
    next: null,
  },
  ch5_huong_avoid: {
    id: 'ch5_huong_avoid',
    speaker: 'co_huong',
    text: 'Cô hiểu sự mệt mỏi có thể làm em muốn buông trôi. Nhưng nếu không chọn hướng đi cho mình, hoàn cảnh sẽ rất dễ kéo em đi sai đường đấy.',
    next: null,
  },

  // ==================== QUYẾT ĐỊNH CUỐI CÙNG TẠI NGÃ RẼ CUỘC ĐỜI ====================
  ch5_final_entry: {
    id: 'ch5_final_entry',
    speaker: 'co_huong',
    text: 'Em đã gặp lại cả Tuấn và Lan rồi. Bây giờ đứng giữa sân trường buổi bình minh này, trước tất cả những lựa chọn em đã đi qua — Minh muốn chọn hướng đi nào cho chặng đường sắp tới?',
    variants: [
      {
        requireAnyFlags: ['ch3_tried_quick_money', 'ch4_caved_to_pressure'],
        text: 'Những lần vấp ngã đã qua giúp em hiểu rõ giá trị của bản thân hơn. Đứng trước ngã rẽ này, Minh muốn quyết định thế nào cho hành trình phía trước?',
      },
      {
        requireStats: { study: { min: 65 }, safety: { min: 65 }, relationship: { min: 60 } },
        text: 'Em đã xây dựng được nền tảng học tập, sự an toàn và tình bạn rất đáng quý. Minh sẵn sàng bước sang chặng tiếp theo với lựa chọn cuối cùng chưa?',
      },
    ],
    choices: [
      {
        type: 'AGREE',
        text: 'Em chọn giữ vững mục tiêu học tập, sống lành mạnh và chủ động làm chủ tương lai của mình.',
        next: 'ch5_final_close_positive',
        setFlags: ['ch5_final_positive'],
        clearFlags: ['ch5_final_restart', 'ch5_final_uncertain', 'ch5_final_lost'],
        effects: { study: 4, safety: 4, health: 2 },
      },
      {
        type: 'SEEK_HELP',
        text: 'Dù từng vấp ngã hay do dự, em chọn đối diện thật lòng, nhờ hỗ trợ và bắt đầu làm lại từ hôm nay.',
        next: 'ch5_final_close_restart',
        setFlags: ['ch5_final_restart'],
        clearFlags: ['ch5_final_positive', 'ch5_final_uncertain', 'ch5_final_lost'],
        effects: { safety: 5, relationship: 3, health: 3 },
      },
      {
        type: 'PROPOSE_ALTERNATIVE',
        text: 'Em vẫn đang tìm câu trả lời cho riêng mình, nhưng em hứa sẽ đi chậm lại và nghĩ kỹ trước mỗi ngã rẽ.',
        next: 'ch5_final_close_uncertain',
        setFlags: ['ch5_final_uncertain'],
        clearFlags: ['ch5_final_positive', 'ch5_final_restart', 'ch5_final_lost'],
        effects: { safety: 1, health: 1 },
      },
      {
        type: 'REFUSE',
        text: 'Em vẫn muốn mặc kệ mọi thứ, chẳng muốn cam kết hay cố gắng thêm gì lúc này.',
        next: 'ch5_final_close_lost',
        setFlags: ['ch5_final_lost'],
        clearFlags: ['ch5_final_positive', 'ch5_final_restart', 'ch5_final_uncertain'],
        effects: { study: -10, safety: -10, health: -7, relationship: -4 },
      },
      {
        type: 'LEAVE',
        text: 'Cho em suy nghĩ thêm một chút trước khi đưa ra quyết định cuối cùng ạ.',
        next: null,
      },
    ],
  },
  ch5_final_close_positive: {
    id: 'ch5_final_close_positive',
    speaker: 'minh',
    text: 'Cảm ơn Tuấn, Lan và Cô Hương. Ba mươi phút ngắn ngủi nhưng giúp mình hiểu rõ: mỗi quyết định nhỏ hôm nay đều vẽ nên chính tương lai ngày mai.',
    next: null,
  },
  ch5_final_close_restart: {
    id: 'ch5_final_close_restart',
    speaker: 'minh',
    text: 'Sai lầm không khép lại cánh cửa đại học — biết dừng lại, mở lòng và làm lại mới là bước ngoặt thật sự của mình.',
    next: null,
  },
  ch5_final_close_uncertain: {
    id: 'ch5_final_close_uncertain',
    speaker: 'minh',
    text: 'Chặng đường phía trước vẫn còn bỏ ngỏ, nhưng ít nhất hôm nay mình đã biết rằng mình có quyền lựa chọn.',
    next: null,
  },
  ch5_final_close_lost: {
    id: 'ch5_final_close_lost',
    speaker: 'minh',
    text: 'Mọi thứ vẫn còn rối ren quá... Có lẽ khi nào đủ dũng khí dừng lại, mình mới thật sự nhìn thấy đường đi tiếp.',
    next: null,
  },
  ch5_final_done: {
    id: 'ch5_final_done',
    speaker: 'co_huong',
    text: 'Em đã hoàn tất quyết định ở Chương 5 rồi Minh. Chúc em vững vàng trên chặng đường đã chọn.',
    next: null,
  },
});
