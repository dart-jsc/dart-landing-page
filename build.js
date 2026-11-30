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
[c.seo.og_image].concat((c.blog || []).map(p => p.cover)).filter(Boolean).forEach(function (img) {
  if (!fs.existsSync(path.join(ROOT, 'static', img))) fail('Không tìm thấy ảnh ' + img);
});
try {
  html = render.page(c, read('template.html'));
  priv = render.privacy(c, read('privacy.template.html'));
  var btpl = read('blog.template.html'), list = render.published(c);
  var blogPages = list.length ? [['blog/index.html', render.blog(c, btpl)]].concat(list.map(p => ['blog/' + p.slug + '/index.html', render.post(c, btpl, c.blog.indexOf(p))])) : [];
} catch (e) { fail(e.message); }

/* ---------- Ghi dist/ ---------- */
function out(f, s) { const p = path.join(DIST, f); fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, s); }
fs.rmSync(DIST, { recursive: true, force: true });
fs.mkdirSync(DIST, { recursive: true });
['admin', 'admin-du-phong'].forEach(d => fs.cpSync(path.join(ROOT, d), path.join(DIST, d), { recursive: true }));
fs.cpSync(path.join(ROOT, 'static'), DIST, { recursive: true });
out('index.html', html);
out('quyen-rieng-tu.html', priv);
blogPages.forEach(x => out(x[0], x[1]));
const ex = render.extras(c, new Date().toISOString().slice(0, 10));
if (ex.feed) out('feed.xml', ex.feed);
out('llms.txt', ex.llms);
if (ex.redirects) out('_redirects', ex.redirects);
// Trang quản trị dùng đúng bộ dựng và khung thiết kế của lần build này
['schema.js', 'render.js'].forEach(f => out('admin/' + f, read('lib/' + f)));
out('admin/template.txt', read('template.html'));
out('admin/privacy.txt', read('privacy.template.html'));
out('admin/blog.txt', read('blog.template.html'));
out('admin/site.json', raw);
out('admin-du-phong/config.yml', decap(schema.sections));
// Trang quản trị đọc file này để biết bản mới đã lên chưa
out('version.json', JSON.stringify({ content: crypto.createHash('sha256').update(raw.replace(/\r\n/g, '\n')).digest('hex'), built: new Date().toISOString() }));
out('sitemap.xml', ex.sitemap);
console.log('OK: dist/index.html (' + Buffer.byteLength(html) + ' bytes), blog ' + list.length + ' bài');
