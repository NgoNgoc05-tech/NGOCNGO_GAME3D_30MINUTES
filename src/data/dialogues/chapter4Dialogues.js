/**
 * Chương 4: "Vượt qua giới hạn" branching dialogue data.
 * Strictly follows approved branching diagram & GDD Section 9:
 * - No substance names, dosages, usage steps, or glamorous framing.
 * - Emphasizes peer pressure, loss of control, fatigue, and personal safety risks.
 * - Clear safe exits everywhere: refuse, leave safely, and call Lan / Cô Hương for help.
 * - Reactive variants driven by Chapter 1, 2, and 3 flags.
 */
export const CHAPTER4_ENTRY_NODES = Object.freeze({
  tuan: 'ch4_tuan_entry',
  lan: 'ch4_lan_entry',
  co_huong: 'ch4_huong_entry',
});

export const CHAPTER4_DIALOGUE_NODES = Object.freeze({
  // ==================== TUẤN – LỰA CHỌN LỚN #1 ====================
  ch4_tuan_entry: {
    id: 'ch4_tuan_entry',
    speaker: 'tuan',
    entryOverrides: [
      {
        requireResolvedNodes: ['ch4_tuan_wrap_entry'],
        nodeId: 'ch4_tuan_wrap_done',
      },
      {
        requireResolvedNodes: ['ch4_tuan_entry', 'ch4_lan_entry', 'ch4_huong_entry'],
        nodeId: 'ch4_tuan_wrap_entry',
      },
    ],
    text: 'Minh ơi... trong kia ồn quá, mấy người lạ cứ ép tụi mình uống thêm rượu bia mãi. Vừa nãy còn có người mời thử một thứ lạ bảo "cho quên hết áp lực". Tớ mệt lắm mà ngại từ chối trước mặt cả nhóm. Cậu tính sao?',
    variants: [
      {
        requireFlags: ['ch4_refused_substance'],
        text: 'Cậu nói dứt khoát vậy tớ cũng bớt ngại hẳn. Cậu qua chỗ Lan ở khu sáng đèn với Cô Hương trước đi, lát quay lại mình chốt đường về nhé.',
      },
      {
        requireFlags: ['ch4_left_safely'],
        text: 'Ừ, uống nước lọc rồi về sớm là hợp lý nhất. Cậu đi báo Lan và Cô Hương xong rồi quay lại kiểm tra tớ nhé.',
      },
      {
        requireFlags: ['ch4_called_help_early'],
        text: 'Cảm ơn cậu đã gọi người hỗ trợ sớm. Cậu sang gặp Lan bên cột đèn và Cô Hương trước sảnh đi, tớ đứng đợi ngoài rìa này cho thoáng.',
      },
      {
        requireFlags: ['ch4_caved_to_pressure'],
        text: 'Trông cậu mệt và choáng váng lắm rồi đấy Minh! Đừng ở đây thêm nữa — cậu đi ngay sang chỗ Lan ở vùng sáng đèn hoặc Cô Hương trước sảnh đi!',
      },
      {
        requireFlags: ['ch3_pulled_tuan_out'],
        text: 'Hôm trước hai đứa mình đã thống nhất dừng chuyện tiền bạc rồi... mà tối nay ra đây họ cứ ép uống thêm rượu bia rồi mời thử một thứ lạ, tớ thấy bất an thật sự. Cậu nghĩ mình rút lui ngay nhé?',
      },
      {
        requireFlags: ['ch3_lingering_stress'],
        text: 'Hai đứa mình đều căng thẳng dồn từ mấy hôm trước... Đám kia cứ ép uống thêm rượu bia rồi mời thử thứ lạ bảo để "quên âu lo", nhưng nhìn chẳng thấy yên tâm chút nào. Cậu tính sao?',
      },
      {
        requireFlags: ['ch2_joined_party'],
        text: 'Mấy buổi tụ tập trước còn đỡ, tối nay thì quá giới hạn rồi Minh ơi... Họ ép uống thêm rượu bia lại còn rủ thử thứ lạ không rõ nguồn gốc. Tớ thấy lo lắm.',
      },
    ],
    choices: [
      {
        type: 'REFUSE',
        text: 'Mình không uống thêm và tuyệt đối không thử thứ lạ đó. Mình tách ra khỏi đám đông ngay bây giờ!',
        next: 'ch4_tuan_refuse',
        setFlags: ['ch4_refused_substance'],
        clearFlags: ['ch4_left_safely', 'ch4_called_help_early', 'ch4_caved_to_pressure'],
        effects: { safety: 7, health: 4, study: 2, relationship: -3 },
      },
      {
        type: 'PROPOSE_ALTERNATIVE',
        text: 'Ngồi đây chẳng vui chút nào, toàn bị ép thôi. Mình ra chỗ sáng đèn uống nước lọc rồi bắt xe về sớm đi Tuấn.',
        next: 'ch4_tuan_leave_safe',
        setFlags: ['ch4_left_safely'],
        clearFlags: ['ch4_refused_substance', 'ch4_called_help_early', 'ch4_caved_to_pressure'],
        effects: { safety: 6, health: 3, relationship: 3 },
      },
      {
        type: 'SEEK_HELP',
        text: 'Mình thấy không an toàn chút nào. Để mình gọi Lan đón và báo Cô Hương hỗ trợ cả hai đứa ra khỏi đây.',
        next: 'ch4_tuan_call_help',
        setFlags: ['ch4_called_help_early'],
        clearFlags: ['ch4_refused_substance', 'ch4_left_safely', 'ch4_caved_to_pressure'],
        effects: { safety: 7, health: 3, relationship: 3 },
      },
      {
        type: 'AGREE',
        text: 'Cũng ngại mất lòng cả nhóm... thôi cố uống nốt thêm lượt nữa cho xong chuyện.',
        next: 'ch4_tuan_caved',
        setFlags: ['ch4_caved_to_pressure'],
        clearFlags: ['ch4_refused_substance', 'ch4_left_safely', 'ch4_called_help_early'],
        effects: { health: -18, safety: -18, study: -9, relationship: 1 },
      },
      {
        type: 'LEAVE',
        text: 'Mình lùi ra ngoài hít thở chút rồi quay lại nói với cậu.',
        next: null,
      },
    ],
  },
  ch4_tuan_refuse: {
    id: 'ch4_tuan_refuse',
    speaker: 'tuan',
    text: 'Nghe cậu nói thẳng tự nhiên tớ đỡ sợ bị cười hơn hẳn... Cậu sang chỗ Lan ở khu sáng đèn và Cô Hương trước đi, lát quay lại xem tớ với nhé.',
    next: null,
  },
  ch4_tuan_leave_safe: {
    id: 'ch4_tuan_leave_safe',
    speaker: 'tuan',
    text: 'Ờ đúng đấy, vui kiểu mệt mỏi với bị ép thế này chả đáng chút nào. Cậu đi trước sang Lan với Cô Hương báo một tiếng rồi quay lại nhé.',
    next: null,
  },
  ch4_tuan_call_help: {
    id: 'ch4_tuan_call_help',
    speaker: 'tuan',
    text: 'May quá có cậu tỉnh táo... Gọi người hỗ trợ vẫn an toàn hơn tự ráng gồng ở đây. Tớ đứng ngay rìa ngoài đợi cậu quay lại.',
    next: null,
  },
  ch4_tuan_caved: {
    id: 'ch4_tuan_caved',
    speaker: 'minh',
    text: '(Mới cố chiều theo đám đông một chút mà đầu óc đã choáng váng, buồn nôn và thấy cực kỳ bất an... Hoàn toàn chẳng hề dễ chịu hay "xả stress" gì cả. Mình phải tách ra ngay và sang chỗ Lan hoặc Cô Hương cầu cứu!)',
    next: null,
  },

  // ==================== LAN – LỰA CHỌN LỚN #2 (ĐƯỜNG THOÁT AN TOÀN) ====================
  ch4_lan_entry: {
    id: 'ch4_lan_entry',
    speaker: 'lan',
    text: 'Minh ơi, mình đứng chờ ngay dưới cột đèn sáng đây! Đêm muộn thế này ở buổi tụ tập đông người dễ mất an toàn lắm. Cậu thấy trong người thế nào rồi?',
    variants: [
      {
        requireFlags: ['ch4_safe_with_lan'],
        text: 'Cậu ngồi nghỉ chút cho đỡ run nhé. Xong xuôi mình đi cùng cậu sang gặp Cô Hương ngay trước sảnh cho yên tâm.',
      },
      {
        requireFlags: ['ch4_headed_home_safe'],
        text: 'Tốt lắm Minh, về chỗ sáng đèn luôn an toàn hơn. Cậu báo tình hình với Cô Hương xong rồi quay lại kiểm tra Tuấn nhé.',
      },
      {
        requireFlags: ['ch4_protected_both'],
        text: 'Cậu giữ được cả mình lẫn nghĩ cho Tuấn lúc căng thẳng thế này giỏi lắm. Qua báo Cô Hương một tiếng cho chắc nhé.',
      },
      {
        requireFlags: ['ch4_went_alone'],
        text: 'Cậu nhớ giữ máy mở nhé Minh. Đừng tự đi qua đoạn vắng một mình lúc đang mệt, ghé Cô Hương trước khi về nha.',
      },
      {
        requireFlags: ['ch4_caved_to_pressure'],
        text: 'Minh ơi, cậu mệt và chóng mặt lắm rồi phải không? Ngồi xuống đây uống ngụm nước ấm cho tỉnh bớt đi! Cậu thoát ra được tới đây là tốt rồi, mình đưa cậu tới chỗ an toàn ngay, đừng lo!',
      },
      {
        requireFlags: ['ch4_refused_substance'],
        text: 'Mình mừng quá khi thấy cậu giữ được ranh giới và rời khỏi chỗ đó kịp lúc! Đêm nay về sớm nghỉ ngơi nhé, cậu muốn mình đi cùng không?',
      },
      {
        requireFlags: ['ch4_left_safely'],
        text: 'Cậu chọn rời đi sớm thế là rất tỉnh táo. Cậu có muốn mình đi cùng qua báo Cô Hương với đón Tuấn ra luôn không?',
      },
      {
        requireFlags: ['ch3_stopped_with_lan'],
        text: 'Minh này, lần trước cậu đã biết dừng đúng lúc rồi — tối nay cũng vậy nhé! Mình luôn sẵn sàng nghe máy và ra đón bất cứ khi nào cậu thấy không an toàn.',
      },
    ],
    choices: [
      {
        type: 'SEEK_HELP',
        text: 'Mình mệt và thấy hơi run thật. Lan ở cạnh đưa mình tới chỗ sáng đèn và gặp Cô Hương nhé?',
        next: 'ch4_lan_safe',
        setFlags: ['ch4_safe_with_lan'],
        clearFlags: ['ch4_headed_home_safe', 'ch4_protected_both', 'ch4_went_alone'],
        effects: { safety: 7, health: 6, relationship: 5 },
      },
      {
        type: 'AGREE',
        text: 'Ừ, mình đi cùng Lan về khu vực an toàn trước, không nán lại đám đông đó nữa.',
        next: 'ch4_lan_home',
        setFlags: ['ch4_headed_home_safe'],
        clearFlags: ['ch4_safe_with_lan', 'ch4_protected_both', 'ch4_went_alone'],
        effects: { safety: 5, health: 4, relationship: 3 },
      },
      {
        type: 'PROPOSE_ALTERNATIVE',
        text: 'Mình báo Cô Hương để chú ý an toàn chung, rồi lát quay lại đón cả Tuấn ra về luôn cho chắc.',
        next: 'ch4_lan_both',
        setFlags: ['ch4_protected_both'],
        clearFlags: ['ch4_safe_with_lan', 'ch4_headed_home_safe', 'ch4_went_alone'],
        effects: { safety: 6, relationship: 5, health: 3 },
      },
      {
        type: 'REFUSE',
        text: 'Mình tự đi bộ về một mình được mà, không cần làm phiền Lan đâu.',
        next: 'ch4_lan_alone',
        setFlags: ['ch4_went_alone'],
        clearFlags: ['ch4_safe_with_lan', 'ch4_headed_home_safe', 'ch4_protected_both'],
        effects: { safety: -9, health: -8, relationship: -5 },
      },
      {
        type: 'LEAVE',
        text: 'Chờ mình vài giây nhé, mình thở đều lại rồi quay lại ngay.',
        next: null,
      },
    ],
  },
  ch4_lan_safe: {
    id: 'ch4_lan_safe',
    speaker: 'lan',
    text: 'Có mình ở đây rồi, không có gì phải ngại hết. Gọi người hỗ trợ lúc thấy mệt và bất an là điều bình thường và đúng đắn nhất. Sang trước sảnh gặp Cô Hương nhé.',
    next: null,
  },
  ch4_lan_home: {
    id: 'ch4_lan_home',
    speaker: 'lan',
    text: 'Đi đường có bạn đồng hành vẫn an toàn hơn nhiều. Cậu ghé qua nói với Cô Hương một câu rồi nghỉ ngơi cho hồi sức nha.',
    next: null,
  },
  ch4_lan_both: {
    id: 'ch4_lan_both',
    speaker: 'lan',
    text: 'Mình đi ngay phía sau hỗ trợ cậu! Tuấn cũng chỉ đang lúng túng thôi, có người hỏi thăm là cậu ấy đỡ bị cuốn vào hơn.',
    next: null,
  },
  ch4_lan_alone: {
    id: 'ch4_lan_alone',
    speaker: 'lan',
    text: 'Cậu đang mệt mà đi một mình đêm khuya rủi ro lắm đấy Minh ơi... Ít nhất cũng nhắn cho Cô Hương biết tình hình nhé.',
    next: null,
  },

  // ==================== CÔ HƯƠNG – LỰA CHỌN LỚN #3 (AN TOÀN & PHỤC HỒI) ====================
  ch4_huong_entry: {
    id: 'ch4_huong_entry',
    speaker: 'co_huong',
    text: 'Minh đấy à! Đèn sảnh còn sáng, em lại đây ngồi nghỉ một chút. Tối nay bên ngoài có tình huống ép uống hoặc gây mất an toàn đúng không? Cô ưu tiên sức khỏe của em trước tiên.',
    variants: [
      {
        requireFlags: ['ch4_advisor_safety_plan'],
        text: 'Tốt rồi em, em đã ở khu vực an toàn. Uống thêm nước, giữ bình tĩnh và sáng mai mình sẽ ngồi lại nhìn nhận mọi thứ nhé.',
      },
      {
        requireFlags: ['ch4_ready_to_reflect'],
        text: 'Cô ghi nhận tinh thần thẳng thắn của em. Hãy nghỉ ngơi cho thật tỉnh táo để ngày mai mình bước sang chặng tiếp theo vững vàng hơn.',
      },
      {
        requireFlags: ['ch4_boundary_pledge'],
        text: 'Biết đặt giới hạn trước áp lực bạn bè là bài học rất lớn của tuổi trưởng thành. Em đã làm được điều khó nhất rồi đấy.',
      },
      {
        requireFlags: ['ch4_kept_secret'],
        text: 'Cô vẫn luôn ở đây nếu em muốn nói ra. Giữ kín một trải nghiệm bất an chỉ khiến em thêm nặng lòng thôi.',
      },
      {
        requireFlags: ['ch4_caved_to_pressure'],
        text: 'Em đừng tự trách mình vào lúc này. Cô không trách mắng em đâu — ưu tiên số một bây giờ là em đang có mặt ở nơi an toàn! Em có chóng mặt hay khó thở không để cô liên hệ hỗ trợ y tế và người thân giúp em?',
      },
      {
        requireFlags: ['ch3_advisor_recovery_plan'],
        text: 'Cô rất trân trọng việc em tiếp tục giữ liên hệ khi gặp tình huống căng thẳng. Tối nay có điều gì vượt quá giới hạn khiến em lo lắng không?',
      },
      {
        requireFlags: ['ch3_refused_advisor'],
        text: 'Em không cần phải tự gồng qua đêm nay đâu Minh. An toàn và sức khỏe của em quan trọng hơn mọi sự sĩ diện trước đám đông.',
      },
    ],
    choices: [
      {
        type: 'SEEK_HELP',
        text: 'Dạ em thấy bất an và mệt thật, em nhờ cô hỗ trợ đảm bảo an toàn và theo dõi sức khỏe tối nay ạ.',
        next: 'ch4_huong_safety',
        setFlags: ['ch4_advisor_safety_plan'],
        clearFlags: ['ch4_ready_to_reflect', 'ch4_boundary_pledge', 'ch4_kept_secret'],
        effects: { safety: 7, health: 6, study: 2 },
      },
      {
        type: 'AGREE',
        text: 'Dạ em sẽ về nghỉ ngơi sớm và sáng mai sẵn sàng ngồi lại đối diện mọi lựa chọn vừa qua ạ.',
        next: 'ch4_huong_reflect',
        setFlags: ['ch4_ready_to_reflect'],
        clearFlags: ['ch4_advisor_safety_plan', 'ch4_boundary_pledge', 'ch4_kept_secret'],
        effects: { health: 4, safety: 4, study: 3 },
      },
      {
        type: 'PROPOSE_ALTERNATIVE',
        text: 'Từ giờ em muốn tập nói "không" dứt khoát và rời đi ngay khi thấy không khí không an toàn ạ.',
        next: 'ch4_huong_boundary',
        setFlags: ['ch4_boundary_pledge'],
        clearFlags: ['ch4_advisor_safety_plan', 'ch4_ready_to_reflect', 'ch4_kept_secret'],
        effects: { safety: 5, relationship: 3, study: 3 },
      },
      {
        type: 'REFUSE',
        text: 'Dạ không có gì đâu cô, em không muốn nói chuyện tối nay kẻo mọi người làm lớn chuyện ạ.',
        next: 'ch4_huong_secret',
        setFlags: ['ch4_kept_secret'],
        clearFlags: ['ch4_advisor_safety_plan', 'ch4_ready_to_reflect', 'ch4_boundary_pledge'],
        effects: { safety: -9, health: -7, study: -6 },
      },
      {
        type: 'LEAVE',
        text: 'Dạ em xin phép đi kiểm tra bạn chút rồi em quay lại ngay ạ.',
        next: null,
      },
    ],
  },
  ch4_huong_safety: {
    id: 'ch4_huong_safety',
    speaker: 'co_huong',
    text: 'Rất đúng đắn Minh ạ. Cô sẽ báo bảo vệ trực cổng giữ an toàn lối về và nếu em vẫn mệt, mình đi kiểm tra y tế ngay. Đêm nay em không hề đơn độc đâu.',
    next: null,
  },
  ch4_huong_reflect: {
    id: 'ch4_huong_reflect',
    speaker: 'co_huong',
    text: 'Đêm nay quan trọng nhất là em an toàn về tới nơi nghỉ. Sáng mai khi đầu óc tỉnh táo, cô trò mình sẽ cùng nhìn lại chặng đường từ ngày đầu đến giờ nhé.',
    next: null,
  },
  ch4_huong_boundary: {
    id: 'ch4_huong_boundary',
    speaker: 'co_huong',
    text: 'Từ chối, rời đi và gọi người hỗ trợ là ba kỹ năng bảo vệ bản thân quan trọng nhất. Cô tin em đang trưởng thành hơn qua chính những tình huống khó này.',
    next: null,
  },
  ch4_huong_secret: {
    id: 'ch4_huong_secret',
    speaker: 'co_huong',
    text: 'Cô tôn trọng sự ngại ngùng của em, nhưng đừng vì sợ bị đánh giá mà đánh cược an toàn của mình. Sáng mai em vẫn có thể tìm cô bất cứ lúc nào.',
    next: null,
  },

  // ==================== TUẤN – HỘI TỤ CUỐI CHƯƠNG 4 & MỞ SANG CHƯƠNG 5 ====================
  ch4_tuan_wrap_entry: {
    id: 'ch4_tuan_wrap_entry',
    speaker: 'tuan',
    text: 'Minh... tớ vừa bước ra khỏi chỗ đó rồi. Đứng nhìn lại thấy chẳng hiểu sao mình lại để bản thân bị cuốn theo tới mức mệt mỏi và sợ hãi thế này. Đêm nay kết thúc ở đây thôi nhé?',
    variants: [
      {
        requireFlags: ['ch4_advisor_safety_plan'],
        text: 'Cô Hương nhắn hỏi thăm cả tớ nữa... Ngại thật đấy, nhưng cũng nhẹ lòng ghê. May là tối nay tụi mình dừng kịp và rời ra khỏi chỗ đó.',
      },
      {
        requireFlags: ['ch4_caved_to_pressure'],
        text: 'Cậu đỡ chóng mặt hơn chưa Minh? Xin lỗi cậu vì tớ đã không ngăn lại sớm hơn... Cậu có muốn tụi mình cùng rời khỏi đây về nghỉ ngay không?',
      },
    ],
    choices: [
      {
        type: 'SEEK_HELP',
        text: 'Ừ, đi cùng mình sang khu có Lan và Cô Hương cho an toàn. Sáng mai mình thẳng thắn nhìn lại mọi chuyện nhé.',
        next: 'ch4_wrap_safe',
        setFlags: ['ch4_ended_safely'],
        clearFlags: ['ch4_ended_shaken'],
        effects: { safety: 5, health: 4, relationship: 3 },
      },
      {
        type: 'PROPOSE_ALTERNATIVE',
        text: 'Dừng lại từ đêm nay là chưa muộn đâu Tuấn. Hai đứa mình cùng tránh xa mấy buổi ép buộc thế này và bắt đầu lại tử tế.',
        next: 'ch4_wrap_safe',
        setFlags: ['ch4_ended_safely'],
        clearFlags: ['ch4_ended_shaken'],
        effects: { safety: 4, health: 3, relationship: 4 },
      },
      {
        type: 'AGREE',
        text: 'Ừ, về ngủ vùi một giấc thôi... Mọi hệ quả từ đầu tháng đến giờ để sáng mai đối diện sau.',
        next: 'ch4_wrap_shaken',
        setFlags: ['ch4_ended_shaken'],
        clearFlags: ['ch4_ended_safely'],
        effects: { health: -2, safety: -6, study: -3 },
      },
      {
        type: 'REFUSE',
        text: 'Mình mệt rồi, không muốn nói thêm gì nữa đâu. Sáng mai tự tính lấy đường mình đi.',
        next: 'ch4_wrap_shaken',
        setFlags: ['ch4_ended_shaken'],
        clearFlags: ['ch4_ended_safely'],
        effects: { relationship: -6, safety: -6, health: -3 },
      },
      {
        type: 'LEAVE',
        text: 'Để mình hít thở thêm một lát rồi nói với cậu.',
        next: null,
      },
    ],
  },
  ch4_wrap_safe: {
    id: 'ch4_wrap_safe',
    speaker: 'tuan',
    text: 'Cảm ơn cậu vẫn coi tớ là bạn sau ngần ấy chuyện... Đi về khu sáng đèn thôi. Sáng mai cả hai sẽ đối diện thẳng thắn với những ngã rẽ của mình.',
    next: null,
  },
  ch4_wrap_shaken: {
    id: 'ch4_wrap_shaken',
    speaker: 'tuan',
    text: 'Ừ... đêm nay dài thật đấy. Sáng mai trời sáng rồi, cả cậu lẫn tớ chắc đều không thể trốn tránh những quyết định của mình được nữa.',
    next: null,
  },
  ch4_tuan_wrap_done: {
    id: 'ch4_tuan_wrap_done',
    speaker: 'tuan',
    text: 'Về nghỉ thôi Minh. Sáng mai gặp lại nhau ở sân trường nhé.',
    next: null,
  },
});
