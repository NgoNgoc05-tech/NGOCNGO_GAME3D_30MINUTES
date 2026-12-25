/**
 * Chương 1 branching dialogue data – Vietnamese student humor edition.
 * Keeps ALL node IDs, choice types, flags, and stat effects identical.
 * Voice guide:
 * - Tuấn: chém gió, lý sự cùn (friendly, not mean).
 * - Lan: cà khịa nhẹ, thực tế, quan tâm bạn.
 * - Cô Hương: tỉnh bơ mà thâm, ấm áp và sâu sắc.
 * - Minh: hay độc thoại nội tâm đúng chất tân sinh viên.
 * Serious moments (SEEK_HELP / vulnerability) stay genuine and empathetic.
 */
export const NPC_ENTRY_NODES = Object.freeze({
  tuan: 'tuan_entry',
  lan: 'lan_entry',
  co_huong: 'huong_entry',
});

export const DIALOGUE_NODES = Object.freeze({
  // ==================== TUẤN ====================
  tuan_entry: {
    id: 'tuan_entry',
    speaker: 'tuan',
    text: 'Ê Minh! Đứng trước sảnh nhìn căng thẳng thế, cứ như sắp ký hợp đồng mua nhà không bằng. Chiều nay tiết đại cương dài hơn cả phim nhiều tập, nhóm tớ tính chuồn ra quán net gần trường "giao lưu mở rộng tầm nhìn". Theo lý thuyết của tớ, bạn bè mới quan trọng hơn slide PowerPoint. Đi chung không?',
    variants: [
      {
        requireFlags: ['tuan_agreed_hangout'],
        text: 'Vẫn đứng đây à chiến hữu? Lát tan buổi chiều nhóm tớ hẹn trước cổng nhé. Cơ mà nhắc nhỏ: nếu đổi ý không muốn bỏ tiết thì nhắn tớ sớm, tớ cũng không ép đâu — dù hơi buồn nhẹ ba giây.',
      },
      {
        requireFlags: ['tuan_proposed_cafe'],
        text: 'Vụ hẹn cà phê học bài sau giờ cậu nhắc nghe "sang" hẳn đấy! Tớ đang rủ thêm mấy đứa, nghe bảo đi uống nước mà cầm vở là tự động thông minh hơn 15%.',
      },
      {
        requireFlags: ['tuan_declined_hangout'],
        text: 'Lúc nãy cậu từ chối thẳng quá làm sự nghiệp thuyết phục của tớ sụp đổ trong một nốt nhạc. Cơ mà nghĩ lại đầu kỳ học ổn định vẫn hơn — khi nào rảnh đi ăn trưa bình dân chung nhé, ví tớ cũng đang thở oxy.',
      },
      {
        requireFlags: ['asked_tuan_for_guidance'],
        text: 'Cậu thử hỏi Lan bên ghế đá hoặc Cô Hương trước sảnh Giảng đường chưa? Hỏi tớ đường tới quán ăn thì chuẩn, chứ hỏi lịch học là tớ phải mở group lớp lên cầu cứu đấy.',
      },
    ],
    choices: [
      {
        type: 'AGREE',
        text: 'Ừ, đi chung cho biết bạn biết bè — ngồi một mình riết sợ nói chuyện với cây cảnh mất.',
        next: 'tuan_agree',
        setFlags: ['met_tuan', 'tuan_agreed_hangout'],
        clearFlags: ['tuan_declined_hangout', 'tuan_proposed_cafe'],
        effects: { relationship: 6, study: -8, finance: -5 },
      },
      {
        type: 'REFUSE',
        text: 'Thôi Tuấn ơi, ngày đầu mình không muốn bỏ tiết đâu — sáng ngủ quên suýt chạy từ ký túc xá tới lớp như thi điền kinh rồi.',
        next: 'tuan_refuse',
        setFlags: ['met_tuan', 'tuan_declined_hangout'],
        clearFlags: ['tuan_agreed_hangout', 'tuan_proposed_cafe'],
        effects: { study: 8, safety: 4, relationship: -2 },
      },
      {
        type: 'PROPOSE_ALTERNATIVE',
        text: 'Hay học xong tiết rồi ra quán nước gần trường ngồi tám chuyện? Vừa đủ mặt điểm danh vừa đỡ đau tim.',
        next: 'tuan_alternative',
        setFlags: ['met_tuan', 'tuan_proposed_cafe'],
        clearFlags: ['tuan_agreed_hangout', 'tuan_declined_hangout'],
        effects: { study: 5, relationship: 7, safety: 3 },
      },
      {
        type: 'SEEK_HELP',
        text: 'Thật ra mình chưa quen nhịp sống ở đây nên hơi rối. Cậu biết ai hỗ trợ sinh viên mới không?',
        next: 'tuan_redirect_help',
        setFlags: ['met_tuan', 'asked_tuan_for_guidance'],
        effects: { safety: 4, relationship: 3 },
      },
      {
        type: 'LEAVE',
        text: 'Đợi mình chút nhé, não mình còn đang load mặt bằng sân trường.',
        next: null,
        setFlags: ['met_tuan'],
      },
    ],
  },
  tuan_agree: {
    id: 'tuan_agree',
    speaker: 'tuan',
    text: 'Đúng chất anh em! À nói trước cho minh bạch: buổi đầu điểm danh đôi khi gắt lắm, cậu tự cân đối nha. Nếu thấy tim đập nhanh thì cứ bảo tớ, tớ lý sự cùn thế thôi chứ không ép bạn đâu.',
    next: 'tuan_agree_reply',
  },
  tuan_agree_reply: {
    id: 'tuan_agree_reply',
    speaker: 'minh',
    text: '(Reng reng... Mẹ gọi đúng lúc thật: "Con ăn gì chưa, mới lên nhớ đi học đầy đủ nhé!" Đang đếm ví còn đúng 12 nghìn lẻ mà nghe giọng mẹ tự nhiên thấy chột dạ... Chắc phải ghé hỏi Lan hoặc Cô Hương về lịch điểm danh trước cho chắc.)',
    next: null,
  },
  tuan_refuse: {
    id: 'tuan_refuse',
    speaker: 'tuan',
    text: 'Haizz, ngày đầu mà tinh thần thép thế này thì tương lai lớp trưởng không chạy đi đâu được rồi. Thôi được, cậu lo học trước cũng tốt — khi nào cần người chém gió cho đỡ buồn thì cứ ới tớ nhé.',
    next: null,
  },
  tuan_alternative: {
    id: 'tuan_alternative',
    speaker: 'tuan',
    text: 'Ờ ha... nghe hợp lý đến mức tớ không cãi cùn nổi luôn! Vừa giữ ghế lớp học vừa có kèo cà phê tám chuyện. Chiều tan tiết gặp lại nhé, nhớ mang đủ tiền mua trà đá chứ đừng để tớ bao bằng niềm tin.',
    next: null,
  },
  tuan_redirect_help: {
    id: 'tuan_redirect_help',
    speaker: 'tuan',
    text: 'À nếu chuyện học vụ với làm quen trường thì cậu hỏi Lan bên ghế đá hoặc Cô Hương ngay trước sảnh Giảng đường ấy. Hai người đó nhiệt tình và đáng tin hơn lịch hẹn của tớ nhiều.',
    next: null,
  },

  // ==================== LAN ====================
  lan_entry: {
    id: 'lan_entry',
    speaker: 'lan',
    text: 'Chào Minh! Chúc mừng cậu đã tìm ra Giảng đường… sau khi đi đúng ba vòng sân. Mình có chép sẵn lịch học tuần đầu với mấy CLB hay ho ở trường, sạch sẽ hơn bàn học nam sinh nhiều. Cậu muốn xem chung không?',
    variants: [
      {
        requireFlags: ['shared_pressure_with_lan'],
        text: 'Mình vẫn luôn sẵn sàng nghe cậu chia sẻ. Nếu chuyện lời rủ rê làm cậu mệt, mình đi cùng cậu gặp Cô Hương nhé.',
      },
      {
        requireFlags: ['bridge_tuan_lan'],
        text: 'Cậu nhớ rủ cả Tuấn sang khu tự học sau giờ nhé — riêng Tuấn mình chuẩn bị sẵn một ly nước lọc để cậu ấy bớt chém gió.',
      },
      {
        requireFlags: ['lan_study_buddy'],
        text: 'Nè bạn cùng nhóm! Xem lại bản ghi chú mình gửi chưa, hay định đợi tới sát giờ thi mới hỏi mình "chương này có thi không"? Có gì băn khoăn thì hai đứa qua gặp Cô Hương nhé.',
      },
      {
        requireFlags: ['lan_declined_study'],
        text: 'Cậu cứ tự làm quen theo nhịp của mình nhé. Khi nào hết thích chơi hệ "một mình cân tất" thì cứ qua ghế đá gọi mình, mình không thu phí đâu.',
      },
      {
        requireFlags: ['tuan_agreed_hangout'],
        text: 'Minh ơi, hồi nãy gió thổi ngang tai mình nghe thoáng cậu định đi chơi giờ học với Tuấn hả? Không có ý cà khịa đâu, chỉ sợ ngày đầu đã vắng buổi mở màn thì tuần sau cậu tưởng mình học lớp khác thôi.',
      },
      {
        requireFlags: ['tuan_proposed_cafe'],
        text: 'Ơ Minh! Tuấn vừa nhắn kể cậu rủ cả nhóm học xong mới đi cà phê. Lần đầu tiên trong lịch sử Tuấn nghe lời có kế hoạch đấy, vừa giữ được bạn mới vừa không bị hổng bài.',
      },
    ],
    choices: [
      {
        type: 'AGREE',
        text: 'Cứu tinh đây rồi! Mình ngồi xem lịch học chung nhé — sáng ngủ quên chạy vội quên cả chải tóc luôn.',
        next: 'lan_agree',
        setFlags: ['met_lan', 'lan_study_buddy'],
        effects: { study: 8, relationship: 7 },
      },
      {
        type: 'SEEK_HELP',
        text: 'Thật ra mình hơi áp lực chuyện kết bạn mới với lời rủ rê quanh trường. Cậu cho mình lời khuyên được không?',
        next: 'lan_help',
        setFlags: ['met_lan', 'lan_study_buddy', 'shared_pressure_with_lan'],
        effects: { study: 4, relationship: 8, safety: 6, health: 4 },
      },
      {
        type: 'PROPOSE_ALTERNATIVE',
        text: 'Lát mình rủ cả Tuấn qua khu tự học ôn nhanh rồi uống nước cho vui, vừa học vừa bớt lạc lõng. Lan thấy ổn không?',
        next: 'lan_alternative',
        setFlags: ['met_lan', 'lan_study_buddy', 'bridge_tuan_lan'],
        effects: { study: 6, relationship: 9 },
      },
      {
        type: 'REFUSE',
        text: 'Mình xin tự bơi trước đã, chừng nào chìm mới gọi cứu hộ.',
        next: 'lan_refuse',
        setFlags: ['met_lan', 'lan_declined_study'],
        effects: { relationship: -2 },
      },
      {
        type: 'LEAVE',
        text: 'Chờ mình lượn thêm một vòng định vị lại GPS trong đầu rồi quay lại nhé.',
        next: null,
        setFlags: ['met_lan'],
      },
    ],
  },
  lan_agree: {
    id: 'lan_agree',
    speaker: 'lan',
    text: 'Tuyệt! Mới xa nhà ai cũng hơi choáng ngợp thôi — ví dụ như việc sáng nay cậu suýt đi nhầm sang cổng phụ. Có gì không hiểu về môn học hay sinh hoạt ở trường cứ hỏi mình nhé.',
    next: null,
  },
  lan_help: {
    id: 'lan_help',
    speaker: 'lan',
    text: 'Cảm giác đó bình thường lắm Minh ạ. Muốn hòa nhập không nhất thiết phải đồng ý mọi lời rủ đâu. Nếu cậu thấy khó nói "không", cứ ghé gặp Cô Hương ngay trước cửa Giảng đường để nghe cô chia sẻ thêm.',
    next: null,
  },
  lan_alternative: {
    id: 'lan_alternative',
    speaker: 'lan',
    text: 'Hay quá đi chứ! Tuấn thực ra nhiệt tình lắm, chỉ hay rủ theo cảm hứng rồi lý sự cùn thôi. Có nhóm học lành mạnh cùng nhau thì ai cũng thoải mái hơn.',
    next: null,
  },
  lan_refuse: {
    id: 'lan_refuse',
    speaker: 'lan',
    text: 'Được thôi, tôn trọng phong cách "tự học trong yên lặng" của cậu. Chừng nào cần mượn vở hay trò chuyện thì cứ lại ghế đá tìm mình nhé.',
    next: null,
  },

  // ==================== CÔ HƯƠNG ====================
  huong_entry: {
    id: 'huong_entry',
    speaker: 'co_huong',
    text: 'Chào em, Minh đúng không? Nhìn ánh mắt vừa háo hức vừa hơi thiếu ngủ là cô đoán ngay tân sinh viên năm nhất. Tuần đầu cô gặp nhiều bạn lạc đường lắm — có bạn lạc từ cổng trường thẳng ra quán net. Em đã kịp làm quen lịch học chưa?',
    variants: [
      {
        requireFlags: ['asked_advisor_help'],
        text: 'Cô mừng vì em chủ động quay lại trao đổi. Em đã thử sắp xếp lại thời gian biểu hoặc trò chuyện thêm với Lan chưa?',
      },
      {
        requireFlags: ['initiative_study_group'],
        text: 'Sáng kiến lập nhóm học của em rất đáng khích lệ. Nhớ là nhóm học chứ đừng biến thành nhóm họp ăn vặt suốt hai tiếng nhé — nếu cần phòng tự học thì cứ nhắn cô.',
      },
      {
        requireFlags: ['advisor_connected'],
        text: 'Cô rất vui khi thấy em giữ nhịp học tập tốt. Cửa phòng cố vấn luôn mở — không cần đợi tới sát ngày thi mới ghé thăm cô đâu.',
      },
      {
        requireFlags: ['huong_declined_help'],
        text: 'Em cứ thoải mái làm quen môi trường mới nhé. Khi nào thấy cần người lắng nghe hoặc tư vấn, cứ ghé tìm cô — cô pha trà không tính phí.',
      },
      {
        requireFlags: ['tuan_agreed_hangout'],
        text: 'Chào Minh! Cô thấy em có vẻ đang phân vân giữa lời rủ của bạn mới và buổi học chiều nay. Đừng lo, cô chưa chấm điểm chuyên cần bằng ánh mắt đâu — em có muốn chia sẻ điều em đang nghĩ không?',
      },
    ],
    choices: [
      {
        type: 'SEEK_HELP',
        text: 'Dạ cô ơi, em mới xa nhà nên sợ bị lạc lõng nếu từ chối lời rủ của bạn. Em nên làm sao ạ?',
        next: 'huong_help',
        setFlags: ['met_co_huong', 'asked_advisor_help'],
        effects: { study: 6, safety: 10, health: 5, relationship: 4 },
      },
      {
        type: 'AGREE',
        text: 'Dạ em cảm ơn cô. Em sẽ theo sát lịch học tuần đầu — hứa không "lạc" sang quán net ạ.',
        next: 'huong_agree',
        setFlags: ['met_co_huong', 'advisor_connected'],
        effects: { study: 6, safety: 6 },
      },
      {
        type: 'PROPOSE_ALTERNATIVE',
        text: 'Em định rủ các bạn lập nhóm học cùng sau giờ để vừa có bạn vừa khỏi ngủ gật trong thư viện ạ.',
        next: 'huong_alternative',
        setFlags: ['met_co_huong', 'advisor_connected', 'initiative_study_group'],
        effects: { study: 8, relationship: 8, safety: 5 },
      },
      {
        type: 'REFUSE',
        text: 'Dạ em thấy mình vẫn ổn, em chưa cần tư vấn thêm lúc này đâu cô.',
        next: 'huong_refuse',
        setFlags: ['met_co_huong', 'huong_declined_help'],
        effects: { safety: -1 },
      },
      {
        type: 'LEAVE',
        text: 'Dạ em xin phép đi dạo thêm một vòng cho thuộc tên tòa nhà rồi quay lại ạ.',
        next: null,
        setFlags: ['met_co_huong'],
      },
    ],
  },
  huong_help: {
    id: 'huong_help',
    speaker: 'co_huong',
    text: 'Cô rất vui vì em dám nói thật. Một tình bạn bền vững sẽ tôn trọng giới hạn của em. Khi chưa sẵn sàng, em có thể từ chối khéo hoặc đề xuất một hoạt động an toàn hơn. Nếu gặp chuyện về tiền bạc, học vụ hay áp lực bạn bè, đừng giữ một mình nhé.',
    next: 'huong_help_reply',
  },
  huong_help_reply: {
    id: 'huong_help_reply',
    speaker: 'minh',
    text: 'Dạ em nhẹ nhõm hơn nhiều rồi ạ. Em cảm ơn cô đã lắng nghe em.',
    next: null,
  },
  huong_agree: {
    id: 'huong_agree',
    speaker: 'co_huong',
    text: 'Tốt lắm Minh. Ai cũng có lúc vấp váp trong năm nhất — cô từng thấy sinh viên đi nhầm phòng suốt cả tuần rồi vẫn tốt nghiệp loại giỏi đấy. Điều quan trọng là em giữ quyền chủ động trước lựa chọn của mình.',
    next: null,
  },
  huong_alternative: {
    id: 'huong_alternative',
    speaker: 'co_huong',
    text: 'Một sáng kiến rất trưởng thành đấy. Có bạn học cùng vừa đỡ buồn ngủ vừa có chỗ dựa tử tế cho cả bốn năm đại học.',
    next: null,
  },
  huong_refuse: {
    id: 'huong_refuse',
    speaker: 'co_huong',
    text: 'Được rồi, em cứ tự tin trải nghiệm nhé. Nhớ là khi nào tự xoay hết nổi thì tìm sự giúp đỡ luôn nhanh hơn ngồi đoán mò.',
    next: null,
  },
});
