# Module Quote truyền cảm hứng 9h sáng

Bot gửi 1 câu trích dẫn truyền cảm hứng qua DM lúc **9:00 sáng mỗi ngày** (cả tuần) cho những ai đã đăng ký, chạy chung process với bot qua ổ cắm `modules/` (xem `modules/index.js`).

## Nguồn quote & Chuẩn dịch thuật

1. **Ưu tiên gọi AGY API theo Batch 14 câu (`agy-quote.js`)**:
   - Dùng `AGY_API_URL` + `AGY_API_KEY` trong `.env` với model mặc định `gemini-4-hydrogen-low` (`AGY_QUOTE_MODEL` để đổi).
   - Mỗi lần gọi nạp **1 mẻ 14 câu** (10 ngày làm việc + 4 ngày nghỉ cuối tuần): chia **7 câu vào hàng đợi tuần (`aiQueue`)** và **7 câu lưu vào kho dự trữ AI (`aiVault`)** trong `data/quote/state.json`.
   - Các sáng 9:00 lấy câu trực tiếp từ `aiQueue` và gửi tức thì (<0.3s); chỉ khi hết hàng đợi mới gọi lại API nạp mẻ mới. Nếu API lỗi sẽ ưu tiên lấy từ `aiVault` trước khi fallback về kho tĩnh.
   - `BATCH_SYSTEM_PROMPT` giữ tĩnh cố định (tái sử dụng 1 agent trên `server-agy-api`), yêu cầu trích dẫn xác thực 100%, dịch thoát ý chuẩn văn học sang tiếng Việt và giữ nguyên bản tiếng Anh để đối chiếu.
2. **Kho dự phòng song ngữ (`quotes.js`)**:
   - Gồm **135 câu** biên tập sẵn (95 câu ngày làm việc + 40 câu ngày nghỉ cuối tuần).
   - Khi AGY API chưa cấu hình, timeout, hết quota hoặc lỗi mạng và `aiVault` đã hết, bot tự động fallback về kho dự phòng theo cơ chế xoay vòng không trùng lặp.

## Giao diện Poster nghệ thuật (`poster/`)

- Mỗi sáng 9:00, bot vẽ **1 ảnh PNG poster khổ dọc mobile (1080×1350)** trong tiến trình con (`poster/worker.js` để OS thu hồi 100% RAM của `@napi-rs/canvas`), giữ sạch không ghi tên riêng người nhận để dễ lưu/share. Nếu vẽ lỗi sẽ tự fallback về thẻ chữ.
- **6 layout xoay vòng tự động theo ngày:**
  - Theme `tet` (bật bằng `/poster-theme`, dùng chung với poster báo cơm): hoa đào / mai, bánh chưng, quất, đếm ngược tới Tết, ngày âm lịch. Trang trí ở `poster/tet.js`; hình minh họa chỉ vẽ khi câu còn chừa chỗ. Xem thử: `/quote-test theme:Tết Nguyên Đán`.
  - Ngày làm việc: `editorial` (Trang sách cổ điển), `monolith` (Khắc kỷ đêm trầm), `gazette` (Nhật báo 09:00), `swiss` (Thẻ lưu trữ Swiss).
  - Ngày nghỉ cuối tuần: `postcard` (Bưu thiếp cuối tuần), `botanical` (Nắng sớm chữa lành).
- **6 bảng màu Mood do AI chọn theo nội dung câu:** `sunrise`, `stoic`, `forest`, `ocean`, `coffee`, `terracotta` kèm `symbol` emoji Twemoji SVG.

## Luồng

1. **Đăng ký:**
   - User tự gõ `/quote` để bật/tắt hoặc xem thử 1 câu ngẫu nhiên.
   - Hoặc bấm **✨ Đăng ký** trên dòng giới thiệu ở thẻ báo cơm 12h (hiển thị tối đa 3 ngày cho người chưa bật / chưa từ chối).
   - Hoặc root gửi thẻ mời bằng `/quote-moi`.
2. **Gửi tự động 9:00 sáng mỗi ngày (`TZ=Asia/Ho_Chi_Minh`):**
   - **Ngày làm việc** (`T2–T6`, hoặc `T7/CN` có bật `/lam-bu`): quote công việc (tập trung, kỷ luật, sáng tạo, bền bỉ).
   - **Ngày nghỉ cuối tuần** (`T7/CN` không làm bù): quote ngày nghỉ (nghỉ ngơi, sống chậm, chánh niệm, tái tạo năng lượng).
3. **Tương tác trên thẻ:**
   - **🤍 Tâm đắc / ❤️ Đã lưu**: lưu/bỏ lưu câu quote vào danh sách tâm đắc cá nhân.
   - **🎲 Câu khác**: mở thẻ xem thêm câu ngẫu nhiên tức thì từ kho gộp (trừ các câu đang chờ trong `aiQueue` để không lộ trước câu sáng hôm sau) và xoay ngẫu nhiên qua cả 6 layout poster.
   - **⚙️ Cài đặt**: mở nhanh thẻ `/quote`.

## Lệnh

| Lệnh | Ai | Việc |
|---|---|---|
| `/quote` | Mọi người | Thẻ cài đặt: bật / tắt, xem số câu đã nhận / đã lưu, xem 1 câu ngẫu nhiên |
| `/quote-moi nguoi` | Root | Gửi thẻ mời theo tên (có dấu / không dấu), Discord ID, hoặc `tat-ca` |
| `/quote-danh-sach` | Root | Xem ai đang bật, trạng thái AGY API, tiến độ kho dự phòng, ai đã mời / từ chối |
| `/quote-test loai` | Root | Gửi thử `ngay-lam`, `ngay-nghi` (gọi AGY API thật), hoặc `moi` vào DM root |

## Env

```
AGY_API_URL=http://117.7.0.31:4082
AGY_API_KEY=...
AGY_QUOTE_MODEL=gemini-4-hydrogen-low      # tùy chọn, mặc định gemini-4-hydrogen-low
QUOTE_ENABLED=false                        # tắt cả module (mặc định bật)
```

## Dữ liệu

`data/quote/state.json`: trạng thái đăng ký từng user, số câu đã nhận, danh sách ID tâm đắc, ngày quảng bá thẻ cơm, kho `generatedQuotes` từ AI, `recentQuotes` chống trùng lặp, và lịch sử kho dự phòng (`history`, `daily`).

## Gỡ module

Xóa thư mục `modules/quote/` hoặc đặt `QUOTE_ENABLED=false`. Nhớ bỏ dòng `/quote` trong `commands/help.js` và `modules/welcome/texts.js`.
