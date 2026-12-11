# Portfolio — Dương Tấn Nam (`dnam2810`)

Website cá nhân xây dựng bằng **Next.js 16 (App Router + Cache Components)**, **Supabase** và **Vercel**, bao gồm mục **Trò chơi PowerPoint tương tác** chạy trực tiếp gói HTML5 xuất từ iSpring trên trình duyệt ở tỷ lệ 16:9.

## Khởi chạy local

1. Sao chép `.env.example` thành `.env.local` và điền thông tin Supabase project.
2. Chạy migration SQL trong `supabase/migrations/20261211_powerpoint_games.sql` trên Supabase SQL Editor.
3. Chạy dev server:

```bash
npm install
npm run dev
```

## Upload trò chơi PowerPoint (iSpring HTML5)

Đặt `anhnen.webp` (ảnh bìa 16:9) và `thongtin.json` (tùy chọn, xem mẫu ở `scripts/thongtin.example.json`) cạnh `index.html` / `story.html`, rồi chạy:

```bash
# Kiểm tra trước (không upload)
npm run upload:game -- --slug ten-game --source "./duong-dan/ten-game.zip" --dry-run

# Upload trọn gói lên Supabase Storage + cập nhật DB + tự dọn version cũ
npm run upload:game -- --slug ten-game --source "./duong-dan/ten-game.zip"

# Chỉ cập nhật ảnh bìa hoặc metadata (không upload lại gói game)
npm run upload:game -- --slug ten-game --cover "./duong-dan/anhnen.webp"
npm run upload:game -- --slug ten-game --meta "./duong-dan/thongtin.json"
```
