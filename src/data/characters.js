// 10 nhân vật ngẫu nhiên dễ thương, mang tính Việt Nam
// Mỗi nhân vật có emoji đại diện, tên, màu chủ đạo và mô tả ngắn

export const CHARACTERS = [
  {
    id: 'non_la',
    name: 'Cô Ba Nón Lá',
    emoji: '👒',
    color: '#f2c94c',
    desc: 'Mảnh ruộng nào cũng quen, vốn dân buôn lúa gạo.',
  },
  {
    id: 'ca_phe',
    name: 'Anh Tư Cà Phê',
    emoji: '☕',
    color: '#8d5b3d',
    desc: 'Tỉnh như sáo, đầu tư chắc tay nhờ caffeine.',
  },
  {
    id: 'ao_dai',
    name: 'Chị Sáu Áo Dài',
    emoji: '👗',
    color: '#d96fa3',
    desc: 'Duyên dáng mà sắc sảo, mặc cả không ai bằng.',
  },
  {
    id: 'xe_om',
    name: 'Chú Bảy Xe Ôm',
    emoji: '🛵',
    color: '#2c5d8f',
    desc: 'Rảo khắp 63 tỉnh thành, thông thuộc từng con hẻm.',
  },
  {
    id: 'banh_mi',
    name: 'Bé Út Bánh Mì',
    emoji: '🥖',
    color: '#e0483e',
    desc: 'Nhỏ tuổi nhưng máu liều, đầu tư bất động sản từ năm 10 tuổi.',
  },
  {
    id: 'trong_dong',
    name: 'Ông Hai Trống Đồng',
    emoji: '🥁',
    color: '#27ae60',
    desc: 'Cao niên, từng trải, mỗi nước đi đều có ý đồ sâu xa.',
  },
  {
    id: 'sen_hong',
    name: 'Nàng Sen Hồng Đồng Tháp',
    emoji: '🌸',
    color: '#f0a04b',
    desc: 'Nhẹ nhàng như hoa nhưng tính toán cực kỳ chuẩn.',
  },
  {
    id: 'trong_com',
    name: 'Bác Năm Trống Cơm',
    emoji: '🪘',
    color: '#a8d8ea',
    desc: 'Vui tính, hay hò hét cổ vũ, nhưng giàu nứt vách.',
  },
  {
    id: 'dragon_fruit',
    name: 'Cậu Tám Thanh Long',
    emoji: '🐉',
    color: '#e0483e',
    desc: 'Tinh thần rồng lửa, máu ăn thua không ai cản được.',
  },
  {
    id: 'non_quai_thao',
    name: 'Dì Chín Quai Thao',
    emoji: '🎎',
    color: '#2c5d8f',
    desc: 'Phong cách quan họ, mềm mỏng mà thâm sâu trong giao dịch.',
  },
];

export function getRandomCharacters(count) {
  const shuffled = [...CHARACTERS].sort(() => Math.random() - 0.5);
  return shuffled.slice(0, count);
}

export const PLAYER_TOKEN_COLORS = ['#e0483e', '#2c5d8f', '#27ae60', '#f2c94c'];
