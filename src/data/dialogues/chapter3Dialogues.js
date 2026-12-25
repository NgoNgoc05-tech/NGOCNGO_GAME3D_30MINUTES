/**
 * Chương 3: "Cái bẫy tiền bạc" branching dialogue data.
 * Strictly follows approved branching diagram & GDD Section 9:
 * - Zero instructions or details on gambling, scams, apps, or transferring money.
 * - Focuses on real-life warning signs (fast profit promise, urgency, secrecy, sunk-cost pressure).
 * - Players who accidentally choose AGREE can always stop and recover via Lan or Cô Hương.
 * - Reactive variants driven by Chapter 1 & Chapter 2 flags.
 */
export const CHAPTER3_ENTRY_NODES = Object.freeze({
  tuan: 'ch3_tuan_entry',
  lan: 'ch3_lan_entry',
  co_huong: 'ch3_huong_entry',
});

export const CHAPTER3_DIALOGUE_NODES = Object.freeze({
  // ==================== TUẤN – LỰA CHỌN LỚN #1 ====================
  ch3_tuan_entry: {
    id: 'ch3_tuan_entry',
    speaker: 'tuan',
    entryOverrides: [
      {
        requireResolvedNodes: ['ch3_tuan_wrap_entry'],
        nodeId: 'ch3_tuan_wrap_done',
      },
      {
        requireResolvedNodes: ['ch3_tuan_entry', 'ch3_lan_entry', 'ch3_huong_entry'],
        nodeId: 'ch3_tuan_wrap_entry',
      },
    ],
    text: 'Minh ơi, cuối tháng tớ hụt tiền trọ quá. Tối nay có người quen trên mạng rủ một "cơ hội kiếm tiền nhanh", nghe bảo chắc ăn lắm, nhưng họ giục quyết định trong tối nay và dặn đừng kể với ai. Cậu nghĩ mình có nên thử không?',
    variants: [
      {
        requireFlags: ['ch3_tried_quick_money'],
        text: 'Mới thử chút mà họ đã giục tiếp rồi à... Tớ cũng thấy lo ngang người. Cậu sang nói chuyện với Lan hoặc Cô Hương ngay đi rồi quay lại báo tớ nhé.',
      },
      {
        requireFlags: ['ch3_refused_trap'],
        text: 'Nghe cậu nhắc mấy dấu hiệu lạ tớ cũng chùn tay rồi. Cậu ghé qua Lan và Cô Hương xong rồi quay lại mình nói rõ hơn nhé.',
      },
      {
        requireFlags: ['ch3_suggested_real_job'],
        text: 'Ừ ha, kiếm việc làm thêm đàng hoàng chậm mà chắc hơn. Cậu qua hỏi Lan với Cô Hương xem có nguồn nào uy tín rồi lát gặp lại tớ nhé.',
      },
      {
        requireFlags: ['ch3_asked_warning_signs'],
        text: 'Cậu nói đúng, cứ thấy giục gấp với bảo giữ kín là bất an thật. Xong việc với Lan và Cô Hương rồi quay lại chỗ tớ nhé.',
      },
      {
        requireFlags: ['ch2_joined_party'],
        text: 'Minh ơi... mấy buổi tụ tập vừa rồi vui thật mà tiền tháng này bay nhanh quá. Vừa có người quen trên mạng rủ một "cơ hội kiếm tiền nhanh", họ giục chốt ngay tối nay và bảo đừng nói với ai. Tớ đang rối quá, cậu thấy sao?',
      },
      {
        requireFlags: ['ch2_honest_with_tuan'],
        text: 'Tớ hơi ngại khi nhắc chuyện này vì biết cậu luôn giữ giới hạn. Nhưng cuối tháng tớ bí tiền quá... có người giới thiệu một chỗ "kiếm tiền nhanh" mà cứ giục quyết định ngay, không cho hỏi ai. Cậu nghĩ có ổn không?',
      },
      {
        requireFlags: ['ch2_skipped_party'],
        text: 'Biết cậu kỹ tính lắm, nhưng tháng này tớ kẹt thật nên mới hỏi ý cậu. Có nhóm rủ kiếm tiền nhanh, hứa lợi nhuận cao nhưng lại bắt giữ bí mật tuyệt đối. Cậu thấy có gì đáng ngờ không?',
      },
    ],
    choices: [
      {
        type: 'AGREE',
        text: 'Thôi thử một chút cho kịp tiền sinh hoạt tháng này, chắc không sao đâu...',
        next: 'ch3_tuan_agree',
        setFlags: ['ch3_tried_quick_money'],
        clearFlags: ['ch3_refused_trap', 'ch3_suggested_real_job', 'ch3_asked_warning_signs'],
        effects: { finance: -18, safety: -16, health: -8, relationship: 1 },
      },
      {
        type: 'REFUSE',
        text: 'Không được đâu Tuấn. Hứa lời nhanh, giục quyết định gấp lại bắt giữ kín — đó là dấu hiệu cảnh báo rất rõ rồi.',
        next: 'ch3_tuan_refuse',
        setFlags: ['ch3_refused_trap'],
        clearFlags: ['ch3_tried_quick_money', 'ch3_suggested_real_job', 'ch3_asked_warning_signs'],
        effects: { safety: 6, finance: 2, study: 2, relationship: -3 },
      },
      {
        type: 'PROPOSE_ALTERNATIVE',
        text: 'Thay vì liều vào chỗ mập mờ, mình cùng đi hỏi việc làm thêm uy tín hoặc hỗ trợ sinh viên của trường nhé?',
        next: 'ch3_tuan_alternative',
        setFlags: ['ch3_suggested_real_job'],
        clearFlags: ['ch3_tried_quick_money', 'ch3_refused_trap', 'ch3_asked_warning_signs'],
        effects: { safety: 4, finance: 4, relationship: 3, study: 2 },
      },
      {
        type: 'SEEK_HELP',
        text: 'Nghe cứ bất an sao ấy, mình chưa rõ phải xử lý sao nên muốn sang hỏi Lan hoặc Cô Hương trước.',
        next: 'ch3_tuan_seek_help',
        setFlags: ['ch3_asked_warning_signs'],
        clearFlags: ['ch3_tried_quick_money', 'ch3_refused_trap', 'ch3_suggested_real_job'],
        effects: { safety: 5, health: 2, relationship: 2 },
      },
      {
        type: 'LEAVE',
        text: 'Để mình bình tĩnh nghĩ lại chút rồi quay lại trả lời cậu sau nhé.',
        next: null,
      },
    ],
  },
  ch3_tuan_agree: {
    id: 'ch3_tuan_agree',
    speaker: 'minh',
    text: '(Mới nghe họ thúc giục thêm để "gỡ lại" khoản vừa hụt, mình đã thấy tim đập nhanh và hụt tiền thấy rõ... Không ổn rồi. Mình cần dừng lại ngay và đi tìm Lan hoặc Cô Hương giúp.)',
    next: null,
  },
  ch3_tuan_refuse: {
    id: 'ch3_tuan_refuse',
    speaker: 'tuan',
    text: 'Nghe cậu phân tích thẳng tớ mới thấy lạnh sống lưng... Đúng là ai mà thật sự có cách tốt chẳng ai lại sợ người khác biết cả. Cậu sang trao đổi thêm với Lan và Cô Hương nhé.',
    next: null,
  },
  ch3_tuan_alternative: {
    id: 'ch3_tuan_alternative',
    speaker: 'tuan',
    text: 'Ừ, nghe cậu nói tự nhiên thấy tỉnh táo hẳn. Thà cực chút mà tiền sạch còn hơn ôm lo suốt đêm. Cậu hỏi Lan với Cô Hương xem có hướng nào ổn nha!',
    next: null,
  },
  ch3_tuan_seek_help: {
    id: 'ch3_tuan_seek_help',
    speaker: 'tuan',
    text: 'Ừ, đúng đấy... chuyện tiền nong càng vội càng dễ dính bẫy. Cậu sang hỏi ý Lan với Cô Hương đi rồi quay lại báo tớ biết với.',
    next: null,
  },

  // ==================== LAN – LỰA CHỌN LỚN #2 (CÓ LỐI DỪNG LẠI & PHỤC HỒI) ====================
  ch3_lan_entry: {
    id: 'ch3_lan_entry',
    speaker: 'lan',
    text: 'Minh ơi, tối rồi sao cậu vẫn còn đứng ngoài sân thế? Trông cậu có vẻ căng thẳng lắm — có chuyện gì về tiền sinh hoạt hay ai thúc ép cậu đúng không?',
    variants: [
      {
        requireFlags: ['ch3_stopped_with_lan'],
        text: 'Cậu bình tĩnh hơn chút rồi đúng không? Đừng tự trách mình nữa, qua gặp Cô Hương để được hướng dẫn an toàn nhé.',
      },
      {
        requireFlags: ['ch3_budget_with_lan'],
        text: 'Mình thấy bảng rà soát chi tiêu của cậu rõ ràng hơn nhiều rồi đấy. Nhớ ghé Cô Hương hỏi thêm về kênh hỗ trợ sinh viên nha.',
      },
      {
        requireFlags: ['ch3_healthy_plan_group'],
        text: 'Cảm ơn cậu vì đã nghĩ cho cả Tuấn. Hai đứa mình cùng giữ nhau tránh xa những lời hứa dễ dãi nhé.',
      },
      {
        requireFlags: ['ch3_hid_money_stress'],
        text: 'Mình vẫn ở đây nếu cậu muốn nói thật nhé Minh. Chuyện khó mấy chia sẻ ra cũng đỡ nặng đầu hơn nhiều.',
      },
      {
        requireFlags: ['ch3_tried_quick_money'],
        text: 'Minh ơi, sắc mặt cậu tái lắm! Cậu lỡ tin lời hứa "kiếm tiền nhanh" rồi đúng không? Cậu không có lỗi vì bị áp lực tiền bạc đâu — quan trọng nhất là mình DỪNG LẠI ngay lúc này. Cậu muốn nói thật để mình cùng tìm cách giúp nhé?',
      },
      {
        requireFlags: ['ch2_asked_lan_support'],
        text: 'Minh này, lần trước cậu cũng chia sẻ thật với mình rồi thấy nhẹ hẳn đúng không? Cuối tháng rồi, có chuyện tiền bạc nào đang làm cậu lo thì cứ nói với mình nhé.',
      },
      {
        requireFlags: ['ch2_solo_promise'],
        text: 'Mình không có ý chen vào chuyện riêng đâu, chỉ thấy tối nay cậu cứ đi đi lại lại vẻ lo âu. Nếu có việc khó nói thì cứ ngồi xuống chia sẻ một chút nhé.',
      },
    ],
    choices: [
      {
        type: 'SEEK_HELP',
        text: 'Mình đang rất lo và muốn dừng hẳn những lời rủ mập mờ đó. Lan lắng nghe và giúp mình gỡ rối nhé?',
        next: 'ch3_lan_stop_help',
        setFlags: ['ch3_stopped_with_lan'],
        clearFlags: ['ch3_budget_with_lan', 'ch3_healthy_plan_group', 'ch3_hid_money_stress'],
        effects: { safety: 7, health: 4, relationship: 5, finance: 2 },
      },
      {
        type: 'AGREE',
        text: 'Ừ, mình cùng Lan rà soát lại tiền sinh hoạt tháng này và tìm danh sách việc làm thêm uy tín gần trường nhé.',
        next: 'ch3_lan_budget',
        setFlags: ['ch3_budget_with_lan'],
        clearFlags: ['ch3_stopped_with_lan', 'ch3_healthy_plan_group', 'ch3_hid_money_stress'],
        effects: { finance: 5, study: 2, relationship: 3, safety: 3 },
      },
      {
        type: 'PROPOSE_ALTERNATIVE',
        text: 'Hay mình kéo cả Tuấn sang tìm nguồn hỗ trợ chính thống của trường thay vì ai nấy tự lo một mình?',
        next: 'ch3_lan_group_plan',
        setFlags: ['ch3_healthy_plan_group'],
        clearFlags: ['ch3_stopped_with_lan', 'ch3_budget_with_lan', 'ch3_hid_money_stress'],
        effects: { relationship: 5, finance: 3, safety: 4 },
      },
      {
        type: 'REFUSE',
        text: 'Không có gì lớn đâu, mình tự gánh và tự xoay xở được mà.',
        next: 'ch3_lan_refuse',
        setFlags: ['ch3_hid_money_stress'],
        clearFlags: ['ch3_stopped_with_lan', 'ch3_budget_with_lan', 'ch3_healthy_plan_group'],
        effects: { health: -8, safety: -7, relationship: -5 },
      },
      {
        type: 'LEAVE',
        text: 'Mình đứng hít thở chút rồi quay lại nói chuyện với Lan nhé.',
        next: null,
      },
    ],
  },
  ch3_lan_stop_help: {
    id: 'ch3_lan_stop_help',
    speaker: 'lan',
    text: 'Dừng lại sớm là quyết định sáng suốt nhất rồi Minh ạ. Tuyệt đối đừng vì tiếc mà cố lao tiếp hay giấu một mình. Mình đi cùng cậu sang gặp Cô Hương để nghe hướng xử lý an toàn nhé.',
    next: null,
  },
  ch3_lan_budget: {
    id: 'ch3_lan_budget',
    speaker: 'lan',
    text: 'Bình tĩnh sắp xếp lại từng khoản là đỡ rối liền à. Khoa mình thỉnh thoảng có đăng việc trợ giảng hoặc hỗ trợ sự kiện rất minh bạch, lát nhớ hỏi Cô Hương thêm nhé.',
    next: null,
  },
  ch3_lan_group_plan: {
    id: 'ch3_lan_group_plan',
    speaker: 'lan',
    text: 'Tớ rất quý việc cậu vẫn nhớ tới Tuấn. Cậu ấy chỉ bị cuốn theo áp lực thôi, có bạn kéo lại kịp là mừng lắm rồi.',
    next: null,
  },
  ch3_lan_refuse: {
    id: 'ch3_lan_refuse',
    speaker: 'lan',
    text: 'Ừ, nhưng cậu nhớ nhé — người muốn lừa mình lúc nào cũng muốn mình im lặng tự chịu. Khi nào đổi ý, cứ nói với mình hoặc Cô Hương.',
    next: null,
  },

  // ==================== CÔ HƯƠNG – LỰA CHỌN LỚN #3 (PHỤC HỒI & CẮT ĐỨT BẪY) ====================
  ch3_huong_entry: {
    id: 'ch3_huong_entry',
    speaker: 'co_huong',
    text: 'Minh đấy à, tối rồi mà em còn ở sân trường. Có vẻ cuối tháng nhiều áp lực chi tiêu đang khiến em mệt mỏi phải không? Em ngồi xuống chia sẻ với cô nhé.',
    variants: [
      {
        requireFlags: ['ch3_advisor_recovery_plan'],
        text: 'Em làm rất đúng khi chủ động dừng lại và trao đổi sớm. Hãy giữ an toàn cho thông tin cá nhân và quay lại phòng cố vấn bất cứ khi nào cần nhé.',
      },
      {
        requireFlags: ['ch3_official_support'],
        text: 'Cô đã ghi nhận nhu cầu tìm thông tin học bổng và việc làm thêm uy tín của em. Cứ vững tâm làm từng bước nhỏ nhé.',
      },
      {
        requireFlags: ['ch3_warned_friends'],
        text: 'Tinh thần muốn bảo vệ cả bạn bè của em rất đáng trân trọng. Cô sẽ hỗ trợ lớp mình tổ chức một buổi chia sẻ kỹ năng phòng tránh nhé.',
      },
      {
        requireFlags: ['ch3_refused_advisor'],
        text: 'Cô vẫn luôn lắng nghe khi em sẵn sàng. Nhớ rằng dừng lại trước áp lực tài chính chưa bao giờ là điều đáng xấu hổ cả.',
      },
      {
        requireFlags: ['ch3_tried_quick_money'],
        text: 'Cô không trách em đâu Minh. Khi đang thiếu tiền và bị thúc ép, rất nhiều người dễ tin nhầm lời hứa nhanh. Điều quan trọng nhất lúc này là em DỪNG NGAY, không cố bù lại và không giữ bí mật một mình. Em có muốn cô cùng lên kế hoạch phục hồi không?',
      },
      {
        requireFlags: ['ch2_tracked_budget'],
        text: 'Minh này, em đã bắt đầu ghi chú chi tiêu từ tuần trước nên có lợi thế hơn nhiều. Tối nay em có đang gặp lời mời kiếm tiền nào khiến em băn khoăn không?',
      },
      {
        requireFlags: ['ch2_dismissed_warning'],
        text: 'Chào Minh. Áp lực tiền sinh hoạt cuối tháng dễ khiến mình quyết định vội vàng lắm. Em dừng lại trao đổi với cô một chút trước khi làm gì nhé?',
      },
    ],
    choices: [
      {
        type: 'SEEK_HELP',
        text: 'Dạ em muốn dừng lại an toàn và nhờ cô hướng dẫn cách xoay xở tiền sinh hoạt chính thống ạ.',
        next: 'ch3_huong_recovery',
        setFlags: ['ch3_advisor_recovery_plan'],
        clearFlags: ['ch3_official_support', 'ch3_warned_friends', 'ch3_refused_advisor'],
        effects: { safety: 8, finance: 6, health: 4, study: 3 },
      },
      {
        type: 'AGREE',
        text: 'Dạ em xin đăng ký tư vấn học bổng hỗ trợ và danh sách việc làm thêm minh bạch của trường ạ.',
        next: 'ch3_huong_official',
        setFlags: ['ch3_official_support'],
        clearFlags: ['ch3_advisor_recovery_plan', 'ch3_warned_friends', 'ch3_refused_advisor'],
        effects: { finance: 6, study: 3, safety: 4 },
      },
      {
        type: 'PROPOSE_ALTERNATIVE',
        text: 'Em đề xuất lớp mình có buổi chia sẻ các dấu hiệu cảnh báo để bạn mới khỏi bị lừa lúc thiếu tiền ạ.',
        next: 'ch3_huong_warn',
        setFlags: ['ch3_warned_friends'],
        clearFlags: ['ch3_advisor_recovery_plan', 'ch3_official_support', 'ch3_refused_advisor'],
        effects: { relationship: 4, safety: 5, study: 2 },
      },
      {
        type: 'REFUSE',
        text: 'Dạ em chưa muốn trao đổi sâu chuyện này lúc này đâu cô, em tự lo được ạ.',
        next: 'ch3_huong_refuse',
        setFlags: ['ch3_refused_advisor'],
        clearFlags: ['ch3_advisor_recovery_plan', 'ch3_official_support', 'ch3_warned_friends'],
        effects: { safety: -8, health: -6, finance: -4 },
      },
      {
        type: 'LEAVE',
        text: 'Dạ em xin phép quay lại chỗ bạn chút rồi em trao đổi thêm với cô ạ.',
        next: null,
      },
    ],
  },
  ch3_huong_recovery: {
    id: 'ch3_huong_recovery',
    speaker: 'co_huong',
    text: 'Thứ nhất, cắt liên hệ ngay với những bên giục gấp và bắt giữ bí mật. Thứ hai, bảo vệ thông tin cá nhân và tuyệt đối không vay mượn để "gỡ". Thứ ba, cô sẽ kết nối em với quỹ hỗ trợ khó khăn tạm thời và đầu việc phù hợp ở trường.',
    next: null,
  },
  ch3_huong_official: {
    id: 'ch3_huong_official',
    speaker: 'co_huong',
    text: 'Rất thực tế đấy Minh. Đi bằng con đường minh bạch tuy không nhanh tức thì nhưng giúp em giữ được sự bình an và không phải đánh đổi tương lai của mình.',
    next: null,
  },
  ch3_huong_warn: {
    id: 'ch3_huong_warn',
    speaker: 'co_huong',
    text: 'Một đề xuất rất có trách nhiệm. Khi sinh viên dám lên tiếng sớm về các dấu hiệu cảnh báo, cả nhóm bạn sẽ bớt rơi vào cái bẫy giữ bí mật đó.',
    next: null,
  },
  ch3_huong_refuse: {
    id: 'ch3_huong_refuse',
    speaker: 'co_huong',
    text: 'Cô hiểu em đang ngại. Nhưng nếu áp lực tăng lên hay mất ngủ kéo dài, đừng tự chịu một mình — em luôn có thể quay lại gặp cô hoặc nhờ gia đình hỗ trợ.',
    next: null,
  },

  // ==================== TUẤN – HỘI TỤ CUỐI CHƯƠNG 3 & HÉ MỞ CHƯƠNG 4 ====================
  ch3_tuan_wrap_entry: {
    id: 'ch3_tuan_wrap_entry',
    speaker: 'tuan',
    text: 'Cậu quay lại rồi đấy à Minh... Đứng đây nghĩ một lúc tớ thấy sợ thật. Họ lại nhắn giục tiếp rồi bảo không được hỏi người khác. Cậu tính sao?',
    variants: [
      {
        requireFlags: ['ch3_advisor_recovery_plan'],
        text: 'Cậu vừa gặp Cô Hương xong hả? Thú thật tớ cũng muốn rút lắm rồi mà sợ mang tiếng hèn với nhóm kia. Cô nói gì với cậu thế?',
      },
      {
        requireFlags: ['ch3_stopped_with_lan'],
        text: 'Trông cậu bình tĩnh hơn rồi đấy. Tớ cũng thấy chuyện này càng lúc càng bất an... Liệu mình có nên dừng lại thật không?',
      },
    ],
    choices: [
      {
        type: 'SEEK_HELP',
        text: 'Mình dừng hẳn rồi Tuấn ơi. Cậu cũng đừng nghe lời giục nữa — mai hai đứa cùng lên gặp Cô Hương tìm cách an toàn nhé.',
        next: 'ch3_wrap_pull_out',
        setFlags: ['ch3_pulled_tuan_out'],
        clearFlags: ['ch3_lingering_stress'],
        effects: { safety: 5, relationship: 5, health: 2 },
      },
      {
        type: 'PROPOSE_ALTERNATIVE',
        text: 'Sĩ diện chẳng bằng sự an toàn đâu. Mình chặn chỗ đó lại rồi cùng kiếm việc làm thêm minh bạch nhé.',
        next: 'ch3_wrap_pull_out',
        setFlags: ['ch3_pulled_tuan_out'],
        clearFlags: ['ch3_lingering_stress'],
        effects: { safety: 4, finance: 3, relationship: 3 },
      },
      {
        type: 'REFUSE',
        text: 'Mình mệt mỏi lắm rồi, không muốn nghĩ tới chuyện tiền nong nữa... Chắc phải kiếm chỗ nào đó giải khuây cho quên hết.',
        next: 'ch3_wrap_stress',
        setFlags: ['ch3_lingering_stress'],
        clearFlags: ['ch3_pulled_tuan_out'],
        effects: { health: -9, safety: -8, study: -3 },
      },
      {
        type: 'AGREE',
        text: 'Ừ, cứ im im giữ kín trước đi đã, đừng kể thêm cho ai kẻo rắc rối.',
        next: 'ch3_wrap_stress',
        setFlags: ['ch3_lingering_stress'],
        clearFlags: ['ch3_pulled_tuan_out'],
        effects: { safety: -11, health: -6, finance: -4 },
      },
      {
        type: 'LEAVE',
        text: 'Mình đứng suy nghĩ thêm chút nữa rồi nói với cậu.',
        next: null,
      },
    ],
  },
  ch3_wrap_pull_out: {
    id: 'ch3_wrap_pull_out',
    speaker: 'tuan',
    text: 'Thở phào thật sự... Cảm ơn cậu đã không bỏ mặc tớ. Tớ chặn luôn đây. May là mình dừng lại kịp trước khi mọi thứ đi quá xa.',
    next: null,
  },
  ch3_wrap_stress: {
    id: 'ch3_wrap_stress',
    speaker: 'tuan',
    text: 'Ừ... dạo này căng thẳng dồn nhiều quá, cả tớ cũng thấy đầu óc quay cuồng. Mai lại có buổi rủ "xả stress", không biết rồi cả hai có giữ được giới hạn không nữa...',
    next: null,
  },
  ch3_tuan_wrap_done: {
    id: 'ch3_tuan_wrap_done',
    speaker: 'tuan',
    text: 'Khuya rồi Minh ạ, về nghỉ sớm để đầu óc tỉnh táo lại đã nhé.',
    next: null,
  },
});
