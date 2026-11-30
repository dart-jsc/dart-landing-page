/**
 * GoDart landing: build script (không cần cài thêm gì, chỉ cần Node).
 * content/site.json + template.html → dist/. Netlify tự chạy (netlify.toml).
 * Chạy tay: node build.js
 */
'use strict';
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const schema = require('./lib/schema.js');
const render = require('./lib/render.js');
const decap = require('./lib/decap.js');

const ROOT = __dirname, DIST = path.join(ROOT, 'dist');
const read = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
function fail(msg) { console.error('BUILD LỖI: ' + msg); process.exit(1); }

const raw = read('content/site.json');
let c, html, priv;
try { c = JSON.parse(raw); } catch (e) { fail('content/site.json không đúng định dạng: ' + e.message); }
const bad = schema.check(c).errors;
if (bad.length) fail('\n' + bad.map(e => ' - ' + e.msg + ' (' + e.path + ')').join('\n'));
if (!fs.existsSync(path.join(ROOT, 'static', c.seo.og_image))) fail('Không tìm thấy ảnh chia sẻ ' + c.seo.og_image);
try {
  html = render.page(c, read('template.html'));
  priv = render.privacy(c, read('privacy.template.html'));
} catch (e) { fail(e.message); }

/* ---------- Ghi dist/ ---------- */
function out(f, s) { const p = path.join(DIST, f); fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, s); }
fs.rmSync(DIST, { recursive: true, force: true });
fs.mkdirSync(DIST, { recursive: true });
['admin', 'admin-du-phong'].forEach(d => fs.cpSync(path.join(ROOT, d), path.join(DIST, d), { recursive: true }));
fs.cpSync(path.join(ROOT, 'static'), DIST, { recursive: true });
out('index.html', html);
out('quyen-rieng-tu.html', priv);
// Trang quản trị dùng đúng bộ dựng và khung thiết kế của lần build này
['schema.js', 'render.js'].forEach(f => out('admin/' + f, read('lib/' + f)));
out('admin/template.txt', read('template.html'));
out('admin/privacy.txt', read('privacy.template.html'));
out('admin/site.json', raw);
out('admin-du-phong/config.yml', decap(schema.sections));
// Trang quản trị đọc file này để biết bản mới đã lên chưa
out('version.json', JSON.stringify({ content: crypto.createHash('sha256').update(raw.replace(/\r\n/g, '\n')).digest('hex'), built: new Date().toISOString() }));
const today = new Date().toISOString().slice(0, 10);
out('sitemap.xml',
  '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
  ['https://godart.vn/', 'https://godart.vn/quyen-rieng-tu'].map(u => '  <url><loc>' + u + '</loc><lastmod>' + today + '</lastmod></url>\n').join('') + '</urlset>\n');
console.log('OK: dist/index.html (' + Buffer.byteLength(html) + ' bytes)');
