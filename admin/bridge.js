/* Chạy bên trong trang xem trước: gỡ dấu vết, bắt cú bấm vào chữ, cuộn và tô viền theo ô đang sửa. */
(function () {
  'use strict';
  // Không chạy hiệu ứng khi đang sửa: nội dung hiện đủ ngay
  var mm = window.matchMedia;
  window.matchMedia = function (q) { return /prefers-reduced-motion/.test(q) ? { matches: true, addEventListener: function () {}, addListener: function () {} } : mm.call(window, q); };
  var A = String.fromCharCode(0xE000), B = String.fromCharCode(0xE001), MARK = new RegExp(A + '([^' + B + ']*)' + B, 'g');
  var edit = true, cur = null;
  function up(o) { o.gd = 'msg'; parent.postMessage(o, '*'); }

  function scan() {
    var w = document.createTreeWalker(document.documentElement, NodeFilter.SHOW_TEXT), n, list = [];
    while ((n = w.nextNode())) if (n.nodeValue.indexOf(A) > -1) list.push(n);
    list.forEach(function (t) {
      var p = t.parentElement, m = t.nodeValue.match(MARK)[0].slice(1, -1);
      t.nodeValue = t.nodeValue.replace(MARK, '');
      if (p && !/^(SCRIPT|STYLE|TITLE|NOSCRIPT)$/.test(p.tagName) && !p.hasAttribute('data-gd')) p.setAttribute('data-gd', m);
    });
    [].forEach.call(document.querySelectorAll('*'), function (el) {
      [].forEach.call(el.attributes, function (a) { if (a.value.indexOf(A) > -1) el.setAttribute(a.name, a.value.replace(MARK, '')); });
    });
  }
  function mark(el) {
    if (cur) cur.classList.remove('gd-on');
    cur = el;
    if (el) el.classList.add('gd-on');
  }
  function visible(el) { var r = el.getBoundingClientRect(); return r.top >= 90 && r.bottom <= innerHeight - 40; }
  function show(el, block) { if (el && !visible(el)) el.scrollIntoView({ block: block || 'center', behavior: 'instant' }); }
  function find(path) {
    var el = null;
    while (path && !el) { el = document.querySelector('[data-gd="' + path + '"]'); path = path.indexOf('.') > -1 ? path.slice(0, path.lastIndexOf('.')) : ''; }
    return el;
  }

  document.addEventListener('click', function (e) {
    var a = e.target.closest('a');
    if (edit) {
      var el = e.target.closest('[data-gd]'), card = e.target.closest('#card');
      e.preventDefault(); e.stopPropagation();
      if (card) { mark(card); up({ type: 'card', title: document.getElementById('j-title').textContent, company: document.getElementById('j-company').textContent }); }
      else if (el) { mark(el); up({ type: 'edit', path: el.getAttribute('data-gd') }); }
      else {
        var s = e.target.closest('section, footer, header, .strip, .ticker, .notice, .deck, .hero-copy');
        if (s) up({ type: 'section', cls: s.className, tag: s.tagName.toLowerCase() });
      }
      return;
    }
    if (e.target.closest('[type=submit]')) { e.preventDefault(); return; }
    if (a) {
      e.preventDefault();
      var h = a.getAttribute('href') || '', to = /^#[\w-]+$/.test(h) && document.querySelector(h);
      if (to) to.scrollIntoView({ behavior: 'smooth' });
    }
  }, true);
  // Đang sửa thì không cho kéo thẻ hay gửi form
  ['pointerdown', 'submit'].forEach(function (t) {
    document.addEventListener(t, function (e) { if (edit || t === 'submit') { e.stopPropagation(); if (t === 'submit') e.preventDefault(); } }, true);
  });
  addEventListener('scroll', function () { up({ type: 'scroll', y: scrollY }); }, { passive: true });
  addEventListener('keydown', function (e) {
    if ((e.ctrlKey || e.metaKey) && /^[sz]$/i.test(e.key)) { e.preventDefault(); up({ type: 'key', key: e.key.toLowerCase(), shift: e.shiftKey }); }
  });

  addEventListener('message', function (e) {
    var d = e.data || {};
    if (e.source !== parent) return;
    if (d.gd === 'html') { document.open(); document.write(d.html); document.close(); }
    else if (d.gd === 'mode') { edit = d.edit; document.documentElement.classList.toggle('gd-edit', edit); if (!edit) mark(null); }
    else if (d.gd === 'focus') { var el = d.path ? find(d.path) : null; if (!el && d.sel) { var s = document.querySelector(d.sel); if (s) show(s, d.sel === '.hero-copy' || d.sel === '.site-header' ? 'center' : 'start'); mark(null); return; } mark(el); show(el); }
  });

  document.addEventListener('DOMContentLoaded', function () {
    scan();
    var st = document.createElement('style');
    st.textContent = '.gd-edit [data-gd], .gd-edit #card { cursor: pointer; } .gd-edit [data-gd]:hover, .gd-edit #card:hover { outline: 2px dashed #2E8FCC; outline-offset: 4px; border-radius: 4px; } .gd-on { outline: 3px solid #2E8FCC !important; outline-offset: 4px; border-radius: 4px; }';
    document.head.appendChild(st);
    document.documentElement.classList.add('gd-edit');
    document.documentElement.style.scrollBehavior = 'auto';
    var y = window.__gdY || 0;
    scrollTo(0, y);
    up({ type: 'ready', id: window.__gdId });
  });
})();
