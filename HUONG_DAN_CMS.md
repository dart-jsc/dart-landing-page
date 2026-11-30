# Hướng dẫn CMS — sửa nội dung không cần code

> Kết quả sau khi setup: các bạn non-code mở **godart.vn/admin**, đăng nhập bằng email,
> bấm vào chữ để sửa, bấm **Đăng lên trang** → ~1 phút sau web tự cập nhật. Thiết kế không thể bị phá
> vì layout nằm trong template, người sửa chỉ chạm được vào phần chữ.

## Trang này vận hành thế nào (đọc 1 phút)

```
content/site.json  ←  toàn bộ CHỮ trên trang (người non-code sửa qua /admin)
template.html      ←  KHUNG THIẾT KẾ (chỉ Tân/dev đụng vào)
build.js           →  ráp 2 thứ trên thành dist/index.html (Netlify tự chạy)
admin/             →  trang quản trị Decap CMS tại godart.vn/admin
```

Khi ai đó bấm Publish trên /admin: CMS ghi thay đổi vào `content/site.json` trên GitHub
→ Netlify thấy repo thay đổi → tự chạy `node build.js` → đưa bản mới lên godart.vn.

⚠️ **Quan trọng:** sau khi chuyển sang mô hình này, KHÔNG kéo-thả thư mục lên Netlify nữa
(sẽ đè mất bản do CMS build). Mọi thay đổi đi qua git hoặc /admin.

---

## Setup một lần (~30 phút, cần Tân hỗ trợ phần GitHub)

### 1. Đưa code lên GitHub

1. Tạo repo **private** trên GitHub, ví dụ `dart-jsc/godart-landing`.
2. Thư mục `05_Ky_Thuat/landing-page` đã được `git init` sẵn kèm commit đầu tiên — chỉ cần:
   ```
   cd F:\GODART\05_Ky_Thuat\landing-page
   git remote add origin https://github.com/dart-jsc/godart-landing.git
   git push -u origin main
   ```

### 2. Chuyển Netlify từ kéo-thả sang build từ GitHub

1. Netlify → site hiện tại → **Site configuration → Build & deploy → Link repository**.
2. Chọn GitHub → chọn repo `godart-landing` → branch `main`.
3. Build command và publish directory Netlify tự đọc từ `netlify.toml` (`node build.js` / `dist`) — không phải điền gì.
4. Deploy đầu tiên chạy xong → mở godart.vn kiểm tra trang vẫn y nguyên.

### 3. Bật đăng nhập email với DecapBridge (miễn phí)

1. Đăng ký tại **https://decapbridge.com** (Free forever: 3 site, 10 người sửa).
2. Tạo **Site** mới → nối với repo GitHub `godart-landing` theo hướng dẫn của họ.
3. DecapBridge sinh sẵn một khối cấu hình `backend:` → copy **đè lên khối backend placeholder**
   trong file `lib/decap.js` (khối có ghi chú ⚠️ ở đầu file) → commit & push (hoặc nhờ Tân).
4. Trong DecapBridge, bấm **Invite** và nhập email từng người cần quyền sửa nội dung.
   Họ nhận email mời → đặt mật khẩu → xong.

### 4. Kiểm tra

- Mở **godart.vn/admin** → đăng nhập bằng email vừa mời.
- Sửa thử một chữ (vd dòng badge ở Hero) → **Publish**.
- Chờ ~1 phút → F5 godart.vn → thấy chữ mới. Vào Sheet kiểm tra form vẫn chạy.

---

## Dành cho người sửa nội dung (gửi các bạn non-code)

1. Vào **godart.vn/admin**, bấm Đăng nhập, dùng email được mời. Muốn ngó trước thì bấm "Xem thử, không cần đăng nhập".
2. Vào **Sửa trang**, bấm thẳng vào chữ ở khung xem trước (hoặc gõ vào ô Tìm chữ trên trang), ô sửa tự mở ra. Gõ tới đâu trang xem trước đổi tới đó.
3. Bấm **Đăng lên trang**, xem lại danh sách cũ/mới, bấm **Đăng**. Khoảng 1 phút sau godart.vn đổi, Studio tự báo.

| Muốn làm gì | Làm thế nào |
|---|---|
| Ẩn/hiện một mục | Mở mục, gạt nút Hiện trên trang |
| Thêm, xoá, nhân bản, đổi chỗ thẻ | Nút Thêm ở cuối danh sách; mở thẻ để nhân bản, xoá; kéo chấm hoặc bấm Sắp xếp để đổi chỗ |
| Lỡ tay, chưa đăng | Mũi tên Hoàn tác, hoặc Ctrl + Z |
| Lỡ tay, đã đăng | Lịch sử → Xem → Khôi phục vào bản nháp → đăng lại |
| Thông báo ngắn trên đầu trang | Sửa trang → Thanh thông báo, có hẹn ngày tự ẩn |
| Viết bài blog | Blog → Bài viết → Viết bài mới (xem HUONG_DAN_SEO.md) |
| Gắn Google Analytics, Search Console, chuyển hướng 301 | Cài đặt (xem HUONG_DAN_SEO.md) |
| Đổi ảnh khi gửi link Zalo, Facebook | Cài đặt → Google và ảnh chia sẻ |

- Bản nháp tự lưu trên máy đang dùng, tắt máy mở lại vẫn còn. Chỉ nên mở Studio ở một tab.
- Nội dung sai (trống, quá dài, link hỏng, lương ngược) bị chặn ngay trong Studio, không lên được trang.
- Hai người cùng sửa: khác chỗ thì tự gộp, trùng chỗ thì Studio hỏi giữ bản nào.
- Câu xin phép trong form (ô tick bắt buộc) không sửa trong Studio vì liên quan pháp lý.

## Dành cho dev (Tân)

```
lib/schema.js   bản đồ các ô sửa + luật kiểm lỗi (Studio, build và CMS dự phòng dùng chung)
lib/render.js   ráp nội dung vào khung (Netlify và khung xem trước dùng chung)
lib/decap.js    tự sinh cấu hình CMS dự phòng
admin/          GoDart Studio (không thư viện ngoài)
admin-du-phong/ Decap CMS cũ, dùng khi Studio trục trặc
static/xem-truoc.html  khung xem trước, chạy trong hộp cát
```

- Thêm ô mới: khai trong `lib/schema.js`, thêm vào `content/site.json`, đặt token trong `template.html`.
- Studio đăng nhập bằng DecapBridge (PKCE), ghi qua git-gateway: blobs → trees → commits → refs (không force). Phiên chỉ nằm trong sessionStorage của tab.
- Mục có thể ẩn được bọc bằng `<!--s:ten-->…<!--/s:ten-->` trong template.
- `version.json` chứa mã băm của nội dung; Studio đọc nó để biết bản mới đã lên.
- Header bảo vệ `/admin` (CSP) nằm trong `netlify.toml`. Đổi URL Apps Script hay máy chủ đăng nhập thì sửa cả ở đó.
- Build lỗi thì Netlify giữ bản cũ; lỗi ghi rõ tên ô.

## Sự cố thường gặp

| Hiện tượng | Xử lý |
|---|---|
| /admin báo "Chưa mở được" | Đọc dòng lỗi bên dưới, bấm Thử lại. Cần sửa gấp thì dùng godart.vn/admin-du-phong. |
| Đăng nhập /admin báo sai — dù đúng mật khẩu | Khối `backend:` trong lib/decap.js hoặc địa chỉ AUTH trong admin/studio.js không khớp DecapBridge, hoặc người đó chưa được Invite trong DecapBridge. |
| Publish rồi mà web không đổi | Xem tab Deploys trên Netlify: nếu build đỏ, đọc log — thường là token thiếu nội dung (xoá trắng một ô bắt buộc). Sửa lại ô đó và Publish lại. |
| Web hiện bản cũ sau khi Publish | Chờ đủ 1–2 phút cho build xong; kiểm tra Deploys có bản mới "Published". |
