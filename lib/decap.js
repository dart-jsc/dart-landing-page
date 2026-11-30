/**
 * Sinh cấu hình Decap CMS (cửa dự phòng /admin-du-phong) từ schema, để hai bên không lệch nhau.
 * JSON là YAML hợp lệ nên ghi thẳng ra config.yml.
 */
'use strict';
const SITE = '/sites/11b74b91-2f7b-438b-8ed6-465fd62150cc';
const HEAD = {
  backend: {
    name: 'git-gateway', repo: 'dart-jsc/dart-landing-page', branch: 'main', auth_type: 'pkce',
    base_url: 'https://auth.decapbridge.com', auth_endpoint: SITE + '/pkce', auth_token_endpoint: SITE + '/token', gateway_url: 'https://gateway.decapbridge.com',
    commit_messages: { update: 'Sửa nội dung bằng CMS dự phòng - {{author-name}}' }
  },
  auth: { email_claim: 'email', first_name_claim: 'first_name', last_name_claim: 'last_name', avatar_url_claim: 'avatar_url' },
  site_url: 'https://godart.vn', display_url: 'https://godart.vn', locale: 'vi', media_folder: 'static/uploads', public_folder: '/uploads'
};

function one(f) {
  const o = { label: f.label, name: f.k.split('.').pop(), required: !!f.req };
  if (f.hint) o.hint = f.hint;
  switch (f.t) {
    case 'long': case 'md': o.widget = 'text'; break;
    case 'hidden': o.widget = 'hidden'; break;
    case 'bool': o.widget = 'boolean'; o.default = false; break;
    case 'num': Object.assign(o, { widget: 'number', value_type: 'int', min: f.min, max: f.max }); break;
    case 'percent': Object.assign(o, { widget: 'number', value_type: 'int', min: 0, max: 100 }); break;
    case 'select': o.widget = 'select'; o.options = f.options; break;
    case 'strings': Object.assign(o, { widget: 'list', required: true, min: f.min, max: f.max, field: { label: 'Nội dung', name: 'item', widget: 'string' } }); break;
    case 'list': Object.assign(o, { widget: 'list', required: true, collapsed: true, min: f.min, max: f.max, fields: f.fields.map(one) }); break;
    default: o.widget = 'string';
  }
  return o;
}

module.exports = function (sections) {
  const root = [], groups = {};
  sections.forEach(s => s.fields.forEach(f => {
    const ks = f.k.split('.');
    if (ks.length === 1) { root.push(one(f)); return; }
    if (!groups[ks[0]]) root.push(groups[ks[0]] = { label: s.label, name: ks[0], widget: 'object', collapsed: true, fields: [] });
    groups[ks[0]].fields.push(one(f));
  }));
  root.push({ label: 'Bật tắt các mục', name: 'hien', widget: 'object', collapsed: true, fields: sections.filter(s => s.hide).map(s => ({ label: s.label, name: s.id, widget: 'boolean', default: true, required: false })) });
  return '# File này do build.js tự sinh từ lib/schema.js. Đừng sửa tay.\n' + JSON.stringify(Object.assign({}, HEAD, {
    collections: [{ name: 'trang-chu', label: 'Trang chủ (godart.vn)', files: [{ name: 'noi-dung', label: 'Toàn bộ nội dung trang', file: 'content/site.json', fields: root }] }]
  }), null, 1) + '\n';
};
