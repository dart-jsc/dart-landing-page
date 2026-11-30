/**
 * GoDart Studio: trang sửa nội dung godart.vn cho người không rành kỹ thuật.
 * Đăng nhập bằng DecapBridge (OAuth PKCE), lưu thẳng vào nhánh main qua git-gateway của DecapBridge,
 * Netlify thấy thay đổi thì tự dựng lại trang. Không dùng thư viện ngoài.
 */
(function () {
  'use strict';
  var S = window.GoDartSchema, R = window.GoDartRender, get = S.get, set = S.set;
  var AUTH = 'https://auth.decapbridge.com/sites/11b74b91-2f7b-438b-8ed6-465fd62150cc';
  var GATE = 'https://gateway.decapbridge.com/github', BRANCH = 'main', FILE = 'content/site.json';
  var COUNT = 'https://script.google.com/macros/s/AKfycbwrtF0cfXe80EOoPN09IaylAboJNt4dnuTZTT1ZExsTJWM-V6SsvzBSQbaDCGUProJu/exec?count=1';
  var K = { draft: 'gd-studio-nhap', tok: 'gd-studio-phien', pkce: 'gd-studio-pkce' };
  var app = document.getElementById('app');

  /* ===== Tiện ích ===== */
  function h(tag, props) {
    var el = document.createElement(tag), p = props || {};
    Object.keys(p).forEach(function (k) {
      var v = p[k];
      if (v == null || v === false) return;
      if (k === 'on') Object.keys(v).forEach(function (ev) { el.addEventListener(ev, v[ev]); });
      else if (k === 'class') el.className = v;
      else if (k === 'text') el.textContent = v;
      else if (k === 'value') el.value = v;
      else el.setAttribute(k, v === true ? '' : v);
    });
    for (var i = 2; i < arguments.length; i++) [].concat(arguments[i]).forEach(function (c) { if (c != null && c !== false) el.appendChild(typeof c === 'object' ? c : document.createTextNode(c)); });
    return el;
  }
  var ICON = {
    up: 'M6 15l6-6 6 6', down: 'M6 9l6 6 6-6', x: 'M6 6l12 12M18 6L6 18', undo: 'M9 14L4 9l5-5M4 9h10a6 6 0 0 1 0 12h-3', redo: 'M15 14l5-5-5-5M20 9H10a6 6 0 0 0 0 12h3',
    left: 'M15 6l-6 6 6 6', right: 'M9 6l6 6-6 6', home: 'M4 11l8-7 8 7v9h-5v-6H9v6H4z', pen: 'M4 20h4L19 9l-4-4L4 16zM13 7l4 4', clock: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 7v5l3 2', help: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM9.5 9.5a2.5 2.5 0 1 1 3.6 2.2c-.8.4-1.1.9-1.1 1.8M12 16.5h.01',
    doc: 'M7 3h7l5 5v13H7zM14 3v5h5M10 13h6M10 17h6', bars: 'M5 20V10M12 20V4M19 20v-7', gear: 'M4 7h9M17 7h3M4 17h3M11 17h9M15 4.5a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5zM9 14.5a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5z', grip: 'M9 6h.01M15 6h.01M9 12h.01M15 12h.01M9 18h.01M15 18h.01'
  };
  function svg(name) {
    var s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'), p = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('aria-hidden', 'true'); p.setAttribute('d', ICON[name]); s.appendChild(p); return s;
  }
  function ic(name, label, fn, o) { return h('button', Object.assign({ type: 'button', class: 'ic', 'aria-label': label, title: label, on: { click: fn } }, o), svg(name)); }
  function btn(label, fn, cls, o) { return h('button', Object.assign({ type: 'button', class: 'btn ' + (cls || ''), on: { click: fn } }, o), label); }
  function brand() {
    var d = h('span', { class: 'brand' }), s = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    s.setAttribute('viewBox', '0 0 96 96'); s.setAttribute('width', '30'); s.setAttribute('height', '30'); s.setAttribute('aria-hidden', 'true');
    var c = document.createElementNS(s.namespaceURI, 'circle'), p = document.createElementNS(s.namespaceURI, 'polygon');
    [['cx', 52], ['cy', 48], ['r', 28], ['fill', 'none'], ['stroke', '#6FC0EF'], ['stroke-width', 12]].forEach(function (a) { c.setAttribute(a[0], a[1]); });
    p.setAttribute('points', '4,21 52,48 4,75'); p.setAttribute('fill', '#F26B2C');
    s.appendChild(c); s.appendChild(p); d.appendChild(s);
    d.appendChild(h('span', {}, h('span', { class: 'go', text: 'Go' }), h('span', { class: 'dart', text: 'Dart' }), ' ', h('em', { text: 'Studio' })));
    return d;
  }
  function clone(o) { return JSON.parse(JSON.stringify(o)); }
  function same(a, b) { return JSON.stringify(a) === JSON.stringify(b); }
  function toast(msg, o) {
    o = o || {};
    var box = document.getElementById('toasts'), t = h('div', { class: 'toast' + (o.bad ? ' bad' : '') }, h('span', { text: msg }));
    if (o.act) t.appendChild(h('button', { type: 'button', text: o.act, on: { click: function () { t.remove(); o.fn(); } } }));
    while (box.children.length > 1) box.firstChild.remove();
    box.appendChild(t);
    setTimeout(function () { t.remove(); }, o.ms || (o.act ? 7000 : 4000));
  }
  function ago(iso) {
    var m = Math.round((Date.now() - Date.parse(iso)) / 60000);
    if (m < 1) return 'vừa xong';
    if (m < 60) return m + ' phút trước';
    if (m < 60 * 24) return Math.round(m / 60) + ' giờ trước';
    if (m < 60 * 24 * 7) return Math.round(m / 1440) + ' ngày trước';
    return new Date(iso).toLocaleDateString('vi-VN');
  }
  function store(where, key, val) { try { if (val === undefined) return JSON.parse(where.getItem(key)); if (val === null) where.removeItem(key); else where.setItem(key, JSON.stringify(val)); return true; } catch (e) { return null; } }
  function b64(str) { var b = new TextEncoder().encode(str), s = ''; for (var i = 0; i < b.length; i += 8192) s += String.fromCharCode.apply(null, b.subarray(i, i + 8192)); return btoa(s); }
  function unb64(s) { var d = atob(s.replace(/\s/g, '')), b = new Uint8Array(d.length); for (var i = 0; i < d.length; i++) b[i] = d.charCodeAt(i); return new TextDecoder().decode(b); }
  function url64(buf) { return btoa(String.fromCharCode.apply(null, new Uint8Array(buf))).replace(/=+$/, '').replace(/\+/g, '-').replace(/\//g, '_'); }
  function random(n) { return url64(crypto.getRandomValues(new Uint8Array(n)).buffer); }
  function sha256(s) { return crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)); }

  // Phông chữ tải sau: Google Fonts chậm cũng không chặn Studio mở
  document.head.appendChild(h('link', { rel: 'stylesheet', href: 'https://fonts.googleapis.com/css2?family=Be+Vietnam+Pro:wght@400;500;600;700;800&display=swap' }));

  /* ===== Đăng nhập (OAuth PKCE, cùng máy chủ với CMS cũ) ===== */
  var session = null;
  function here() { return location.origin + location.pathname; }
  function login() {
    var v = random(64), st = random(16);
    store(sessionStorage, K.pkce, { v: v, st: st });
    return sha256(v).then(function (d) {
      var u = new URL(AUTH + '/pkce');
      var q = { client_id: 'undefined', redirect_uri: here(), response_type: 'code', scope: 'openid email', state: JSON.stringify({ auth_type: 'pkce', nonce: st }), code_challenge_method: 'S256', code_challenge: url64(d) };
      Object.keys(q).forEach(function (k) { u.searchParams.set(k, q[k]); });
      location.assign(u.href);
    });
  }
  function token(body) {
    return fetch(AUTH + '/token', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded; charset=utf-8' }, body: new URLSearchParams(Object.assign({ client_id: 'undefined', redirect_uri: here() }, body)).toString() })
      .then(function (r) { return r.json().then(function (j) { if (!r.ok || j.error || !j.access_token) throw new Error(j.error_description || j.error || 'Mã lỗi ' + r.status); return j; }); })
      .then(function (j) {
        var claims = {};
        [j.id_token, j.access_token].forEach(function (t) { try { claims = Object.assign(JSON.parse(unb64(t.split('.')[1].replace(/-/g, '+').replace(/_/g, '/'))), claims); } catch (e) { /* token không phải JWT */ } });
        session = { token: j.access_token, refresh: j.refresh_token || (session && session.refresh), email: claims.email || j.email || (session && session.email) || '', name: [claims.first_name, claims.last_name].filter(Boolean).join(' ') || claims.name || (session && session.name) || '' };
        // Chỉ giữ trong tab này; đóng tab là hết phiên
        store(sessionStorage, K.tok, session);
      });
  }
  function finishLogin() {
    var q = new URLSearchParams(location.search), p = store(sessionStorage, K.pkce);
    history.replaceState(null, '', location.pathname);
    store(sessionStorage, K.pkce, null);
    if (q.get('error')) return Promise.reject(new Error(q.get('error_description') || q.get('error')));
    var nonce = '';
    try { nonce = JSON.parse(q.get('state').replace(/\\"/g, '"')).nonce; } catch (e) { /* state lạ */ }
    if (!p || !nonce || nonce !== p.st) return Promise.reject(new Error('Lượt đăng nhập đã cũ. Bạn bấm đăng nhập lại nhé.'));
    return token({ grant_type: 'authorization_code', code: q.get('code'), code_verifier: p.v });
  }
  function logout() { store(sessionStorage, K.tok, null); session = null; location.replace(location.pathname); }

  /* ===== Kho nội dung ===== */
  function api(path, opt, retried) {
    if (!session) return Promise.reject(Object.assign(new Error('Bạn chưa đăng nhập.'), { status: 401 }));
    opt = opt || {};
    return fetch(GATE + path, { method: opt.method || 'GET', cache: 'no-store', headers: Object.assign({ Authorization: 'Bearer ' + session.token }, opt.body ? { 'Content-Type': 'application/json; charset=utf-8' } : {}), body: opt.body ? JSON.stringify(opt.body) : undefined })
      .catch(function () { throw Object.assign(new Error('Không kết nối được. Bạn kiểm tra mạng rồi thử lại.'), { status: 0 }); })
      .then(function (r) {
        return r.json().catch(function () { return {}; }).then(function (j) {
          if (r.ok) return j;
          var why = String(j.message || j.msg || j.error_description || j.error || '');
          // 401 có hai nghĩa: mã đăng nhập của mình hỏng, hoặc chìa khoá GitHub của DecapBridge hỏng
          var git = /bad credentials|reissue|github|requires authentication|resource not accessible/i.test(why) && !/bearer token|invalid token/i.test(why);
          if (r.status === 401 && !git && !retried && session.refresh) return token({ grant_type: 'refresh_token', refresh_token: session.refresh }).then(function () { return api(path, opt, true); }, function () { throw Object.assign(new Error('Phiên đăng nhập đã hết.'), { status: 401, why: why }); });
          if (git) throw Object.assign(new Error('DecapBridge chưa vào được kho GitHub của GoDart (máy chủ báo: "' + why + '"). Thường là chìa khoá GitHub của site đã hết hạn: người quản lý vào decapbridge.com, mở site GoDart, cấp lại GitHub token.'), { status: 502, why: why });
          throw Object.assign(new Error(r.status === 401 ? 'Phiên đăng nhập đã hết.' : r.status === 403 ? 'Tài khoản này chưa có quyền sửa trang.' : 'Kho nội dung báo lỗi ' + r.status + (why ? ': ' + why : '')), { status: r.status, why: why });
        });
      });
  }
  function blobAt(tree) {
    return api('/git/trees/' + tree + '?recursive=1').then(function (t) {
      var f = (t.tree || []).filter(function (x) { return x.path === FILE; })[0];
      if (!f) throw new Error('Không tìm thấy file nội dung trong kho.');
      return f.sha;
    });
  }
  function readBlob(sha) { return api('/git/blobs/' + sha).then(function (b) { return JSON.parse(unb64(b.content)); }); }
  function head() {
    return api('/branches/' + BRANCH).then(function (b) {
      var o = { sha: b.commit.sha, tree: b.commit.commit.tree.sha };
      return blobAt(o.tree).then(function (s) { o.blob = s; return o; });
    });
  }

  /* ===== Trạng thái ===== */
  var base, at, cur, demo = false, images = {}, undo = [], redo = [], lastEdit = { path: '', t: 0 };
  var area = 'home', view = null, item = null, listTop = 0, folds = {}, sorting = null, query = '', device = window.innerWidth <= 920 ? 'phone' : 'pc', editMode = true, busy = false, report = { errors: [], warns: [] };
  var tpl = {}, els = {};

  function dirty() { return !same(cur, base) || Object.keys(images).length > 0; }
  function snapshot(path) {
    var now = Date.now();
    if (path && path === lastEdit.path && now - lastEdit.t < 1200) { lastEdit.t = now; return; }
    undo.push(JSON.stringify(cur)); if (undo.length > 100) undo.shift();
    redo = []; lastEdit = { path: path, t: now };
  }
  function change(path, val, o) {
    if (same(get(cur, path), val)) return;
    snapshot(o && o.merge ? path : '');
    set(cur, path, val);
    after(o);
  }
  function after(o) {
    report = S.check(cur);
    saveDraft(); paintTop(); paintNav(); if (area === 'edit' || area === 'set') paintErrors();
    if (o && o.redraw) paintForm(); else { paintMock(); if (els.score && item && item.f.ids && els.form.contains(els.score)) els.score.replaceChildren(seoBox(get(cur, item.f.k + '.' + item.i))); }
    schedule();
  }
  function step(from, to) {
    if (!from.length) return;
    to.push(JSON.stringify(cur)); cur = JSON.parse(from.pop()); lastEdit = { path: '', t: 0 };
    after({ redraw: true });
  }
  function saveDraft() {
    if (demo) return;
    if (!dirty()) { store(localStorage, K.draft, null); return; }
    var d = { cur: cur, base: base, at: at && at.sha, t: new Date().toISOString(), images: images };
    if (!store(localStorage, K.draft, d)) { delete d.images; if (!store(localStorage, K.draft, d)) toast('Trình duyệt không cho lưu nháp. Đừng đóng tab trước khi đăng.', { bad: true }); }
  }

  /* ===== So sánh, gộp ===== */
  function leaves(o, pre, out) {
    out = out || {};
    if (o !== null && typeof o === 'object') { Object.keys(o).forEach(function (k) { leaves(o[k], pre ? pre + '.' + k : k, out); }); if (!Object.keys(o).length) out[pre] = o; } else out[pre] = o;
    return out;
  }
  function where(path) {
    var best = null;
    S.sections.forEach(function (s) { s.fields.forEach(function (f) { if ((path === f.k || path.indexOf(f.k + '.') === 0) && (!best || f.k.length > best.f.k.length)) best = { s: s, f: f }; }); });
    if (best) return best;
    var m = /^hien\.(\w+)$/.exec(path), sec = m && S.sections.filter(function (s) { return s.id === m[1]; })[0];
    return sec ? { s: sec, f: { k: path, label: 'Ẩn hoặc hiện mục', t: 'bool', on: 'Hiện', off: 'Ẩn' } } : null;
  }
  function labelOf(path) {
    var w = where(path);
    if (!w) return { sec: 'Khác', text: path, f: null };
    var rest = path.slice(w.f.k.length + 1).split('.').filter(Boolean), txt = w.f.label, f = w.f;
    if (rest.length) {
      txt += ' ' + (Number(rest[0]) + 1);
      if (rest[1]) { var g = (w.f.fields || []).filter(function (x) { return x.k === rest[1]; })[0]; if (g) { f = g; txt += ', ' + g.label.toLowerCase(); if (rest[2]) txt += ' ' + (Number(rest[2]) + 1); } }
    }
    return { sec: w.s.label, id: w.s.id, text: txt, f: f };
  }
  function say(v, f) {
    if (v === undefined || v === null || v === '') return '(trống)';
    if (typeof v === 'boolean') return v ? (f && f.on) || 'Bật' : (f && f.off) || 'Tắt';
    if (Array.isArray(v)) return v.map(function (x) { return typeof x === 'object' ? say(x[(f && f.title) || 'title'], null) : String(x); }).map(function (x, i) { return (i + 1) + '. ' + x; }).join('\n');
    return String(v);
  }
  // Danh sách đổi số dòng hoặc thứ tự thì tính là một thay đổi, còn lại tính theo từng ô
  function diff(a, b) {
    var out = [], seen = {};
    function lists(fields, pre) {
      fields.forEach(function (f) {
        if (f.t !== 'list' && f.t !== 'strings') return;
        var p = pre + f.k, x = get(a, p), y = get(b, p);
        if (Array.isArray(x) && Array.isArray(y) && x.length !== y.length) { out.push({ path: p, from: x, to: y }); seen[p] = 1; }
        else if (f.t === 'list' && Array.isArray(x) && Array.isArray(y)) x.forEach(function (_, i) { lists(f.fields, p + '.' + i + '.'); });
      });
    }
    S.sections.forEach(function (s) { lists(s.fields, ''); });
    var la = leaves(a, ''), lb = leaves(b, ''), keys = Object.keys(lb);
    Object.keys(la).forEach(function (k) { if (!(k in lb)) keys.push(k); });
    keys.forEach(function (k) {
      if (same(la[k], lb[k])) return;
      if (Object.keys(seen).some(function (p) { return k === p || k.indexOf(p + '.') === 0; })) return;
      out.push({ path: k, from: la[k], to: lb[k] });
    });
    return out;
  }
  // Gộp ba chiều: gốc, bản của mình, bản người khác vừa đăng
  function merge(o, mine, theirs) {
    var res = clone(theirs), clash = [];
    diff(o, mine).forEach(function (c) {
      var root = c.path, t = get(theirs, root);
      // Người kia đổi độ dài danh sách chứa ô này thì phải hỏi cả danh sách
      var parts = root.split('.');
      for (var i = 1; i < parts.length; i++) { var p = parts.slice(0, i).join('.'), x = get(o, p), y = get(theirs, p); if (Array.isArray(x) && Array.isArray(y) && x.length !== y.length) { root = p; break; } }
      var my = get(mine, root); t = get(theirs, root);
      if (clash.some(function (k) { return k.path === root; })) return;
      if (same(get(o, root), t) || same(my, t)) set(res, root, clone(my === undefined ? null : my));
      else clash.push({ path: root, mine: my, theirs: t });
    });
    return { res: res, clash: clash };
  }

  /* ===== Màn hình đăng nhập ===== */
  function paintLogin(err) {
    var deco = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    deco.setAttribute('viewBox', '0 0 96 96'); deco.setAttribute('class', 'deco'); deco.setAttribute('aria-hidden', 'true');
    deco.innerHTML = '<circle cx="52" cy="48" r="28"></circle><polygon points="4,21 52,48 4,75"></polygon>';
    app.replaceChildren(h('main', { class: 'login' }, deco, h('div', { class: 'login-box' }, brand(),
      h('h1', { text: 'Sửa godart.vn' }),
      h('p', { text: 'Bấm vào chữ trên trang, gõ chữ mới, rồi đăng. Đăng nhập bằng email bạn đã được mời.' }),
      err ? h('p', { class: 'err', role: 'alert', text: err }) : null,
      btn('Đăng nhập', function (e) { e.currentTarget.disabled = true; login(); }, 'btn--go'),
      h('button', { type: 'button', class: 'link', text: 'Xem thử, không cần đăng nhập', on: { click: function () { startDemo(); } } }))));
  }

  /* ===== Khung chính: thanh khu bên trái, một bảng sửa đi từng lớp, trang xem trước ===== */
  var AREAS = [['home', 'Tổng quan', 'home'], ['edit', 'Sửa trang', 'pen'], ['blog', 'Blog', 'doc'], ['set', 'Cài đặt', 'gear'], ['hist', 'Lịch sử', 'clock'], ['help', 'Trợ giúp', 'help']];
  function paintShell() {
    var sh = h('div', { class: 'shell' });
    els = { shell: sh };
    els.state = h('button', { type: 'button', class: 'state', on: { click: function () { if (demo || diff(base, cur).length) askPublish(); } } });
    els.undo = ic('undo', 'Hoàn tác', function () { step(undo, redo); });
    els.redo = ic('redo', 'Làm lại', function () { step(redo, undo); });
    els.pub = btn('Đăng lên trang', function () { askPublish(); }, 'btn--go');
    els.rail = h('nav', { class: 'rail', 'aria-label': 'Khu vực' });
    els.panel = h('div', { class: 'panel' });
    els.bar = h('div', { class: 'crumb' });
    els.form = h('div', { class: 'form', id: 'form', tabindex: '-1' });
    els.panel.append(els.bar, els.form);
    els.full = h('div', { class: 'full', tabindex: '-1' });
    els.stale = h('p', { class: 'stale', hidden: true });
    els.frames = [0, 1].map(function (i) { return h('iframe', { title: 'Xem trước trang ' + (i + 1), src: '/xem-truoc.html', sandbox: 'allow-scripts', tabindex: i ? '-1' : '0' }); });
    els.canvas = h('div', { class: 'canvas' }, els.frames, els.stale);
    els.mock = h('div', { class: 'mocks' });
    function seg(label, opts, val, fn) {
      var box = h('div', { class: 'seg', role: 'group', 'aria-label': label });
      opts.forEach(function (o) { box.appendChild(h('button', { type: 'button', 'aria-pressed': String(o[0] === val), text: o[1], on: { click: function (e) { [].forEach.call(box.children, function (b) { b.setAttribute('aria-pressed', String(b === e.currentTarget)); }); fn(o[0]); } } })); });
      return box;
    }
    els.view = h('section', { class: 'view', 'aria-label': 'Xem trước' }, h('div', { class: 'view-bar' },
      seg('Cỡ màn hình', [['pc', 'Máy tính'], ['phone', 'Điện thoại']], device, function (v) { device = v; fit(); setTimeout(focusPreview, 120); }),
      seg('Chế độ xem', [['edit', 'Bấm để sửa'], ['try', 'Dùng thử']], editMode ? 'edit' : 'try', function (v) { editMode = v === 'edit'; tell({ gd: 'mode', edit: editMode }); })), els.canvas, els.mock);
    els.flip = h('button', { type: 'button', class: 'flip', on: { click: function () { peek(!sh.classList.contains('peek')); } } });
    sh.append(h('header', { class: 'top' }, brand(), els.state, h('span', { class: 'sp' }), els.undo, els.redo, els.pub),
      els.rail, h('main', { class: 'main' }, els.panel, els.view, els.full), els.flip);
    app.replaceChildren(sh);
    back = 1; pending = null; ready = [false, false]; shownOnce = false; scrollPos = {};
    report = S.check(cur);
    paint(); fit();
    if (window.ResizeObserver) new ResizeObserver(fit).observe(els.view);
  }
  function peek(on) { els.shell.classList.toggle('peek', on); els.flip.textContent = on ? 'Quay lại sửa' : 'Xem trước'; if (on) { fit(); focusPreview(); } }
  function paint() {
    var split = area === 'edit' || area === 'set' || area === 'blog';
    els.shell.setAttribute('data-area', area);
    els.panel.hidden = els.view.hidden = els.flip.hidden = !split; els.full.hidden = split;
    els.canvas.hidden = view === 'seo'; els.mock.hidden = view !== 'seo';
    els.view.querySelector('.view-bar').hidden = view === 'seo';
    peek(false);
    paintTop(); paintNav(); paintForm();
    if (split) { fit(); if (kind() !== drawn) schedule(); }
  }
  function paintTop() {
    var n = diff(base, cur).length;
    els.state.replaceChildren();
    els.state.className = 'state' + (n && !demo ? ' has' : '');
    els.state.append(demo ? 'Đang xem thử' : n ? n + ' thay đổi chưa đăng' : 'Đã đăng hết');
    els.state.disabled = !n || demo;
    els.undo.disabled = !undo.length; els.redo.disabled = !redo.length;
    els.pub.disabled = !demo && (!n || busy);
    els.pub.textContent = demo ? 'Đăng nhập để đăng' : 'Đăng lên trang';
  }
  function paintNav() {
    var focus = document.activeElement && els.rail.contains(document.activeElement) ? document.activeElement.getAttribute('data-f') : null;
    var bad = function (a) { return report.errors.some(function (e) { var s = byId(e.sec); return s && s.area === a; }); };
    els.rail.replaceChildren(h('ul', {}, AREAS.map(function (a) {
      return h('li', {}, h('button', { type: 'button', 'data-f': a[0], 'aria-current': area === a[0] ? 'page' : null, on: { click: function () { goArea(a[0]); } } }, svg(a[2]), h('span', { text: a[1] }), bad(a[0]) ? h('i', { class: 'mk', title: 'Có chỗ cần sửa' }, h('span', { class: 'sr', text: ', có chỗ cần sửa' })) : null));
    })));
    els.rail.appendChild(h('div', { class: 'me' }, demo ? null : h('button', { type: 'button', title: (session.name || session.email || '') + ', đăng xuất', on: { click: function () { ask('Đăng xuất?', 'Bản nháp vẫn nằm trên máy này.', 'Đăng xuất', logout); } } }, h('span', { text: 'Đăng xuất' }))));
    if (focus) { var f = els.rail.querySelector('[data-f="' + focus + '"]'); if (f) f.focus({ preventScroll: true }); }
  }
  function byId(id) { return S.sections.filter(function (s) { return s.id === id; })[0]; }
  function section() { return view ? byId(view) : null; }
  function kind() { return view === 'privacy' ? 'privacy' : view === 'posts' && item ? 'post:' + item.i : view === 'posts' || view === 'blog_home' || (area === 'blog' && !view) ? 'blog' : 'page'; }
  function goArea(a) { var was = kind(); area = a; view = null; item = null; query = ''; paint(); (a === 'edit' || a === 'set' || a === 'blog' ? els.form : els.full).scrollTop = 0; if (kind() !== was) draw(); }
  // Mở một mục (và đúng ô nếu có đường dẫn)
  function go(id, path) {
    if (!view && area === byId(id).area) listTop = els.form.scrollTop;
    var was = kind(), s = byId(id);
    area = s.area; view = id; item = null; query = '';
    if (path) aim(path);
    paint(); els.form.scrollTop = 0;
    if (kind() !== was) draw(); else focusPreview(path);
    if (path) reveal(path); else els.form.focus({ preventScroll: true });
  }
  function aim(path) {
    var w = where(path); if (!w) return;
    var rest = path.slice(w.f.k.length + 1).split('.');
    item = w.f.t === 'list' && rest[0] !== '' && get(cur, w.f.k + '.' + rest[0]) ? { f: w.f, i: Number(rest[0]) } : null;
    if (w.f.sub) folds[view + '/' + w.f.sub] = true;
  }
  function focusPreview(path) {
    var s = section();
    if (typeof path === 'string') tell({ gd: 'focus', path: path });
    else if (item) tell({ gd: 'focus', path: item.f.k + '.' + item.i + '.' + item.f.title });
    else if (s && s.sel) tell({ gd: 'focus', sel: s.sel });
  }
  function shownKey(s) { return s.hide ? 'hien.' + s.id : s.toggle; }
  function isShown(s) { var k = shownKey(s); return !k || get(cur, k) === true; }

  /* ===== Bảng sửa ===== */
  var uid = 0;
  function paintForm() {
    if (area === 'home') return paintHome(els.full);
    if (area === 'hist') return paintHist(els.full);
    if (area === 'help') return paintHelp(els.full);
    var s = section(), box = els.form, top = box.scrollTop;
    box.replaceChildren(); els.bar.replaceChildren();
    if (item && (!s || !get(cur, item.f.k + '.' + item.i))) item = null;
    if (!s) paintList(box);
    else if (item) paintItem(box, s);
    else paintSection(box, s);
    paintErrors(); paintMock();
    box.scrollTop = top;
  }
  function crumb(label, fn, title, extra) {
    els.bar.append(h('button', { type: 'button', class: 'bk', on: { click: fn } }, svg('left'), h('span', { text: label })), h('div', { class: 'ttl' }, h('h1', { text: title }), extra || null));
  }

  // Lớp 1: danh sách mục theo đúng thứ tự trên trang
  function paintList(box) {
    els.bar.append(h('div', { class: 'ttl' }, h('h1', { text: area === 'edit' ? 'Sửa trang' : area === 'blog' ? 'Blog' : 'Cài đặt' })));
    var res = h('div', {});
    if (area === 'edit') {
      var inp = h('input', { class: 'in find', type: 'search', placeholder: 'Tìm chữ trên trang', 'aria-label': 'Tìm chữ trên trang', value: query, on: { input: function () { query = inp.value; rows(); } } });
      box.append(inp);
    }
    box.append(res);
    function rows() {
      res.replaceChildren();
      if (query.trim().length > 1) return found(res);
      var changes = {};
      diff(base, cur).forEach(function (c) { var w = where(c.path); if (w) changes[w.s.id] = (changes[w.s.id] || 0) + 1; });
      var zones = [];
      S.sections.filter(function (s) { return s.area === area; }).forEach(function (s) { if (zones.indexOf(s.zone) < 0) zones.push(s.zone); });
      zones.forEach(function (z) {
        if (z) res.append(h('h2', { class: 'zone', text: z }));
        res.append(h('ul', { class: 'secs' }, S.sections.filter(function (s) { return s.area === area && s.zone === z; }).map(function (s) {
          var bad = report.errors.filter(function (e) { return e.sec === s.id; }).length, off = !isShown(s);
          var ex = s.id === 'posts' ? (cur.blog.length ? cur.blog.length + ' bài, ' + R.published(cur).length + ' đã đăng' : 'Chưa có bài') : s.ex ? [].concat(s.ex).map(function (p) { var v = get(cur, p); return Array.isArray(v) ? v.join(', ') : v; }).filter(Boolean).join(' ') : s.about || '';
          return h('li', {}, h('button', { type: 'button', class: 'sec' + (off ? ' off' : ''), 'data-sec': s.id, on: { click: function () { go(s.id); } } },
            h('span', { class: 'nm' }, h('b', { text: s.label }), ex ? h('small', { text: ex }) : null),
            bad ? h('em', { class: 'bad', text: bad + ' lỗi' }) : changes[s.id] ? h('em', { class: 'new', text: 'Đã sửa' }) : null, off ? h('em', { text: 'Đang ẩn' }) : null, svg('right')));
        })));
      });
    }
    rows();
  }
  function plain(s) { return String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').toLowerCase(); }
  function found(box) {
    var q = plain(query.trim()), hit = [], all = leaves(cur, '');
    Object.keys(all).forEach(function (p) {
      if (typeof all[p] !== 'string' || hit.length >= 40) return;
      var w = where(p); if (!w || w.s.area !== 'edit') return;
      if (plain(all[p]).indexOf(q) > -1) hit.push({ p: p, w: w, t: all[p] });
    });
    S.sections.forEach(function (s) { if (s.area === 'edit' && plain(s.label).indexOf(q) > -1) hit.unshift({ s: s }); });
    if (!hit.length) return box.append(h('p', { class: 'none', text: 'Không thấy chữ này trên trang.' }));
    box.append(h('ul', { class: 'secs' }, hit.map(function (x) {
      return h('li', {}, h('button', { type: 'button', class: 'sec', on: { click: function () { if (x.s) go(x.s.id); else go(x.w.s.id, x.p); } } }, h('span', { class: 'nm' }, h('b', { text: x.s ? x.s.label : x.t }), h('small', { text: x.s ? 'Mở mục này' : x.w.s.label + ': ' + labelOf(x.p).text.toLowerCase() })), svg('right')));
    })));
  }

  // Lớp 2: một mục
  function paintSection(box, s) {
    crumb(s.area === 'edit' ? 'Tất cả các mục' : s.area === 'blog' ? 'Blog' : 'Cài đặt', function () { var was = kind(); var from = view; view = null; item = null; paint(); els.form.scrollTop = listTop; var b = els.form.querySelector('[data-sec="' + from + '"]'); if (b) b.focus({ preventScroll: true }); if (was !== kind()) draw(); }, s.label);
    if (s.help) box.append(h('p', { class: 'help', text: s.help }));
    var key = shownKey(s);
    if (key) {
      var sw = h('button', { type: 'button', class: 'sw', role: 'switch', 'aria-checked': String(isShown(s)), 'data-sw': s.id, on: { click: function () { change(key, !isShown(s), { redraw: true }); var b = els.form.querySelector('[data-sw]'); if (b) b.focus({ preventScroll: true }); } } }, h('span', {}, 'Hiện trên trang', h('small', { text: isShown(s) ? '' : 'Đang ẩn' })), h('i', {}));
      box.append(sw);
    }
    fieldset(box, s.fields.filter(function (f) { return f.k !== s.toggle; }), s.id, '');
    var sib = S.sections.filter(function (x) { return x.area === s.area; }), at_ = sib.indexOf(s);
    function near(x, cls) { return x ? h('button', { type: 'button', class: cls, on: { click: function () { go(x.id); } } }, cls === 'prev' ? svg('left') : null, h('span', { text: x.label }), cls === 'next' ? svg('right') : null) : h('span', {}); }
    box.append(h('nav', { class: 'near', 'aria-label': 'Mục trước và sau' }, near(sib[at_ - 1], 'prev'), near(sib[at_ + 1], 'next')));
  }

  // Vẽ các ô, gom ô cùng nhóm vào một khối gập
  function fieldset(box, fs, key, pre) {
    var done = {}, flat = !fs.some(function (f) { return !f.sub; });
    fs.forEach(function (f) {
      if (!f.sub) return box.append(field(f, pre + f.k));
      if (done[f.sub]) return;
      done[f.sub] = true;
      var id = key + '/' + f.sub, first = flat && Object.keys(done).length === 1, open = folds[id] === undefined ? first : folds[id];
      var inner = fs.filter(function (g) { return g.sub === f.sub; });
      var body = h('div', { class: 'fold-b' }), d = h('details', { class: 'fold', 'data-fold': f.sub, open: open }, h('summary', {}, h('span', { text: f.sub }), h('em', { class: 'bad', hidden: true, text: 'Có lỗi' })), body);
      inner.forEach(function (g) { body.append(field(g, pre + g.k, inner.length === 1)); });
      d.addEventListener('toggle', function () { folds[id] = d.open; if (d.open) [].forEach.call(d.querySelectorAll('textarea'), grow); });
      box.append(d);
    });
  }
  function newId() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 6); }
  function today() { var d = new Date(Date.now() + 7 * 36e5); return d.toISOString().slice(0, 10); }
  function fresh(f) { var o = clone(f.fresh || {}); if (f.ids) { o.id = newId(); o.date = today(); o.slug = S.slugify(o.title); } return o; }
  // Ô chấm điểm SEO và xem thử Google cho một bài blog
  function seoBox(p, path) {
    var list = S.seoScore(p), ok = list.filter(function (x) { return x.ok; }).length, url = 'godart.vn/blog/' + (p.slug || '…') + '/', t = p.seo_title || p.title || '', d = p.summary || '';
    return h('section', { class: 'score', 'aria-label': 'Chấm điểm SEO' },
      h('div', { class: 'score-h' }, h('b', { text: 'Chấm SEO' }), h('span', { class: 'pill ' + (ok === list.length ? 'good' : ok >= list.length - 2 ? 'mid' : 'low'), text: ok + ' / ' + list.length })),
      h('div', { class: 'mock' }, h('p', { class: 'g-u', text: url }), h('p', { class: 'g-t', text: Array.from(t).length > 60 ? Array.from(t).slice(0, 59).join('') + '…' : t }), h('p', { class: 'g-d', text: Array.from(d).length > 160 ? Array.from(d).slice(0, 159).join('') + '…' : d })),
      h('ul', {}, list.map(function (x) { return h('li', { class: x.ok ? 'ok' : 'no' }, h('span', { class: 'sr', text: x.ok ? 'Đạt: ' : 'Chưa đạt: ' }), x.text); })));
  }

  // Lớp 3: một thẻ trong danh sách
  function paintItem(box, s) {
    var f = item.f, i = item.i, path = f.k + '.' + i, arr = get(cur, f.k), o = arr[i], fixed = f.min === f.max;
    var name = f.ids ? (o.nhap === false ? 'Bài đã đăng' : 'Bài nháp') : f.one.charAt(0).toUpperCase() + f.one.slice(1) + ' ' + (i + 1);
    crumb(s.label, function () { item = null; paint(); focusPreview(); var b = els.form.querySelector('[data-item="' + path + '"] .sum'); if (b) b.focus(); }, name,
      h('div', { class: 'step' }, ic('left', 'Xem ' + f.one + ' trước', function () { item = { f: f, i: i - 1 }; paint(); focusPreview(); }, { disabled: i === 0 }), h('span', { text: (i + 1) + ' / ' + arr.length }), ic('right', 'Xem ' + f.one + ' sau', function () { item = { f: f, i: i + 1 }; paint(); focusPreview(); }, { disabled: i === arr.length - 1 })));
    if (f.ids) box.append(els.score = h('div', {}, seoBox(o, path)));
    fieldset(box, f.fields.filter(function (g) { return !((g.when && !o[g.when]) || (g.unless && o[g.unless])); }), view + '/item', path + '.');
    if (f.ids && o.nhap === false && o.slug) box.append(h('p', { class: 'hint' }, 'Bài đang ở ', h('a', { href: 'https://godart.vn/blog/' + o.slug + '/', target: '_blank', rel: 'noopener', text: 'godart.vn/blog/' + o.slug + '/' }), ' (sau khi đăng).'));
    if (fixed) return;
    box.append(h('div', { class: 'acts' },
      btn('Nhân bản', function () { var a = clone(get(cur, f.k)), cp = clone(a[i]); if (f.ids) { cp.id = newId(); cp.nhap = true; cp.slug = cp.slug ? cp.slug + '-ban-sao' : ''; cp.title += ' (bản sao)'; } a.splice(i + 1, 0, cp); item = { f: f, i: i + 1 }; change(f.k, a, { redraw: true }); els.form.scrollTop = 0; undoToast('Đã nhân bản, bạn đang sửa bản mới.'); }, '', { disabled: arr.length >= f.max }),
      btn('Xoá ' + f.one + ' này', function () { var a = clone(get(cur, f.k)); a.splice(i, 1); item = null; change(f.k, a, { redraw: true }); undoToast('Đã xoá ' + f.one + '.'); }, 'btn--danger', { disabled: arr.length <= f.min })));
    if (arr.length <= f.min) box.append(h('p', { class: 'hint', text: 'Phải giữ ít nhất ' + f.min + ' ' + f.one + ' nên chưa xoá được.' }));
    if (arr.length >= f.max) box.append(h('p', { class: 'hint', text: 'Đã đủ ' + f.max + ' ' + f.one + ' nên không thêm được.' }));
  }
  function undoToast(msg) { toast(msg, { act: 'Hoàn tác', fn: function () { step(undo, redo); } }); }

  function field(f, path, bare) {
    var id = 'f' + (++uid), w = h('div', { class: 'f', 'data-p': path }), v = get(cur, path), inp;
    var label = f.labelFrom ? String(get(cur, f.labelFrom) || f.label) : f.label;
    var cnt = h('span', { class: 'cnt' });
    function head(tag, o) { w.appendChild(h(tag, Object.assign({ class: 'lab' + (bare && tag === 'div' ? ' sr' : '') }, o), h('span', { text: label + (f.req || /^(list|strings|bool|percent|num)$/.test(f.t) ? '' : ' (không bắt buộc)') }), cnt)); }
    function tail() { if (f.hint) w.appendChild(h('p', { class: 'hint', id: id + 'h', text: f.hint })); w.appendChild(h('p', { class: 'msg', id: id + 'm', hidden: true })); }
    function counter() {
      if (!f.max || (f.t !== 'text' && f.t !== 'long')) return;
      var n = Array.from(String(get(cur, path) || '').trim()).length, lim = f.nice || f.max;
      // Chỉ hiện số đếm khi sắp chạm giới hạn, đỡ rối mắt
      cnt.textContent = n > f.max ? 'Quá ' + (n - f.max) + ' ký tự' : n > lim ? 'Hơi dài' : n >= lim * .85 ? 'Còn ' + (lim - n) + ' ký tự' : '';
      cnt.className = 'cnt' + (n > f.max ? ' bad' : n > lim ? ' warn' : '');
    }
    var focus = function () { tell({ gd: 'focus', path: path }); }, a11y = { id: id, 'aria-describedby': (f.hint ? id + 'h ' : '') + id + 'm' };

    if (f.t === 'bool') {
      var sw = h('button', Object.assign(a11y, { type: 'button', class: 'sw', role: 'switch', 'aria-checked': String(v === true), on: { click: function () { var nv = get(cur, path) !== true; change(path, nv, { redraw: f.redraw }); if (!f.redraw) paintSw(); else refocus(path); } } }), h('span', {}, label, h('small', {})), h('i', {}));
      var paintSw = function () { var o = get(cur, path) === true; sw.setAttribute('aria-checked', String(o)); sw.querySelector('small').textContent = o ? f.on || '' : f.off || ''; };
      paintSw(); w.appendChild(sw); tail(); return w;
    }
    if (f.t === 'strings' || f.t === 'list') { head('div'); w.appendChild(f.t === 'list' ? list(f, path) : strings(f, path, label)); tail(); return w; }
    if (f.t === 'salary') {
      var m = S.salary(v) || { a: '', b: '', unit: 'triệu ₫' };
      head('div');
      var mk = function (val, lab) { return h('input', { class: 'in', inputmode: 'decimal', value: val, 'aria-label': lab, on: { focus: focus, input: function () { change(path, A.value.trim() + ' – ' + B.value.trim() + ' ' + (m.unit || 'triệu ₫'), { merge: true }); } } }); };
      var A = mk(m.a, 'Lương từ'), B = mk(m.b, 'Lương đến');
      w.appendChild(h('div', { class: 'two' }, A, h('span', { text: 'đến' }), B, h('span', { text: m.unit || 'triệu ₫' }))); tail(); return w;
    }
    if (f.t === 'percent') {
      head('label', { for: id });
      var rg = h('input', { type: 'range', min: 1, max: 100, value: String(v || 50), 'aria-label': label + ', thanh kéo', on: { focus: focus, input: function () { num.value = rg.value; change(path, Number(rg.value), { merge: true }); } } });
      var num = h('input', Object.assign(a11y, { class: 'in', inputmode: 'numeric', value: String(v == null ? '' : v), on: { focus: focus, input: function () { var n = num.value.trim() === '' ? null : Number(num.value); change(path, isNaN(n) ? num.value : n, { merge: true }); rg.value = n || 1; } } }));
      w.appendChild(h('div', { class: 'range' }, rg, num)); tail(); return w;
    }
    if (f.t === 'hidden') return h('span', { hidden: true });
    if (f.t === 'image') { head('div'); w.appendChild(image(f, path)); tail(); return w; }
    head('label', { for: id });
    if (f.t === 'select') {
      inp = h('select', Object.assign(a11y, { class: 'in', on: { focus: focus, change: function () { change(path, inp.value); } } }), f.options.map(function (o) { return h('option', { value: o, text: o, selected: o === v }); }));
    } else if (f.t === 'num') {
      inp = h('input', Object.assign(a11y, { class: 'in', type: 'number', min: f.min, max: f.max, step: 1, value: String(v == null ? '' : v), on: { focus: focus, input: function () { change(path, inp.value === '' ? null : Number(inp.value), { merge: true }); } } }));
    } else {
      var area_ = f.t === 'long' || f.t === 'md';
      inp = h(area_ ? 'textarea' : 'input', Object.assign(a11y, { class: 'in' + (f.t === 'md' ? ' md' : ''), type: f.t === 'date' ? 'date' : area_ ? null : 'text', inputmode: f.t === 'url' ? 'url' : f.t === 'email' ? 'email' : null, spellcheck: 'false', rows: area_ ? f.rows || 3 : null, value: v == null ? '' : String(v), placeholder: f.t === 'url' ? 'https://' : f.t === 'path' ? '/' : null,
        on: { focus: focus, input: function () { var x = inp.value; if (f.k !== 'body' || f.max < 2000) x = x.replace(/[\r\n]+/g, ' ');
            if (f.pick) { var pk = new RegExp(f.pick, 'i').exec(x); if (pk && pk[1] !== x) { x = pk[1]; inp.value = x; } }
            if (f.upper && x !== x.toUpperCase()) { x = x.toUpperCase(); inp.value = x; }
            if (f.t === 'slug' && /[^a-z0-9-]/.test(x)) { x = S.slugify(x) + (/[\s-]$/.test(x) ? '-' : ''); inp.value = x; } var prev = get(cur, path); change(path, x, { merge: true }); counter(); grow(inp); paintMock();
            // Đường dẫn bài đi theo tiêu đề cho tới khi người viết tự sửa
            var sp = path.replace(/\.title$/, '.slug');
            if (f.k === 'title' && item && item.f.ids && sp !== path) { var sl = get(cur, sp); if (!sl || sl === S.slugify(prev)) { change(sp, S.slugify(x), { merge: true }); var si = els.form.querySelector('[data-p="' + sp + '"] .in'); if (si) si.value = S.slugify(x); } } },
          blur: function () { var t = inp.value.trim(); if (t !== inp.value) { inp.value = t; change(path, t, { merge: true }); counter(); } } } }));
      setTimeout(function () { grow(inp); });
    }
    if (f.t === 'md') w.appendChild(toolbar(inp, path));
    w.appendChild(inp);
    if (f.t === 'slug') w.appendChild(h('div', { class: 'under' }, btn('Lấy theo tiêu đề', function () { var t = S.slugify(get(cur, path.replace(/slug$/, 'title'))); inp.value = t; change(path, t); inp.focus(); }, 'btn--sm')));
    if (f.t === 'md') w.appendChild(h('details', { class: 'mdhelp' }, h('summary', { text: 'Cách định dạng' }), h('ul', {}, ['## Tiêu đề nhỏ, ### tiêu đề nhỏ hơn', '**chữ đậm**', '- gạch đầu dòng, 1. danh sách có số', '> trích dẫn', '[chữ hiện ra](/duong-dan) hoặc [chữ](https://...)', 'Các đoạn cách nhau một dòng trống'].map(function (x) { return h('li', {}, h('code', { text: x })); }))));
    counter(); tail();
    return w;
  }
  // Thanh nút cho người không nhớ cú pháp
  function toolbar(ta, path) {
    function wrapSel(a, b, ph) {
      var s0 = ta.selectionStart, e0 = ta.selectionEnd, sel = ta.value.slice(s0, e0) || ph;
      ta.setRangeText(a + sel + b, s0, e0, 'end'); ta.focus(); ta.dispatchEvent(new Event('input'));
    }
    function line(pre) {
      var s0 = ta.selectionStart, st = ta.value.lastIndexOf('\n', s0 - 1) + 1;
      ta.setRangeText(pre, st, st, 'end'); ta.focus(); ta.dispatchEvent(new Event('input'));
    }
    return h('div', { class: 'tools', role: 'toolbar', 'aria-label': 'Định dạng' },
      btn('Tiêu đề nhỏ', function () { line('## '); }, 'btn--sm'), btn('Đậm', function () { wrapSel('**', '**', 'chữ đậm'); }, 'btn--sm'),
      btn('Gạch đầu dòng', function () { line('- '); }, 'btn--sm'), btn('Trích dẫn', function () { line('> '); }, 'btn--sm'),
      btn('Link', function () { var u = (window.prompt('Dán link (bắt đầu bằng / hoặc https://)', '/') || '').trim(); if (!u) return; if (!/^(\/(?!\/)|https:\/\/|#)/.test(u)) return toast('Link phải bắt đầu bằng / hoặc https://', { bad: true }); wrapSel('[', '](' + u + ')', 'chữ hiện ra'); }, 'btn--sm'));
  }
  function grow(el) { if (el.tagName === 'TEXTAREA' && el.scrollHeight > el.clientHeight) el.style.height = Math.min(el.scrollHeight + 4, 420) + 'px'; }
  function refocus(path) { var w = els.form.querySelector('[data-p="' + path + '"]'), el = w && w.querySelector('button, input, textarea, select'); if (el) el.focus({ preventScroll: true }); }
  function move(a, i, j) { a = clone(a); a.splice(j, 0, a.splice(i, 1)[0]); return a; }

  var dragFrom = null;
  // Kéo để đổi chỗ, dùng chung cho dòng chữ và thẻ
  function dragging(row, path, i, put) {
    var grip = h('span', { class: 'grip', title: 'Kéo để đổi chỗ', 'aria-hidden': 'true', draggable: 'true', on: {
      dragstart: function (e) { dragFrom = { path: path, i: i }; row.classList.add('drag'); e.dataTransfer.effectAllowed = 'move'; e.dataTransfer.setData('text/plain', ''); },
      dragend: function () { dragFrom = null; row.classList.remove('drag'); } } }, svg('grip'));
    row.addEventListener('dragover', function (e) { if (dragFrom && dragFrom.path === path) { e.preventDefault(); row.classList.add('over'); } });
    row.addEventListener('dragleave', function () { row.classList.remove('over'); });
    row.addEventListener('drop', function (e) { row.classList.remove('over'); if (!dragFrom || dragFrom.path !== path) return; e.preventDefault(); if (dragFrom.i !== i) put(move(get(cur, path), dragFrom.i, i)); });
    return grip;
  }
  function arrows(path, i, n, put) {
    return [ic('up', 'Đưa lên', function () { put(move(get(cur, path), i, i - 1), i - 1); }, { disabled: i === 0 }), ic('down', 'Đưa xuống', function () { put(move(get(cur, path), i, i + 1), i + 1); }, { disabled: i === n - 1 })];
  }
  // Hàng nút dưới danh sách: thêm, và bật chế độ sắp xếp
  function under(path, n, add) {
    return h('div', { class: 'under' }, add, n > 1 ? h('button', { type: 'button', class: 'link sort', 'aria-pressed': String(sorting === path), text: sorting === path ? 'Xong sắp xếp' : 'Sắp xếp', on: { click: function () { sorting = sorting === path ? null : path; paintForm(); var b = els.form.querySelector('[data-p="' + path + '"] .sort'); if (b) b.focus({ preventScroll: true }); } } }) : null);
  }
  function strings(f, path, label) {
    var box = h('div', {}), fixed = f.min === f.max, arr = get(cur, path) || [], rows = h('div', { class: 'rows' }), sort = sorting === path;
    function put(next, focusAt) {
      var w = box.closest('.f'); change(path, next);
      var n = strings(f, path, label); box.replaceWith(n); paintErrors();
      var to = focusAt == null ? null : sorting === path ? n.querySelectorAll('.row')[focusAt].querySelector('button:not(:disabled)') : n.querySelectorAll('input')[focusAt];
      if (to) to.focus();
      return w;
    }
    arr.forEach(function (s, i) {
      var row = h('div', { class: 'row' });
      var inp = h('input', { class: 'in', value: s, 'data-p': path + '.' + i, 'aria-label': label + ' ' + (i + 1), on: {
        focus: function () { tell({ gd: 'focus', path: path + '.' + i }); },
        input: function () { change(path + '.' + i, inp.value, { merge: true }); },
        blur: function () { var t = inp.value.trim(); if (t !== inp.value && i < get(cur, path).length) { inp.value = t; change(path + '.' + i, t, { merge: true }); } },
        keydown: function (e) { if (e.key === 'Enter' && !e.isComposing && get(cur, path).length < f.max) { e.preventDefault(); var a = get(cur, path).slice(); a.splice(i + 1, 0, ''); put(a, i + 1); } } } });
      row.append(dragging(row, path, i, put), inp);
      if (sort) row.append.apply(row, arrows(path, i, arr.length, put));
      else if (!fixed) row.append(ic('x', 'Xoá dòng ' + (i + 1), function () { var a = get(cur, path).slice(); a.splice(i, 1); put(a); undoToast('Đã xoá một dòng.'); }, { disabled: arr.length <= f.min, title: arr.length <= f.min ? 'Phải giữ ít nhất ' + f.min + ' dòng' : 'Xoá' }));
      rows.appendChild(row);
    });
    box.append(rows, under(path, arr.length, fixed ? null : btn('Thêm dòng', function () { var a = get(cur, path).concat(['']); put(a, a.length - 1); }, 'btn--sm', { disabled: arr.length >= f.max, title: arr.length >= f.max ? 'Tối đa ' + f.max + ' dòng' : null })));
    return box;
  }
  function list(f, path) {
    var arr = get(cur, path) || [], box = h('div', { class: 'rows' }), fixed = f.min === f.max, sort = sorting === path;
    function put(next, at_) { change(path, next, { redraw: true }); if (at_ != null) { var b = els.form.querySelector('[data-item="' + path + '.' + at_ + '"] .ic:not(:disabled)'); if (b) b.focus({ preventScroll: true }); } }
    arr.forEach(function (o, i) {
      var it = h('div', { class: 'item', 'data-item': path + '.' + i });
      it.append(dragging(it, path, i, put), h('button', { type: 'button', class: 'sum', on: { click: function () { item = { f: f, i: i }; paint(); els.form.scrollTop = 0; focusPreview(); els.bar.querySelector('.bk').focus({ preventScroll: true }); } } },
        h('span', { class: 'nm' }, h('b', { text: o[f.title] || '(chưa có tên)' }), f.sub2 ? h('small', { text: f.ids ? (o.date ? o.date.split('-').reverse().join('/') : '') + (o.slug ? ' · /blog/' + o.slug : '') : o[f.sub2] || '' }) : null), f.ids ? h('em', { class: o.nhap === false ? 'new' : '', text: o.nhap === false ? 'Đã đăng' : 'Nháp' }) : null, h('em', { class: 'bad', hidden: true, text: 'Có lỗi' }), sort ? null : svg('right')));
      if (sort) it.append.apply(it, arrows(path, i, arr.length, put));
      box.append(it);
    });
    return h('div', {}, box, under(path, arr.length, fixed ? null : btn((f.ids ? 'Viết ' : 'Thêm ') + f.one + (f.ids ? ' mới' : ''), function () { var a = clone(get(cur, path)); if (f.newest) a.unshift(fresh(f)); else a.push(fresh(f)); item = { f: f, i: f.newest ? 0 : a.length - 1 }; sorting = null; change(path, a, { redraw: true }); els.form.scrollTop = 0; var i = els.form.querySelector('.in'); if (i) { i.focus(); if (i.select) i.select(); } }, 'btn--sm', { disabled: arr.length >= f.max, title: arr.length >= f.max ? 'Tối đa ' + f.max + ' ' + f.one : null })));
  }

  /* ===== Ảnh: cắt về đúng cỡ ngay trên máy ===== */
  function srcOf(path) { var v = get(cur, path); return images[v] || shown[v] || (/^\/[^/]/.test(v || '') ? v : ''); }
  function image(f, path) {
    var pic = h('img', { alt: 'Ảnh đang dùng', src: srcOf(path) }), file = h('input', { type: 'file', accept: 'image/png,image/jpeg,image/webp', class: 'sr', tabindex: '-1', 'aria-hidden': 'true' });
    function take(fl) {
      if (!fl) return;
      if (!/^image\/(png|jpeg|webp)$/.test(fl.type)) return toast('Chọn ảnh PNG, JPG hoặc WebP nhé.', { bad: true });
      if (fl.size > 15e6) return toast('Ảnh nặng quá 15 MB.', { bad: true });
      createImageBitmap(fl).then(function (bmp) {
        if (bmp.width < f.w / 2 || bmp.height < f.h / 2) toast('Ảnh hơi nhỏ (' + bmp.width + ' × ' + bmp.height + '), có thể bị mờ.', { ms: 6000 });
        var c = document.createElement('canvas'), k = Math.max(f.w / bmp.width, f.h / bmp.height), w = bmp.width * k, hh = bmp.height * k;
        c.width = f.w; c.height = f.h;
        var x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, f.w, f.h); x.imageSmoothingQuality = 'high'; x.drawImage(bmp, (f.w - w) / 2, (f.h - hh) / 2, w, hh);
        var name = '/uploads/' + (f.k === 'cover' ? 'bia-' + (S.slugify(get(cur, path.replace(/cover$/, 'title'))).slice(0, 40) || 'bai') : 'anh-chia-se') + '-' + Date.now().toString(36) + '.jpg';
        var old = get(cur, path); delete images[old];
        images[name] = c.toDataURL('image/jpeg', .88);
        change(path, name, { redraw: true });
        toast('Đã nhận ảnh. Bấm Đăng lên trang để dùng.');
      }).catch(function () { toast('Không đọc được ảnh này.', { bad: true }); });
    }
    file.addEventListener('change', function () { take(file.files[0]); });
    var d = h('div', { class: 'drop', on: { dragover: function (e) { e.preventDefault(); d.classList.add('over'); }, dragleave: function () { d.classList.remove('over'); }, drop: function (e) { e.preventDefault(); d.classList.remove('over'); take(e.dataTransfer.files[0]); } } },
      pic, h('span', { text: 'Kéo ảnh vào đây hoặc' }), btn('Chọn ảnh', function () { file.click(); }, 'btn--sm'), file);
    return d;
  }
  function paintMock() {
    if (view !== 'seo') return;
    var t = cur.seo.title || '', d = cur.seo.description || '';
    els.mock.replaceChildren(
      h('div', { class: 'mock' }, h('p', { class: 'cap', text: 'Trên Google' }), h('p', { class: 'g-u', text: 'godart.vn' }), h('p', { class: 'g-t', text: t.length > 60 ? t.slice(0, 59) + '…' : t }), h('p', { class: 'g-d', text: d.length > 160 ? d.slice(0, 159) + '…' : d })),
      h('div', { class: 'mock' }, h('p', { class: 'cap', text: 'Khi gửi link qua Zalo, Facebook' }), h('div', { class: 'card' }, h('img', { src: srcOf('seo.og_image'), alt: 'Ảnh chia sẻ' }), h('div', {}, h('b', { text: t }), h('small', { text: 'godart.vn' })))));
  }

  /* ===== Lỗi và dấu đã sửa ===== */
  function paintErrors() {
    var changed = diff(base, cur).map(function (c) { return c.path; });
    function under_(p) { return report.errors.some(function (e) { return e.path === p || e.path.indexOf(p + '.') === 0; }); }
    [].forEach.call(els.form.querySelectorAll('.f[data-p]'), function (w) {
      var p = w.getAttribute('data-p'), rows = w.querySelector('.row'), es = report.errors.filter(function (e) { return e.path === p || (rows && e.path.indexOf(p + '.') === 0); });
      var msg = [].filter.call(w.children, function (c) { return c.classList.contains('msg'); })[0];
      if (msg) { msg.hidden = !es.length; msg.textContent = es.map(function (e) { return e.msg; }).join(' '); }
      w.classList.toggle('bad', es.length > 0);
      w.classList.toggle('chg', changed.some(function (c) { return c === p || c.indexOf(p + '.') === 0 || p.indexOf(c + '.') === 0; }));
      var inp = w.querySelector(':scope > .in'); if (inp) { if (es.length) inp.setAttribute('aria-invalid', 'true'); else inp.removeAttribute('aria-invalid'); }
    });
    [].forEach.call(els.form.querySelectorAll('[data-item]'), function (it) { it.querySelector('.bad').hidden = !under_(it.getAttribute('data-item')); });
    [].forEach.call(els.form.querySelectorAll('.fold'), function (d) { d.querySelector('summary .bad').hidden = ![].some.call(d.querySelectorAll('.f[data-p]'), function (w) { return under_(w.getAttribute('data-p')); }); });
  }
  // Đưa con trỏ tới đúng ô theo đường dẫn
  function reveal(path) {
    var p = path, el = null;
    while (p && !el) { el = els.form.querySelector('[data-p="' + p + '"]'); p = p.indexOf('.') > -1 ? p.slice(0, p.lastIndexOf('.')) : ''; }
    if (!el) return;
    var fold = el.closest('.fold'); if (fold) fold.open = true;
    var inp = /^(INPUT|TEXTAREA|SELECT|BUTTON)$/.test(el.tagName) ? el : el.querySelector('input:not([type=file]), textarea, select, button');
    if (inp) { inp.focus({ preventScroll: true }); if (inp.select && inp.type !== 'range') inp.select(); }
    el.scrollIntoView({ block: 'center' });
  }

  /* ===== Tổng quan ===== */
  function paintHome(box) {
    var hour = new Date().getHours(), name = !demo && session.name ? ' ' + session.name.split(' ')[0] : '', n = diff(base, cur).length;
    var last = h('p', { text: demo ? 'Bạn đang xem thử. Sửa thoải mái, không có gì lên trang thật.' : 'Đang xem lần đăng gần nhất…' }), cnt = h('b', { text: '…' });
    box.replaceChildren(h('div', { class: 'in-page' },
      h('h1', { text: (hour < 11 ? 'Chào buổi sáng' : hour < 14 ? 'Chào buổi trưa' : hour < 18 ? 'Chào buổi chiều' : 'Chào buổi tối') + name }),
      h('div', { class: 'cards' },
        h('section', { class: 'box box--main' + (n && !demo ? ' box--draft' : '') }, h('h2', { text: n && !demo ? n + ' thay đổi chưa đăng' : 'godart.vn đang chạy' }), n && !demo ? h('p', { text: 'Bản nháp nằm trên máy này. Người xem chưa thấy.' }) : last,
          h('div', { class: 'acts' }, n && !demo ? [btn('Xem và đăng', askPublish, 'btn--go'), btn('Sửa tiếp', function () { goArea('edit'); }), btn('Bỏ bản nháp', discard, 'btn--danger')] : [btn('Sửa trang', function () { goArea('edit'); }, 'btn--go'), h('a', { class: 'btn', href: 'https://godart.vn', target: '_blank', rel: 'noopener', text: 'Mở godart.vn' })])),
        h('section', { class: 'box' }, h('h2', { text: 'Đã đăng ký' }), h('p', { class: 'num' }, cnt, ' người'), h('p', { text: 'Số thật từ Google Sheet.' }))),
      h('h2', { class: 'zone', text: 'Việc hay làm' }),
      h('div', { class: 'tiles' }, [
        ['Sửa câu tiêu đề', 'Dòng chữ lớn đầu trang', 'hero', 'hero.line1'], ['Đổi thẻ việc', 'Các thẻ để người xem quẹt', 'jobs'], ['Bật thông báo', 'Dải chữ trên cùng trang', 'thong_bao'], ['Thêm câu hỏi', 'Câu hỏi thường gặp', 'faq'], ['Đổi ảnh chia sẻ', 'Ảnh khi gửi link Zalo, Facebook', 'seo', 'seo.og_image'], ['Gắn mạng xã hội', 'TikTok, Instagram, Facebook', 'social', 'footer.tiktok'], ['Viết bài blog', 'Bài mới cho godart.vn/blog', 'posts'], ['Gắn Google Analytics', 'Đo lượt xem, Search Console', 'track']
      ].map(function (t) { return h('button', { type: 'button', class: 'tile', on: { click: function () { go(t[2], t[3]); } } }, h('b', { text: t[0] }), h('small', { text: t[1] })); })),
      notes()));
    fetch(COUNT).then(function (r) { return r.json(); }).then(function (j) { cnt.textContent = typeof j.count === 'number' ? j.count.toLocaleString('vi-VN') : '?'; }).catch(function () { cnt.textContent = '?'; });
    if (!demo && !n) api('/commits?path=' + encodeURIComponent(FILE) + '&sha=' + BRANCH + '&per_page=1').then(function (c) { var x = c[0] && c[0].commit; last.textContent = x ? 'Đăng gần nhất ' + ago(x.author.date) + (x.author.name ? ', bởi ' + x.author.name : '') + '.' : 'Chưa có lần đăng nào.'; }).catch(function () { last.textContent = 'Mọi thay đổi của bạn đã được đăng.'; });
  }
  function notes() {
    var all = report.errors.concat(report.warns);
    if (!all.length) return null;
    return h('div', {}, h('h2', { class: 'zone', text: 'Nên để ý' }), h('ul', { class: 'secs' }, all.slice(0, 8).map(function (e) { var s = byId(e.sec); return h('li', {}, h('button', { type: 'button', class: 'sec', on: { click: function () { go(e.sec, e.path); } } }, h('span', { class: 'nm' }, h('b', { text: e.msg }), h('small', { text: s ? s.label : '' })), svg('right'))); })));
  }
  function discard() {
    ask('Bỏ bản nháp?', 'Mọi thay đổi chưa đăng sẽ mất. Bạn vẫn bấm Hoàn tác được trong lần mở này.', 'Bỏ bản nháp', function () { snapshot(''); cur = clone(base); images = {}; after({ redraw: true }); toast('Đã bỏ bản nháp.'); }, true);
  }

  /* ===== Lịch sử ===== */
  function paintHist(box) {
    var ul = h('ul', { class: 'hist' }, h('li', { text: demo ? 'Đăng nhập để xem lịch sử.' : 'Đang tải…' }));
    box.replaceChildren(h('div', { class: 'in-page' }, h('h1', { text: 'Lịch sử' }), h('p', { class: 'help', text: 'Các lần đăng trước. Khôi phục chỉ đưa vào bản nháp, bạn xem lại rồi mới đăng.' }), ul));
    if (demo) return;
    api('/commits?path=' + encodeURIComponent(FILE) + '&sha=' + BRANCH + '&per_page=30').then(function (cs) {
      ul.replaceChildren();
      if (!cs.length) ul.appendChild(h('li', { text: 'Chưa có lần đăng nào.' }));
      cs.forEach(function (c, i) {
        var a = c.commit.author || {};
        ul.appendChild(h('li', {}, h('div', {}, h('b', { text: String(c.commit.message).split('\n')[0].replace(/ - .*<.*>.*$/, '').replace(/ via DecapBridge$/, '') }), h('small', { text: (a.name || '') + ', ' + ago(a.date), title: a.date ? new Date(a.date).toLocaleString('vi-VN') : '' })),
          i === 0 ? h('span', { class: 'now', text: 'Đang dùng' }) : btn('Xem', function (e) { seeOld(c, e.currentTarget); }, 'btn--sm')));
      });
    }).catch(function (e) { ul.replaceChildren(h('li', {}, h('p', { class: 'err', text: e.message }))); if (e.status === 401) expired(); });
  }
  function seeOld(c, b) {
    b.disabled = true;
    blobAt(c.commit.tree.sha).then(readBlob).then(function (old) {
      b.disabled = false;
      if (S.check(old).errors.length) return ask('Không khôi phục được bản này', 'Bản này có từ trước khi đổi thiết kế nên không khớp với trang bây giờ.', null);
      var ch = diff(cur, old);
      dialog('Bản ' + ago(c.commit.author.date), ch.length ? 'So với bản bạn đang mở, bản này khác ' + ch.length + ' chỗ:' : 'Bản này giống hệt bản bạn đang mở.', changeList(ch), [
        btn('Đóng', closeDlg), ch.length ? btn('Khôi phục vào bản nháp', function () { closeDlg(); snapshot(''); cur = clone(old); after({ redraw: true }); goArea('home'); undoToast('Đã đưa vào bản nháp. Xem lại rồi bấm Đăng lên trang.'); }, 'btn--go') : null]);
    }).catch(function (e) { b.disabled = false; toast(e.message, { bad: true }); if (e.status === 401) expired(); });
  }

  /* ===== Trợ giúp ===== */
  function paintHelp(page) {
    var box = h('div', { class: 'in-page' }, h('h1', { text: 'Trợ giúp' }));
    page.replaceChildren(box);
    function g(t, kids, open) { box.appendChild(h('details', { class: 'g', open: open }, h('summary', { text: t }), kids)); }
    function ul(tag, items) { return h(tag, {}, items.map(function (x) { return h('li', { text: x }); })); }
    g('Sửa một câu trên trang', ul('ol', ['Vào Sửa trang, bấm thẳng vào câu đó ở khung xem trước. Không thấy thì gõ vào ô Tìm chữ trên trang.', 'Gõ chữ mới. Trang đổi theo ngay.', 'Bấm Đăng lên trang, xem lại danh sách thay đổi rồi bấm Đăng.', 'Chờ khoảng 1 phút là godart.vn có chữ mới.']), true);
    g('Lỡ tay thì sao', ul('ul', ['Chưa đăng: bấm mũi tên Hoàn tác ở góc trên, hoặc Ctrl + Z.', 'Đã đăng: vào Lịch sử, xem bản trước đó, bấm Khôi phục rồi đăng lại.', 'Nội dung sai (để trống, quá dài, link hỏng) thì Studio không cho đăng.']));
    g('Ẩn hoặc hiện một mục', ul('ul', ['Mở mục đó, gạt nút Hiện trên trang ở đầu.', 'Mục ẩn vẫn giữ nội dung, gạt lại là hiện.']));
    g('Thêm, xoá, đổi chỗ', ul('ul', ['Thêm: nút Thêm ở cuối danh sách.', 'Nhân bản hoặc xoá: mở thẻ ra, hai nút nằm cuối thẻ.', 'Đổi chỗ: kéo dấu chấm ở đầu dòng, hoặc bấm Sắp xếp rồi dùng mũi tên.']));
    g('Giọng viết của GoDart', ul('ul', ['Xưng "mình", gọi "bạn". Câu ngắn, nói thẳng.', 'Có con số, có lý do. Viết "cách nhà bạn 4 km", đừng viết "vị trí thuận tiện".', 'Vui có chừng. Nói về lương, CV, lừa đảo thì nghiêm túc.', 'Tránh: cơ hội vàng, đột phá, cam kết 100%, ưu đãi, việc nhẹ lương cao.', 'Không bịa số liệu, lời khen hay tên công ty thật.']));
    g('Viết bài blog', ul('ol', ['Vào Blog → Bài viết → Viết bài mới. Bài mới luôn là bản nháp.', 'Gõ tiêu đề, bấm Lấy theo tiêu đề để có đường dẫn, viết tóm tắt và nội dung. Dùng các nút Tiêu đề nhỏ, Đậm, Link nếu không nhớ cú pháp.', 'Đặt từ khoá chính trong nhóm SEO, rồi làm theo ô Chấm SEO ở đầu bài cho tới khi đạt hết.', 'Xong thì tắt Bản nháp, bấm Đăng lên trang. Menu và chân trang tự có link Blog, sitemap và RSS tự cập nhật.', 'Đổi đường dẫn hay xoá bài đã đăng, Studio tự thêm chuyển hướng 301.']));
    g('Việc của team SEO', ul('ul', ['Tiêu đề, mô tả, ảnh chia sẻ trang chủ: Cài đặt → Google và ảnh chia sẻ.', 'Gắn Google Analytics, Tag Manager, mã Search Console: Cài đặt → Đo lường. Người xem phải bấm Đồng ý cookie thì mới đo.', 'Chuyển hướng 301: Cài đặt → Chuyển hướng.', 'Ẩn một trang hay một bài khỏi Google: gạt nút Ẩn khỏi Google trong trang hoặc bài đó.', 'Sitemap: godart.vn/sitemap.xml, RSS: godart.vn/feed.xml. Cả hai tự cập nhật.']));
    g('Thêm người cùng sửa', [h('p', { text: 'Người quản lý DecapBridge vào decapbridge.com, mở site GoDart, bấm Invite và nhập email người đó.' })]);
    g('Studio bị lỗi', [h('p', {}, 'Bản nháp vẫn nằm trên máy này. Cần sửa gấp thì dùng ', h('a', { href: '/admin-du-phong/', target: '_blank', rel: 'noopener', text: 'trang sửa dự phòng' }), '.')]);
  }

  /* ===== Hộp thoại ===== */
  var dlg = null;
  function closeDlg() { if (dlg) { var d = dlg; dlg = null; d.close(); d.remove(); } }
  function dialog(title, sub, body, btns, lock) {
    closeDlg();
    var d = h('dialog', { 'aria-labelledby': 'dlg-t' }, h('div', { class: 'dlg-h' }, h('h2', { id: 'dlg-t', text: title }), sub ? h('p', { text: sub }) : null), h('div', { class: 'dlg-b' }, body || []), h('div', { class: 'dlg-f' }, btns));
    d.addEventListener('cancel', function (e) { e.preventDefault(); if (!lock || !lock()) closeDlg(); });
    document.body.appendChild(d); dlg = d; d.showModal(); return d;
  }
  function ask(title, text, yes, fn, danger) { dialog(title, text, null, [btn(yes ? 'Thôi' : 'Đóng', closeDlg), yes ? btn(yes, function () { closeDlg(); fn(); }, danger ? 'btn--danger' : 'btn--go') : null]); }
  function changeList(ch, revert) {
    return h('ul', { class: 'chg-l' }, ch.map(function (c) {
      var l = labelOf(c.path), img = l.f && l.f.t === 'image';
      return h('li', {}, h('div', { class: 'w' }, h('span', { text: l.sec + ': ' + l.text.charAt(0).toLowerCase() + l.text.slice(1) }), revert ? h('button', { type: 'button', class: 'link', text: 'Trả lại', on: { click: function () { revert(c); } } }) : null),
        h('del', {}, h('span', { class: 'sr', text: 'Cũ: ' }), img ? 'Ảnh cũ' : say(c.from, l.f)), h('ins', {}, h('span', { class: 'sr', text: 'Mới: ' }), img ? 'Ảnh mới' : say(c.to, l.f)));
    }));
  }
  function expired() {
    saveDraft();
    dialog('Phiên đăng nhập đã hết', 'Bản nháp vẫn còn trên máy này. Đăng nhập lại là sửa tiếp được.', null, [btn('Để sau', closeDlg), btn('Đăng nhập lại', function () { store(sessionStorage, K.tok, null); login(); }, 'btn--go')]);
  }

  /* ===== Đăng ===== */
  // Bài đã đăng mà đổi đường dẫn hoặc bị xoá: tự thêm chuyển hướng 301 để link cũ không chết
  function autoRedirects() {
    var added = [], live = function (p) { return p && p.nhap === false && p.slug; };
    (base.blog || []).filter(live).forEach(function (old) {
      var now = (cur.blog || []).filter(function (p) { return p.id && p.id === old.id; })[0], from = '/blog/' + old.slug + '/';
      var to = now && live(now) ? '/blog/' + now.slug + '/' : now ? null : '/blog/';
      if (!to || to === from) return;
      if ((cur.redirects || []).some(function (r) { return r.from.replace(/\/+$/, '') === from.replace(/\/+$/, ''); })) return;
      if ((cur.blog || []).some(function (p) { return live(p) && '/blog/' + p.slug + '/' === from; })) return;
      cur.redirects = (cur.redirects || []).concat([{ from: from, to: to }]); added.push(from);
    });
    if (added.length) { report = S.check(cur); toast('Đã tự thêm ' + added.length + ' chuyển hướng 301 cho bài đổi đường dẫn hoặc bị xoá.', { ms: 7000 }); }
  }
  function askPublish() {
    if (demo) return login();
    if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
    if (!demo) autoRedirects();
    report = S.check(cur);
    var ch = diff(base, cur), kids = [];
    if (report.errors.length) {
      return dialog('Còn ' + report.errors.length + ' chỗ cần sửa', 'Sửa xong là đăng được.', h('div', { class: 'list' }, h('ul', {}, report.errors.map(function (e) { return h('li', {}, h('button', { type: 'button', text: (S.sections.filter(function (s) { return s.id === e.sec; })[0] || {}).label + ': ' + e.msg, on: { click: function () { closeDlg(); go(e.sec, e.path); } } })); }))), [btn('Đóng', closeDlg)]);
    }
    if (!ch.length) return toast('Chưa có gì thay đổi.');
    var mine = report.warns.filter(function (w) { return ch.some(function (c) { return w.path === c.path || w.path.indexOf(c.path + '.') === 0 || c.path.indexOf(w.path + '.') === 0; }); });
    if (mine.length) kids.push(h('div', { class: 'list warn' }, h('b', { text: 'Nên xem lại, vẫn đăng được:' }), h('ul', {}, mine.map(function (w) { return h('li', { text: w.msg }); }))));
    kids.push(changeList(ch, function (c) { var v = get(base, c.path); change(c.path, v === undefined ? null : clone(v), { redraw: true }); dropImages(); if (diff(base, cur).length) askPublish(); else { closeDlg(); toast('Không còn thay đổi nào.'); } }));
    dialog('Đăng ' + ch.length + ' thay đổi lên godart.vn?', 'Người xem sẽ thấy sau khoảng 1 phút.', kids, [btn('Để sau', closeDlg), btn('Đăng', publish, 'btn--go')]);
  }
  function dropImages() { var used = JSON.stringify(cur); Object.keys(images).forEach(function (k) { if (used.indexOf(JSON.stringify(k)) < 0) delete images[k]; }); }
  function progress() {
    var ul = h('ul', { class: 'steps' }, ['Lưu nội dung', 'Dựng lại trang', 'Lên godart.vn'].map(function (t) { return h('li', { text: t }); })), foot = h('p', { class: 'hint', role: 'status' });
    var close = btn('Đóng', closeDlg, '', { disabled: true });
    dialog('Đang đăng', null, [ul, foot], [close], function () { return busy; });
    return { step: function (i, cls) { [].forEach.call(ul.children, function (li, n) { li.className = n < i ? 'ok' : n === i ? cls || 'now' : ''; }); }, note: function (t) { foot.textContent = t; }, title: function (t) { var e = document.getElementById('dlg-t'); if (e) e.textContent = t; }, done: function (extra) { close.disabled = false; if (extra) close.parentNode.insertBefore(extra, close); (extra || close).focus(); } };
  }
  function publish() {
    if (busy) return;
    busy = true; paintTop(); dropImages();
    var ui = progress(); ui.step(0);
    var tries = 0;
    function attempt() {
      return head().then(function (hd) {
        if (hd.blob !== at.blob) return readBlob(hd.blob).then(function (theirs) {
          var m = merge(base, cur, theirs);
          if (m.clash.length) throw Object.assign(new Error('clash'), { clash: m, theirs: theirs, hd: hd });
          base = theirs; at = hd; cur = m.res;
          var bad = S.check(cur).errors;
          if (bad.length) throw new Error('Vừa có người khác đăng. Gộp hai bản lại thì bị lỗi: ' + bad[0].msg);
          return hd;
        });
        at = hd; return hd;
      }).then(function (hd) {
        var raw = JSON.stringify(cur, null, 2) + '\n', files = [{ path: FILE, b64: b64(raw) }];
        Object.keys(images).forEach(function (k) { files.push({ path: 'static' + k, b64: images[k].split(',')[1] }); });
        return Promise.all(files.map(function (f) { return api('/git/blobs', { method: 'POST', body: { content: f.b64, encoding: 'base64' } }).then(function (r) { return { path: f.path, mode: '100644', type: 'blob', sha: r.sha }; }); }))
          .then(function (t) { return api('/git/trees', { method: 'POST', body: { base_tree: hd.tree, tree: t } }).then(function (tr) { return { tree: tr.sha, blob: t[0].sha }; }); })
          .then(function (o) {
            var ch = diff(base, cur), secs = [];
            ch.forEach(function (c) { var s = labelOf(c.path).sec; if (secs.indexOf(s) < 0) secs.push(s); });
            return api('/git/commits', { method: 'POST', body: { message: 'Sửa ' + (secs.slice(0, 3).join(', ') || 'nội dung') + (secs.length > 3 ? ' và ' + (secs.length - 3) + ' mục khác' : ''), tree: o.tree, parents: [hd.sha], author: { name: session.name || 'GoDart Studio', email: 'hello@godart.vn', date: new Date().toISOString() } } })
              .then(function (cm) { return api('/git/refs/heads/' + BRANCH, { method: 'PATCH', body: { sha: cm.sha, force: false } }).then(function () { return { sha: cm.sha, tree: o.tree, blob: o.blob, raw: raw }; }); });
          })
          // Có người vừa đăng chen giữa: đọc lại rồi gộp
          .catch(function (e) { if ((e.status === 422 || e.status === 409) && tries++ < 2) return attempt(); throw e; });
      });
    }
    attempt().then(function (r) {
      at = { sha: r.sha, tree: r.tree, blob: r.blob }; base = clone(cur);
      var kept = images; images = {}; shown = Object.assign(shown, kept);
      store(localStorage, K.draft, null); undo = []; redo = []; lastEdit = { path: '', t: 0 };
      ui.step(1); ui.note('Nội dung đã lưu. Bạn đóng cửa sổ này cũng được, trang vẫn tự cập nhật.');
      busy = false; report = S.check(cur); paintTop(); paintNav(); paintForm(); schedule();
      ui.done();
      return waitLive(r.raw, ui);
    }).catch(function (e) {
      busy = false; paintTop();
      if (e.clash) return paintClash(e);
      if (e.status === 401) return expired();
      ui.step(0, 'bad'); ui.title('Chưa đăng được'); ui.note(e.message + ' Bản nháp vẫn còn.');
      ui.done(btn('Thử lại', publish, 'btn--go'));
    });
  }
  var shown = {};
  function waitLive(raw, ui) {
    return sha256(raw).then(function (d) {
      var want = [].map.call(new Uint8Array(d), function (b) { return ('0' + b.toString(16)).slice(-2); }).join(''), t0 = Date.now();
      return (function poll() {
        return fetch('/version.json?t=' + Date.now(), { cache: 'no-store' }).then(function (r) { return r.json(); }).catch(function () { return {}; }).then(function (v) {
          if (v.content === want) {
            ui.step(3); ui.title('Đã lên godart.vn'); ui.note('Người xem đã thấy bản mới.'); toast('godart.vn đã có bản mới.', { act: 'Mở xem', fn: function () { window.open('https://godart.vn', '_blank', 'noopener'); } });
            return;
          }
          if (Date.now() - t0 > 240000) { ui.step(1, 'bad'); ui.title('Đã lưu nhưng trang chưa đổi'); ui.note('Nội dung đã lưu vào kho, nhưng quá 4 phút trang chưa dựng xong. Người quản lý Netlify xem tab Deploys giúp nhé.'); return; }
          if (Date.now() - t0 > 20000) ui.step(1);
          return new Promise(function (r) { setTimeout(r, 4000); }).then(poll);
        });
      })();
    });
  }
  function paintClash(e) {
    var m = e.clash, pick = {};
    var body = h('ul', { class: 'chg-l' }, m.clash.map(function (c, i) {
      var l = labelOf(c.path); pick[c.path] = 'mine';
      function opt(v, t, val) { return h('label', {}, h('input', { type: 'radio', name: 'c' + i, checked: v === 'mine', on: { change: function () { pick[c.path] = v; } } }), h('span', {}, h('small', { text: t }), say(val, l.f))); }
      return h('li', {}, h('div', { class: 'w' }, h('span', { text: l.sec + ': ' + l.text })), h('div', { class: 'pick' }, opt('mine', 'Bản của bạn', c.mine), opt('theirs', 'Bản người khác vừa đăng', c.theirs)));
    }));
    dialog('Có người vừa sửa cùng chỗ với bạn', 'Chọn bản muốn giữ ở từng chỗ. Các chỗ khác đã tự gộp.', body, [btn('Để sau', closeDlg), btn('Giữ lựa chọn và xem lại', function () {
      m.clash.forEach(function (c) { if (pick[c.path] === 'mine') set(m.res, c.path, clone(c.mine)); });
      snapshot(''); base = e.theirs; at = e.hd; cur = m.res; after({ redraw: true }); askPublish();
    }, 'btn--go')]);
  }

  /* ===== Xem trước: hai khung thay phiên để không chớp ===== */
  var back = 1, ready = [false, false], pending = null, timer = null, shownOnce = false, scrollPos = {}, drawId = 0, drawn = '';
  function front() { return els.frames[1 - back]; }
  function tell(msg) { if (els.frames && shownOnce) front().contentWindow.postMessage(msg, '*'); }
  function schedule() { clearTimeout(timer); timer = setTimeout(draw, 260); }
  function draw() {
    clearTimeout(timer);
    if (!els.frames) return;
    if (!ready[back]) { pending = true; return; }
    var html, k = kind();
    try {
      html = k === 'privacy' ? R.privacy(cur, tpl.privacy, { preview: true }) : k === 'blog' ? R.blog(cur, tpl.blog, { preview: true }) : k.indexOf('post:') === 0 ? R.post(cur, tpl.blog, Number(k.slice(5)), { preview: true }) : R.page(cur, tpl.page, { preview: true });
      // Ảnh vừa chọn chưa lên kho: xem trước bằng bản trên máy
      Object.keys(images).forEach(function (src) { html = html.split('"' + src + '"').join('"' + images[src] + '"'); });
      els.stale.hidden = true;
    } catch (e) {
      els.stale.hidden = false; els.stale.textContent = 'Chưa xem trước được vì còn ô chưa đúng. Sửa xong là hiện lại.';
      return;
    }
    // Không gọi Google Sheet thật từ bản xem trước
    html = html.replace(/var WAITLIST_ENDPOINT = '[^']*'/, "var WAITLIST_ENDPOINT = ''");
    drawId++; drawn = k;
    html = html.replace('<head>', function () { return '<head><script>window.__gdY=' + (scrollPos[k] || 0) + ';window.__gdId=' + drawId + ';' + tpl.bridge + '<' + '/script>'; });
    els.frames[back].contentWindow.postMessage({ gd: 'html', html: html }, '*');
  }
  function fit() {
    if (!els.canvas) return;
    els.canvas.classList.toggle('phone', device === 'phone');
    var w = els.canvas.clientWidth, hh = els.canvas.clientHeight, want = device === 'phone' ? Math.max(w, 374) : Math.max(w, 1280), k = w / want;
    if (!w) return;
    els.frames.forEach(function (f) { f.style.width = want + 'px'; f.style.height = hh / k + 'px'; f.style.transform = 'scale(' + k + ')'; });
  }
  addEventListener('message', function (e) {
    var d = e.data || {}, i = els.frames ? els.frames.findIndex(function (f) { return f.contentWindow === e.source; }) : -1;
    if (i < 0) return;
    if (d.gd === 'blank') { ready[i] = true; if (i === back && (pending || !shownOnce)) { pending = null; draw(); } return; }
    if (d.gd !== 'msg') return;
    if (d.type === 'ready') {
      if (d.id !== drawId) return;
      var first = !shownOnce;
      els.frames[i].classList.add('on'); els.frames[i].tabIndex = 0;
      els.frames[1 - i].classList.remove('on'); els.frames[1 - i].tabIndex = -1;
      back = 1 - i; shownOnce = true;
      if (!editMode) tell({ gd: 'mode', edit: false });
      var a = document.activeElement, w = a && els.form.contains(a) ? a.closest('[data-p]') : null;
      if (w) tell({ gd: 'focus', path: w.getAttribute('data-p') }); else if (!first && drawn !== lastKind) focusPreview();
      lastKind = drawn;
      return;
    }
    if ((i === back && shownOnce) || els.view.hidden) return; // khung phía sau hoặc đang khuất
    if (d.type === 'scroll') scrollPos[drawn || 'page'] = Number(d.y) || 0;
    else if (d.type === 'edit') openFromPreview(String(d.path));
    else if (d.type === 'card') { var n = cur.jobs.findIndex(function (j) { return j.title === d.title && j.company === d.company; }); openFromPreview(n < 0 ? 'jobs' : 'jobs.' + n + '.title'); }
    else if (d.type === 'section') { var s = S.sections.filter(function (x) { return x.sel && (x.sel === d.tag || String(d.cls).split(' ').indexOf(x.sel.slice(1)) > -1); })[0]; if (s && area === 'edit' && view !== s.id) go(s.id); }
    else if (d.type === 'key') key(d.key, d.shift);
  });
  var lastKind = 'page';
  function openFromPreview(path) { var w = where(path); if (!w) return; area = w.s.area; view = w.s.id; query = ''; aim(path); paint(); reveal(path); }
  function key(k, shift) { if (k === 's') { saveDraft(); toast(demo ? 'Đang xem thử nên không lưu.' : dirty() ? 'Đã lưu nháp trên máy này.' : 'Chưa có gì thay đổi.'); } else if (k === 'z') { if (shift) step(redo, undo); else step(undo, redo); } }
  addEventListener('keydown', function (e) {
    if (!els.shell || dlg || !(e.ctrlKey || e.metaKey)) return;
    var k = e.key.toLowerCase();
    if (k === 's') { e.preventDefault(); key('s'); }
    else if ((k === 'z' || k === 'y') && !/^(INPUT|TEXTAREA)$/.test(document.activeElement.tagName)) { e.preventDefault(); key('z', e.shiftKey || k === 'y'); }
  });
  addEventListener('storage', function (e) { if (e.key === K.draft && els.shell && !demo) toast('Studio đang mở ở một tab khác. Chỉ nên sửa ở một tab.', { ms: 6000 }); });
  addEventListener('beforeunload', function (e) { if (busy) e.preventDefault(); });

  /* ===== Khởi động ===== */
  function grab(f) { return fetch('/admin/' + f, { cache: 'no-cache' }).then(function (r) { if (!r.ok) throw new Error(f); return r.text(); }); }
  function assets() { return tpl.page ? Promise.resolve() : Promise.all(['template.txt', 'privacy.txt', 'blog.txt', 'bridge.js'].map(grab)).then(function (a) { tpl = { page: a[0], privacy: a[1], blog: a[2], bridge: a[3].replace(/<\//g, '<\\/') }; }); }
  function startDemo() {
    app.replaceChildren(h('p', { class: 'boot', text: 'Đang mở bản xem thử…' }));
    assets().then(function () { return grab('site.json'); }).then(function (t) { demo = true; base = JSON.parse(t); cur = clone(base); paintShell(); }).catch(function () { paintLogin('Chưa mở được bản xem thử. Bạn thử lại sau nhé.'); });
  }
  function start() {
    app.replaceChildren(h('p', { class: 'boot', text: 'Đang lấy nội dung mới nhất…' }));
    return Promise.all([assets(), head()]).then(function (r) { at = r[1]; return readBlob(at.blob); }).then(function (c) {
      base = c; cur = clone(c);
      var d = store(localStorage, K.draft), note = null;
      if (d && d.cur && d.base) {
        if (same(d.base, base)) { cur = d.cur; images = d.images || {}; note = 'Đã mở lại bản nháp ' + ago(d.t) + '.'; }
        else {
          var m = merge(d.base, d.cur, base);
          m.clash.forEach(function (x) { set(m.res, x.path, clone(x.mine)); });
          cur = m.res; images = d.images || {};
          note = 'Trang đã có người sửa từ lúc bạn lưu nháp. Đã gộp bản nháp vào bản mới' + (m.clash.length ? ', ' + m.clash.length + ' chỗ trùng giữ theo bạn.' : '.');
        }
        dropImages();
        var known = JSON.stringify(base);
        if (cur.seo.og_image !== base.seo.og_image && !images[cur.seo.og_image]) cur.seo.og_image = base.seo.og_image;
        (cur.blog || []).forEach(function (p) { if (p.cover && !images[p.cover] && known.indexOf(JSON.stringify(p.cover)) < 0) p.cover = ''; });
      }
      paintShell();
      if (note && dirty()) toast(note, { ms: 7000 });
      saveDraft(); paintTop();
    }).catch(function (e) {
      if (e.status === 401) { store(sessionStorage, K.tok, null); session = null; return paintLogin('Phiên đăng nhập đã hết. Bạn đăng nhập lại nhé.' + (e.why ? ' (Máy chủ báo: ' + e.why + ')' : '')); }
      app.replaceChildren(h('main', { class: 'login' }, h('div', { class: 'login-box' }, brand(), h('h1', { text: 'Chưa mở được' }), h('p', { class: 'err', role: 'alert', text: e.message || 'Có lỗi lạ.' }), btn('Thử lại', start, 'btn--go'), h('button', { type: 'button', class: 'link', text: 'Đăng xuất', on: { click: logout } }))));
    });
  }
  if (!window.crypto || !crypto.subtle) { paintLogin('Trang này cần mở bằng https.'); return; }
  var q = new URLSearchParams(location.search);
  if (q.has('code') || q.has('error')) finishLogin().then(start, function (e) { paintLogin('Chưa đăng nhập được: ' + e.message); });
  else if ((session = store(sessionStorage, K.tok)) && session.token) start();
  else if (q.has('thu')) startDemo();
  else paintLogin();
})();
