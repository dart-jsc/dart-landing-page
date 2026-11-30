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
    return r.done();
  }

  return { page: page, privacy: privacy, esc: esc };
});
