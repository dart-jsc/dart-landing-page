/**
 * GoDart Studio: bản đồ nội dung. Mỗi mục có những ô nào, giới hạn ra sao.
 * Dùng chung cho trang quản trị (/admin), bước build trên Netlify và cấu hình CMS dự phòng.
 * Thêm ô mới: khai ở đây + thêm vào content/site.json + đặt token trong template.html.
 *
 * t: text | long | bool | num | percent | salary | select | strings | list | url | email | date | image
 * max: tối đa (chặn đăng) · nice: nên dưới mức này (chỉ nhắc)
 */
(function (root, make) {
  if (typeof module === 'object' && module.exports) module.exports = make(); else root.GoDartSchema = make();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  function text(k, label, o) { return Object.assign({ k: k, label: label, t: 'text', req: true, max: 120 }, o); }
  function long(k, label, o) { return Object.assign({ k: k, label: label, t: 'long', req: true, max: 400 }, o); }
  var TWO = 'Phần chữ sau dấu phẩy đầu tiên sẽ tự đổi màu.';

  var sections = [
    { id: 'thong_bao', area: 'edit', zone: 'Đầu trang', ex: 'thong_bao.text', label: 'Thanh thông báo', sel: '.notice', toggle: 'thong_bao.hien_thi', help: 'Dải chữ trên cùng của trang, dùng cho tin ngắn như mở nhóm mới hay sự kiện.', fields: [
      { k: 'thong_bao.hien_thi', label: 'Hiện thanh thông báo', t: 'bool' },
      text('thong_bao.text', 'Nội dung', { req: false, max: 140, nice: 80, reqIf: 'thong_bao.hien_thi' }),
      text('thong_bao.link_text', 'Chữ của đường link', { req: false, max: 40, hint: 'Để trống nếu không cần link.' }),
      { k: 'thong_bao.link', label: 'Link mở ra', t: 'url', hash: true, hint: 'Bắt đầu bằng https://, hoặc gõ #waitlist để nhảy tới form đăng ký.' },
      { k: 'thong_bao.den_ngay', label: 'Tự ẩn sau ngày', t: 'date', hint: 'Để trống thì hiện tới khi bạn tắt.' }
    ] },
    { id: 'header', area: 'edit', zone: 'Đầu trang', about: 'Chữ trên thanh menu', label: 'Thanh menu', sel: '.site-header', fields: [
      text('header.cta', 'Nút góc phải', { max: 18, nice: 12, hint: 'Dài quá sẽ chật trên điện thoại.' }),
      text('header.m_how', 'Mục Ba bước', { max: 22, nice: 16 }), text('header.m_safety', 'Mục An toàn', { max: 22, nice: 16 }), text('header.m_employer', 'Mục Nhà tuyển dụng', { max: 22, nice: 16 }), text('header.m_faq', 'Mục Hỏi đáp', { max: 22, nice: 16 })
    ] },
    { id: 'hero', area: 'edit', zone: 'Đầu trang', ex: ['hero.line1', 'hero.line2_cam', 'hero.line2_xanh'], label: 'Màn hình đầu', sel: '.hero-copy', help: 'Phần người xem thấy đầu tiên.', fields: [
      text('hero.badge', 'Dòng trạng thái nhỏ', { max: 50, nice: 36 }),
      text('hero.line1', 'Tiêu đề, dòng 1', { max: 22, nice: 17 }),
      text('hero.line2_cam', 'Tiêu đề dòng 2, chữ màu cam', { max: 12, nice: 8 }),
      text('hero.line2_xanh', 'Tiêu đề dòng 2, chữ màu xanh', { max: 16, nice: 11 }),
      long('hero.sub', 'Đoạn mô tả', { max: 240, nice: 170 }),
      text('hero.cta_chinh', 'Nút cam', { max: 30, nice: 24 }),
      text('hero.cta_phu', 'Link phụ cạnh nút', { max: 30 }),
      text('hero.note', 'Dòng nhỏ dưới nút', { max: 80, nice: 50 })
    ] },
    { id: 'jobs', area: 'edit', zone: 'Đầu trang', about: 'Các thẻ người xem quẹt thử', label: 'Thẻ việc để quẹt', sel: '.deck', help: 'Các thẻ mẫu ở màn hình đầu. Dùng tên công ty không có thật.', fields: [
      { k: 'jobs', label: 'Thẻ việc', t: 'list', min: 3, max: 6, one: 'thẻ', title: 'title', sub2: 'company', hint: 'Thẻ 1 phải là tin đã xác minh. Nên giữ một tin chưa xác minh để người xem thấy GoDart giữ đơn lại.',
        fresh: { company: 'Tên công ty', place: 'Quận 1', mode: 'văn phòng', title: 'Tên công việc', salary: '10 – 12 triệu ₫', match: 80, reasons: ['Cách nhà bạn 3 km', 'Nhận người mới ra trường'], verified: true, diem: 1 },
        fields: [
          text('title', 'Tên công việc', { max: 34, nice: 24 }),
          text('company', 'Công ty (không có thật)', { max: 30, nice: 22 }),
          text('place', 'Khu vực', { max: 20, nice: 14 }),
          text('mode', 'Làm ở đâu', { max: 24, nice: 18, hint: 'Ví dụ: văn phòng, 2 buổi ở nhà.' }),
          { k: 'salary', label: 'Lương mỗi tháng', t: 'salary', req: true, hint: 'Đơn vị triệu đồng, tối đa 40 vì thước lương trên thẻ dài tới 40.' },
          { k: 'verified', label: 'Tin đã xác minh', t: 'bool', redraw: true },
          { k: 'match', label: 'Độ hợp', t: 'percent', when: 'verified' },
          { k: 'diem', label: 'Đạt mấy điểm kiểm tra', t: 'num', min: 0, max: 3, unless: 'verified', hint: 'Tin chưa xác minh đạt 0 đến 3 trong 4 điểm.' },
          { k: 'reasons', label: 'Hai dòng lý do', t: 'strings', min: 1, max: 2, itemMax: 40, itemNice: 30, hint: 'Tin đã xác minh: vì sao hợp. Tin chưa xác minh: dấu hiệu đáng ngờ.' }
        ] },
      text('hero.demo_note', 'Ghi chú trên bộ thẻ', { max: 40, nice: 28, hint: 'Nên giữ chữ "minh hoạ" để người xem không hiểu nhầm là tin thật.' }),
      text('hero.done_title', 'Khi hết thẻ: tiêu đề', { max: 40, nice: 24 }),
      long('hero.done_body', 'Khi hết thẻ: mô tả', { max: 140, nice: 80 })
    ] },
    { id: 'strip', area: 'edit', zone: 'Đầu trang', about: 'Ba ý ngắn dưới màn hình đầu', label: 'Ba cam kết', sel: '.strip', hide: true, fields: [
      { k: 'strip', label: 'Cam kết', t: 'list', min: 3, max: 3, one: 'cam kết', title: 'title', fields: [text('title', 'Tiêu đề', { max: 40, nice: 30 }), long('body', 'Mô tả', { max: 120, nice: 80 })] }
    ] },
    { id: 'ticker', area: 'edit', zone: 'Đầu trang', ex: 'ticker', label: 'Dải ngành nghề', sel: '.ticker', hide: true, fields: [
      { k: 'ticker', label: 'Ngành', t: 'strings', min: 5, max: 12, itemMax: 30 }
    ] },
    { id: 'pains', area: 'edit', zone: 'Giữa trang', ex: 'pains.h2', label: 'Nỗi khổ', sel: '.pains', hide: true, fields: [
      text('pains.h2', 'Tiêu đề', { max: 60 }),
      { k: 'pains.items', label: 'Các nỗi khổ', t: 'strings', min: 3, max: 8, itemMax: 60, itemNice: 40 },
      text('pains.ket', 'Câu kết', { max: 120, nice: 70 })
    ] },
    { id: 'how', area: 'edit', zone: 'Giữa trang', ex: 'how.h2', label: 'Ba bước', sel: '.how', hide: true, fields: [
      text('how.h2', 'Tiêu đề', { max: 70, nice: 45, hint: TWO }),
      { k: 'how.steps', label: 'Các bước', t: 'list', min: 3, max: 3, one: 'bước', title: 'title', fields: [text('title', 'Tên bước', { max: 40, nice: 28 }), long('body', 'Mô tả', { max: 220, nice: 150 })] }
    ] },
    { id: 'safety', area: 'edit', zone: 'Giữa trang', ex: 'safety.h2', label: 'An toàn', sel: '.safety', hide: true, fields: [
      text('safety.h2', 'Tiêu đề', { max: 80, nice: 50, hint: TWO }),
      long('safety.sub', 'Mô tả', { max: 200, nice: 110, hint: 'Nên giữ chữ "minh hoạ".' }),
      { k: 'safety.checks', label: '4 điểm kiểm tra', t: 'strings', min: 4, max: 4, itemMax: 30, itemNice: 22 },
      { k: 'safety.cases', label: 'Các tin thử qua cổng', t: 'list', min: 2, max: 4, one: 'tin', title: 'title', sub2: 'meta', hint: 'Tin 1 phải ổn cả 4 điểm.',
        fresh: { title: 'Tên tin', meta: 'Dòng phụ', c1: true, c2: true, c3: true, c4: false },
        fields: [text('title', 'Tên tin', { max: 40, nice: 28 }), text('meta', 'Dòng phụ', { max: 60, nice: 42 })].concat([1, 2, 3, 4].map(function (n) {
          return { k: 'c' + n, label: 'Điểm ' + n, labelFrom: 'safety.checks.' + (n - 1), t: 'bool', on: 'Ổn', off: 'Đáng ngờ' };
        })) },
      text('safety.ok', 'Kết luận khi tin ổn', { max: 50, nice: 36 }),
      text('safety.hold', 'Kết luận khi giữ lại', { max: 50, nice: 36 }),
      { k: 'safety.items', label: 'Nguyên tắc', t: 'strings', min: 3, max: 6, itemMax: 90, itemNice: 60 },
      long('safety.note', 'Ghi chú giới hạn', { max: 240, hint: 'Nói rõ không chặn được tuyệt đối. Đừng bỏ ý này.' })
    ] },
    { id: 'tracker', area: 'edit', zone: 'Giữa trang', ex: 'tracker.h2', label: 'Theo dõi đơn', sel: '.tracker', hide: true, fields: [
      text('tracker.h2', 'Tiêu đề', { max: 60, nice: 40, hint: TWO }),
      long('tracker.sub', 'Mô tả', { max: 300, nice: 180 }),
      { k: 'tracker.rows', label: 'Đơn minh hoạ', t: 'list', min: 2, max: 5, one: 'đơn', title: 'title', sub2: 'company', fresh: { title: 'Tên công việc', company: 'Tên công ty', status: 'Đã gửi' },
        fields: [text('title', 'Tên công việc', { max: 40, nice: 28 }), text('company', 'Công ty (không có thật)', { max: 40, nice: 28 }), { k: 'status', label: 'Trạng thái', t: 'select', req: true, options: ['Hàng chờ', 'Cần bạn', 'Đã gửi', 'Phỏng vấn'] }] }
    ] },
    { id: 'compare', area: 'edit', zone: 'Giữa trang', ex: 'compare.h2', label: 'So sánh', sel: '.compare', hide: true, help: 'Không nêu tên đối thủ.', fields: [
      text('compare.h2', 'Tiêu đề', { max: 60, nice: 42, hint: TWO }),
      text('compare.cot1', 'Cột 1', { max: 30 }), text('compare.mo1', 'Cột 1, dòng phụ', { max: 30 }),
      text('compare.cot2', 'Cột 2', { max: 30 }), text('compare.mo2', 'Cột 2, dòng phụ', { max: 30 }),
      text('compare.cot3', 'Cột 3 (GoDart)', { max: 30 }), text('compare.mo3', 'Cột 3, dòng phụ', { max: 30 }),
      { k: 'compare.rows', label: 'Các dòng so sánh', t: 'list', min: 3, max: 6, one: 'dòng', title: 'label', fresh: { label: 'Tiêu chí', a: 'Cột 1', b: 'Cột 2', c: 'GoDart' },
        fields: [text('label', 'Tiêu chí', { max: 30 }), text('a', 'Cột 1', { max: 60 }), text('b', 'Cột 2', { max: 60 }), text('c', 'Cột 3 (GoDart)', { max: 60 })] }
    ] },
    { id: 'quotes', area: 'edit', zone: 'Giữa trang', ex: 'quotes.h2', label: 'Lời người dùng', sel: '.quotes', toggle: 'quotes.hien_thi', help: 'Chỉ bật khi có lời thật và người nói đã đồng ý cho đăng.', fields: [
      { k: 'quotes.hien_thi', label: 'Hiện mục này', t: 'bool' },
      text('quotes.h2', 'Tiêu đề', { max: 60 }),
      text('quotes.note', 'Ghi chú dưới tiêu đề', { req: false, max: 140 }),
      { k: 'quotes.items', label: 'Lời trích', t: 'list', min: 1, max: 6, one: 'lời trích', title: 'text', sub2: 'name', fresh: { text: '', name: '' }, fields: [long('text', 'Lời trích', { max: 280 }), text('name', 'Người nói', { req: false, max: 60, hint: 'Ví dụ: Minh, 23 tuổi, Đà Nẵng.' })] }
    ] },
    { id: 'employer', area: 'edit', zone: 'Cuối trang', ex: 'employer.h2', label: 'Nhà tuyển dụng', sel: '.employer', hide: true, fields: [
      text('employer.h2', 'Tiêu đề', { max: 50 }), long('employer.body', 'Mô tả', { max: 240, nice: 150 }), text('employer.cta', 'Chữ trên nút', { max: 34, nice: 26 })
    ] },
    { id: 'faq', area: 'edit', zone: 'Cuối trang', about: 'Câu hỏi và câu trả lời', label: 'Câu hỏi thường gặp', sel: '.faq', hide: true, fields: [
      text('faq_h2', 'Tiêu đề', { max: 40 }),
      { k: 'faq', label: 'Câu hỏi', t: 'list', min: 3, max: 10, one: 'câu hỏi', title: 'q', fresh: { q: '', a: '' }, fields: [text('q', 'Câu hỏi', { max: 110, nice: 70 }), long('a', 'Trả lời', { max: 600, nice: 320 })] }
    ] },
    { id: 'waitlist', area: 'edit', zone: 'Cuối trang', ex: ['waitlist.h2_line1', 'waitlist.h2_line2'], label: 'Form đăng ký', sel: '.waitlist', help: 'Câu xin phép (ô tick bắt buộc) không sửa ở đây vì liên quan pháp lý.', fields: [
      text('waitlist.h2_line1', 'Tiêu đề, dòng 1', { max: 30, nice: 22 }), text('waitlist.h2_line2', 'Tiêu đề, dòng 2', { max: 30, nice: 22 }),
      long('waitlist.sub', 'Mô tả', { max: 220, nice: 130 }),
      text('waitlist.button', 'Chữ trên nút gửi', { max: 30, nice: 22 }),
      text('waitlist.ok_title', 'Gửi xong: tiêu đề', { max: 50 }), long('waitlist.ok_body', 'Gửi xong: mô tả', { max: 160 })
    ] },
    { id: 'footer', area: 'edit', zone: 'Cuối trang', ex: 'footer.tagline', label: 'Chân trang', sel: 'footer', fields: [
      text('footer.tagline', 'Câu khẩu hiệu', { max: 60 }),
      text('footer.copyright', 'Dòng bản quyền', { max: 120 })
    ] },
    { id: 'seo', area: 'set', zone: '', about: 'Tiêu đề, mô tả, ảnh khi gửi link', label: 'Google và ảnh chia sẻ', help: 'Trang chủ godart.vn hiện thế nào trên Google và khi gửi link qua Zalo, Facebook.', fields: [
      text('seo.title', 'Tiêu đề trên Google (title)', { max: 70, nice: 60, sub: 'Trên Google' }), long('seo.description', 'Mô tả trên Google (meta description)', { max: 200, nice: 160, sub: 'Trên Google' }),
      text('seo.og_title', 'Tiêu đề khi chia sẻ', { req: false, max: 90, nice: 65, sub: 'Khi gửi link', hint: 'Để trống thì dùng tiêu đề trên Google.' }),
      long('seo.og_description', 'Mô tả khi chia sẻ', { req: false, max: 200, nice: 120, sub: 'Khi gửi link', hint: 'Để trống thì dùng mô tả trên Google.' }),
      { k: 'seo.og_image', label: 'Ảnh khi chia sẻ link', t: 'image', w: 1200, h: 630, req: true, sub: 'Khi gửi link', hint: 'Ảnh bạn chọn được tự cắt về 1200 × 630.' }
    ] },
    { id: 'track', area: 'set', zone: '', about: 'Google Analytics, Tag Manager, Search Console', label: 'Đo lường và Search Console', help: 'Dán mã vào là xong, không cần sửa code. Để trống thì trang không gắn gì.', fields: [
      { k: 'seo.gsc', label: 'Mã xác minh Google Search Console', t: 'text', max: 100, pattern: '^[A-Za-z0-9_-]{20,90}$', patternMsg: 'mã chưa đúng. Dán cả thẻ meta Google đưa cũng được, Studio tự lấy phần mã.', pick: 'content="([^"]+)"', hint: 'Search Console → Thêm tài sản → Tiền tố URL → Thẻ HTML. Nếu đã xác minh bằng DNS thì bỏ trống.' },
      { k: 'seo.ga4', label: 'Mã Google Analytics 4', t: 'text', max: 20, pattern: '^G-[A-Z0-9]{4,14}$', patternMsg: 'mã có dạng G-XXXXXXXXXX.', pick: '(G-[A-Z0-9]{4,14})', upper: true, hint: 'Dạng G-XXXXXXXXXX, lấy trong Analytics → Quản trị → Luồng dữ liệu.' },
      { k: 'seo.gtm', label: 'Mã Google Tag Manager', t: 'text', max: 20, pattern: '^GTM-[A-Z0-9]{4,10}$', patternMsg: 'mã có dạng GTM-XXXXXXX.', pick: '(GTM-[A-Z0-9]{4,10})', upper: true, hint: 'Chỉ dùng khi team quản lý thẻ qua Tag Manager. Đã có GA4 trong Tag Manager thì bỏ trống ô GA4 để khỏi đếm hai lần.' },
      long('seo.consent', 'Câu xin phép dùng cookie', { max: 220, nice: 140, reqIf: 'seo.ga4|seo.gtm', hint: 'Hiện ở chân màn hình lần đầu người xem vào. Chỉ khi họ bấm Đồng ý mới đo.' })
    ] },
    { id: 'redirects', area: 'set', zone: '', about: 'Đường dẫn cũ tự chuyển sang đường dẫn mới', label: 'Chuyển hướng 301', help: 'Dùng khi đổi đường dẫn hay xoá bài, để link cũ và thứ hạng Google không mất. Đổi đường dẫn bài blog thì Studio tự thêm.', fields: [
      { k: 'redirects', label: 'Chuyển hướng', t: 'list', min: 0, max: 100, one: 'chuyển hướng', title: 'from', sub2: 'to', fresh: { from: '/', to: '/' }, fields: [
        { k: 'from', label: 'Đường dẫn cũ', t: 'path', req: true, hint: 'Ví dụ /blog/bai-cu' },
        { k: 'to', label: 'Chuyển tới', t: 'path', req: true, full: true, hint: 'Đường dẫn trong godart.vn (/blog/bai-moi) hoặc link https://' }
      ] }
    ] },
    { id: 'social', area: 'set', zone: '', about: 'Email, TikTok, Instagram, Facebook', label: 'Liên hệ và mạng xã hội', sel: 'footer', help: 'Hiện ở chân trang.', fields: [
      { k: 'footer.email', label: 'Email liên hệ', t: 'email', req: true },
      { k: 'footer.tiktok', label: 'Link TikTok', t: 'url', hint: 'Để trống thì tự ẩn.' }, { k: 'footer.instagram', label: 'Link Instagram', t: 'url', hint: 'Để trống thì tự ẩn.' }, { k: 'footer.facebook', label: 'Link Facebook', t: 'url', hint: 'Để trống thì tự ẩn.' }
    ] },
    { id: 'counter', area: 'set', zone: '', about: 'Số người đã giữ chỗ', label: 'Bộ đếm đăng ký', sel: '.waitlist', fields: [
      text('waitlist.counter_sau', 'Chữ sau con số', { max: 40 }),
      { k: 'waitlist.counter_toi_thieu', label: 'Đủ bao nhiêu người mới hiện', t: 'num', min: 1, max: 100000, hint: 'Con số lấy thật từ Google Sheet, chưa đủ thì tự ẩn.' }
    ] },
    { id: 'privacy', area: 'set', zone: '', about: 'godart.vn/quyen-rieng-tu', label: 'Trang quyền riêng tư', page: 'privacy', help: 'Nội dung pháp lý. Nên hỏi luật sư trước khi đổi ý chính.', fields: [
      text('privacy.title', 'Tiêu đề trên Google (title)', { max: 70, nice: 60, sub: 'Trên Google' }), long('privacy.description', 'Mô tả trên Google', { max: 200, nice: 160, sub: 'Trên Google' }),
      { k: 'privacy.noindex', label: 'Ẩn trang này khỏi Google', t: 'bool', on: 'Google không lập chỉ mục', off: '', sub: 'Trên Google' },
      text('privacy.h1', 'Tiêu đề', { max: 80 }), long('privacy.intro', 'Mở đầu', { max: 500 }),
      { k: 'privacy.sections', label: 'Các phần', t: 'list', min: 1, max: 15, one: 'phần', title: 'h2', fresh: { h2: '', body: '' }, fields: [text('h2', 'Tiêu đề phần', { max: 80 }), long('body', 'Nội dung', { max: 3000, rows: 7, hint: 'Mỗi dòng là một đoạn. Dòng bắt đầu bằng dấu gạch ngang (-) thành gạch đầu dòng.' })] }
    ] },
    { id: 'posts', area: 'blog', zone: '', about: 'Viết, sửa, xoá bài', label: 'Bài viết', page: 'blog', fields: [
      { k: 'blog', label: 'Bài viết', t: 'list', min: 0, max: 300, one: 'bài', title: 'title', sub2: 'date', newest: true, ids: true,
        fresh: { id: '', title: 'Tiêu đề bài mới', slug: '', date: '', updated: '', author: 'Đội GoDart', tags: [], summary: '', keyword: '', cover: '', cover_alt: '', body: '', faq: [], seo_title: '', nhap: true, noindex: false },
        fields: [
          { k: 'nhap', label: 'Bản nháp', t: 'bool', redraw: true, on: 'Chưa hiện trên godart.vn', off: 'Đã hiện trên godart.vn', hint: 'Tắt đi rồi bấm Đăng lên trang thì bài mới lên.' },
          text('title', 'Tiêu đề bài (H1)', { max: 110, nice: 65 }),
          { k: 'slug', label: 'Đường dẫn', t: 'slug', req: true, hint: 'godart.vn/blog/đường-dẫn. Chữ thường không dấu, số, gạch ngang.' },
          long('summary', 'Tóm tắt, cũng là mô tả trên Google', { max: 220, nice: 160 }),
          { k: 'body', label: 'Nội dung bài', t: 'md', req: true, max: 40000, rows: 18 },
          { k: 'cover', label: 'Ảnh bìa', t: 'image', w: 1200, h: 630, sub: 'Ảnh', hint: 'Tự cắt về 1200 × 630, dùng luôn làm ảnh khi chia sẻ bài.' },
          text('cover_alt', 'Mô tả ảnh bìa (alt)', { req: false, max: 140, sub: 'Ảnh', hint: 'Tả ảnh có gì cho người khiếm thị và Google.' }),
          text('keyword', 'Từ khoá chính', { req: false, max: 60, sub: 'SEO', hint: 'Cụm từ bạn muốn bài lên Google. Studio chấm điểm theo cụm này.' }),
          text('seo_title', 'Tiêu đề trên Google', { req: false, max: 70, nice: 60, sub: 'SEO', hint: 'Để trống thì dùng tiêu đề bài.' }),
          { k: 'noindex', label: 'Ẩn bài khỏi Google', t: 'bool', on: 'Google không lập chỉ mục', off: '', sub: 'SEO' },
          { k: 'faq', label: 'Hỏi đáp cuối bài', t: 'list', min: 0, max: 8, one: 'câu hỏi', title: 'q', sub: 'Hỏi đáp (AEO)', hint: 'Câu hỏi người ta hay gõ vào Google hay hỏi AI. Trả lời thẳng trong 1–3 câu. Google và các AI dễ trích đoạn này.', fresh: { q: '', a: '' }, fields: [text('q', 'Câu hỏi', { max: 120 }), long('a', 'Trả lời', { max: 600, nice: 300 })] },
          { k: 'date', label: 'Ngày đăng', t: 'date', req: true, sub: 'Thông tin bài' },
          { k: 'updated', label: 'Ngày cập nhật', t: 'date', sub: 'Thông tin bài', hint: 'Điền khi sửa nội dung chính. Google và AI ưu tiên bài mới cập nhật.' },
          text('author', 'Tác giả', { max: 60, sub: 'Thông tin bài' }),
          { k: 'tags', label: 'Chủ đề', t: 'strings', min: 0, max: 5, itemMax: 30, sub: 'Thông tin bài', hint: 'Bài cùng chủ đề được gợi ý đọc tiếp cho nhau.' },
          { k: 'id', t: 'hidden', label: 'Mã bài' }
        ] }
    ] },
    { id: 'blog_home', area: 'blog', zone: '', about: 'godart.vn/blog', label: 'Trang mục lục blog', page: 'blog', fields: [
      text('blog_home.h1', 'Tiêu đề', { max: 60 }), long('blog_home.intro', 'Mở đầu', { max: 300, nice: 180 }),
      text('blog_home.title', 'Tiêu đề trên Google', { max: 70, nice: 60, sub: 'Trên Google' }), long('blog_home.description', 'Mô tả trên Google', { max: 200, nice: 160, sub: 'Trên Google' }),
      text('blog_home.nav', 'Chữ trên menu', { max: 16, hint: 'Menu và chân trang tự có link Blog khi đã có bài.' })
    ] }
  ];

  // Nhóm gập trong các mục dài
  var SUB = {
    "hero.badge": "Tiêu đề",
    "hero.line1": "Tiêu đề",
    "hero.line2_cam": "Tiêu đề",
    "hero.line2_xanh": "Tiêu đề",
    "hero.sub": "Tiêu đề",
    "hero.cta_chinh": "Nút bấm",
    "hero.cta_phu": "Nút bấm",
    "hero.note": "Nút bấm",
    "jobs": "Các thẻ",
    "hero.demo_note": "Chữ quanh bộ thẻ",
    "hero.done_title": "Chữ quanh bộ thẻ",
    "hero.done_body": "Chữ quanh bộ thẻ",
    "safety.h2": "Tiêu đề và mô tả",
    "safety.sub": "Tiêu đề và mô tả",
    "safety.checks": "4 điểm kiểm tra",
    "safety.cases": "Các tin thử",
    "safety.ok": "Kết luận",
    "safety.hold": "Kết luận",
    "safety.items": "Nguyên tắc",
    "safety.note": "Nguyên tắc",
    "tracker.h2": "Tiêu đề và mô tả",
    "tracker.sub": "Tiêu đề và mô tả",
    "tracker.rows": "Đơn minh hoạ",
    "compare.h2": "Tiêu đề",
    "compare.cot1": "Tên ba cột",
    "compare.mo1": "Tên ba cột",
    "compare.cot2": "Tên ba cột",
    "compare.mo2": "Tên ba cột",
    "compare.cot3": "Tên ba cột",
    "compare.mo3": "Tên ba cột",
    "compare.rows": "Các dòng so sánh",
    "waitlist.h2_line1": "Lời mời",
    "waitlist.h2_line2": "Lời mời",
    "waitlist.sub": "Lời mời",
    "waitlist.button": "Lời mời",
    "waitlist.ok_title": "Sau khi gửi",
    "waitlist.ok_body": "Sau khi gửi"
  };
  sections.forEach(function (x) { x.fields.forEach(function (f) { if (SUB[f.k]) f.sub = SUB[f.k]; }); });

  var RESERVED = /^\/(admin|admin-du-phong|xem-truoc|version\.json|sitemap\.xml|robots\.txt|feed\.xml|llms\.txt|uploads)(\/|$)/;
  function slugify(t) {
    return String(t || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[đĐ]/g, 'd').toLowerCase()
      .replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 80).replace(/-+$/, '');
  }
  function words(md) { return (String(md || '').replace(/[#>*\-\[\]()_`]/g, ' ').match(/\S+/g) || []).length; }
  // Chấm SEO cho một bài: [{ok, text}]
  function seoScore(p) {
    var kw = String(p.keyword || '').trim().toLowerCase(), body = String(p.body || ''), first = (body.split(/\n\s*\n/).filter(function (b) { return b.trim() && !/^#/.test(b.trim()); })[0] || '').toLowerCase();
    var title = String(p.seo_title || p.title || ''), n = words(body), out = [];
    function add(ok, t) { out.push({ ok: !!ok, text: t }); }
    add(Array.from(title).length >= 30 && Array.from(title).length <= 60, 'Tiêu đề trên Google dài 30–60 ký tự (đang ' + Array.from(title).length + ')');
    add(Array.from(String(p.summary || '')).length >= 70 && Array.from(String(p.summary || '')).length <= 160, 'Mô tả dài 70–160 ký tự');
    add(n >= 600, 'Bài từ 600 chữ trở lên (đang ' + n + ' chữ)');
    add(/^##\s/m.test(body), 'Có tiêu đề nhỏ (##) chia ý');
    add(/\]\((\/|https:\/\/(www\.)?godart\.vn)/.test(body), 'Có link tới trang khác của godart.vn');
    add((p.faq || []).length >= 2, 'Có từ 2 câu hỏi đáp cuối bài (giúp AI trích dẫn)');
    add(p.cover ? String(p.cover_alt || '').trim() : true, 'Ảnh bìa có mô tả (alt)');
    if (kw) {
      add(title.toLowerCase().indexOf(kw) > -1, 'Từ khoá có trong tiêu đề');
      add(String(p.summary || '').toLowerCase().indexOf(kw) > -1, 'Từ khoá có trong mô tả');
      add(first.indexOf(kw) > -1, 'Từ khoá có trong đoạn đầu');
      add(String(p.slug || '').indexOf(slugify(kw)) > -1, 'Từ khoá có trong đường dẫn');
    } else add(false, 'Chưa đặt từ khoá chính');
    return out;
  }


  function get(o, path) { return path.split('.').reduce(function (x, k) { return x == null ? undefined : x[k]; }, o); }
  function set(o, path, v) { var ks = path.split('.'), last = ks.pop(); ks.reduce(function (x, k) { if (x[k] == null) x[k] = {}; return x[k]; }, o)[last] = v; }
  function salary(s) {
    var m = /^\s*(\d+(?:[.,]\d+)?)\s*[–-]\s*(\d+(?:[.,]\d+)?)\s*(.*)$/.exec(String(s == null ? '' : s));
    return m ? { a: m[1], b: m[2], unit: m[3].trim(), lo: parseFloat(m[1].replace(',', '.')), hi: parseFloat(m[2].replace(',', '.')) } : null;
  }

  // Trả về { errors: [{path, sec, msg}], warns: [...] }. Có lỗi thì không đăng và không build.
  function check(c) {
    var errors = [], warns = [], sec = sections[0];
    function bad(path, msg) { errors.push({ path: path, sec: sec.id, msg: msg }); }
    function soft(path, msg) { warns.push({ path: path, sec: sec.id, msg: msg }); }
    function len(v) { return Array.from(v).length; }
    if (!c || typeof c !== 'object' || Array.isArray(c)) { bad('', 'Nội dung trang bị hỏng.'); return { errors: errors, warns: warns }; }
    // Nhắc giọng thương hiệu thì không chặn, ký tự phá bản dựng thì chặn
    function voice(path, name, s) {
      var m = /cơ hội vàng|đột phá|cam kết 100\s?%|đảm bảo có việc|ưu đãi|kính gửi|việc nhẹ lương cao|số 1 Việt Nam|swipe/i.exec(s);
      if (m) soft(path, name + ': chữ "' + m[0] + '" không hợp giọng GoDart.');
      if (/\{\{|\}\}/.test(s)) bad(path, name + ': không dùng dấu {{ hoặc }}.');
      if (/[\ue000-\ue00f]/.test(s)) bad(path, name + ': có ký tự lạ, hãy gõ lại.');
    }
    function field(f, path, scope, name) {
      if ((f.when && !scope[f.when]) || (f.unless && scope[f.unless])) return;
      var v = get(c, path), s = typeof v === 'string' ? v.trim() : v;
      var must = f.req || (f.reqIf && f.reqIf.split('|').some(function (k) { var x = get(c, k); return x === true || (typeof x === 'string' && x.trim()); }));
      if (f.t === 'list' || f.t === 'strings') {
        if (!Array.isArray(v)) return bad(path, name + ': thiếu danh sách.');
        if (v.length < f.min) bad(path, name + ': cần ít nhất ' + f.min + ' dòng, đang có ' + v.length + '.');
        if (v.length > f.max) bad(path, name + ': tối đa ' + f.max + ' dòng, đang có ' + v.length + '.');
        v.forEach(function (it, i) {
          var p = path + '.' + i, n = name + ' ' + (i + 1);
          if (f.t === 'strings') {
            if (typeof it !== 'string' || !it.trim()) bad(p, n + ' đang để trống.');
            else if (len(it) > f.itemMax) bad(p, n + ' dài ' + len(it) + ' ký tự, tối đa ' + f.itemMax + '.');
            else { if (f.itemNice && len(it) > f.itemNice) soft(p, n + ' hơi dài, nên dưới ' + f.itemNice + ' ký tự.'); voice(p, n, it); }
          } else if (!it || typeof it !== 'object') bad(p, n + ' bị hỏng.');
          else f.fields.forEach(function (g) { field(g, p + '.' + g.k, it, n + ', ' + g.label.toLowerCase()); });
        });
        return;
      }
      if (f.t === 'bool') { if (typeof v !== 'boolean') bad(path, name + ': phải là bật hoặc tắt.'); return; }
      if (f.t === 'num' || f.t === 'percent') {
        var lo = f.t === 'percent' ? 1 : f.min, hi = f.t === 'percent' ? 100 : f.max;
        if (typeof v !== 'number' || !isFinite(v) || Math.round(v) !== v || v < lo || v > hi) bad(path, name + ': nhập số nguyên từ ' + lo + ' đến ' + hi + '.');
        return;
      }
      if (f.t === 'salary') {
        var m = salary(v);
        if (!m || !m.unit) bad(path, name + ': nhập đủ hai số, ví dụ 12 và 16.');
        else if (!(m.lo > 0 && m.lo <= m.hi && m.hi <= 40)) bad(path, name + ': số sau phải lớn hơn hoặc bằng số trước, và tối đa 40 triệu.');
        else voice(path, name, v);
        return;
      }
      if (f.t === 'hidden') return;
      if (f.t === 'select') { if (f.options.indexOf(v) < 0) bad(path, name + ': chọn một mục trong danh sách.'); return; }
      if (v != null && typeof v !== 'string') return bad(path, name + ': phải là chữ.');
      if (!s) { if (must) bad(path, name + ' đang để trống.'); return; }
      if (f.t === 'url' && !(/^https:\/\/[^\s"'<>]+\.[^\s"'<>]+$/.test(s) || (f.hash && /^#[a-z]+$/.test(s)))) return bad(path, name + ': link phải bắt đầu bằng https://.');
      if (f.t === 'email' && !/^[^@\s"'<>]+@[^@\s"'<>]+\.[^@\s"'<>]+$/.test(s)) return bad(path, name + ': email chưa đúng.');
      if (f.t === 'date' && !(/^\d{4}-\d\d-\d\d$/.test(s) && !isNaN(Date.parse(s)))) return bad(path, name + ': ngày chưa đúng.');
      if (f.pattern && !new RegExp(f.pattern).test(s)) return bad(path, name + ': ' + f.patternMsg);
      if (f.t === 'slug' && !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(s)) return bad(path, name + ': chỉ dùng chữ thường không dấu, số và gạch ngang, ví dụ cach-nhan-dien-tin-lua.');
      if (f.t === 'path') {
        if (!(f.full && /^https:\/\/[^\s"'<>]+\.[^\s"'<>]+$/.test(s)) && !(f.full ? /^\/(?!\/)[A-Za-z0-9\-._~/%#?=&]*$/ : /^\/[A-Za-z0-9\-._~/%]*$/).test(s)) return bad(path, name + ': bắt đầu bằng dấu / ' + (f.full ? 'hoặc https://' : '') + ', không có dấu cách.');
        if (!f.full && (s === '/' || RESERVED.test(s))) return bad(path, name + ': không chuyển hướng được đường dẫn này.');
      }
      if (f.t === 'image' && (!/^\/[\w\-./]+\.(png|jpe?g|webp)$/i.test(s) || s.indexOf('..') > -1)) return bad(path, name + ': ảnh chưa đúng.');
      if (f.max && len(s) > f.max) bad(path, name + ' dài ' + len(s) + ' ký tự, tối đa ' + f.max + '.');
      else if (f.nice && len(s) > f.nice) soft(path, name + ' hơi dài (' + len(s) + ' ký tự), nên dưới ' + f.nice + '.');
      voice(path, name, s);
    }
    sections.forEach(function (x) { sec = x; x.fields.forEach(function (f) { field(f, f.k, c, f.label); }); });
    function find(id) { sec = sections.filter(function (x) { return x.id === id; })[0]; }
    find('jobs');
    if (Array.isArray(c.jobs)) {
      if (c.jobs[0] && c.jobs[0].verified !== true) bad('jobs.0.verified', 'Thẻ việc 1 phải là tin đã xác minh.');
      if (c.jobs.every(function (j) { return j && j.verified; })) soft('jobs', 'Nên giữ một thẻ chưa xác minh để người xem thấy GoDart giữ đơn lại.');
    }
    if (typeof get(c, 'hero.demo_note') === 'string' && !/minh ho[ạa]|mẫu|ví dụ/i.test(c.hero.demo_note)) soft('hero.demo_note', 'Ghi chú trên bộ thẻ nên nói rõ đây là dữ liệu minh hoạ.');
    find('safety');
    var c0 = get(c, 'safety.cases.0');
    if (c0 && !(c0.c1 && c0.c2 && c0.c3 && c0.c4)) bad('safety.cases.0.c1', 'Tin 1 ở cổng xác minh phải ổn cả 4 điểm.');
    find('thong_bao');
    if (get(c, 'thong_bao.link_text') && !get(c, 'thong_bao.link')) bad('thong_bao.link', 'Thanh thông báo có chữ link nhưng chưa có link.');
    find('social');
    if (!get(c, 'footer.tiktok') && !get(c, 'footer.facebook') && !get(c, 'footer.instagram')) soft('footer.tiktok', 'Chưa có link mạng xã hội nào.');
    find('track');
    if ((get(c, 'seo.ga4') || get(c, 'seo.gtm')) && /không đặt cookie|công cụ theo dõi/i.test(JSON.stringify(c.privacy || ''))) soft('seo.ga4', 'Đã gắn đo lường nhưng trang quyền riêng tư vẫn ghi "không đặt cookie" hay "công cụ theo dõi". Sửa trang đó trước khi đăng.');
    find('redirects');
    var seen = {};
    (Array.isArray(c.redirects) ? c.redirects : []).forEach(function (r, i) {
      if (!r || typeof r.from !== 'string') return;
      var f = r.from.replace(/\/+$/, '') || '/';
      if (seen[f]) bad('redirects.' + i + '.from', 'Chuyển hướng ' + (i + 1) + ': đường dẫn cũ bị trùng với dòng ' + seen[f] + '.');
      seen[f] = i + 1;
      if (f === String(r.to).replace(/\/+$/, '')) bad('redirects.' + i + '.to', 'Chuyển hướng ' + (i + 1) + ': đang chuyển về chính nó.');
    });
    find('posts');
    var slugs = {};
    (Array.isArray(c.blog) ? c.blog : []).forEach(function (p, i) {
      if (!p || typeof p !== 'object') return;
      if (typeof p.slug === 'string' && p.slug) {
        if (slugs[p.slug]) bad('blog.' + i + '.slug', 'Bài ' + (i + 1) + ': đường dẫn trùng với bài ' + slugs[p.slug] + '.');
        slugs[p.slug] = i + 1;
        if (seen['/blog/' + p.slug] && p.nhap === false) bad('blog.' + i + '.slug', 'Bài ' + (i + 1) + ': đường dẫn này đang bị một chuyển hướng 301 chiếm, xoá chuyển hướng đó trước.');
      }
      if (p.nhap === false && p.cover && !String(p.cover_alt || '').trim()) soft('blog.' + i + '.cover_alt', 'Bài ' + (i + 1) + ': ảnh bìa chưa có mô tả (alt).');
      if (p.updated && p.date && p.updated < p.date) bad('blog.' + i + '.updated', 'Bài ' + (i + 1) + ': ngày cập nhật đang trước ngày đăng.');
      if (p.nhap === false && !String(p.keyword || '').trim()) soft('blog.' + i + '.keyword', 'Bài ' + (i + 1) + ': chưa đặt từ khoá chính.');
    });
    find('hero');
    if (!c.hien || typeof c.hien !== 'object') bad('hien', 'Thiếu phần bật tắt các mục.');
    return { errors: errors, warns: warns };
  }

  return { sections: sections, get: get, set: set, salary: salary, check: check, slugify: slugify, seoScore: seoScore, words: words, RESERVED: RESERVED };
});
