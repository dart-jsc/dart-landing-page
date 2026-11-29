/**
 * GoDart Waitlist — Google Apps Script
 * Nhận đăng ký từ landing page và ghi vào Google Sheet.
 *
 * CÀI ĐẶT (chi tiết xem HUONG_DAN_TRIEN_KHAI.md):
 * 1. Google Sheet → "Tiện ích mở rộng" (Extensions) → "Apps Script".
 * 2. Xoá code cũ, dán TOÀN BỘ file này vào, bấm Lưu (Ctrl+S).
 * 3. Lần đầu: "Triển khai" (Deploy) → "Bản triển khai mới" → loại "Ứng dụng web":
 *      - Thực thi bằng (Execute as): Tôi (Me)
 *      - Ai có quyền truy cập (Who has access): Bất kỳ ai (Anyone)
 *    Copy URL kết thúc bằng /exec → dán vào WAITLIST_ENDPOINT trong template.html.
 * 4. Các lần sau: Deploy → Quản lý bản triển khai (Manage deployments) → ✏️
 *    → Phiên bản: Mới (New version). URL giữ nguyên, không cần dán lại.
 *
 * Bản v3 (11/2026): kiểm tra dữ liệu, chống spam, chống chèn công thức, đếm không trùng.
 * ⚠️ Phải làm bước 2 + 4 thì bản v3 mới có hiệu lực. Trang web chạy được với cả bản cũ.
 */

var SHEET_NAME = 'Waitlist';
var MAX_PER_MINUTE = 30; // chặn spam dồn dập; tăng lên nếu chạy chiến dịch lớn

function json_(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}

// Dấu ' ở đầu ép Google Sheet hiểu là CHỮ: không chạy công thức (=...) và không mất số 0 đầu SĐT
function text_(v, max) {
  return "'" + String(v == null ? '' : v).slice(0, max);
}

// Trả về email/SĐT đã chuẩn hoá, hoặc '' nếu không hợp lệ
function normalizeContact_(raw) {
  var v = String(raw == null ? '' : raw).trim();
  if (v.length <= 200 && /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v)) return v.toLowerCase();
  var d = v.replace(/[\s.()\-]/g, '').replace(/^(\+84|0084|84(?=\d{9}$))/, '0').replace(/^00/, '0');
  return /^0[35789]\d{8}$/.test(d) ? d : '';
}

// Khoá để đếm không trùng; số điện thoại cũ trong Sheet có thể đã mất số 0 đầu
function contactKey_(raw) {
  var s = String(raw == null ? '' : raw).trim();
  return normalizeContact_(s) || normalizeContact_('0' + s) || s.toLowerCase();
}

function doPost(e) {
  var p = (e && e.parameter) || {};
  if (p.website) return json_({ ok: true }); // ô bẫy bot: người thật không thấy ô này
  var contact = normalizeContact_(p.contact);
  if (!contact) return json_({ ok: false, error: 'invalid_contact' });
  if (p.consent !== 'yes') return json_({ ok: false, error: 'consent_required' });

  var lock = LockService.getScriptLock();
  if (!lock.tryLock(10000)) return json_({ ok: false, error: 'busy' });
  try {
    var cache = CacheService.getScriptCache();
    var bucket = 'rate_' + Math.floor(Date.now() / 60000);
    var used = Number(cache.get(bucket) || 0);
    if (used >= MAX_PER_MINUTE) return json_({ ok: false, error: 'busy' });
    cache.put(bucket, String(used + 1), 120);

    var ss = SpreadsheetApp.getActiveSpreadsheet();
    var sh = ss.getSheetByName(SHEET_NAME);
    if (!sh) {
      sh = ss.insertSheet(SHEET_NAME);
      sh.appendRow(['Thời gian', 'Loại', 'Email / SĐT', 'Đồng ý liên hệ', 'Nhận tin sản phẩm', 'Nguồn']);
      sh.setFrozenRows(1);
    }
    // Đăng ký lại vẫn ghi dòng mới để giữ lịch sử đồng ý; bộ đếm chỉ tính người không trùng
    sh.appendRow([
      new Date(),
      p.type === 'recruiter' ? 'Nhà tuyển dụng' : 'Ứng viên',
      text_(contact, 200),
      'Có',
      p.marketing === 'yes' ? 'Có' : 'Không',
      text_(p.source, 300)
    ]);
    SpreadsheetApp.flush();
    cache.remove('waitlist_count');
    return json_({ ok: true });
  } catch (err) {
    console.error(err);
    return json_({ ok: false, error: 'server_error' });
  } finally {
    lock.releaseLock();
  }
}

// Mở URL /exec trực tiếp trên trình duyệt mà thấy dòng chữ này = script đang chạy.
// Gọi /exec?count=1 sẽ trả về số người đã đăng ký (JSON) — dùng cho bộ đếm trên landing page.
function doGet(e) {
  if (e && e.parameter && e.parameter.count !== undefined) {
    var cache = CacheService.getScriptCache();
    var n = cache.get('waitlist_count'); // cache 60s để không đọc Sheet mỗi lượt xem trang
    if (n === null) {
      var sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SHEET_NAME);
      var rows = sh ? sh.getLastRow() - 1 : 0; // trừ 1 dòng tiêu đề
      var seen = {};
      if (rows > 0) {
        sh.getRange(2, 3, rows, 1).getValues().forEach(function (r) {
          var k = contactKey_(r[0]);
          if (k) seen[k] = true;
        });
      }
      n = Object.keys(seen).length;
      cache.put('waitlist_count', String(n), 60);
    }
    return json_({ ok: true, count: Number(n) });
  }
  return ContentService.createTextOutput('GoDart waitlist endpoint đang hoạt động.');
}
