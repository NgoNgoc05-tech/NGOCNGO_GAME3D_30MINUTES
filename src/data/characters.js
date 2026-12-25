export const CHOICE_TYPES = Object.freeze({
  AGREE: {
    id: 'AGREE',
    label: 'Đồng ý',
    color: '#d99a4e',
  },
  REFUSE: {
    id: 'REFUSE',
    label: 'Từ chối',
    color: '#d46a6a',
  },
  SEEK_HELP: {
    id: 'SEEK_HELP',
    label: 'Tìm sự giúp đỡ',
    color: '#5cc7a7',
  },
  PROPOSE_ALTERNATIVE: {
    id: 'PROPOSE_ALTERNATIVE',
    label: 'Đề xuất khác',
    color: '#6ca6e0',
  },
  LEAVE: {
    id: 'LEAVE',
    label: 'Rời khỏi',
    color: '#9aa7b8',
  },
});

export const STAT_LABELS = Object.freeze({
  study: 'Học tập',
  finance: 'Tài chính',
  health: 'Sức khỏe',
  relationship: 'Quan hệ',
  safety: 'An toàn',
});

export const CHARACTERS = Object.freeze({
  minh: {
    id: 'minh',
    name: 'Minh',
    role: 'Sinh viên năm nhất',
    accentColor: '#5ea0e6',
  },
  tuan: {
    id: 'tuan',
    name: 'Tuấn',
    role: 'Bạn quen trong trường',
    accentColor: '#de7854',
    spawn: { x: 3.6, y: 0.14, z: 2.0 },
    facingYaw: -0.55,
    appearance: {
      skinColor: 0xeab990,
      hairColor: 0x24201f,
      outerColor: 0xb84a39,
      innerColor: 0x232933,
      pantsColor: 0x2f3540,
      shoeColor: 0xd9dde3,
      hairStyle: 'spiky',
      accessory: 'none',
    },
  },
  lan: {
    id: 'lan',
    name: 'Lan',
    role: 'Bạn cùng lớp',
    accentColor: '#5cc7a7',
    spawn: { x: -3.5, y: 0.14, z: -2.8 },
    facingYaw: 0.72,
    appearance: {
      skinColor: 0xf5ccb0,
      hairColor: 0x2b201c,
      outerColor: 0x3b8c79,
      innerColor: 0xf7f3eb,
      pantsColor: 0x35465c,
      shoeColor: 0xf0ece4,
      hairStyle: 'long',
      accessory: 'notebook',
    },
  },
  co_huong: {
    id: 'co_huong',
    name: 'Cô Hương',
    role: 'Cố vấn sinh viên',
    accentColor: '#b388c9',
    spawn: { x: 2.0, y: 0.14, z: -10.8 },
    facingYaw: -0.25,
    appearance: {
      skinColor: 0xf2c5a2,
      hairColor: 0x221b18,
      outerColor: 0x7d5d8c,
      innerColor: 0xf2e9dc,
      pantsColor: 0x2e2f38,
      shoeColor: 0x3c3430,
      hairStyle: 'bun',
      accessory: 'glasses',
    },
  },
});
