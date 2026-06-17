// Dữ liệu bàn cờ Cờ Tỷ Phú phiên bản Việt Nam — 40 ô, theo thứ tự ngược chiều kim đồng hồ
// bắt đầu từ ô GO ở góc dưới phải, đi lên... thực tế ta render theo index 0-39 quanh viền.

export const GROUP_COLORS = {
  nau: '#8d5b3d',
  xanhduong_nhat: '#a8d8ea',
  hong: '#d96fa3',
  cam: '#f0a04b',
  do: '#e0483e',
  vang: '#f2c94c',
  xanhla: '#27ae60',
  xanhduong_dam: '#2c5d8f',
};

export const GROUP_NAMES = {
  nau: 'Nâu',
  xanhduong_nhat: 'Xanh dương nhạt',
  hong: 'Hồng',
  cam: 'Cam',
  do: 'Đỏ',
  vang: 'Vàng',
  xanhla: 'Xanh lá',
  xanhduong_dam: 'Xanh dương đậm',
};

// price: giá mua | rent: [thuê đất trống, 1 nhà, 2 nhà, 3 nhà, 4 nhà, khách sạn]
// houseCost: giá xây 1 nhà / khách sạn

const land = (name, group, price, rent, houseCost) => ({
  type: 'land',
  name,
  group,
  price,
  rent,
  houseCost,
});

const station = (name, price) => ({
  type: 'station',
  name,
  price,
  rentByCount: [25, 50, 100, 200],
});

const company = (name, price) => ({
  type: 'company',
  name,
  price,
  multiplier: [4, 10], // tiền thuê = số xúc xắc * multiplier[stations owned-1]
});

export const BOARD = [
  // 0
  { type: 'go', name: 'Vạch xuất phát' },
  // 1
  land('Cà Mau', 'nau', 60, [2, 10, 30, 90, 160, 250], 50),
  // 2
  { type: 'chest', name: 'Khế ước' },
  // 3
  land('Bạc Liêu', 'nau', 60, [4, 20, 60, 180, 320, 450], 50),
  // 4
  { type: 'tax', name: 'Thuế thu nhập', amount: 200 },
  // 5
  station('Bến xe Miền Tây', 200),
  // 6
  land('Sóc Trăng', 'xanhduong_nhat', 100, [6, 30, 90, 270, 400, 550], 50),
  // 7
  { type: 'chance', name: 'Cơ hội' },
  // 8
  land('Trà Vinh', 'xanhduong_nhat', 100, [6, 30, 90, 270, 400, 550], 50),
  // 9
  land('Vĩnh Long', 'xanhduong_nhat', 120, [8, 40, 100, 300, 450, 600], 50),
  // 10
  { type: 'jail', name: 'Nhà tù' },
  // 11
  land('Cần Thơ', 'hong', 140, [10, 50, 150, 450, 625, 750], 100),
  // 12
  company('Công ty Điện lực', 150),
  // 13
  land('Hậu Giang', 'hong', 140, [10, 50, 150, 450, 625, 750], 100),
  // 14
  land('Kiên Giang', 'hong', 160, [12, 60, 180, 500, 700, 900], 100),
  // 15
  station('Bến xe Miền Đông', 200),
  // 16
  land('An Giang', 'cam', 180, [14, 70, 200, 550, 750, 950], 100),
  // 17
  { type: 'chest', name: 'Khế ước' },
  // 18
  land('Đồng Tháp', 'cam', 180, [14, 70, 200, 550, 750, 950], 100),
  // 19
  land('Long An', 'cam', 200, [16, 80, 220, 600, 800, 1000], 100),
  // 20
  { type: 'free_parking', name: 'Công viên' },
  // 21
  land('Tây Ninh', 'do', 220, [18, 90, 250, 700, 875, 1050], 150),
  // 22
  { type: 'chance', name: 'Cơ hội' },
  // 23
  land('Bình Phước', 'do', 220, [18, 90, 250, 700, 875, 1050], 150),
  // 24
  land('Bình Dương', 'do', 240, [20, 100, 300, 750, 925, 1100], 150),
  // 25
  station('Sân bay Tân Sơn Nhất', 200),
  // 26
  land('Đồng Nai', 'vang', 260, [22, 110, 330, 800, 975, 1150], 150),
  // 27
  land('Bà Rịa - Vũng Tàu', 'vang', 260, [22, 110, 330, 800, 975, 1150], 150),
  // 28
  company('Công ty Cấp nước', 150),
  // 29
  land('Bình Thuận', 'vang', 280, [24, 120, 360, 850, 1025, 1200], 150),
  // 30
  { type: 'go_to_jail', name: 'Đi đến nhà tù' },
  // 31
  land('Lâm Đồng', 'xanhla', 300, [26, 130, 390, 900, 1100, 1275], 200),
  // 32
  land('Khánh Hòa', 'xanhla', 300, [26, 130, 390, 900, 1100, 1275], 200),
  // 33
  { type: 'chest', name: 'Khế ước' },
  // 34
  land('Đà Nẵng', 'xanhla', 320, [28, 150, 450, 1000, 1200, 1400], 200),
  // 35
  station('Sân bay Nội Bài', 200),
  // 36
  { type: 'chance', name: 'Cơ hội' },
  // 37
  land('Hải Phòng', 'xanhduong_dam', 350, [35, 175, 500, 1100, 1300, 1500], 200),
  // 38
  { type: 'super_tax', name: 'Thuế tài sản', amount: 100 },
  // 39
  land('Hà Nội', 'xanhduong_dam', 400, [50, 200, 600, 1400, 1700, 2000], 200),
];

export const CHANCE_CARDS = [
  { text: 'Bạn trúng vé số! Nhận 200.000đ.', action: (s) => ({ money: s.money + 200 }) },
  { text: 'Đi du lịch Đà Lạt, tốn phí. Trả 100.000đ.', action: (s) => ({ money: s.money - 100 }) },
  { text: 'Tiến tới ô Xuất phát, nhận thêm 200.000đ.', action: (s, helpers) => helpers.moveTo(0) },
  { text: 'Bạn được vinh danh "Công dân tốt", nhận 100.000đ.', action: (s) => ({ money: s.money + 100 }) },
  { text: 'Sửa nhà, mỗi căn nhà tốn 25.000đ, khách sạn 100.000đ.', action: (s, helpers) => helpers.payPerBuilding(25, 100) },
  { text: 'Lùi lại 3 ô.', action: (s, helpers) => helpers.moveRelative(-3) },
  { text: 'Đi đến Hà Nội ngay lập tức.', action: (s, helpers) => helpers.moveTo(39) },
  { text: 'Bị phạt vi phạm giao thông, trả 150.000đ.', action: (s) => ({ money: s.money - 150 }) },
  { text: 'Ngân hàng trả cổ tức 50.000đ.', action: (s) => ({ money: s.money + 50 }) },
  { text: 'Đi đến nhà tù ngay lập tức.', action: (s, helpers) => helpers.sendToJail() },
  { text: 'Tiến đến bến xe gần nhất.', action: (s, helpers) => helpers.moveToNearestStation() },
  { text: 'Bạn được thừa kế, nhận 150.000đ.', action: (s) => ({ money: s.money + 150 }) },
  { text: 'Thẻ "Ra tù miễn phí" - giữ lại đến khi cần.', action: (s) => ({ getOutOfJailCards: (s.getOutOfJailCards || 0) + 1 }) },
  { text: 'Tiến đến Cà Mau.', action: (s, helpers) => helpers.moveTo(1) },
];

export const CHEST_CARDS = [
  { text: 'Quỹ phúc lợi xã hội chia cho bạn 100.000đ.', action: (s) => ({ money: s.money + 100 }) },
  { text: 'Bạn phải đóng học phí, trả 50.000đ.', action: (s) => ({ money: s.money - 50 }) },
  { text: 'Bán nông sản được lãi, nhận 80.000đ.', action: (s) => ({ money: s.money + 80 }) },
  { text: 'Đóng phí bảo trì đường bộ 75.000đ.', action: (s) => ({ money: s.money - 75 }) },
  { text: 'Sinh nhật vui vẻ, mỗi người chơi khác chúc mừng bạn 20.000đ.', action: (s, helpers) => helpers.collectFromAll(20) },
  { text: 'Tiến tới ô Xuất phát, nhận thêm 200.000đ.', action: (s, helpers) => helpers.moveTo(0) },
  { text: 'Trúng giải viết bài hay nhất, nhận 50.000đ.', action: (s) => ({ money: s.money + 50 }) },
  { text: 'Đi khám bệnh, trả 40.000đ.', action: (s) => ({ money: s.money - 40 }) },
  { text: 'Bạn được hoàn thuế 20.000đ.', action: (s) => ({ money: s.money + 20 }) },
  { text: 'Thẻ "Ra tù miễn phí" - giữ lại đến khi cần.', action: (s) => ({ getOutOfJailCards: (s.getOutOfJailCards || 0) + 1 }) },
  { text: 'Đóng tiền từ thiện 100.000đ.', action: (s) => ({ money: s.money - 100 }) },
  { text: 'Lùi lại 2 ô.', action: (s, helpers) => helpers.moveRelative(-2) },
  { text: 'Trúng số độc đắc, nhận 500.000đ.', action: (s) => ({ money: s.money + 500 }) },
  { text: 'Đi đến nhà tù ngay lập tức.', action: (s, helpers) => helpers.sendToJail() },
];

export const STARTING_MONEY = 1500; // x1000 đ
export const SALARY_PASS_GO = 200;
export const JAIL_FINE = 50;
export const TOTAL_TILES = BOARD.length;
