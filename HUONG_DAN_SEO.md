# SEO GoDart: làm gì, ở đâu

Mọi việc dưới đây làm trong **GoDart Studio** (godart.vn/admin), không cần sửa code.

## Bản đồ

| Việc | Ở đâu trong Studio |
|---|---|
| Title, meta description trang chủ | Cài đặt → Google và ảnh chia sẻ → Trên Google |
| Tiêu đề, mô tả, ảnh khi gửi link (Open Graph) | Cài đặt → Google và ảnh chia sẻ → Khi gửi link |
| Google Analytics 4, Tag Manager | Cài đặt → Đo lường và Search Console |
| Xác minh Search Console | Cùng chỗ trên, dán thẻ meta Google đưa, Studio tự lấy mã |
| Chuyển hướng 301 | Cài đặt → Chuyển hướng 301 |
| Title, mô tả, ẩn khỏi Google trang quyền riêng tư | Cài đặt → Trang quyền riêng tư → Trên Google |
| Viết, sửa bài blog | Blog → Bài viết |
| Title, mô tả trang godart.vn/blog | Blog → Trang mục lục blog |
| FAQ (có dữ liệu FAQPage cho Google) | Sửa trang → Câu hỏi thường gặp |

## Blog

- Bài mới luôn là **bản nháp**. Tắt Bản nháp rồi bấm Đăng lên trang thì bài mới lên `godart.vn/blog/<đường-dẫn>/`.
- Ô **Chấm SEO** ở đầu mỗi bài kiểm tra: độ dài tiêu đề, độ dài mô tả, độ dài bài (từ 600 chữ), có tiêu đề nhỏ, có link nội bộ, alt ảnh bìa, và từ khoá chính có trong tiêu đề, mô tả, đoạn đầu, đường dẫn. Kèm xem thử kết quả trên Google.
- Mỗi bài tự có: canonical, Open Graph, dữ liệu BlogPosting và BreadcrumbList, mục lục khi có từ 3 tiêu đề nhỏ, gợi ý bài cùng chủ đề, link về form đăng ký.
- Tự cập nhật: `sitemap.xml` (có ngày đăng), `feed.xml` (RSS), link Blog trên menu và chân trang.
- **Đổi đường dẫn hoặc xoá bài đã đăng**: Studio tự thêm chuyển hướng 301, link cũ không chết.
- Ảnh bìa tự cắt về 1200 × 630 và dùng luôn làm ảnh khi chia sẻ.
- Bài bật "Ẩn khỏi Google" vẫn đọc được nhưng có noindex và không vào sitemap.

## Đo lường và cookie

- Có mã GA4 hoặc GTM thì trang hiện hộp hỏi cookie. **Chỉ khi người xem bấm Đồng ý** mới tải Google Analytics. Chân trang có link "Tuỳ chọn cookie" để đổi ý.
- Trước khi gắn mã: sửa trang quyền riêng tư (đang ghi "không đặt cookie quảng cáo hay công cụ theo dõi"). Studio nhắc nếu quên.
- Gắn GA4 bên trong Tag Manager thì để trống ô GA4, tránh đếm hai lần.

## Việc làm một lần (Long hoặc team SEO)

1. **Search Console**: xác minh bằng DNS (TXT trên Cloudflare) hoặc dán thẻ meta vào Studio. Sau đó Sitemaps → nhập `sitemap.xml` → Submit.
2. **Kiểm tra ảnh share**: dán link vào https://developers.facebook.com/tools/debug/ → Scrape Again.
3. **Kiểm tra dữ liệu có cấu trúc**: https://search.google.com/test/rich-results với trang chủ (FAQ) và một bài blog (BlogPosting).

## Kỳ vọng

- Trang chủ thắng các tìm kiếm thương hiệu ("godart", "app godart").
- Từ khoá lớn ("tìm việc làm") do các sàn lớn giữ. Blog nên nhắm cụm ít cạnh tranh, đúng thế mạnh: nhận diện tin tuyển dụng lừa đảo, lương fresher theo ngành, mẹo phỏng vấn lần đầu.
- Không nhồi từ khoá, không bịa số liệu hay lời khen. Giữ giọng GoDart (xem Studio → Trợ giúp).

## Lưu ý kỹ thuật

- Blog lưu trong `content/site.json` (mảng `blog`). Khi quá khoảng 150 bài nên tách ra file riêng.
- Khung trang blog: `blog.template.html`. Định dạng bài: `lib/render.js` (hàm `md`), chỉ nhận link bắt đầu bằng `/`, `#` hoặc `https://`.
- Chuyển hướng ghi ra `dist/_redirects` (Netlify đọc).
