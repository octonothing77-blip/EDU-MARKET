/* Админ хэсэг. Supabase горимд бодит хамгаалалт нь schema.sql-ийн эрхийн дүрэм. */
const user = me();
const TABS = [['home', 'Тойм'], ['orders', 'Захиалга'], ['materials', 'Материал'], ['lessons', 'Хичээл'], ['videos', 'Видео'], ['news', 'Зар'], ['subjects', 'Ангилал'], ['users', 'Хэрэглэгч'], ['messages', 'Зурвас']];
const STATUS = { pending: 'Хүлээгдэж байна', paid: 'Төлөгдсөн', cancelled: 'Цуцлагдсан', approved: 'Нийтлэгдсэн' };
const ROLES = { student: 'Сурагч', teacher: 'Багш', admin: 'Админ' };

const subjectOptions = () => SUBJECTS.map((s) => [s.id, short(s)]);
const F = (k, label, type = 'text', extra = {}) => ({ k, label, type, ...extra });
const FORMS = {
  materials: [F('title', 'Гарчиг', 'text', { required: true }), F('subject_id', 'Хичээл', 'select', { options: subjectOptions }), F('type', 'Төрөл', 'select', { options: () => MATERIAL_TYPES.map((t) => [t, t]) }), F('grade', 'Анги', 'text', { required: true }), F('author', 'Зохиогч', 'text', { required: true }), F('price', 'Үнэ (₮)', 'number'), F('status', 'Төлөв', 'select', { options: () => [['approved', 'Нийтлэгдсэн'], ['pending', 'Хүлээгдэж байна']] }), F('description', 'Тайлбар', 'textarea'), F('featured', 'Нүүрэнд онцлох', 'checkbox'), F('is_new', 'Шинэ гэж тэмдэглэх', 'checkbox')],
  lessons: [F('title', 'Гарчиг', 'text', { required: true }), F('subject_id', 'Хичээл', 'select', { options: subjectOptions }), F('grade', 'Анги', 'text', { required: true }), F('description', 'Тайлбар', 'textarea'), F('topics', 'Сэдвүүд (мөр бүрт нэг)', 'lines'), F('content', '1-р шат, тайлбар: мөр бүрт  гарчиг | тайлбар | жишээ', 'slides'), F('practice', '2-р шат, бодлого: мөр бүрт  бодлого | бодолт | зөв | буруу | буруу', 'practice'), F('quiz', '3-р шат, шалгалт: мөр бүрт  асуулт | зөв | буруу | буруу', 'quiz'), F('notes', 'Гол санаа (мөр бүрт нэг)', 'lines')],
  videos: [F('title', 'Гарчиг', 'text', { required: true }), F('subject_id', 'Хичээл', 'select', { options: subjectOptions }), F('teacher', 'Багш', 'text', { required: true }), F('duration', 'Үргэлжлэх хугацаа (12:30)'), F('yt', 'YouTube холбоос эсвэл ID', 'youtube'), F('description', 'Тайлбар', 'textarea'), F('featured', 'Нүүрэнд онцлох', 'checkbox')],
  news: [F('title', 'Гарчиг', 'text', { required: true }), F('type', 'Төрөл', 'text', { required: true }), F('date', 'Огноо', 'date', { required: true }), F('body', 'Агуулга', 'textarea', { required: true })],
  subjects: [F('name', 'Нэр', 'text', { required: true }), F('icon', 'Тэмдэг (emoji)', 'text', { required: true }), F('color', 'Өнгө', 'color'), F('description', 'Тайлбар', 'textarea'), F('sort', 'Дараалал', 'number')],
};

function fieldHtml(f, v) {
  const attr = `name="${f.k}" ${f.required ? 'required' : ''}`;
  if (f.type === 'checkbox') return `<label class="row"><input type="checkbox" ${attr} ${v ? 'checked' : ''}>${f.label}</label>`;
  let input;
  if (f.type === 'select') input = `<select class="input" ${attr}>${f.options().map(([o, t]) => `<option value="${esc(o)}" ${o === v ? 'selected' : ''}>${esc(t)}</option>`).join('')}</select>`;
  else if (['textarea', 'lines', 'quiz', 'slides', 'practice'].includes(f.type)) {
    const text = f.type === 'lines' ? (v || []).join('\n') : ['quiz', 'slides', 'practice'].includes(f.type) ? (v || []).map((q) => q.map((x) => String(x).replace(/\n/g, '\\n')).join(' | ')).join('\n') : v || '';
    input = `<textarea class="input" ${attr}>${esc(text)}</textarea>`;
  } else {
    const type = ['number', 'color', 'date'].includes(f.type) ? f.type : 'text';
    input = `<input class="input" type="${type}" ${type === 'number' ? 'min="0"' : ''} ${attr} value="${esc(v ?? (type === 'color' ? '#3448f0' : type === 'date' ? new Date().toLocaleDateString('sv') : type === 'number' ? 0 : ''))}">`;
  }
  return `<label class="field">${f.label}${input}</label>`;
}
function readForm(table, form) {
  const data = new FormData(form);
  return Object.fromEntries(FORMS[table].map((f) => {
    let v = String(data.get(f.k) ?? '').trim();
    const lines = () => v.split('\n').map((x) => x.trim()).filter(Boolean);
    if (f.type === 'checkbox') v = data.has(f.k);
    else if (f.type === 'number') v = Math.max(0, Math.round(+v || 0));
    else if (f.type === 'lines') v = lines();
    else if (f.type === 'slides') v = lines().map((line, i) => {
      const [title, text, example = ''] = line.split('|').map((x) => x.trim().replace(/\\n/g, '\n'));
      if (!title || !text) throw new Error(`Тайлбарын ${i + 1}-р мөр: гарчиг, тайлбар хоёрыг бичнэ.`);
      return [title, text, example];
    });
    else if (f.type === 'quiz' || f.type === 'practice') v = lines().map((line, i) => {
      const parts = line.split('|').map((x) => x.trim()).filter(Boolean);
      const options = parts.slice(f.type === 'quiz' ? 1 : 2);
      if (options.length < 2 || new Set(options).size !== options.length) throw new Error(`${f.type === 'quiz' ? 'Шалгалт' : 'Бодлого'}ын ${i + 1}-р мөр: зөв хариу ба дор хаяж нэг өөр буруу хариу хэрэгтэй.`);
      return parts;
    });
    else if (f.type === 'youtube' && v) {
      const id = v.match(/(?:v=|youtu\.be\/|embed\/|shorts\/)([\w-]{11})/)?.[1] || (/^[\w-]{11}$/.test(v) ? v : null);
      if (!id) throw new Error('YouTube холбоос танигдсангүй.');
      v = id;
    }
    return [f.k, v];
  }));
}

function editRow(table, row) {
  const isNew = !row;
  const d = openModal(isNew ? 'Шинээр нэмэх' : 'Засах', `<form class="stack">${FORMS[table].map((f) => fieldHtml(f, row?.[f.k] ?? (isNew && f.k === 'is_new' ? true : undefined))).join('')}
    ${table === 'materials' && isNew ? '<label class="field">Файл (10 MB хүртэл)<input class="input" type="file" name="file" required></label>' : ''}
    <p class="small" style="color:var(--bad)" data-error role="alert"></p><button class="btn primary">Хадгалах</button></form>`);
  $('form', d).onsubmit = async (e) => {
    e.preventDefault();
    const button = $('button.primary', d);
    button.disabled = true;
    try {
      const values = readForm(table, e.target);
      if (!isNew) await api.update(table, { id: row.id }, values);
      else if (table === 'materials') {
        const file = e.target.elements.file.files[0];
        if (file.size > 10 * 1024 * 1024) throw new Error('Файл 10 MB-аас их байна.');
        await addFileMaterial({ ...values, owner_id: user.id, rating: 0, sold: 0 }, file);
      } else await api.insert(table, { id: table[0] + Date.now(), ...values });
      await loadContent(); closeModal(); toast('Хадгаллаа'); await render();
    } catch (err) { $('[data-error]', d).textContent = err.message; button.disabled = false; }
  };
}

const item = (title, sub, actions = '') => `<div class="item" style="flex-wrap:wrap"><div class="grow" style="min-width:200px"><b>${title}</b><p class="small muted">${sub}</p></div><div class="row">${actions}</div></div>`;
const btn = (act, id, label, cls = 'ghost') => `<button class="btn sm ${cls}" data-do="${act}" data-row="${esc(id)}">${label}</button>`;
const list = (rows, msg) => (rows.length ? `<div class="list">${rows.join('')}</div>` : empty(msg));
let rows = [];

/* Тоог 0-ээс өсгөж харуулна */
function countUp(el) {
  const end = +el.dataset.n, start = performance.now(), money_ = el.dataset.money;
  const show = (v) => (el.textContent = v.toLocaleString('en-US') + (money_ ? '₮' : ''));
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return show(end);
  const tick = (t) => { const p = Math.max(0, Math.min(1, (t - start) / 700)); show(Math.round(end * p)); if (p < 1) requestAnimationFrame(tick); };
  requestAnimationFrame(tick);
}
function overview(orders, profiles) {
  const paid = orders.filter((o) => o.status === 'paid');
  const stat = (n, t, href, isMoney) => `<a class="card hover pad" href="#${href}"><b data-n="${n}" ${isMoney ? 'data-money="1"' : ''}>0</b><span class="muted">${t}</span></a>`;
  const days = Array.from({ length: 7 }, (_, i) => new Date(Date.now() - (6 - i) * 864e5).toLocaleDateString('sv'));
  const sums = days.map((d) => paid.filter((o) => new Date(o.created_at).toLocaleDateString('sv') === d).reduce((n, o) => n + o.total, 0));
  const max = Math.max(1, ...sums);
  const counts = SUBJECTS.map((s) => [short(s), DB.all.filter((m) => m.subject === s.id).length]);
  const most = Math.max(1, ...counts.map((c) => c[1]));
  return `<div class="stats">
      ${stat(orders.filter((o) => o.status === 'pending').length, 'Баталгаажуулах захиалга', 'orders')}
      ${stat(DB.all.filter((m) => m.status === 'pending').length, 'Хянах материал', 'materials')}
      ${stat(paid.reduce((n, o) => n + o.total, 0), 'Төлөгдсөн орлого', 'orders', true)}
      ${stat(profiles.length, 'Хэрэглэгч', 'users')}
    </div>
    <div class="panels">
      <div class="card pad stack"><h3>Сүүлийн 7 хоногийн орлого (захиалсан өдрөөр)</h3>
        <div class="columns">${sums.map((v, i) => `<div title="${days[i]}: ${v.toLocaleString('en-US')}₮">${v === max && v ? `<span>${v.toLocaleString('en-US')}₮</span>` : ''}<i style="height:${(v / max) * 85}%;animation-delay:${i * 60}ms"></i></div>`).join('')}</div>
        <div class="days">${days.map((d) => `<span>${d.slice(5)}</span>`).join('')}</div>
        <p class="small muted">${sums.some(Boolean) ? 'Багана дээр хулганаа аваачиж дүнг харна.' : 'Энэ хугацаанд төлөгдсөн захиалга алга.'}</p></div>
      <div class="card pad stack"><h3>Материалын тоо, хичээлээр</h3>${counts.map(([name, n]) => `<div class="hbar"><span title="${esc(name)}">${esc(name)}</span><div><i style="width:${(n / most) * 100}%"></i></div><span>${n}</span></div>`).join('')}</div>
    </div>`;
}

async function render() {
  const tab = TABS.some(([k]) => k === location.hash.slice(1)) ? location.hash.slice(1) : 'home';
  const [orders_, pending] = [await api.list('orders'), DB.all.filter((m) => m.status === 'pending').length];
  const badge = { orders: orders_.filter((o) => o.status === 'pending').length, materials: pending };
  $('#tabs').innerHTML = TABS.map(([k, t]) => `<a class="${tab === k ? 'on' : ''}" href="#${k}" ${tab === k ? 'aria-current="page"' : ''}>${t}${badge[k] ? `<span class="badge">${badge[k]}</span>` : ''}</a>`).join('');
  $('#title').textContent = TABS.find(([k]) => k === tab)[1];
  const out = $('#out');
  out.style.animation = 'none'; void out.offsetWidth; out.style.animation = '';
  if (tab === 'home') {
    out.innerHTML = overview(orders_, await api.list('profiles'));
    $$('[data-n]', out).forEach(countUp);
    return;
  }
  if (tab === 'orders') {
    const [orders, items, profiles] = await Promise.all([api.list('orders'), api.list('order_items'), api.list('profiles')]);
    rows = orders.sort((a, b) => b.created_at.localeCompare(a.created_at));
    out.innerHTML = list(rows.map((o) => {
      const buyer = profiles.find((p) => p.id === o.user_id);
      const names = items.filter((i) => i.order_id === o.id).map((i) => esc(material(i.material_id)?.title || 'Устгасан материал')).join('; ');
      return item(`№ ${esc(String(o.id).slice(-8))}, ${money(o.total)} <span class="tag">${STATUS[o.status]}</span>`,
        `${esc(buyer?.name)} (${esc(buyer?.email)}), ${esc(o.method)}, ${esc(o.created_at.slice(0, 10))}<br>${names}`,
        (o.status !== 'paid' ? btn('paid', o.id, 'Төлбөр баталгаажуулах', 'primary') : '') + (o.status !== 'cancelled' ? btn('cancelled', o.id, 'Цуцлах') : ''));
    }), 'Захиалга алга.');
    return;
  }
  if (tab === 'users') {
    rows = await api.list('profiles');
    out.innerHTML = list(rows.map((p) => item(esc(p.name), esc(p.email), p.id === user.id ? '<span class="tag">Та</span>'
      : `<select class="input" data-role="${esc(p.id)}" aria-label="Эрх">${Object.entries(ROLES).map(([k, t]) => `<option value="${k}" ${p.role === k ? 'selected' : ''}>${t}</option>`).join('')}</select>`)), 'Хэрэглэгч алга.');
    return;
  }
  if (tab === 'messages') {
    rows = await api.list('messages');
    out.innerHTML = list(rows.map((m) => item(`${esc(m.name)}, ${esc(m.contact)}`, esc(m.body), btn('delete', m.id, 'Устгах'))), 'Зурвас алга.');
    return;
  }
  rows = await api.list(tab);
  if (tab === 'materials') rows.sort((a, b) => Number(b.status === 'pending') - Number(a.status === 'pending'));
  if (tab === 'subjects') rows.sort((a, b) => a.sort - b.sort);
  if (tab === 'news') rows.sort((a, b) => b.date.localeCompare(a.date));
  const describe = (r) => {
    const s = SUBJECTS.find((x) => x.id === r.subject_id);
    if (tab === 'materials') return `${esc(s && short(s))}, ${esc(r.type)}, ${money(r.price)}, ${esc(r.author)} <span class="tag">${STATUS[r.status]}</span>`;
    if (tab === 'lessons') return `${esc(s && short(s))}, ${esc(r.grade)}-р анги, ${(r.quiz || []).length} асуулт`;
    if (tab === 'videos') return `${esc(s && short(s))}, ${esc(r.teacher)}${r.yt ? '' : ', видео холбоогүй'}`;
    if (tab === 'news') return `${esc(r.date)}, ${esc(r.type)}`;
    return esc(r.description);
  };
  out.innerHTML = `<div class="row" style="margin-bottom:14px"><button class="btn primary sm" data-do="new">Шинээр нэмэх</button></div>` + list(rows.map((r) => item(esc(r.title || r.name), describe(r),
    (tab === 'materials' && r.status === 'pending' ? btn('approve', r.id, 'Батлах', 'primary') : '') + (tab === 'materials' && r.file_path ? btn('file', r.id, 'Файл үзэх') : '') + btn('edit', r.id, 'Засах') + btn('delete', r.id, 'Устгах'))), 'Одоогоор хоосон байна.');
}

async function act(e) {
  const b = e.target.closest('[data-do]');
  if (!b) return;
  const tab = location.hash.slice(1), id = b.dataset.row, what = b.dataset.do;
  const row = rows.find((r) => String(r.id) === id);
  try {
    if (what === 'new') return editRow(tab);
    if (what === 'edit') return editRow(tab, row);
    if (what === 'file') return await download(id);
    if (what === 'delete') {
      if (!confirm('Устгах уу? Буцаах боломжгүй.')) return;
      if (tab === 'materials') await deleteMaterial(material(id)); else await api.remove(tab, { id: row.id });
    }
    if (what === 'approve') await api.update('materials', { id }, { status: 'approved' });
    if (what === 'paid' || what === 'cancelled') await api.rpc('set_order_status', { p_id: row.id, p_status: what });
    await loadContent(); await render(); toast('Хийгдлээ');
  } catch (err) { toast(err.message); }
}

const gate = (title, body) => `<div class="gate"><div class="card"><span class="level-num" style="margin:auto">${icon('user', 30)}</span><h2>${title}</h2>${body}<a class="link" href="../index.html">Сайт руу буцах</a></div></div>`;
if (!user) {
  $('#app').innerHTML = gate('EduMarket админ', '<p class="muted">Админ эрхтэй бүртгэлээрээ нэвтэрнэ үү.</p><button class="btn primary" data-action="login">Нэвтрэх</button>');
} else if (user.role !== 'admin') {
  $('#app').innerHTML = gate('Админ эрх алга', (ONLINE
    ? '<p class="note">Эхний админыг Supabase SQL Editor дээр тохируулна (SUPABASE.md, 4-р алхам).</p>'
    : '<p class="muted">Туршилтын горимд шууд туршиж болно.</p><button class="btn primary" id="demo-admin">Туршилтын админ болох</button>') + '<button class="btn ghost sm" data-action="logout">Өөр бүртгэлээр нэвтрэх</button>');
  if ($('#demo-admin')) $('#demo-admin').onclick = async () => { await api.update('profiles', { id: user.id }, { role: 'admin' }); location.reload(); };
} else {
  $('#app').innerHTML = `<div class="shell">
    <aside class="side"><div class="brand"><i>${icon('book')}</i>Админ</div><nav id="tabs" aria-label="Админ цэс"></nav>
      <div class="foot-links"><a href="../index.html">Сайт үзэх</a><button id="theme">Өнгөний горим</button><button data-action="logout">Гарах</button></div></aside>
    <div class="work"><h1 id="title"></h1><p class="muted">${ONLINE ? 'Supabase-тэй холбогдсон.' : 'Туршилтын горим: өөрчлөлт зөвхөн энэ browser дээр хадгалагдана.'}</p><div id="out"></div></div>
  </div>`;
  $('#theme').onclick = () => { const t = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark'; applyTheme(t); save('theme', t); };
  $('#out').onclick = act;
  $('#out').onchange = async (e) => {
    if (!e.target.dataset.role) return;
    try { await api.update('profiles', { id: e.target.dataset.role }, { role: e.target.value }); toast('Эрх солигдлоо'); }
    catch (err) { toast(err.message); await render(); }
  };
  window.addEventListener('hashchange', render);
  render();
}
