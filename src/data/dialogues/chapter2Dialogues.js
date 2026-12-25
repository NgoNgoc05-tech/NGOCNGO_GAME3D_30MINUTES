/**
 * Chương 2: "Những cuộc vui" branching dialogue data.
 * Follows approved branching diagram & GDD principles:
 * - Natural Vietnamese voice consistent with campusIntroDialogues.js.
 * - Reactive variants driven by Chapter 1 flags.
 * - All 5 choice types (AGREE, REFUSE, SEEK_HELP, PROPOSE_ALTERNATIVE, LEAVE).
 * - No graphic description of gambling, scams, or banned substances.
 */
export const CHAPTER2_ENTRY_NODES = Object.freeze({
  tuan: 'ch2_tuan_entry',
  lan: 'ch2_lan_entry',
  co_huong: 'ch2_huong_entry',
});

export const CHAPTER2_DIALOGUE_NODES = Object.freeze({
  // ==================== TUẤN – LỰA CHỌN LỚN #1 ====================
  ch2_tuan_entry: {
    id: 'ch2_tuan_entry',
    speaker: 'tuan',
    entryOverrides: [
      {
        requireResolvedNodes: ['ch2_tuan_wrap_entry'],
        nodeId: 'ch2_tuan_wrap_done',
      },
      {
        requireResolvedNodes: ['ch2_tuan_entry', 'ch2_lan_entry', 'ch2_huong_entry'],
        nodeId: 'ch2_tuan_wrap_entry',
      },
    ],
    text: 'Minh ơi! Tan học rồi, tối nay nhóm mới bên khu trọ rủ đi tụ tập xả hơi tới khuya. Ngồi làm bài tập mãi cũng chán, cậu đi chung cho vui với đỡ mang tiếng khó gần nhé?',
    variants: [
      {
        requireFlags: ['ch2_joined_party'],
        text: 'Ôi cậu vẫn còn quanh sân à? Cậu cứ ghé nói chuyện với Lan và Cô Hương xong rồi quay lại chỗ tớ chốt lịch tối nay nhé.',
      },
      {
        requireFlags: ['ch2_balanced_hangout'],
        text: 'Tớ nhớ rồi, ghé ăn uống ngắn rồi về làm bài thôi. Cậu gặp Lan với Cô Hương xong thì quay lại tớ chốt giờ nhé!',
      },
      {
        requireFlags: ['ch2_skipped_party'],
        text: 'Được rồi, cậu cứ hoàn thành việc với Lan và Cô Hương đi. Xong xuôi ghé lại chỗ tớ nói chuyện thêm chút nhé.',
      },
      {
        requireFlags: ['ch2_honest_with_tuan'],
        text: 'Tớ đánh giá cao chuyện cậu nói thật với tớ. Cậu qua trao đổi với Lan và Cô Hương xong rồi mình chốt tối nay nhé.',
      },
      {
        requireFlags: ['tuan_agreed_hangout'],
        text: 'Minh ơi! Hôm trước đi chung vui quá nên hôm nay nhóm lại rủ tiếp nè. Tối nay tụ tập tới khuya chút cho thoải mái, bỏ qua phần bài tập mai tính sau nhé?',
      },
      {
        requireFlags: ['tuan_proposed_cafe'],
        text: 'Vụ ngồi quán hôm trước ổn phết! Nhưng tối nay cả nhóm lại hẹn tụ tập hơi trễ chút để đổi gió. Cậu tham gia cùng luôn cho đông vui không?',
      },
      {
        requireFlags: ['tuan_declined_hangout'],
        text: 'Lần trước cậu bận học rồi, hôm nay tan học rồi thử đi cùng cả nhóm cho khỏi lạc lõng nhé? Cũng chỉ là tụ tập vui vẻ chút thôi.',
      },
    ],
    choices: [
      {
        type: 'AGREE',
        text: 'Ừ, đi cùng tới khuya luôn cho hòa nhập với nhóm. Bài tập để mai xoay sau vậy.',
        next: 'ch2_tuan_agree',
        setFlags: ['ch2_joined_party'],
        clearFlags: ['ch2_balanced_hangout', 'ch2_skipped_party', 'ch2_honest_with_tuan'],
        effects: { relationship: 5, study: -12, finance: -10, health: -8, safety: -6 },
      },
      {
        type: 'PROPOSE_ALTERNATIVE',
        text: 'Mình ghé ăn uống với nhóm tầm một tiếng thôi rồi về làm kịp bài tập nhóm ngày mai nhé?',
        next: 'ch2_tuan_alternative',
        setFlags: ['ch2_balanced_hangout'],
        clearFlags: ['ch2_joined_party', 'ch2_skipped_party', 'ch2_honest_with_tuan'],
        effects: { study: 3, relationship: 4, finance: -3, safety: 2 },
      },
      {
        type: 'REFUSE',
        text: 'Tối nay mình không đi đâu Tuấn ơi, deadline bài tập sát quá rồi với mình cũng đang mệt.',
        next: 'ch2_tuan_refuse',
        setFlags: ['ch2_skipped_party'],
        clearFlags: ['ch2_joined_party', 'ch2_balanced_hangout', 'ch2_honest_with_tuan'],
        effects: { study: 6, health: 2, safety: 3, relationship: -4 },
      },
      {
        type: 'SEEK_HELP',
        text: 'Thật ra dạo này ví mình cũng hơi mỏng với bài vở nhiều. Cậu thông cảm đừng kéo dài quá khuya được không?',
        next: 'ch2_tuan_honest',
        setFlags: ['ch2_honest_with_tuan'],
        clearFlags: ['ch2_joined_party', 'ch2_balanced_hangout', 'ch2_skipped_party'],
        effects: { study: 2, relationship: 3, safety: 4 },
      },
      {
        type: 'LEAVE',
        text: 'Để mình xem qua tình hình bài nhóm bên Lan trước rồi quay lại trả lời cậu nhé.',
        next: null,
      },
    ],
  },
  ch2_tuan_agree: {
    id: 'ch2_tuan_agree',
    speaker: 'tuan',
    text: 'Nghe đã tai đấy! Nhưng dạo này tụ tập liên tục công nhận cũng hơi tốn với mệt thật. Cậu ghé nói chuyện với Lan hoặc Cô Hương cho xong việc rồi quay lại mình chốt giờ nhé.',
    next: null,
  },
  ch2_tuan_alternative: {
    id: 'ch2_tuan_alternative',
    speaker: 'tuan',
    text: 'Ừ ha, ngồi ngắn vừa vui vừa đỡ bị lụt bài. Nói thật chứ tớ cũng hơi ngán cảnh thức khuya triền miên rồi. Cậu qua bên Lan với Cô Hương đi rồi lát gặp lại!',
    next: null,
  },
  ch2_tuan_refuse: {
    id: 'ch2_tuan_refuse',
    speaker: 'tuan',
    text: 'Chà, cậu cứng rắn thật đấy. Hơi tiếc vì thiếu cậu, nhưng thôi cậu cứ lo bài cho xong đã. Lát xong việc qua chỗ tớ trao đổi chút nhé.',
    next: null,
  },
  ch2_tuan_honest: {
    id: 'ch2_tuan_honest',
    speaker: 'tuan',
    text: 'À... nghe cậu nói thẳng tớ mới để ý, đúng là tháng này tớ cũng chi tiêu hơi quá tay. Không ai ép cậu cả đâu, cứ qua nói chuyện với Lan và Cô Hương xong rồi tính nhé.',
    next: null,
  },

  // ==================== LAN – LỰA CHỌN LỚN #2 ====================
  ch2_lan_entry: {
    id: 'ch2_lan_entry',
    speaker: 'lan',
    text: 'Chào Minh! Bài tập nhóm tuần này ngày mai phải nộp rồi mà nhóm mình mới xong một nửa. Chiều nay cậu ngồi soát phần của mình chung với tớ được không?',
    variants: [
      {
        requireFlags: ['ch2_group_work_done'],
        text: 'Cảm ơn cậu đã ngồi soát bài cùng tớ nhé! Phần khung ổn rồi, giờ cậu ghé Cô Hương hoặc quay lại chỗ Tuấn đi.',
      },
      {
        requireFlags: ['ch2_asked_lan_support'],
        text: 'Có gì cứ nhắn tớ nha Minh. Cân bằng học và chơi không dễ lúc mới vào năm nhất đâu, tớ luôn ủng hộ cậu.',
      },
      {
        requireFlags: ['ch2_shared_plan'],
        text: 'Bản chia việc tụi mình chốt gọn quá rồi! Gửi cho cả Tuấn nữa là cả nhóm đều kịp tiến độ thôi.',
      },
      {
        requireFlags: ['ch2_solo_promise'],
        text: 'Ừ, nhớ giữ đúng tiến độ nhé Minh. Nếu tối nay thấy bí quá thì vẫn có thể nhắn tớ hỗ trợ bất cứ lúc nào.',
      },
      {
        requireFlags: ['ch2_joined_party'],
        text: 'Minh ơi, hồi nãy mình nghe thoáng cậu lại sắp đi tụ tập tối nay hả? Mình không trách cậu đâu, chỉ lo ngày mai nộp bài nhóm không kịp thì mệt cả nhóm thôi.',
      },
      {
        requireFlags: ['bridge_tuan_lan'],
        text: 'Hay lắm Minh! Lần trước cậu rủ Tuấn học chung rồi mới đi chơi, hôm nay mình cũng giữ nhịp đó để vừa xong bài vừa vui vẻ được không?',
      },
      {
        requireFlags: ['shared_pressure_with_lan'],
        text: 'Minh này, dạo này cậu còn thấy áp lực phải đồng ý mọi lời rủ để hòa nhập không? Bài tập nhóm mai nộp rồi, mình cùng kiểm tra lại phần của cậu nhé.',
      },
      {
        requireFlags: ['lan_declined_study'],
        text: 'Chào Minh! Hôm trước cậu muốn tự xoay xở trước, nhưng bài nhóm sắp tới hạn rồi nên mình hỏi thăm xem cậu có cần phối hợp chút không?',
      },
    ],
    choices: [
      {
        type: 'AGREE',
        text: 'Được luôn Lan, mình ngồi soát phần bài của mình ngay bây giờ cho xong.',
        next: 'ch2_lan_agree',
        setFlags: ['ch2_group_work_done'],
        clearFlags: ['ch2_asked_lan_support', 'ch2_shared_plan', 'ch2_solo_promise'],
        effects: { study: 6, relationship: 4 },
      },
      {
        type: 'SEEK_HELP',
        text: 'Thật ra mình đang bị cuốn theo lịch tụ tập nên hơi rối và khó nói từ chối. Lan giúp mình sắp xếp lại nhé?',
        next: 'ch2_lan_help',
        setFlags: ['ch2_asked_lan_support'],
        clearFlags: ['ch2_group_work_done', 'ch2_shared_plan', 'ch2_solo_promise'],
        effects: { study: 3, relationship: 5, safety: 4, health: 2 },
      },
      {
        type: 'PROPOSE_ALTERNATIVE',
        text: 'Mình chia đầu việc rõ ràng rồi gửi luôn bản nháp cho cả Tuấn cùng làm trước buổi tối, được không?',
        next: 'ch2_lan_alternative',
        setFlags: ['ch2_shared_plan'],
        clearFlags: ['ch2_group_work_done', 'ch2_asked_lan_support', 'ch2_solo_promise'],
        effects: { study: 4, relationship: 5 },
      },
      {
        type: 'REFUSE',
        text: 'Để tối về mình tự làm một mình cũng được, không cần Lan phải ngồi chờ đâu.',
        next: 'ch2_lan_refuse',
        setFlags: ['ch2_solo_promise'],
        clearFlags: ['ch2_group_work_done', 'ch2_asked_lan_support', 'ch2_shared_plan'],
        effects: { study: -6, relationship: -6, health: -3 },
      },
      {
        type: 'LEAVE',
        text: 'Đợi mình chút nhé, mình đi dạo qua bên sảnh rồi quay lại.',
        next: null,
      },
    ],
  },
  ch2_lan_agree: {
    id: 'ch2_lan_agree',
    speaker: 'lan',
    text: 'Thế là yên tâm hẳn! Mình thích học cùng cậu lắm vì cậu rất chịu lắng nghe. Xong việc cậu nhớ ghé qua hỏi thăm Cô Hương nhé.',
    next: null,
  },
  ch2_lan_help: {
    id: 'ch2_lan_help',
    speaker: 'lan',
    text: 'Cậu nhận ra sớm là tốt lắm rồi. Bạn bè thật sự sẽ không vì một lần cậu bận học mà bỏ rơi cậu đâu. Hai đứa mình làm nhanh phần chính rồi nghỉ sớm nhé.',
    next: null,
  },
  ch2_lan_alternative: {
    id: 'ch2_lan_alternative',
    speaker: 'lan',
    text: 'Cách đó hay quá! Chia rõ phần ai nấy chịu trách nhiệm thì không ai bị dồn việc cả. Cảm ơn Minh nha!',
    next: null,
  },
  ch2_lan_refuse: {
    id: 'ch2_lan_refuse',
    speaker: 'lan',
    text: 'Ừ, vậy cậu cố gắng xong đúng hạn nhé. Nếu đổi ý hoặc thấy mệt quá thì cứ báo tớ một tiếng.',
    next: null,
  },

  // ==================== CÔ HƯƠNG – LỰA CHỌN LỚN #3 ====================
  ch2_huong_entry: {
    id: 'ch2_huong_entry',
    speaker: 'co_huong',
    text: 'Chào Minh, tuần vừa rồi nhịp học của em thế nào? Cô để ý nhiều bạn năm nhất hay bị mất ngủ và hụt chi tiêu vì cố tham gia hết mọi cuộc vui sau giờ học.',
    variants: [
      {
        requireFlags: ['ch2_got_balance_plan'],
        text: 'Cô rất vui khi em đã chủ động lên lịch cân bằng lại. Em cứ thử áp dụng trong tuần này rồi kể cô nghe kết quả nhé.',
      },
      {
        requireFlags: ['ch2_tracked_budget'],
        text: 'Thói quen ghi chú chi tiêu tuần sớm như vậy sẽ giúp em tránh được rất nhiều áp lực cuối tháng đấy.',
      },
      {
        requireFlags: ['ch2_joined_healthy_club'],
        text: 'Vào CLB học thuật hay thể thao vừa giúp em có bạn tốt vừa giữ được sức khỏe. Cố gắng lên em nhé!',
      },
      {
        requireFlags: ['ch2_dismissed_warning'],
        text: 'Em cứ chủ động trải nghiệm theo cách của mình, chỉ cần nhớ để ý giấc ngủ và tiền sinh hoạt hàng tuần nhé.',
      },
      {
        requireFlags: ['initiative_study_group'],
        text: 'Chào Minh! Nhóm học tự lập em định lập hôm trước tiến triển ổn chưa? Dạo này có bị lịch tụ tập buổi tối làm ảnh hưởng không?',
      },
      {
        requireFlags: ['ch2_joined_party', 'huong_declined_help'],
        text: 'Minh này, cô thấy trông em hơi mệt mỏi đấy. Không sao nếu em muốn đi chơi với bạn, mình chỉ cần xem lại cách sắp xếp để không ảnh hưởng sức khỏe và tiền sinh hoạt thôi.',
      },
      {
        requireFlags: ['asked_advisor_help'],
        text: 'Cô rất mừng được gặp lại em. Sau cuộc trò chuyện tuần trước, em có thấy dễ giữ ranh giới hơn với các lời rủ sau giờ học chưa?',
      },
    ],
    choices: [
      {
        type: 'SEEK_HELP',
        text: 'Dạ em thấy mình hay bị cuốn theo lời rủ nên khó quản lý thời gian. Cô gợi ý cách cân bằng giúp em với ạ.',
        next: 'ch2_huong_help',
        setFlags: ['ch2_got_balance_plan'],
        clearFlags: ['ch2_tracked_budget', 'ch2_joined_healthy_club', 'ch2_dismissed_warning'],
        effects: { study: 3, health: 3, safety: 4, finance: 2 },
      },
      {
        type: 'AGREE',
        text: 'Dạ em sẽ bắt đầu ghi chú lịch học và mức chi tiêu mỗi tuần để tự kiểm soát ạ.',
        next: 'ch2_huong_agree',
        setFlags: ['ch2_tracked_budget'],
        clearFlags: ['ch2_got_balance_plan', 'ch2_joined_healthy_club', 'ch2_dismissed_warning'],
        effects: { study: 3, finance: 5, safety: 3 },
      },
      {
        type: 'PROPOSE_ALTERNATIVE',
        text: 'Em muốn tìm một CLB học thuật hoặc thể thao trong trường để kết bạn lành mạnh hơn ạ.',
        next: 'ch2_huong_alternative',
        setFlags: ['ch2_joined_healthy_club'],
        clearFlags: ['ch2_got_balance_plan', 'ch2_tracked_budget', 'ch2_dismissed_warning'],
        effects: { relationship: 4, health: 4, study: 2, safety: 3 },
      },
      {
        type: 'REFUSE',
        text: 'Dạ em vẫn tự cân đối được lịch sinh hoạt của mình, em chưa cần điều chỉnh gì thêm đâu cô.',
        next: 'ch2_huong_refuse',
        setFlags: ['ch2_dismissed_warning'],
        clearFlags: ['ch2_got_balance_plan', 'ch2_tracked_budget', 'ch2_joined_healthy_club'],
        effects: { safety: -7, finance: -6, study: -4 },
      },
      {
        type: 'LEAVE',
        text: 'Dạ em xin phép đi gặp bạn chút rồi em quay lại sau ạ.',
        next: null,
      },
    ],
  },
  ch2_huong_help: {
    id: 'ch2_huong_help',
    speaker: 'co_huong',
    text: 'Cách đơn giản nhất là đặt trước hai giới hạn rõ ràng: giờ về tối và số tiền tối đa được chi trong tuần. Khi nói "không", em chỉ cần ngắn gọn và lịch sự — ai tôn trọng em sẽ hiểu thôi.',
    next: null,
  },
  ch2_huong_agree: {
    id: 'ch2_huong_agree',
    speaker: 'co_huong',
    text: 'Tốt lắm em. Nhìn thấy con số chi tiêu mỗi tuần sẽ giúp em chủ động hơn nhiều, tránh rơi vào thế bí tiền cuối tháng.',
    next: null,
  },
  ch2_huong_alternative: {
    id: 'ch2_huong_alternative',
    speaker: 'co_huong',
    text: 'Tuyệt quá! Môi trường ở CLB trường vừa an toàn vừa giúp em mở rộng quan hệ theo cách bền vững hơn nhiều.',
    next: null,
  },
  ch2_huong_refuse: {
    id: 'ch2_huong_refuse',
    speaker: 'co_huong',
    text: 'Được rồi, cô tôn trọng lựa chọn của em. Nhưng nếu vài hôm nữa thấy mệt hoặc thiếu hụt tiền sinh hoạt, đừng ngại tìm cô nhé.',
    next: null,
  },

  // ==================== TUẤN – HỘI TỤ CUỐI CHƯƠNG 2 & HÉ MỞ CHƯƠNG 3 ====================
  ch2_tuan_wrap_entry: {
    id: 'ch2_tuan_wrap_entry',
    speaker: 'tuan',
    text: 'Xong việc hết rồi hả Minh? Thú thật với cậu, dạo này đi chơi nhiều tớ cũng thấy hơi mệt và túi tiền tháng đầu bắt đầu hụt rõ rồi... Nghe có nhóm quen bảo biết cách kiếm tiền nhanh lắm, nhưng tớ cũng hơi phân vân.',
    variants: [
      {
        requireFlags: ['ch2_joined_party'],
        text: 'Ôi cậu quay lại rồi! Nói thật nhé, đi chơi vui thì vui mà ví tớ tháng này gần cạn mất rồi. Tự nhiên thấy áp lực ghê, nghe có người rủ cách kiếm tiền nhanh mà tớ chẳng biết nên tin không.',
      },
      {
        requireFlags: ['ch2_honest_with_tuan'],
        text: 'Cảm ơn cậu hồi nãy nói thẳng nhé Minh. Giờ tớ cũng thấy chi tiêu hơi quá đà thật... Hôm nào cuối tháng rảnh mình ngồi bàn lại vụ tiền sinh hoạt nha.',
      },
    ],
    choices: [
      {
        type: 'PROPOSE_ALTERNATIVE',
        text: 'Coi chừng tiền nhanh hay có rủi ro lắm Tuấn ơi. Mình nên giữ nhịp nghỉ ngơi rồi hôm tới tìm hiểu kỹ trước khi tin.',
        next: 'ch2_wrap_steady_reply',
        setFlags: ['ch2_wrap_steady'],
        clearFlags: ['ch2_wrap_strained'],
        effects: { safety: 3, relationship: 2 },
      },
      {
        type: 'SEEK_HELP',
        text: 'Nếu cậu thấy lo tiền bạc thì đừng tự xoay một mình, hôm tới mình đi hỏi Lan hoặc Cô Hương cách xoay xở an toàn nhé.',
        next: 'ch2_wrap_steady_reply',
        setFlags: ['ch2_wrap_steady'],
        clearFlags: ['ch2_wrap_strained'],
        effects: { safety: 4, study: 1, relationship: 2 },
      },
      {
        type: 'AGREE',
        text: 'Ừ, dạo này mình cũng thấy hơi thiếu tiền sinh hoạt. Có gì hôm tới cậu kể thêm xem thế nào nhé.',
        next: 'ch2_wrap_strained_reply',
        setFlags: ['ch2_wrap_strained'],
        clearFlags: ['ch2_wrap_steady'],
        effects: { safety: -6, finance: -5 },
      },
      {
        type: 'REFUSE',
        text: 'Mình mệt rồi, chuyện tiền nong để sau đi. Mình về ký túc xá nghỉ sớm đây.',
        next: 'ch2_wrap_strained_reply',
        setFlags: ['ch2_wrap_strained'],
        clearFlags: ['ch2_wrap_steady'],
        effects: { health: 2, relationship: -3, study: -2 },
      },
      {
        type: 'LEAVE',
        text: 'Để mình suy nghĩ chút nữa rồi chốt với cậu nhé.',
        next: null,
      },
    ],
  },
  ch2_wrap_steady_reply: {
    id: 'ch2_wrap_steady_reply',
    speaker: 'tuan',
    text: 'Ừ, có cậu nhắc cũng đỡ nóng vội hơn. Trời tối rồi, hôm nay nghỉ sớm đi — có chuyện gì cuối tháng anh em mình bàn tiếp nhé.',
    next: null,
  },
  ch2_wrap_strained_reply: {
    id: 'ch2_wrap_strained_reply',
    speaker: 'tuan',
    text: 'Ừ, trời sập tối rồi... Về nghỉ đã nhé. Mấy hôm nữa cuối tháng chắc cả hai đều phải đau đầu tính chuyện tiền sinh hoạt đấy.',
    next: null,
  },
  ch2_tuan_wrap_done: {
    id: 'ch2_tuan_wrap_done',
    speaker: 'tuan',
    text: 'Trời tối hẳn rồi, về nghỉ đi Minh. Có gì cuối tháng mình gặp nhau nói tiếp nhé.',
    next: null,
  },
});
