/* Өгөгдлийн давхарга. config.js бөглөсөн бол Supabase, үгүй бол browser-ийн localStorage. */
const CONFIG = window.EDU_CONFIG || {};
const ONLINE = !!(CONFIG.supabaseUrl && CONFIG.supabaseKey);

/* DB багана <-> кодын талбар */
const RENAME = { subject_id: 'subject', description: 'desc', is_new: 'isNew', owner_id: 'owner', file_path: 'filePath', file_name: 'fileName', body: 'text' };
const toApp = (row) => Object.fromEntries(Object.entries(row).map(([k, v]) => [RENAME[k] || k, v]));
const BACK = Object.fromEntries(Object.entries(RENAME).map(([a, b]) => [b, a]));
const toRow = (obj) => Object.fromEntries(Object.entries(obj).map(([k, v]) => [BACK[k] || k, v]));

/* ================= Туршилтын горим ================= */
function seedRows(table) {
  if (table === 'subjects') return SUBJECTS.map((s, i) => ({ ...toRow(s), sort: i }));
  if (table === 'lessons') return LESSONS.map((l) => ({ ...toRow(l), notes: NOTES[l.id] || [], quiz: QUIZ[l.id] || [], content: SLIDES[l.id] || [], practice: PRACTICE[l.id] || [] }));
  if (table === 'materials') return MATERIALS.map((m) => ({ ...toRow(m), status: 'approved' }));
  if (table === 'videos') return VIDEOS.map(toRow);
  if (table === 'news') return NEWS.map(toRow);
  return [];
}
const same = (row, where) => Object.entries(where).every(([k, v]) => row[k] === v);
const Local = {
  read(t) { return load('db_' + t, null) ?? seedRows(t); },
  write(t, rows) { if (!save('db_' + t, rows)) throw new Error('Browser-т хадгалж чадсангүй.'); },
  async user() {
    const u = load('users', []).find((x) => x.id === load('session', null));
    return u ? { id: u.id, name: u.name, email: u.email, role: u.role } : null;
  },
  async register({ name, email, password, role }) {
    const users = load('users', []);
    email = email.trim().toLowerCase();
    if (users.some((u) => u.email === email)) throw new Error('Энэ и-мэйл бүртгэлтэй байна. Нэвтэрнэ үү.');
    const id = 'u' + Date.now(), salt = String(Math.random()).slice(2);
    users.push({ id, name: name.trim(), email, role: role === 'teacher' ? 'teacher' : 'student', salt, hash: await hashPassword(password, salt) });
    this.writeUsers(users); save('session', id);
    return true;
  },
  writeUsers(users) { if (!save('users', users)) throw new Error('Browser-т хадгалж чадсангүй.'); },
  async login({ email, password }) {
    const u = load('users', []).find((x) => x.email === email.trim().toLowerCase());
    if (!u || u.hash !== (await hashPassword(password, u.salt))) throw new Error('И-мэйл эсвэл нууц үг буруу байна.');
    save('session', u.id);
  },
  async logout() { save('session', null); },
  async list(t, where = {}) {
    if (t === 'profiles') return load('users', []).map(({ id, name, email, role }) => ({ id, name, email, role })).filter((r) => same(r, where));
    return this.read(t).filter((r) => same(r, where));
  },
  async insert(t, row) { this.write(t, [...this.read(t), row]); return row; },
  async update(t, where, patch) {
    if (t === 'profiles') return this.writeUsers(load('users', []).map((u) => (same(u, where) ? { ...u, ...patch } : u)));
    this.write(t, this.read(t).map((r) => (same(r, where) ? { ...r, ...patch } : r)));
  },
  async upsert(t, row, keys) {
    const where = Object.fromEntries(keys.map((k) => [k, row[k]]));
    this.write(t, [...this.read(t).filter((r) => !same(r, where)), row]);
  },
  async remove(t, where) {
    if (t === 'subjects' && ['lessons', 'materials', 'videos'].some((c) => this.read(c).some((r) => r.subject_id === where.id))) throw new Error('Энэ хичээлд агуулга байна. Эхлээд агуулгыг нь устгана уу.');
    this.write(t, this.read(t).filter((r) => !same(r, where)));
  },
  async rpc(name, a) {
    const u = await this.user();
    if (name === 'become_teacher') return this.update('profiles', { id: u.id }, { role: 'teacher' });
    if (name === 'place_order') {
      const items = this.read('materials').filter((m) => a.p_items.includes(m.id) && m.status === 'approved' && m.price > 0).map((m) => ({ material_id: m.id, price: m.price }));
      if (!items.length) throw new Error('Захиалах материал алга.');
      const id = 'o' + Date.now();
      await this.insert('orders', { id, user_id: u.id, total: items.reduce((n, i) => n + i.price, 0), method: a.p_method, status: 'pending', created_at: new Date().toISOString() });
      this.write('order_items', [...this.read('order_items'), ...items.map((i) => ({ ...i, order_id: id }))]);
      return id;
    }
    if (name === 'set_order_status') {
      const old = this.read('orders').find((o) => o.id === a.p_id).status;
      const delta = (a.p_status === 'paid') - (old === 'paid');
      await this.update('orders', { id: a.p_id }, { status: a.p_status });
      const ids = this.read('order_items').filter((i) => i.order_id === a.p_id).map((i) => i.material_id);
      if (delta) this.write('materials', this.read('materials').map((m) => (ids.includes(m.id) ? { ...m, sold: (m.sold || 0) + delta } : m)));
    }
  },
  upload: (path, file) => fileDB('readwrite', (s) => s.put(file, path)),
  fileBlob: (path) => fileDB('readonly', (s) => s.get(path)),
  removeFile: (path) => fileDB('readwrite', (s) => s.delete(path)),
};

/* ================= Supabase (REST, нэмэлт сан шаардахгүй) ================= */
const base = () => CONFIG.supabaseUrl.replace(/\/+$/, '');
const Cloud = {
  session: () => load('sb_session', null),
  keep(s) { save('sb_session', s && { access_token: s.access_token, refresh_token: s.refresh_token, expires_at: Date.now() + s.expires_in * 1000, uid: s.user.id }); },
  async token() {
    const s = this.session();
    if (!s) return null;
    if (Date.now() < s.expires_at - 60000) return s.access_token;
    const res = await fetch(`${base()}/auth/v1/token?grant_type=refresh_token`, { method: 'POST', headers: { apikey: CONFIG.supabaseKey, 'Content-Type': 'application/json' }, body: JSON.stringify({ refresh_token: s.refresh_token }) });
    if (!res.ok) { if (res.status < 500) save('sb_session', null); return null; }
    const next = await res.json(); this.keep(next); return next.access_token;
  },
  async call(path, { method = 'GET', body, headers = {}, raw, blob, anon } = {}) {
    const h = { apikey: CONFIG.supabaseKey, ...headers };
    /* Шинэ publishable түлхүүрийг зөвхөн apikey толгойд явуулна; Authorization нь хэрэглэгчийн token */
    const token = anon ? null : await this.token();
    if (token) h.Authorization = 'Bearer ' + token;
    else if (CONFIG.supabaseKey.startsWith('eyJ')) h.Authorization = 'Bearer ' + CONFIG.supabaseKey;
    if (body && !raw) h['Content-Type'] = 'application/json';
    const res = await fetch(base() + path, { method, headers: h, body: raw ? body : body && JSON.stringify(body) });
    if (!res.ok) {
      const e = await res.json().catch(() => ({}));
      throw new Error(e.msg || e.message || e.error_description || `Серверийн алдаа (${res.status})`);
    }
    if (blob) return res.blob();
    const text = await res.text();
    return text ? JSON.parse(text) : null;
  },
  async user() {
    if (!(await this.token())) return null;
    const rows = await this.call(`/rest/v1/profiles?select=id,name,email,role&id=eq.${this.session().uid}`);
    return rows[0] || null;
  },
  async register({ name, email, password, role }) {
    const s = await this.call('/auth/v1/signup', { method: 'POST', anon: true, body: { email: email.trim(), password, data: { name: name.trim(), role } } });
    if (!s.access_token) return false; // и-мэйл баталгаажуулалт асаалттай
    this.keep(s); return true;
  },
  async login({ email, password }) {
    this.keep(await this.call('/auth/v1/token?grant_type=password', { method: 'POST', anon: true, body: { email: email.trim(), password } }));
  },
  async logout() { await this.call('/auth/v1/logout', { method: 'POST' }).catch(() => {}); save('sb_session', null); },
  query: (where) => Object.entries(where).map(([k, v]) => `&${k}=eq.${encodeURIComponent(v)}`).join(''),
  list(t, where = {}) { return this.call(`/rest/v1/${t}?select=*${this.query(where)}`); },
  async insert(t, row) { return (await this.call(`/rest/v1/${t}`, { method: 'POST', body: row, headers: t === 'messages' ? {} : { Prefer: 'return=representation' } }))?.[0]; },
  /* Эрхийн дүрэм хаавал 0 мөр буцдаг тул алдаа болгоно */
  async changed(path, options) {
    const rows = await this.call(path, { ...options, headers: { Prefer: 'return=representation' } });
    if (!rows?.length) throw new Error('Энэ үйлдлийг хийх эрх алга.');
  },
  update(t, where, patch) { return this.changed(`/rest/v1/${t}?${this.query(where).slice(1)}`, { method: 'PATCH', body: patch }); },
  upsert(t, row, keys) { return this.call(`/rest/v1/${t}?on_conflict=${keys.join(',')}`, { method: 'POST', body: row, headers: { Prefer: 'resolution=merge-duplicates' } }); },
  remove(t, where) {
    const path = `/rest/v1/${t}?${this.query(where).slice(1)}`;
    return ['favorites', 'library'].includes(t) ? this.call(path, { method: 'DELETE' }) : this.changed(path, { method: 'DELETE' });
  },
  rpc(name, args = {}) { return this.call(`/rest/v1/rpc/${name}`, { method: 'POST', body: args }); },
  upload(path, file) { return this.call(`/storage/v1/object/materials/${path}`, { method: 'POST', body: file, raw: true, headers: { 'Content-Type': file.type || 'application/octet-stream' } }); },
  fileBlob(path) { return this.call(`/storage/v1/object/authenticated/materials/${path}`, { blob: true }); },
  removeFile(path) { return this.call(`/storage/v1/object/materials/${path}`, { method: 'DELETE' }); },
};

/* ================= Апп-ын төлөв ================= */
const api = ONLINE ? Cloud : Local;
const DB = { user: null, all: [], mine: { owned: [], fav: [], pending: [], orders: [], quiz: {} } };
const replace = (arr, rows) => arr.splice(0, arr.length, ...rows);

async function loadContent() {
  const [subjects, lessons, materials, videos, news] = await Promise.all(['subjects', 'lessons', 'materials', 'videos', 'news'].map((t) => api.list(t)));
  const lessonRows = lessons.map(toApp);
  replace(SUBJECTS, subjects.sort((a, b) => a.sort - b.sort).map(toApp));
  replace(LESSONS, lessonRows);
  lessonRows.forEach((l) => { NOTES[l.id] = l.notes?.length ? l.notes : l.topics; QUIZ[l.id] = l.quiz || []; SLIDES[l.id] = l.content || []; PRACTICE[l.id] = l.practice || []; });
  DB.all = materials.map((m) => ({ ...toApp(m), upload: !!m.owner_id }));
  replace(MATERIALS, DB.all.filter((m) => m.status === 'approved'));
  replace(VIDEOS, videos.map(toApp));
  replace(NEWS, news.map(toApp).sort((a, b) => b.date.localeCompare(a.date)));
}
async function loadMine() {
  const u = DB.user;
  if (!u) { DB.mine = { owned: [], pending: [], orders: [], ...load('guest', { fav: [], quiz: {} }) }; return; }
  const mine = { user_id: u.id };
  const [fav, lib, orders, quiz, items] = await Promise.all([api.list('favorites', mine), api.list('library', mine), api.list('orders', mine), api.list('quiz_results', mine), api.list('order_items')]);
  orders.forEach((o) => (o.items = items.filter((i) => i.order_id === o.id)));
  const ids = (status) => orders.filter((o) => o.status === status).flatMap((o) => o.items.map((i) => i.material_id));
  DB.mine = {
    fav: fav.map((r) => r.material_id), owned: [...new Set([...lib.map((r) => r.material_id), ...ids('paid')])], pending: ids('pending'),
    orders: orders.sort((a, b) => b.created_at.localeCompare(a.created_at)), quiz: Object.fromEntries(quiz.map((r) => [r.lesson_id, r.best])),
  };
}
/* Зочны хадгалсан зүйлсийг бүртгэлд шилжүүлнэ */
async function afterLogin() {
  const guest = load('guest', { fav: [], quiz: {} });
  DB.user = await api.user();
  await loadContent(); await loadMine();
  for (const id of guest.fav) if (!DB.mine.fav.includes(id) && material(id)) await toggleFav(id).catch(() => {});
  for (const [id, best] of Object.entries(guest.quiz)) await saveQuiz(id, best).catch(() => {});
  localStorage.removeItem('edu_guest');
}
const keepGuest = () => save('guest', { fav: DB.mine.fav, quiz: DB.mine.quiz });
async function toggleFav(id) {
  const i = DB.mine.fav.indexOf(id), row = { user_id: DB.user?.id, material_id: id };
  if (DB.user) await (i < 0 ? api.insert('favorites', row) : api.remove('favorites', row));
  i < 0 ? DB.mine.fav.push(id) : DB.mine.fav.splice(i, 1);
  if (!DB.user) keepGuest();
  return i < 0;
}
async function saveQuiz(lessonId, pct) {
  const best = Math.max(pct, DB.mine.quiz[lessonId] || 0);
  DB.mine.quiz[lessonId] = best;
  if (DB.user) await api.upsert('quiz_results', { user_id: DB.user.id, lesson_id: lessonId, best }, ['user_id', 'lesson_id']);
  else keepGuest();
}
async function addFileMaterial(row, file) {
  const id = 'x' + Date.now();
  const ext = (file.name.match(/\.[A-Za-z0-9]{1,8}$/) || [''])[0];
  const path = `${DB.user.id}/${id}${ext}`;
  await api.upload(path, file);
  try { await api.insert('materials', { ...row, id, file_path: path, file_name: file.name }); }
  catch (e) { await api.removeFile(path).catch(() => {}); throw e; }
}
async function deleteMaterial(m) {
  await api.remove('materials', { id: m.id });
  if (m.filePath) await api.removeFile(m.filePath).catch(() => {});
}

/* ================= Эхлүүлэх ================= */
const ROOT = document.body.dataset.root || '';
function loadScript(name) {
  return new Promise((ok, fail) => document.body.appendChild(Object.assign(document.createElement('script'), { src: name.endsWith('.js') ? name : `${ROOT}js/${name}.js`, onload: ok, onerror: fail })));
}
function secretKeyUsed() {
  const k = CONFIG.supabaseKey || '';
  if (k.startsWith('sb_secret_')) return true;
  try { return JSON.parse(atob(k.split('.')[1].replace(/-/g, '+').replace(/_/g, '/'))).role === 'service_role'; } catch { return false; }
}
(async function boot() {
  const app = $('#app');
  app.innerHTML = '<p class="wrap section muted">Ачаалж байна…</p>';
  try {
    if (secretKeyUsed()) throw new Error('config.js-д нууц (secret / service_role) түлхүүр тавьсан байна. Үүнийг устгаж publishable түлхүүр тавиад, Supabase дээр нууц түлхүүрээ шинэчилнэ үү.');
    DB.user = await api.user();
    await loadContent(); await loadMine();
    app.innerHTML = '';
    if (document.body.dataset.shell === 'admin') return await loadScript('admin.js');
    await loadScript('fx');
    await loadScript('layout');
    await loadScript(document.body.dataset.script);
    await loadScript('chat');
  } catch (e) {
    console.error(e);
    app.innerHTML = `<div class="wrap section"><div class="empty"><h2>Өгөгдөл ачаалж чадсангүй</h2><p>${esc(e.message)}</p><p>js/config.js болон supabase/schema.sql ажилласан эсэхийг шалгана уу.</p></div></div>`;
  }
})();
