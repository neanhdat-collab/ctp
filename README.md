# Cờ Tỷ Phú Việt Nam 🎲🇻🇳

Web game Cờ Tỷ Phú (Monopoly) phiên bản Việt Nam — bàn cờ 40 ô theo các tỉnh thành Việt Nam, 10 nhân vật ngẫu nhiên dễ thương, hoạt ảnh tung xúc xắc, đầy đủ luật chơi cơ bản: mua đất, thu tiền thuê, xây nhà/khách sạn, thẻ Cơ hội / Khế ước, đi tù, phá sản và thắng cuộc.

## Chạy thử ở máy local

Yêu cầu: Node.js 18+ (khuyến nghị Node 20+).

```bash
npm install
npm run dev
```

Mở trình duyệt tại địa chỉ hiển thị trong terminal (mặc định `http://localhost:5173`).

## Build production

```bash
npm run build
npm run preview   # xem thử bản build production
```

File build nằm trong thư mục `dist/`.

## Deploy lên Vercel

### Cách 1 — qua Vercel CLI (nhanh nhất)

```bash
npm install -g vercel
vercel login
vercel --prod
```

Làm theo hướng dẫn trên terminal (chọn project mới, giữ cấu hình mặc định Vite mà Vercel tự nhận diện).

### Cách 2 — qua giao diện web Vercel

1. Đẩy code lên một repo GitHub/GitLab/Bitbucket.
2. Vào https://vercel.com/new, chọn "Import Project", chọn repo vừa đẩy lên.
3. Vercel tự nhận diện đây là project Vite — giữ nguyên cấu hình mặc định:
   - Build Command: `npm run build`
   - Output Directory: `dist`
4. Nhấn **Deploy**.

File `vercel.json` trong project đã cấu hình rewrite về `index.html` để tránh lỗi 404 khi refresh trang (phòng trường hợp sau này thêm route).

## Luật chơi (rút gọn)

- Mỗi người chơi bắt đầu với 1.500 (x1.000đ), random 1 trong 10 nhân vật.
- Lượt chơi: tung xúc xắc → di chuyển → xử lý ô (mua đất / trả tiền thuê / rút thẻ / nộp thuế...).
- Ra đôi (hai xúc xắc bằng nhau) được đi thêm 1 lượt; ra đôi 3 lần liên tiếp bị tống vào tù.
- Sở hữu đủ tất cả ô cùng nhóm màu mới được xây nhà (tối đa 4 nhà, sau đó lên khách sạn).
- Đang ở tù: nộp phạt 50, dùng thẻ "Ra tù miễn phí", hoặc đợi đổ ra đôi / ngồi đủ 3 lượt.
- Hết tiền (số dư âm) → phá sản, toàn bộ đất trả lại ngân hàng, bị loại khỏi game.
- Chỉ còn 1 người chơi chưa phá sản → người đó thắng.

## Cấu trúc project

```
src/
  data/
    board.js         // dữ liệu 40 ô bàn cờ + thẻ Cơ hội/Khế ước
    characters.js     // 10 nhân vật ngẫu nhiên
  game/
    engine.js          // toàn bộ logic luật chơi (state machine thuần JS)
  components/
    Board.jsx          // bàn cờ 40 ô
    Dice.jsx            // xúc xắc có hoạt ảnh tung
    PlayerPanel.jsx     // panel thông tin người chơi
    GameLog.jsx         // nhật ký sự kiện
    Modal.jsx           // modal mua đất / xây nhà
    SetupScreen.jsx     // màn hình thiết lập trận đấu
  App.jsx               // điều phối toàn bộ luồng chơi
```

## Tuỳ biến thêm

- Muốn đổi giá đất / tên tỉnh thành: sửa `src/data/board.js`.
- Muốn thêm/đổi nhân vật: sửa `src/data/characters.js` (mảng `CHARACTERS`, mỗi nhân vật có `emoji`, `color`, `name`, `desc`).
- Muốn đổi màu chủ đề: sửa biến CSS trong `src/index.css` (phần `:root`).

Chúc bạn chơi vui và sớm trở thành... tỷ phú! 💰
