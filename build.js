/**
 * GoDart landing — build script (không cần cài thêm gì, chỉ cần Node).
 * content/site.json + template.html → dist/. Netlify tự chạy (netlify.toml).
 * Chạy tay: node build.js
 */
'use strict';
const fs = require('fs');
const path = require('path');

const ROOT = __dirname;
const DIST = path.join(ROOT, 'dist');
const c = JSON.parse(fs.readFileSync(path.join(ROOT, 'content', 'site.json'), 'utf8'));
let html = fs.readFileSync(path.join(ROOT, 'template.html'), 'utf8');

function fail(msg) { console.error('BUILD LỖI: ' + msg); process.exit(1); }
// Chữ từ CMS luôn được escape để không phá vỡ HTML
function esc(s) {
  return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}
// split/join thay vì replace: chữ CMS chứa "$&" không bị hiểu nhầm
function put(token, value) { html = html.split('{{' + token + '}}').join(value); }
// JSON nhúng vào <script>: chặn </script>
function json(o) { return JSON.stringify(o).replace(/</g, '\\u003c'); }
// Chỉ nhận link https, tránh javascript: hay link rỗng
function safeUrl(u) { u = String(u || '').trim(); return /^https:\/\/[^\s"'<>]+$/.test(u) ? u : ''; }
function firstLetter(s) { return (Array.from(String(s).trim())[0] || '?').toUpperCase(); }

const TICK = '<svg class="tick" viewBox="0 0 24 24" aria-hidden="true"><polyline points="5,12.5 10,17.5 19,7"></polyline></svg>';

/* ---------- Danh sách ---------- */
const jobs = c.jobs.map(function (j) {
  const ok = j.verified !== false;
  return { initial: ok ? firstLetter(j.company) : '?', company: j.company, place: j.place, mode: j.mode,
    title: j.title, salary: j.salary, match: j.match || '', reason: j.reason, verified: ok };
});
if (jobs.length < 3) fail('Cần ít nhất 3 thẻ trong mục "Thẻ việc demo".');
if (!jobs[0].verified) fail('Thẻ demo đầu tiên phải là tin đã xác minh.');
put('STRIP', c.strip.map(function (s) {
  return '<li>' + TICK + '<div><h3>' + esc(s.title) + '</h3><p>' + esc(s.body) + '</p></div></li>';
}).join('\n'));
put('PAINS', c.pains.items.map(function (s) { return '<li>' + esc(s) + '</li>'; }).join('\n'));
if (c.how.steps.length !== 3) fail('Mục "Ba bước" phải có đúng 3 bước.');
c.how.steps.forEach(function (s, i) {
  put('step' + (i + 1) + '.title', esc(s.title));
  put('step' + (i + 1) + '.body', esc(s.body));
});
put('SAFETY_ITEMS', c.safety.items.map(function (s) { return '<li>' + TICK + '<span>' + esc(s) + '</span></li>'; }).join('\n'));
put('COMPARE_ROWS', c.compare.rows.map(function (r) {
  return '<tr role="row"><th role="rowheader" scope="row">' + esc(r.label) + '</th>' +
    '<td role="cell" data-label="' + esc(c.compare.cot1) + '">' + esc(r.a) + '</td>' +
    '<td role="cell" data-label="' + esc(c.compare.cot2) + '">' + esc(r.b) + '</td>' +
    '<td role="cell" class="us" data-label="' + esc(c.compare.cot3) + '">' + esc(r.c) + '</td></tr>';
}).join('\n'));
put('FAQ_ITEMS', c.faq.map(function (f, i) {
  return '<details' + (i === 0 ? ' open' : '') + '><summary><span>' + esc(f.q) + '</span></summary><p>' + esc(f.a) + '</p></details>';
}).join('\n'));

// Trích dẫn: chỉ hiện khi CMS bật "hien_thi" (chỉ bật khi có trích dẫn THẬT đã xin phép)
put('QUOTES', c.quotes && c.quotes.hien_thi === true && c.quotes.items.length
  ? '<section class="wrap quotes"><h2>' + esc(c.quotes.h2) + '</h2>' + (c.quotes.note ? '<p class="lead">' + esc(c.quotes.note) + '</p>' : '') +
    '<div class="quote-list">' + c.quotes.items.map(function (q) { return '<blockquote>' + esc(q) + '</blockquote>'; }).join('') + '</div></section>'
  : '');

// Mạng xã hội: chỉ hiện kênh đã có link https
const social = [['tiktok', 'TikTok'], ['instagram', 'Instagram'], ['facebook', 'Facebook']]
  .map(function (s) { return [safeUrl(c.footer[s[0]]), s[1]]; })
  .filter(function (s) { return s[0]; });
put('SOCIAL', social.length
  ? '<nav aria-label="Mạng xã hội"><p class="foot-title">Theo dõi</p>' + social.map(function (s) {
      return '<a href="' + esc(s[0]) + '" target="_blank" rel="noopener noreferrer">' + s[1] + '</a>';
    }).join('') + '</nav>'
  : '');

/* ---------- SEO ---------- */
put('JSONLD', json({
  '@context': 'https://schema.org',
  '@graph': [
    { '@type': 'Organization', '@id': 'https://godart.vn/#org', name: 'GoDart', url: 'https://godart.vn/',
      logo: 'https://godart.vn/icon-512.png', email: c.footer.email, description: c.seo.description, areaServed: 'VN',
      sameAs: social.length ? social.map(function (s) { return s[0]; }) : undefined },
    { '@type': 'WebSite', '@id': 'https://godart.vn/#website', name: 'GoDart', url: 'https://godart.vn/', inLanguage: 'vi',
      publisher: { '@id': 'https://godart.vn/#org' } },
    { '@type': 'FAQPage', '@id': 'https://godart.vn/#faq', inLanguage: 'vi',
      mainEntity: c.faq.map(function (f) {
        return { '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } };
      }) }
  ]
}));
put('JOBS_JSON', json(jobs));

/* ---------- Token đơn {{a.b}} ---------- */
(function flat(o, prefix) {
  Object.keys(o).forEach(function (k) {
    const key = prefix ? prefix + '.' + k : k;
    if (Array.isArray(o[k])) return;
    if (o[k] !== null && typeof o[k] === 'object') flat(o[k], key);
    else put(key, esc(o[k]));
  });
})(c, '');
Object.keys(jobs[0]).forEach(function (k) { put('job1.' + k, esc(jobs[0][k])); });

// Sót token → dừng, để Netlify không đưa trang hỏng lên
const leftover = html.match(/{{[A-Za-z0-9_.]+}}/g);
if (leftover) fail('Thiếu nội dung cho: ' + Array.from(new Set(leftover)).join(', '));

/* ---------- Ghi dist/ ---------- */
fs.rmSync(DIST, { recursive: true, force: true });
fs.mkdirSync(DIST, { recursive: true });
fs.writeFileSync(path.join(DIST, 'index.html'), html);
fs.cpSync(path.join(ROOT, 'admin'), path.join(DIST, 'admin'), { recursive: true });
fs.cpSync(path.join(ROOT, 'static'), DIST, { recursive: true });
const today = new Date().toISOString().slice(0, 10);
fs.writeFileSync(path.join(DIST, 'sitemap.xml'),
  '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
  ['https://godart.vn/', 'https://godart.vn/quyen-rieng-tu'].map(function (u) {
    return '  <url><loc>' + u + '</loc><lastmod>' + today + '</lastmod></url>\n';
  }).join('') + '</urlset>\n');
console.log('OK: dist/index.html (' + Buffer.byteLength(html) + ' bytes)');
