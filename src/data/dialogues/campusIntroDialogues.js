/**
 * Milestone 3 branching dialogue data for Tuấn, Lan, and Cô Hương.
 * Strictly follows GDD design principles:
 * - Natural, empathetic Vietnamese tone (no dry lecturing).
 * - All 5 choice types: AGREE, REFUSE, SEEK_HELP, PROPOSE_ALTERNATIVE, LEAVE.
 * - Cross-NPC storyFlags so choices visibly affect later conversations.
 * - No graphic promotion of harmful or illegal activities.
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
    text: 'Ê Minh! Mới lên thành phố học nhìn bỡ ngỡ thế. Chiều nay tiết đại cương chán lắm, nhóm mình định chuồn đi quán net gần trường chơi xả stress với làm quen anh em mới. Đi chung cho vui nhé?',
    variants: [
      {
        requireFlags: ['tuan_agreed_hangout'],
        text: 'Ôi cậu vẫn còn ở sân à? Lát tan buổi chiều nhóm tớ hẹn trước cổng nhé. Nếu đổi ý không muốn bỏ tiết thì cứ nhắn tớ sớm, đừng ngại.',
      },
      {
        requireFlags: ['tuan_proposed_cafe'],
        text: 'Vụ hẹn cà phê học bài sau giờ cậu nhắc nghe ổn phết đấy! Tớ đang rủ thêm mấy đứa trong nhóm xem ai muốn ngồi ôn cùng không.',
      },
      {
        requireFlags: ['tuan_declined_hangout'],
        text: 'Lúc nãy cậu từ chối thẳng quá làm tớ hơi bất ngờ, nhưng nghĩ lại đầu kỳ học ổn định vẫn hơn. Khi nào rảnh thì đi ăn trưa chung nhé!',
      },
      {
        requireFlags: ['asked_tuan_for_guidance'],
        text: 'Cậu thử hỏi Lan bên ghế đá hoặc Cô Hương trước sảnh Giảng đường chưa? Mới nhập học có người hướng dẫn là đỡ rối liền à.',
      },
    ],
    choices: [
      {
        type: 'AGREE',
        text: 'Ừ, đi luôn cho biết bạn biết bè. Ngồi một mình mãi cũng buồn.',
        next: 'tuan_agree',
        setFlags: ['met_tuan', 'tuan_agreed_hangout'],
        clearFlags: ['tuan_declined_hangout', 'tuan_proposed_cafe'],
        effects: { relationship: 6, study: -8, finance: -5 },
      },
      {
        type: 'REFUSE',
        text: 'Thôi Tuấn ơi, ngày đầu mình không muốn bỏ tiết đâu. Mình cần nắm lịch học trước.',
        next: 'tuan_refuse',
        setFlags: ['met_tuan', 'tuan_declined_hangout'],
        clearFlags: ['tuan_agreed_hangout', 'tuan_proposed_cafe'],
        effects: { study: 8, safety: 4, relationship: -2 },
      },
      {
        type: 'PROPOSE_ALTERNATIVE',
        text: 'Hay mình học xong tiết rồi ra quán nước gần trường ngồi nói chuyện, khỏi phải cúp học?',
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
        text: 'Mình có chút việc bên sân trường, lát nói chuyện sau nhé.',
        next: null,
        setFlags: ['met_tuan'],
      },
    ],
  },
  tuan_agree: {
    id: 'tuan_agree',
    speaker: 'tuan',
    text: 'Thế mới là bạn chứ! Nhưng nói trước nhé, buổi đầu điểm danh hơi gắt đấy, cậu tự cân đối. Nếu thấy không ổn thì cứ nói tớ, tớ cũng không ép đâu.',
    next: 'tuan_agree_reply',
  },
  tuan_agree_reply: {
    id: 'tuan_agree_reply',
    speaker: 'minh',
    text: 'Ừ, để mình ghé hỏi Lan hoặc Cô Hương về lịch điểm danh trước cho chắc.',
    next: null,
  },
  tuan_refuse: {
    id: 'tuan_refuse',
    speaker: 'tuan',
    text: 'Haizz, nghiêm túc quá ta. Thôi được, cậu lo học trước cũng tốt. Khi nào muốn đổi gió thì cứ ới tớ nhé.',
    next: null,
  },
  tuan_alternative: {
    id: 'tuan_alternative',
    speaker: 'tuan',
    text: 'À... nghe cũng hợp lý phết! Học xong vừa đỡ lo điểm danh vừa có thời gian ngồi nói chuyện thoải mái. Vậy chiều tan tiết gặp lại nhé!',
    next: null,
  },
  tuan_redirect_help: {
    id: 'tuan_redirect_help',
    speaker: 'tuan',
    text: 'À nếu chuyện học vụ với làm quen trường thì cậu hỏi Lan bên ghế đá hoặc Cô Hương ngay trước sảnh Giảng đường ấy. Hai người đó nhiệt tình lắm.',
    next: null,
  },

  // ==================== LAN ====================
  lan_entry: {
    id: 'lan_entry',
    speaker: 'lan',
    text: 'Chào Minh! Cậu tìm thấy phòng học chưa? Hôm nay là buổi đầu nên mình ghi lại sẵn lịch học và mấy CLB hay ho ở trường, cậu muốn xem chung không?',
    variants: [
      {
        requireFlags: ['shared_pressure_with_lan'],
        text: 'Mình vẫn luôn sẵn sàng nghe cậu chia sẻ. Nếu chuyện lời rủ rê làm cậu mệt, mình đi cùng cậu gặp Cô Hương nhé.',
      },
      {
        requireFlags: ['bridge_tuan_lan'],
        text: 'Cậu nhớ rủ cả Tuấn sang khu tự học sau giờ nhé. Có nhóm ôn bài lành mạnh cùng nhau sẽ vui hơn nhiều.',
      },
      {
        requireFlags: ['lan_study_buddy'],
        text: 'Nè bạn cùng nhóm! Cậu xem lại bản ghi chú mình gửi chưa? Nếu vẫn còn băn khoăn chỗ nào thì mình đi gặp Cô Hương cùng cậu nhé.',
      },
      {
        requireFlags: ['lan_declined_study'],
        text: 'Cậu cứ tự làm quen theo nhịp của mình nhé. Khi nào cần ghi chú hay muốn học nhóm thì cứ qua ghế đá gọi mình.',
      },
      {
        requireFlags: ['tuan_agreed_hangout'],
        text: 'Minh ơi, hồi nãy mình nghe thoáng cậu định đi chơi giờ học với Tuấn hả? Mình không có ý soi đâu, chỉ sợ mới ngày đầu đã vắng buổi mở màn thì hơi tiếc thôi.',
      },
      {
        requireFlags: ['tuan_proposed_cafe'],
        text: 'Ơ Minh! Tuấn vừa nhắn kể cậu rủ cả nhóm học xong mới đi cà phê. Cách đó hay ghê, vừa giữ được bạn mới vừa không bị hổng bài.',
      },
    ],
    choices: [
      {
        type: 'AGREE',
        text: 'Cảm ơn Lan nhiều! Mình đang cần xem lịch học, mình ngồi học nhóm chung nhé.',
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
        text: 'Lát nữa mình rủ cả Tuấn qua khu tự học ôn nhanh rồi uống nước cho vui, Lan thấy ổn không?',
        next: 'lan_alternative',
        setFlags: ['met_lan', 'lan_study_buddy', 'bridge_tuan_lan'],
        effects: { study: 6, relationship: 9 },
      },
      {
        type: 'REFUSE',
        text: 'Mình muốn tự xoay xở trước đã, chưa quen học chung ngay đâu.',
        next: 'lan_refuse',
        setFlags: ['met_lan', 'lan_declined_study'],
        effects: { relationship: -2 },
      },
      {
        type: 'LEAVE',
        text: 'Mình xem qua một vòng sân trường nữa rồi quay lại nhé.',
        next: null,
        setFlags: ['met_lan'],
      },
    ],
  },
  lan_agree: {
    id: 'lan_agree',
    speaker: 'lan',
    text: 'Tuyệt! Mới xa nhà ai cũng hơi choáng ngợp thôi. Có gì không hiểu về môn học hay cách sinh hoạt ở đây cứ hỏi mình nhé.',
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
    text: 'Hay quá đi chứ! Tuấn thực ra nhiệt tình lắm, chỉ hay rủ theo hứng thôi. Nếu có nhóm học lành mạnh cùng nhau thì ai cũng thoải mái hơn.',
    next: null,
  },
  lan_refuse: {
    id: 'lan_refuse',
    speaker: 'lan',
    text: 'Không sao đâu, mỗi người có nhịp làm quen riêng mà. Khi nào cần mượn vở hay trò chuyện thì cứ lại tìm mình ở đây nhé.',
    next: null,
  },

  // ==================== CÔ HƯƠNG ====================
  huong_entry: {
    id: 'huong_entry',
    speaker: 'co_huong',
    text: 'Chào em, em là Minh đúng không? Những tuần đầu bước vào đại học vừa hào hứng vừa nhiều thử thách. Em đã kịp làm quen với lịch học và các bạn chưa?',
    variants: [
      {
        requireFlags: ['asked_advisor_help'],
        text: 'Cô mừng vì em chủ động quay lại trao đổi. Em đã thử sắp xếp lại thời gian biểu hoặc trò chuyện thêm với Lan chưa?',
      },
      {
        requireFlags: ['initiative_study_group'],
        text: 'Sáng kiến lập nhóm học của em rất đáng khích lệ. Nếu cần phòng tự học hay thêm tài liệu thì cứ nhắn cô nhé.',
      },
      {
        requireFlags: ['advisor_connected'],
        text: 'Cô rất vui khi thấy em giữ nhịp học tập tốt. Cửa phòng cố vấn luôn mở bất cứ khi nào em cần hỗ trợ.',
      },
      {
        requireFlags: ['huong_declined_help'],
        text: 'Em cứ thoải mái làm quen môi trường mới nhé. Khi nào thấy cần người lắng nghe hoặc tư vấn, cứ ghé tìm cô bất cứ lúc nào.',
      },
      {
        requireFlags: ['tuan_agreed_hangout'],
        text: 'Chào Minh! Cô thấy em có vẻ đang phân vân giữa lời rủ của bạn mới và buổi học chiều nay. Em có muốn chia sẻ điều em đang nghĩ không? Cô luôn lắng nghe mà.',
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
        text: 'Dạ em cảm ơn cô. Em sẽ theo sát lịch học tuần đầu và ghé phòng cố vấn khi cần ạ.',
        next: 'huong_agree',
        setFlags: ['met_co_huong', 'advisor_connected'],
        effects: { study: 6, safety: 6 },
      },
      {
        type: 'PROPOSE_ALTERNATIVE',
        text: 'Em định rủ các bạn lập nhóm học cùng sau giờ để vừa kết nối vừa giữ nhịp học tập ạ.',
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
        text: 'Dạ em xin phép đi xem quanh trường một chút ạ.',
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
    text: 'Tốt lắm Minh. Ai cũng có lúc vấp váp trong năm nhất, điều quan trọng là em luôn giữ quyền chủ động trước lựa chọn của mình. Cửa phòng cố vấn luôn mở nhé.',
    next: null,
  },
  huong_alternative: {
    id: 'huong_alternative',
    speaker: 'co_huong',
    text: 'Đó là sáng kiến rất trưởng thành đấy! Kết nối bạn bè qua học tập và hoạt động lành mạnh sẽ giúp em có chỗ dựa tốt cho cả bốn năm đại học.',
    next: null,
  },
  huong_refuse: {
    id: 'huong_refuse',
    speaker: 'co_huong',
    text: 'Được rồi, em cứ tự tin trải nghiệm nhé. Chỉ cần nhớ rằng bất cứ lúc nào gặp khó khăn, tìm sự giúp đỡ luôn là một lựa chọn đúng đắn.',
    next: null,
  },
});
