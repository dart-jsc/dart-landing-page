/**
 * Ráp nội dung vào khung thiết kế. Netlify (build.js) và trang quản trị dùng chung file này,
 * nên bản xem trước luôn giống trang thật.
 * opt.preview: thêm dấu vết để bấm vào chữ là mở đúng ô sửa.
 */
(function (root, make) {
  if (typeof module === 'object' && module.exports) module.exports = make(require('./schema.js')); else root.GoDartRender = make(root.GoDartSchema);
})(typeof self !== 'undefined' ? self : this, function (S) {
  'use strict';
  var TICK = '<svg class="tick" viewBox="0 0 24 24" aria-hidden="true"><polyline points="5,12.5 10,17.5 19,7"></polyline></svg>';
  var STATUS = { 'Hàng chờ': ['', 1], 'Cần bạn': [' st--ask', 2], 'Đã gửi': ['', 3], 'Phỏng vấn': [' st--iv', 4] };
  var HIDE = S.sections.filter(function (s) { return s.hide; }).map(function (s) { return s.id; });

  // Chữ từ CMS luôn được escape để không phá vỡ HTML
  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;'); }
  // JSON nhúng vào <script>: chặn </script>
  function json(o) { return JSON.stringify(o).replace(/</g, '\\u003c').replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029'); }
  // Chỉ nhận link https, tránh javascript: hay link rỗng
  function safeUrl(u) { u = String(u || '').trim(); return /^https:\/\/[^\s"'<>]+$/.test(u) ? u : ''; }
  function on(c, id) { return !(c.hien && c.hien[id] === false); }

  function maker(c, tpl, opt) {
    var html = tpl;
    var r = {
      // Chữ, kèm dấu vết đường dẫn khi xem trước
      m: function (path, val) { var v = esc(val === undefined ? S.get(c, path) : val); return opt.preview ? '\ue000' + path + '\ue001' + v : v; },
      // split/join thay vì replace: chữ CMS chứa "$&" không bị hiểu nhầm
      put: function (token, value) { html = html.split('{{' + token + '}}').join(value); },
      cut: function (id) { html = html.replace(new RegExp('<!--s:' + id + '-->[\\s\\S]*?<!--/s:' + id + '-->', 'g'), ''); },
      flat: function (o, prefix) {
        Object.keys(o).forEach(function (k) {
          var key = prefix ? prefix + '.' + k : k;
          if (Array.isArray(o[k])) return;
          if (o[k] !== null && typeof o[k] === 'object') r.flat(o[k], key);
          else r.put(key, r.m(key));
        });
      },
      // Sót token thì dừng, để Netlify không đưa trang hỏng lên
      done: function () {
        var left = html.match(/{{[A-Za-z0-9_.]+}}/g);
        if (left) throw new Error('Thiếu nội dung cho: ' + left.filter(function (x, i) { return left.indexOf(x) === i; }).join(', '));
        return html.replace(/<!--\/?s:[a-z_]+-->/g, '');
      }
    };
    return r;
  }

  /* ===== Phần dùng chung cho mọi trang: đo lường, Search Console ===== */
  function headExtra(c, opt) {
    var out = '';
    if (/^[A-Za-z0-9_-]{20,90}$/.test(c.seo.gsc || '')) out += '<meta name="google-site-verification" content="' + esc(c.seo.gsc) + '">\n';
    return out;
  }
  // Chỉ tải Google Analytics / Tag Manager sau khi người xem bấm Đồng ý
  function analytics(c, opt) {
    var ga = /^G-[A-Z0-9]{4,14}$/.test(c.seo.ga4 || '') ? c.seo.ga4 : '', gtm = /^GTM-[A-Z0-9]{4,10}$/.test(c.seo.gtm || '') ? c.seo.gtm : '';
    if (opt.preview || (!ga && !gtm)) return '';
    var cfg = json({ ga: ga || '', gtm: gtm || '' });
    return '<div class="gd-ck" id="gd-ck" role="region" aria-label="Cookie" hidden><p>' + esc(c.seo.consent) + ' <a href="/quyen-rieng-tu">Xem thêm</a></p><div><button type="button" data-v="0">Không</button><button type="button" data-v="1">Đồng ý</button></div></div>\n' +
      '<style>.gd-ck{position:fixed;left:16px;right:16px;bottom:16px;z-index:90;max-width:560px;margin:0 auto;display:flex;flex-wrap:wrap;align-items:center;gap:12px 18px;padding:16px 18px;border-radius:16px;background:#142C42;color:#DCE9F3;font:500 15px/1.5 \'Be Vietnam Pro\',sans-serif;box-shadow:0 10px 30px rgba(6,18,30,.35)}.gd-ck[hidden]{display:none}.gd-ck p{margin:0;flex:1 1 260px}.gd-ck a{color:#6FC0EF}.gd-ck div{display:flex;gap:8px}.gd-ck button{font:700 15px/1 inherit;font-family:inherit;min-height:44px;padding:0 18px;border-radius:999px;border:1.5px solid #34556F;background:none;color:#F5FAFD;cursor:pointer}.gd-ck button[data-v="1"]{background:#F26B2C;border-color:#F26B2C;color:#142C42}</style>\n' +
      '<script>(function(){var C=' + cfg + ',K="gd-cookie",b=document.getElementById("gd-ck"),v=null;try{v=localStorage.getItem(K)}catch(e){}' +
      'function load(){window.dataLayer=window.dataLayer||[];function g(){dataLayer.push(arguments)}window.gtag=g;' +
      'if(C.gtm){dataLayer.push({"gtm.start":Date.now(),event:"gtm.js"});add("https://www.googletagmanager.com/gtm.js?id="+C.gtm)}' +
      'if(C.ga){g("js",new Date());g("config",C.ga);add("https://www.googletagmanager.com/gtag/js?id="+C.ga)}}' +
      'function add(u){var s=document.createElement("script");s.async=true;s.src=u;document.head.appendChild(s)}' +
      'window.gdCookie=function(){try{localStorage.removeItem(K)}catch(e){}b.hidden=false};' +
      'b.addEventListener("click",function(e){var x=e.target.getAttribute("data-v");if(!x)return;try{localStorage.setItem(K,x)}catch(e){}b.hidden=true;if(x==="1")load()});' +
      'if(v==="1")load();else if(v!=="0")b.hidden=false})()</' + 'script>';
  }
  function cookieLink(c) { return /^G-[A-Z0-9]{4,14}$/.test(c.seo.ga4 || '') || /^GTM-[A-Z0-9]{4,10}$/.test(c.seo.gtm || '') ? '<a href="#" onclick="gdCookie&&gdCookie();return false">Tuỳ chọn cookie</a>' : ''; }
  function published(c) {
    return (c.blog || []).filter(function (p) { return p && p.nhap === false; }).sort(function (a, b) { return a.date < b.date ? 1 : a.date > b.date ? -1 : 0; });
  }

  /* ===== Chữ bài viết: định dạng gọn, an toàn ===== */
  function inline(t) {
    return t.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
      .replace(/\[([^\]]+)\]\(((?:https:\/\/|\/(?!\/)|#)[^\s()"<>]*)\)/g, function (_, txt, url) {
        var out = /^https:\/\//.test(url) && !/^https:\/\/(www\.)?godart\.vn(\/|$)/.test(url);
        return '<a href="' + url + '"' + (out ? ' target="_blank" rel="noopener"' : '') + '>' + txt + '</a>';
      });
  }
  function md(text, path, m) {
    var out = [], lines = String(text || '').replace(/\r/g, '').split('\n'), i = 0, toc = [];
    function chunk(re) { var a = []; while (i < lines.length && re.test(lines[i])) a.push(lines[i++]); return a; }
    while (i < lines.length) {
      var l = lines[i], h;
      if (!l.trim()) { i++; continue; }
      if ((h = /^(#{2,3})\s+(.+)$/.exec(l))) {
        var id = 'p-' + (toc.length + 1);
        if (h[1].length === 2) toc.push({ id: id, t: h[2].trim() });
        out.push('<h' + h[1].length + ' id="' + (h[1].length === 2 ? id : '') + '">' + inline(m(path, h[2].trim())) + '</h' + h[1].length + '>'); i++; continue;
      }
      if (/^[-*]\s+/.test(l)) { out.push('<ul>' + chunk(/^[-*]\s+/).map(function (x) { return '<li>' + inline(m(path, x.replace(/^[-*]\s+/, ''))) + '</li>'; }).join('') + '</ul>'); continue; }
      if (/^\d+[.)]\s+/.test(l)) { out.push('<ol>' + chunk(/^\d+[.)]\s+/).map(function (x) { return '<li>' + inline(m(path, x.replace(/^\d+[.)]\s+/, ''))) + '</li>'; }).join('') + '</ol>'); continue; }
      if (/^\|.*\|\s*$/.test(l)) {
        var rows = chunk(/^\|.*\|\s*$/).filter(function (x) { return !/^\|[\s:|-]+\|\s*$/.test(x); }).map(function (x) { return x.trim().slice(1, -1).split('|').map(function (c) { return c.trim(); }); });
        out.push('<div class="tbl"><table>' + rows.map(function (r, n) { var t = n ? 'td' : 'th'; return '<tr>' + r.map(function (c) { return '<' + t + '>' + inline(m(path, c)) + '</' + t + '>'; }).join('') + '</tr>'; }).join('') + '</table></div>'); continue;
      }
      if (/^>\s?/.test(l)) { out.push('<blockquote><p>' + inline(m(path, chunk(/^>\s?/).map(function (x) { return x.replace(/^>\s?/, ''); }).join(' '))) + '</p></blockquote>'); continue; }
      var p = [];
      while (i < lines.length && lines[i].trim() && !/^(#{2,3}\s|[-*]\s|\d+[.)]\s|>|\|)/.test(lines[i])) p.push(lines[i++].trim());
      out.push('<p>' + inline(m(path, p.join(' '))) + '</p>');
    }
    return { html: out.join('\n').replace(/ id=""/g, ''), toc: toc };
  }
  function vnDate(d) { var x = String(d || '').split('-'); return x.length === 3 ? Number(x[2]) + '/' + Number(x[1]) + '/' + x[0] : ''; }

  /* ===== Blog: khung chung + trang mục lục + trang bài ===== */
  function layout(c, tpl, opt, o) {
    var r = maker(c, tpl, opt);
    r.put('TITLE', esc(o.title)); r.put('DESC', esc(o.desc)); r.put('CANON', o.url); r.put('ROBOTS', o.noindex ? '<meta name="robots" content="noindex">\n' : '');
    r.put('OG', '<meta property="og:type" content="' + (o.article ? 'article' : 'website') + '">\n<meta property="og:title" content="' + esc(o.title) + '">\n<meta property="og:description" content="' + esc(o.desc) + '">\n<meta property="og:url" content="' + o.url + '">\n<meta property="og:image" content="https://godart.vn' + esc(o.image || c.seo.og_image) + '">\n<meta property="og:locale" content="vi_VN">\n<meta name="twitter:card" content="summary_large_image">');
    r.put('HEAD_EXTRA', headExtra(c, opt) + (o.feed ? '<link rel="alternate" type="application/rss+xml" title="Blog GoDart" href="https://godart.vn/feed.xml">\n' : ''));
    r.put('JSONLD', json({ '@context': 'https://schema.org', '@graph': o.ld }));
    r.put('MAIN', o.main); r.put('MAIN_CLASS', o.band ? ' class="has-band"' : ''); r.put('NAV', esc(c.blog_home.nav)); r.put('CTA', esc(c.header.cta)); r.put('EMAIL', esc(c.footer.email)); r.put('COPY', esc(c.footer.copyright));
    r.put('COOKIE_LINK', cookieLink(c)); r.put('ANALYTICS', analytics(c, opt));
    return r.done();
  }
  function crumbs(list) {
    return { '@type': 'BreadcrumbList', itemListElement: list.map(function (x, i) { return { '@type': 'ListItem', position: i + 1, name: x[0], item: x[1] }; }) };
  }
  // Chủ đề nào cũng có một tông màu cố định của thương hiệu
  var TONES = { 'An toàn': 'o', 'Quyền lợi': 'n', 'Lương': '', 'Tìm việc': 'p', 'Phỏng vấn': 'p', 'CV': 'p' };
  function tone(t) { var k = TONES[t]; if (k === undefined) { var h = 0; String(t).split('').forEach(function (ch) { h = (h * 31 + ch.charCodeAt(0)) % 997; }); k = ['', 'o', 'n', 'p'][h % 4]; } return 'tag' + (k ? ' tag--' + k : ''); }
  var SYM = '<svg class="sym" viewBox="0 0 96 96" aria-hidden="true"><circle cx="52" cy="48" r="28"></circle><polygon points="4,21 52,48 4,75"></polygon></svg>';
  function mins(p) { return Math.max(1, Math.round(S.words(p.body) / 220)); }
  function metaRow(p) { return '<span class="meta"><time datetime="' + esc(p.date) + '">' + vnDate(p.date) + '</time><i aria-hidden="true"></i><span>' + mins(p) + ' phút đọc</span></span>'; }
  function pic(p, eager) { return p.cover ? '<img src="' + esc(p.cover) + '" alt="' + esc(p.cover_alt) + '" width="1200" height="630" loading="' + (eager ? 'eager' : 'lazy') + '"' + (eager ? ' fetchpriority="high"' : '') + '>' : '<span class="ph" aria-hidden="true"></span>'; }
  function card(p, i, m, o) {
    o = o || {};
    var tags = p.tags || [];
    return '<li class="post' + (o.feat ? ' is-feat' : '') + (o.size ? ' ' + o.size : '') + '" data-tags="' + esc(tags.join('|')) + '"' + (o.feat ? ' hidden' : '') + '><a href="/blog/' + esc(p.slug) + '/"><span class="img">' + pic(p) + (tags[0] ? '<span class="' + tone(tags[0]) + '">' + esc(tags[0]) + '</span>' : '') + '</span>' +
      '<b>' + m('blog.' + i + '.title', p.title) + '</b><span class="sum">' + m('blog.' + i + '.summary', p.summary) + '</span>' + metaRow(p) + '</a></li>';
  }
  // Lưới 3 cột không để hở: dư 2 thì 2 bài đầu nằm to, dư 1 thì bài đầu nằm ngang hết hàng
  function shape(n, k) { var r = n % 3; return k < 0 ? '' : r === 2 && k < 2 ? 'wide' : r === 1 && k === 0 ? 'full' : ''; }
  function band(c) {
    return '<section class="cta-band">' + SYM + '<div class="wrap"><div><h2>Tìm việc kiểu quẹt, chỉ nộp vào tin đã xác minh.</h2><p>GoDart đang mở dùng thử theo từng nhóm. Để lại liên hệ, mình nhắn bạn khi tới lượt.</p></div><a class="btn btn--dark" href="/#waitlist">' + esc(c.header.cta) + '</a></div></section>';
  }
  function blog(c, tpl, opt) {
    opt = opt || {};
    var m = function (path, v) { var x = esc(v === undefined ? S.get(c, path) : v); return opt.preview ? '\ue000' + path + '\ue001' + x : x; };
    var list = published(c), idx = function (p) { return c.blog.indexOf(p); }, b = c.blog_home, f = list[0];
    var tags = {}; list.forEach(function (p) { (p.tags || []).forEach(function (t) { tags[t] = (tags[t] || 0) + 1; }); });
    var order = Object.keys(tags).sort(function (x, y) { return tags[y] - tags[x] || (x < y ? -1 : 1); });
    var latest = list.reduce(function (d, p) { var u = p.updated || p.date; return u > d ? u : d; }, '');
    var chips = order.length > 1 ? '<div class="chips" role="group" aria-label="Lọc theo chủ đề"><button type="button" class="chip" data-tag="" aria-pressed="true" hidden>Tất cả <small>' + list.length + '</small></button>' +
      order.map(function (t) { return '<button type="button" class="chip" data-tag="' + esc(t) + '" aria-pressed="false" hidden>' + esc(t) + ' <small>' + tags[t] + '</small></button>'; }).join('') + '</div>' : '<div class="chips"></div>';
    var hero = '<section class="b-hero dark">' + SYM + '<div class="wrap"><p class="kicker">Từ đội GoDart</p><h1>' + m('blog_home.h1') + '</h1><p class="intro">' + m('blog_home.intro') + '</p>' +
      (list.length ? '<p class="b-stat">' + list.length + ' bài · cập nhật ' + vnDate(latest) + '</p>' : '') + chips + '</div></section>';
    var body = !list.length ? '<div class="wrap"><p class="empty">Chưa có bài nào được đăng.' + (opt.preview ? ' Bài đang là bản nháp không hiện ở đây.' : '') + '</p></div>' :
      '<div class="wrap"><div class="feat"><a href="/blog/' + esc(f.slug) + '/"><span class="img">' + pic(f, true) + '</span><span class="txt"><span class="lbl">Bài mới nhất</span>' +
        ((f.tags || [])[0] ? '<span><span class="' + tone(f.tags[0]) + '">' + esc(f.tags[0]) + '</span></span>' : '') + '<b>' + m('blog.' + idx(f) + '.title', f.title) + '</b><span class="sum">' + m('blog.' + idx(f) + '.summary', f.summary) + '</span>' + metaRow(f) +
        '<span class="more-link">Đọc bài <i aria-hidden="true"></i></span></span></a></div>' +
      (list.length > 1 ? '<div class="sec-h"><h2 id="all-h" data-all="Tất cả bài viết">Tất cả bài viết</h2><span id="all-n" aria-live="polite">' + (list.length - 1) + ' bài</span></div>' : '') +
      '<ul class="posts posts--all">' + list.map(function (p, n) { return card(p, idx(p), m, { feat: n === 0, size: shape(list.length - 1, n - 1) }); }).join('') + '</ul></div>';
    return layout(c, tpl, opt, { title: b.title, desc: b.description, url: 'https://godart.vn/blog/', main: hero + body + band(c), feed: true, band: true,
      ld: [{ '@type': 'Blog', '@id': 'https://godart.vn/blog/#blog', name: b.h1, description: b.description, url: 'https://godart.vn/blog/', inLanguage: 'vi', publisher: { '@type': 'Organization', name: 'GoDart', url: 'https://godart.vn/' },
        blogPost: list.slice(0, 30).map(function (p) { return { '@type': 'BlogPosting', headline: p.title, url: 'https://godart.vn/blog/' + p.slug + '/', datePublished: p.date }; }) }, crumbs([['GoDart', 'https://godart.vn/'], [b.h1, 'https://godart.vn/blog/']])] });
  }
  var ICON = { link: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/></svg>', fb: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 3h-2.5A3.5 3.5 0 0 0 9 6.5V9H7v3.5h2V21h3.5v-8.5H15l.5-3.5h-3V7a1 1 0 0 1 1-1H15z"/></svg>', li: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9h4v11H4zM6 4a2 2 0 1 1 0 4 2 2 0 0 1 0-4zM10 9h3.8v1.6c.6-1 1.8-1.9 3.6-1.9 3.4 0 3.6 2.3 3.6 5V20h-4v-4.7c0-1.3 0-2.8-1.7-2.8s-1.9 1.3-1.9 2.7V20H10z"/></svg>' };
  function share(url, cls) {
    var u = encodeURIComponent(url);
    return '<div class="share ' + (cls || '') + '"><p>Chia sẻ bài</p><div><button type="button" data-copy>' + ICON.link + '<span>Chép link</span></button>' +
      '<a href="https://www.facebook.com/sharer/sharer.php?u=' + u + '" target="_blank" rel="noopener">' + ICON.fb + '<span>Facebook</span></a>' +
      '<a href="https://www.linkedin.com/sharing/share-offsite/?url=' + u + '" target="_blank" rel="noopener">' + ICON.li + '<span>LinkedIn</span></a></div></div>';
  }
  function post(c, tpl, i, opt) {
    opt = opt || {};
    var p = c.blog[i], m = function (path, v) { var x = esc(v === undefined ? S.get(c, path) : v); return opt.preview ? '\ue000' + path + '\ue001' + x : x; };
    var body = md(p.body, 'blog.' + i + '.body', m), url = 'https://godart.vn/blog/' + p.slug + '/';
    var tags = p.tags || [], rel = published(c).filter(function (x) { return x !== p && (x.tags || []).some(function (t) { return tags.indexOf(t) > -1; }); });
    rel = rel.concat(published(c).filter(function (x) { return x !== p && rel.indexOf(x) < 0; })).slice(0, 3);
    var hero = '<section class="p-hero dark">' + SYM + '<div class="wrap"><nav class="crumb" aria-label="Đường dẫn"><a href="/">GoDart</a><span aria-hidden="true">/</span><a href="/blog/">' + esc(c.blog_home.h1) + '</a></nav>' +
      (tags.length ? '<p class="tags">' + tags.map(function (t, n) { return '<span class="' + tone(t) + '">' + m('blog.' + i + '.tags.' + n, t) + '</span>'; }).join('') + '</p>' : '') +
      '<h1>' + m('blog.' + i + '.title') + '</h1><p class="lede">' + m('blog.' + i + '.summary') + '</p>' +
      '<div class="by"><span class="av" aria-hidden="true"><svg width="30" height="30" viewBox="0 0 96 96"><circle cx="52" cy="48" r="28" fill="none" stroke="#6FC0EF" stroke-width="12"></circle><polygon points="4,21 52,48 4,75" fill="#F26B2C"></polygon></svg></span><div><b>' + (p.author ? m('blog.' + i + '.author') : 'Đội GoDart') + '</b><span class="meta"><time datetime="' + esc(p.date) + '">' + vnDate(p.date) + '</time>' +
      (p.updated && p.updated !== p.date ? '<i aria-hidden="true"></i><span>Cập nhật <time datetime="' + esc(p.updated) + '">' + vnDate(p.updated) + '</time></span>' : '') + '<i aria-hidden="true"></i><span>' + mins(p) + ' phút đọc</span></span></div></div></div></section>';
    var cover = '<div class="wrap p-cover">' + (p.cover ? '<img src="' + esc(p.cover) + '" alt="' + esc(p.cover_alt) + '" width="1200" height="630" fetchpriority="high">' : '<span class="ph" aria-hidden="true"></span>') + '</div>';
    var side = '<aside class="side">' + (body.toc.length >= 2 ? '<details class="toc" open><summary>Trong bài này</summary><nav aria-label="Mục lục"><ol>' + body.toc.map(function (t) { return '<li><a href="#' + t.id + '">' + esc(t.t) + '</a></li>'; }).join('') + '</ol></nav></details>' : '') + share(url) + '</aside>';
    var art = '<article class="art"><div class="prose">' + body.html + '</div>' +
      ((p.faq || []).length ? '<section class="qa" aria-labelledby="qa-h"><h2 id="qa-h">Hỏi nhanh, đáp gọn</h2>' + p.faq.map(function (f, n) { return '<details' + (n === 0 || opt.preview ? ' open' : '') + '><summary>' + m('blog.' + i + '.faq.' + n + '.q') + '</summary><p>' + m('blog.' + i + '.faq.' + n + '.a') + '</p></details>'; }).join('') + '</section>' : '') +
      share(url, 'end-share') +
      '<aside class="join">' + SYM + '<h2>Tìm việc kiểu quẹt, chỉ nộp vào tin đã xác minh.</h2><p>Lương ghi rõ trên thẻ, tin đòi đặt cọc bị giữ lại. GoDart đang mở dùng thử theo từng nhóm.</p><a class="btn" href="/#waitlist">' + esc(c.header.cta) + '</a></aside></article>';
    var more = rel.length ? '<div class="wrap"><div class="sec-h"><h2>Đọc tiếp</h2></div><ul class="posts">' + rel.map(function (x) { return card(x, c.blog.indexOf(x), function (pp, v) { return esc(v); }); }).join('') + '</ul></div>' : '';
    return layout(c, tpl, opt, { title: p.seo_title || p.title, desc: p.summary, url: url, image: p.cover, noindex: p.noindex === true || p.nhap !== false, article: true, main: hero + cover + '<div class="wrap p-body">' + side + art + '</div>' + more,
      ld: [{ '@type': 'BlogPosting', '@id': url + '#bai', headline: p.title, description: p.summary, datePublished: p.date, dateModified: p.updated || p.date, inLanguage: 'vi', url: url, mainEntityOfPage: url,
        image: 'https://godart.vn' + (p.cover || c.seo.og_image), keywords: tags.concat(p.keyword ? [p.keyword] : []).join(', ') || undefined, wordCount: S.words(p.body),
        author: { '@type': p.author && !/godart/i.test(p.author) ? 'Person' : 'Organization', name: p.author || 'GoDart' }, publisher: { '@type': 'Organization', name: 'GoDart', logo: { '@type': 'ImageObject', url: 'https://godart.vn/icon-512.png' } } },
        crumbs([['GoDart', 'https://godart.vn/'], [c.blog_home.h1, 'https://godart.vn/blog/'], [p.title, url]])].concat((p.faq || []).length ? [{ '@type': 'FAQPage', '@id': url + '#hoi-dap', mainEntity: p.faq.map(function (f) { return { '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } }; }) }] : []) });
  }
  // Các file phụ cho Netlify: sitemap, RSS, chuyển hướng
  function extras(c, today) {
    var xml = function (s) { return esc(s); }, list = published(c);
    var urls = [['https://godart.vn/', today]];
    if (!c.privacy.noindex) urls.push(['https://godart.vn/quyen-rieng-tu', today]);
    if (list.length) urls.push(['https://godart.vn/blog/', list[0].date]);
    list.forEach(function (p) { if (!p.noindex) urls.push(['https://godart.vn/blog/' + p.slug + '/', p.updated || p.date]); });
    var sitemap = '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + urls.map(function (u) { return '  <url><loc>' + u[0] + '</loc><lastmod>' + u[1] + '</lastmod></url>\n'; }).join('') + '</urlset>\n';
    var feed = list.length ? '<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0"><channel><title>' + xml(c.blog_home.h1) + '</title><link>https://godart.vn/blog/</link><description>' + xml(c.blog_home.description) + '</description><language>vi</language>\n' +
      list.slice(0, 30).map(function (p) { return '<item><title>' + xml(p.title) + '</title><link>https://godart.vn/blog/' + p.slug + '/</link><guid>https://godart.vn/blog/' + p.slug + '/</guid><pubDate>' + new Date(p.date + 'T08:00:00+07:00').toUTCString() + '</pubDate><description>' + xml(p.summary) + '</description></item>\n'; }).join('') + '</channel></rss>\n' : '';
    var redirects = (c.redirects || []).map(function (r) { return r.from + ' ' + r.to + ' 301'; }).join('\n');
    // llms.txt: bản đồ ngắn cho các trợ lý AI (https://llmstxt.org)
    var llms = '# GoDart\n\n> ' + c.seo.description + '\n\nGoDart là ứng dụng tìm việc kiểu quẹt cho người trẻ Việt Nam, đang phát triển và mở dùng thử theo nhóm. Quẹt phải để ứng tuyển, chỉ gửi đơn vào tin đã xác minh, lương hiện rõ trên thẻ.\n\n## Trang chính\n\n- [Trang chủ](https://godart.vn/): giới thiệu, cách hoạt động, an toàn, câu hỏi thường gặp, đăng ký trải nghiệm sớm\n' + (c.privacy.noindex ? '' : '- [Quyền riêng tư](https://godart.vn/quyen-rieng-tu): dữ liệu danh sách chờ\n') +
      (list.length ? '\n## Blog\n\n' + list.filter(function (p) { return !p.noindex; }).map(function (p) { return '- [' + p.title + '](https://godart.vn/blog/' + p.slug + '/): ' + p.summary; }).join('\n') + '\n' : '') +
      '\n## Câu hỏi thường gặp\n\n' + c.faq.map(function (f) { return '- ' + f.q + ' ' + f.a; }).join('\n') + '\n\nLiên hệ: ' + c.footer.email + '\n';
    return { sitemap: sitemap, feed: feed, llms: llms, redirects: redirects ? redirects + '\n' : '' };
  }

  function page(c, tpl, opt) {
    opt = opt || {};
    var r = maker(c, tpl, opt), m = r.m, put = r.put;
    HIDE.forEach(function (id) { if (!on(c, id)) r.cut(id); });

    var jobs = c.jobs.map(function (j) {
      var p = S.salary(j.salary), ok = j.verified === true;
      return { company: j.company, place: j.place, mode: j.mode, title: j.title, pay: p.a + '–' + p.b, unit: p.unit, lo: p.lo, hi: p.hi, match: ok ? j.match : 0, reasons: j.reasons.slice(0, 2), verified: ok, score: ok ? 4 : j.diem };
    });

    var tb = c.thong_bao, link = safeUrl(tb.link) || (/^#[a-z]+$/.test(tb.link || '') ? tb.link : '');
    put('NOTICE', tb.hien_thi === true && tb.text
      ? '<div class="notice" id="notice" data-den="' + esc(tb.den_ngay) + '"><p><span>' + m('thong_bao.text') + '</span>' + (tb.link_text && link ? ' <a href="' + esc(link) + '">' + m('thong_bao.link_text') + '</a>' : '') + '</p></div>' : '');
    put('STRIP', c.strip.map(function (s, i) { return '<li>' + TICK + '<div><h3>' + m('strip.' + i + '.title') + '</h3><p>' + m('strip.' + i + '.body') + '</p></div></li>'; }).join('\n'));
    put('TICKER', c.ticker.map(function (s, i) { return '<li>' + m('ticker.' + i) + '</li>'; }).join(''));
    // Tiêu đề hai màu: phần sau dấu phẩy đầu tiên đổi màu
    ['how', 'safety', 'tracker', 'compare'].forEach(function (k) {
      var h = c[k].h2, i = h.indexOf(', ');
      put(k + '.h2', i < 0 ? m(k + '.h2') : m(k + '.h2', h.slice(0, i + 1)) + ' <span class="two">' + m(k + '.h2', h.slice(i + 2)) + '</span>');
    });
    put('PAINS', c.pains.items.map(function (s, i) { return '<li><span>' + m('pains.items.' + i) + '</span></li>'; }).join('\n'));
    c.how.steps.forEach(function (s, i) {
      put('step' + (i + 1) + '.title', m('how.steps.' + i + '.title'));
      put('step' + (i + 1) + '.body', m('how.steps.' + i + '.body'));
    });
    put('SAFETY_ITEMS', c.safety.items.map(function (s, i) { return '<li>' + TICK + '<span>' + m('safety.items.' + i) + '</span></li>'; }).join('\n'));
    ['a', 'b', 'c'].forEach(function (k) {
      put('COMPARE_' + k.toUpperCase(), c.compare.rows.map(function (x, i) {
        var p = 'compare.rows.' + i + '.';
        return '<div><dt>' + m(p + 'label') + '</dt><dd>' + m(p + k) + '</dd></div>';
      }).join('\n'));
    });
    put('GATE_CASES', c.safety.cases.map(function (x, i) {
      var p = 'safety.cases.' + i + '.';
      return '<button class="ticket" type="button" aria-pressed="' + (i === 0) + '"><b>' + m(p + 'title') + '</b><small>' + m(p + 'meta') + '</small></button>';
    }).join('\n'));
    put('GATE_CHECKS', c.safety.checks.map(function (t, i) {
      return '<li class="ok"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5 L10 17.5 L19 7"></path></svg><span>' + m('safety.checks.' + i) + '</span><em>Ổn</em></li>';
    }).join('\n'));
    put('GATE_JSON', json({ cases: c.safety.cases.map(function (x) { return { checks: [x.c1 === true, x.c2 === true, x.c3 === true, x.c4 === true] }; }), ok: c.safety.ok, hold: c.safety.hold }));
    put('TRACKER_ROWS', c.tracker.rows.map(function (x, i) {
      var st = STATUS[x.status], p = 'tracker.rows.' + i + '.';
      return '<li><div class="firm-txt"><b>' + m(p + 'title') + '</b><small>' + m(p + 'company') + '</small></div><span class="st' + st[0] + '">' + m(p + 'status') + '</span><i class="bar" style="--p:' + st[1] + '" aria-hidden="true"></i></li>';
    }).join('\n'));
    put('FAQ_ITEMS', c.faq.map(function (f, i) {
      return '<details' + (i === 0 || opt.preview ? ' open' : '') + '><summary><span>' + m('faq.' + i + '.q') + '</span></summary><p>' + m('faq.' + i + '.a') + '</p></details>';
    }).join('\n'));
    // Trích dẫn: chỉ hiện khi bật (chỉ bật khi có trích dẫn THẬT đã xin phép)
    put('QUOTES', c.quotes.hien_thi === true
      ? '<section class="wrap quotes"><h2>' + m('quotes.h2') + '</h2>' + (c.quotes.note ? '<p class="lead">' + m('quotes.note') + '</p>' : '') +
        '<div class="quote-list">' + c.quotes.items.map(function (q, i) {
          return '<blockquote><p>' + m('quotes.items.' + i + '.text') + '</p>' + (q.name ? '<cite>' + m('quotes.items.' + i + '.name') + '</cite>' : '') + '</blockquote>';
        }).join('') + '</div></section>'
      : '');
    // Mạng xã hội: chỉ hiện kênh đã có link https
    var social = [['tiktok', 'TikTok'], ['instagram', 'Instagram'], ['facebook', 'Facebook']]
      .map(function (s) { return [safeUrl(c.footer[s[0]]), s[1]]; }).filter(function (s) { return s[0]; });
    put('SOCIAL', social.length
      ? '<nav aria-label="Mạng xã hội"><p class="foot-title">Theo dõi</p>' + social.map(function (s) { return '<a href="' + esc(s[0]) + '" target="_blank" rel="noopener noreferrer">' + s[1] + '</a>'; }).join('') + '</nav>' : '');
    // Link phụ ở hero trỏ tới mục đầu tiên còn hiện
    put('NEXT', '#' + (['how', 'safety', 'employer', 'faq'].filter(function (id) { return on(c, id); })[0] || 'waitlist'));
    put('OG_IMAGE', 'https://godart.vn' + esc(c.seo.og_image));
    put('OG_TITLE', c.seo.og_title ? m('seo.og_title') : m('seo.title'));
    put('OG_DESC', c.seo.og_description ? m('seo.og_description') : m('seo.description'));
    put('HEAD_EXTRA', headExtra(c, opt)); put('ANALYTICS', analytics(c, opt)); put('COOKIE_LINK', cookieLink(c));
    var hasBlog = published(c).length > 0;
    put('BLOG_NAV', hasBlog ? '<a href="/blog/">' + m('blog_home.nav') + '</a>' : '');

    var graph = [
      { '@type': 'Organization', '@id': 'https://godart.vn/#org', name: 'GoDart', url: 'https://godart.vn/', logo: 'https://godart.vn/icon-512.png', email: c.footer.email, description: c.seo.description, areaServed: 'VN', sameAs: social.length ? social.map(function (s) { return s[0]; }) : undefined },
      { '@type': 'WebSite', '@id': 'https://godart.vn/#website', name: 'GoDart', url: 'https://godart.vn/', inLanguage: 'vi', publisher: { '@id': 'https://godart.vn/#org' } }
    ];
    if (on(c, 'faq')) graph.push({ '@type': 'FAQPage', '@id': 'https://godart.vn/#faq', inLanguage: 'vi', mainEntity: c.faq.map(function (f) { return { '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } }; }) });
    put('JSONLD', json({ '@context': 'https://schema.org', '@graph': graph }));
    put('JOBS_JSON', json(jobs));
    put('SEND_LABEL', json(c.waitlist.button));
    Object.keys(jobs[0]).forEach(function (k) { put('job1.' + k, esc(jobs[0][k])); });
    put('JOB1_REASONS', jobs[0].reasons.map(function (s) { return '<li>' + esc(s) + '</li>'; }).join(''));
    r.flat(c, '');
    return r.done();
  }

  function privacy(c, tpl, opt) {
    var r = maker(c, tpl, opt || {}), m = r.m;
    function body(text, path) {
      var out = '', ul = false;
      String(text).split(/\n+/).forEach(function (line) {
        line = line.trim();
        if (!line) return;
        var li = /^[-•]\s+/.test(line);
        var t = m(path, line.replace(/^[-•]\s+/, '')).replace(/[a-z0-9._-]+@[a-z0-9-]+(\.[a-z0-9-]+)+/gi, '<a href="mailto:$&">$&</a>');
        if (li && !ul) out += '<ul>';
        if (!li && ul) out += '</ul>';
        ul = li;
        out += li ? '<li>' + t + '</li>' : '<p>' + t + '</p>';
      });
      return out + (ul ? '</ul>' : '');
    }
    r.put('SECTIONS', c.privacy.sections.map(function (s, i) { return '<h2>' + m('privacy.sections.' + i + '.h2') + '</h2>\n' + body(s.body, 'privacy.sections.' + i + '.body'); }).join('\n'));
    r.put('INTRO', body(c.privacy.intro, 'privacy.intro'));
    r.put('privacy.h1', m('privacy.h1'));
    r.put('privacy.title', m('privacy.title')); r.put('privacy.description', m('privacy.description'));
    r.put('ROBOTS', c.privacy.noindex ? '<meta name="robots" content="noindex">\n' : '');
    r.put('HEAD_EXTRA', headExtra(c, opt || {})); r.put('ANALYTICS', analytics(c, opt || {}));
    return r.done();
  }

  return { page: page, privacy: privacy, blog: blog, post: post, extras: extras, published: published, md: md, esc: esc };
});
