/* EduMarket – туслах функц, хадгалалт, хэрэглэгч, карт, modal */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const params = new URLSearchParams(location.search);
const subj = (id) => SUBJECTS.find((s) => s.id === id);
const short = (s) => s.name.replace('Мэдээллийн технологи (IT)', 'Мэдээллийн технологи');
const money = (n) => (n === 0 ? 'Үнэгүй' : n.toLocaleString('en-US') + '₮');

/* ---------- Icon ---------- */
const PATHS = {
  math: '<path d="M4 7h7M7.5 3.500v7M14 7h6M4.5 15l5.500 5.500M10 15l-5.500 5.500M14 16h6M14 20h6"/>',
  it: '<path d="M8 7l-5 5 5 5M16 7l5 5-5 5M14 4l-4 16"/>',
  physics: '<circle cx="12" cy="12" r="1.5"/><ellipse cx="12" cy="12" rx="10" ry="4"/><ellipse cx="12" cy="12" rx="10" ry="4" transform="rotate(60 12 12)"/><ellipse cx="12" cy="12" rx="10" ry="4" transform="rotate(120 12 12)"/>',
  chem: '<path d="M9 3h6M10 3v6l-5.500 9.500A1.700 1.700 0 006 21h12a1.700 1.700 0 001.500-2.500L14 9V3M7.500 15h9"/>',
  bio: '<path d="M7 3c0 6 10 6 10 9s-10 3-10 9M17 3c0 6-10 6-10 9s10 3 10 9M8.500 6h7M8.500 18h7"/>',
  geo: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"/>',
  eco: '<path d="M5 19C4 9 11 4 20 4c0 10-6 16-14 14M4 21c3-6 6-9 11-12"/>',
  science: '<path d="M6 21h12M9 21c6 0 9-4 8-9M10 3l5 3-4 7-5-3zM8 12l-1 3"/>',
  book: '<path d="M12 6c-2-2-5-2-9-1v14c4-1 7-1 9 1 2-2 5-2 9-1V5c-4-1-7-1-9 1zM12 6v14"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/>',
  cart: '<path d="M3 4h2l2.500 11h11L21 7H6"/><circle cx="9" cy="20" r="1.500"/><circle cx="17" cy="20" r="1.500"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c1-5 5-6 8-6s7 1 8 6"/>',
  heart: '<path d="M12 20s-8-5-8-11a4.500 4.500 0 018-2.500A4.500 4.500 0 0120 9c0 6-8 11-8 11z"/>',
  moon: '<path d="M20 14A8.500 8.500 0 0110 4a8.500 8.500 0 1010 10z"/>',
  menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
  close: '<path d="M6 6l12 12M18 6L6 18"/>',
  play: '<path d="M8 5l11 7-11 7z" fill="currentColor"/>',
  down: '<path d="M12 3v12M7 11l5 5 5-5M5 21h14"/>',
  check: '<path d="M5 12l5 5 9-10"/>',
};
const icon = (name, size = 20) => `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.800" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${PATHS[name] || PATHS.book}</svg>`;
/* Шинэ хичээлд зураг байхгүй бол data.js-ийн icon (emoji) харагдана */
const subjIcon = (s, size = 24) => (PATHS[s.id] ? icon(s.id, size) : `<span aria-hidden="true">${esc(s.icon)}</span>`);

/* ---------- Хадгалалт (энэ browser дотор) ---------- */
const load = (k, d) => { try { return JSON.parse(localStorage.getItem('edu_' + k)) ?? d; } catch { return d; } };
const save = (k, v) => { try { localStorage.setItem('edu_' + k, JSON.stringify(v)); return true; } catch { toast('Browser-т хадгалж чадсангүй. Хувийн (private) горимыг унтраана уу.'); return false; } };

const applyTheme = (t) => (document.documentElement.dataset.theme = t);
applyTheme(load('theme', matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'));

/* ---------- Хэрэглэгч (өгөгдөл нь backend.js-ээс) ---------- */
const material = (id) => DB.all.find((m) => m.id === id);
const me = () => DB.user;
const myData = () => DB.mine;
async function hashPassword(password, salt) {
  const text = salt + password;
  if (window.crypto?.subtle) {
    const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
    return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
  }
  let h = 5381; for (const c of text) h = ((h * 33) ^ c.charCodeAt(0)) >>> 0;
  return 'f' + h.toString(16);
}
async function logout() { await api.logout(); location.href = (document.body.dataset.root || '') + 'index.html'; }

/* ---------- Сагс ---------- */
const cart = () => load('cart', []).filter((id) => material(id) && !myData().owned.includes(id) && !myData().pending.includes(id));
function addToCart(id) {
  const list = cart();
  if (!list.includes(id)) list.push(id);
  save('cart', list);
  toast('Сагсанд нэмлээ');
  refresh();
}

/* ---------- Файл (IndexedDB) ба татах ---------- */
function fileDB(mode, run) {
  return new Promise((resolve, reject) => {
    const open = indexedDB.open('edumarket', 1);
    open.onupgradeneeded = () => open.result.createObjectStore('files');
    open.onerror = () => reject(open.error);
    open.onsuccess = () => {
      const tx = open.result.transaction('files', mode);
      const req = run(tx.objectStore('files'));
      tx.oncomplete = () => resolve(req.result);
      tx.onerror = tx.onabort = () => reject(tx.error);
    };
  });
}
function saveBlob(blob, name) {
  const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(blob), download: name });
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}
const canDownload = (m) => m.price === 0 || myData().owned.includes(m.id) || (me() && (m.owner === me().id || me().role === 'admin'));
async function download(id) {
  const m = material(id);
  if (!m || !canDownload(m)) return;
  if (me() && m.price === 0 && m.status === 'approved' && !myData().owned.includes(id)) {
    await api.insert('library', { user_id: me().id, material_id: id });
    myData().owned.push(id);
  }
  if (m.filePath) {
    const file = await api.fileBlob(m.filePath);
    return file ? saveBlob(file, m.fileName) : toast('Файл олдсонгүй.');
  }
  if (m.file) { location.href = m.file; return; }
  /* Жинхэнэ файл байхгүй материалд хичээлийн тэмдэглэлээс жишээ хуудас үүсгэнэ */
  const body = LESSONS.filter((l) => l.subject === m.subject).map((l) =>
    `<h2>${esc(l.title)}</h2><ul>${(NOTES[l.id] || l.topics).map((n) => `<li>${esc(n)}</li>`).join('')}</ul>`).join('');
  saveBlob(new Blob([`<!doctype html><meta charset="utf-8"><title>${esc(m.title)}</title><body style="font:16px/1.6 system-ui;max-width:700px;margin:40px auto;padding:0 16px"><p><b>Жишээ файл.</b> Жинхэнэ материалыг зохиогч оруулаагүй байна.</p><h1>${esc(m.title)}</h1><p>Зохиогч: ${esc(m.author)}</p>${body}`], { type: 'text/html' }), `${m.id}-jishee.html`);
  toast('Жишээ файл татагдлаа');
  refresh();
}

/* ---------- Карт ---------- */
const empty = (text, link) => `<div class="empty">${text}${link ? `<br><a class="btn primary sm" href="${link[1]}">${link[0]}</a>` : ''}</div>`;
const grid = (items, cls = '') => `<div class="grid ${cls}">${items.join('')}</div>`;

function buyButton(m) {
  if (canDownload(m)) return `<button class="btn primary sm" data-action="download" data-id="${m.id}">${icon('down', 16)}Татах</button>`;
  if (myData().pending.includes(m.id)) return '<span class="tag">Төлбөр шалгаж байна</span>';
  if (cart().includes(m.id)) return `<a class="btn sm" href="cart.html">${icon('check', 16)}Сагсанд байна</a>`;
  return `<button class="btn primary sm" data-action="add" data-id="${m.id}">Сагслах</button>`;
}
function materialCard(m) {
  const s = subj(m.subject), fav = myData().fav.includes(m.id);
  return `<article class="card hover">
    <div style="position:relative">
      <button class="cover" style="--c:${s.color}" data-action="material" data-id="${m.id}" aria-label="${esc(m.title)} – дэлгэрэнгүй">${subjIcon(s)}<span class="type">${esc(m.type)}</span></button>
      <button class="icon-btn fav ${fav ? 'on' : ''}" data-action="fav" data-id="${m.id}" aria-pressed="${fav}" aria-label="Хадгалах">${icon('heart', 18)}</button>
    </div>
    <div class="body">
      <div class="row"><span class="tag">${esc(short(s))}</span><span class="tag">${esc(m.grade)}-р анги</span></div>
      <button class="title-btn clamp" data-action="material" data-id="${m.id}">${esc(m.title)}</button>
      <p class="small muted">${esc(m.author)}${m.rating ? `, үнэлгээ ${m.rating.toFixed(1)}` : ''}</p>
      <div class="foot-row"><span class="price ${m.price ? '' : 'free'}">${money(m.price)}</span>${buyButton(m)}</div>
    </div>
  </article>`;
}
function videoCard(v) {
  const s = subj(v.subject);
  return `<button class="card hover" style="padding:0;cursor:pointer" data-action="play" data-id="${v.id}">
    <span class="cover" style="--c:${s.color};height:170px">${v.yt ? `<img src="https://img.youtube.com/vi/${v.yt}/hqdefault.jpg" alt="" loading="lazy" onerror="this.remove()">` : ''}<span class="play">${icon('play')}</span><span class="type">${esc(v.duration)}</span></span>
    <span class="body"><b class="clamp" style="min-height:3.2em">${esc(v.title)}</b><span class="small muted">${esc(short(s))}, багш ${esc(v.teacher)}</span></span>
  </button>`;
}
function lessonCard(l) {
  const s = subj(l.subject), best = myData().quiz[l.id];
  return `<a class="card hover pad stack" href="lesson.html?id=${l.id}">
    <div class="row between"><span class="ico" style="--c:${s.color}">${subjIcon(s, 22)}</span><span class="tag">${esc(l.grade)}-р анги</span></div>
    <h3>${esc(l.title)}</h3><p class="small muted clamp">${esc(l.desc)}</p>
    <p class="small muted" style="margin-top:auto">${l.topics.length} сэдэв${best === undefined ? '' : `, тестийн дүн ${best}%`}</p></a>`;
}
const newsItem = (n) => `<button class="item" data-action="news" data-id="${n.id}"><div class="grow"><div class="row small muted"><span class="tag">${esc(n.type)}</span>${esc(n.date)}</div><h3 style="margin-top:6px">${esc(n.title)}</h3><p class="small muted clamp">${esc(n.text)}</p></div></button>`;

/* ---------- Modal, toast ---------- */
function openModal(title, body) {
  closeModal();
  const d = document.createElement('dialog');
  d.innerHTML = `<div class="dlg-head"><h3>${esc(title)}</h3><button class="icon-btn" data-action="close" aria-label="Хаах">${icon('close')}</button></div><div class="dlg-body">${body}</div>`;
  d.addEventListener('mousedown', (e) => e.target === d && closeModal());
  d.addEventListener('close', () => d.remove());
  document.body.appendChild(d);
  d.showModal();
  return d;
}
const closeModal = () => $$('dialog').forEach((d) => { d.close(); d.remove(); });
let toastTimer;
function toast(text) {
  $('.toast')?.remove(); clearTimeout(toastTimer);
  const el = Object.assign(document.createElement('div'), { className: 'toast', textContent: text });
  el.setAttribute('role', 'status');
  ($('dialog[open]') || document.body).appendChild(el);
  toastTimer = setTimeout(() => el.remove(), 2800);
}

function openAuth(mode = 'login', after) {
  const reg = mode === 'register';
  const d = openModal(reg ? 'Бүртгүүлэх' : 'Нэвтрэх', `<form class="stack">
    ${reg ? '<label class="field">Нэр<input class="input" name="name" required maxlength="60" autocomplete="name"></label>' : ''}
    <label class="field">И-мэйл<input class="input" type="email" name="email" required autocomplete="email"></label>
    <label class="field">Нууц үг<input class="input" type="password" name="password" required minlength="6" autocomplete="${reg ? 'new-password' : 'current-password'}"></label>
    ${reg ? '<label class="field">Та хэн бэ?<select class="input" name="role"><option value="student">Сурагч, оюутан</option><option value="teacher">Багш</option></select></label>' : ''}
    <p class="small" style="color:var(--bad)" data-error role="alert"></p>
    <button class="btn primary">${reg ? 'Бүртгүүлэх' : 'Нэвтрэх'}</button>
    <button type="button" class="btn ghost" data-switch>${reg ? 'Бүртгэлтэй бол нэвтрэх' : 'Шинээр бүртгүүлэх'}</button>
    ${ONLINE ? '' : '<p class="note">Туршилтын горим: бүртгэл зөвхөн энэ browser дээр хадгалагдана. Өөр газар ашигладаг нууц үгээ бүү оруулаарай.</p>'}
  </form>`);
  $('[data-switch]', d).onclick = () => openAuth(reg ? 'login' : 'register', after);
  $('form', d).onsubmit = async (e) => {
    e.preventDefault();
    const button = $('button.primary', d);
    button.disabled = true;
    try {
      const fields = Object.fromEntries(new FormData(e.target));
      if (reg && !(await api.register(fields))) { closeModal(); return toast('И-мэйлээ шалгаж бүртгэлээ баталгаажуулаад нэвтэрнэ үү.'); }
      if (!reg) await api.login(fields);
      await afterLogin();
      closeModal();
      if (after) { renderHeader(); refresh(); after(); } else location.reload();
    } catch (err) { $('[data-error]', d).textContent = err.message; button.disabled = false; }
  };
}

function openMaterial(id) {
  const m = material(id), s = subj(m.subject);
  openModal(m.title, `<div class="stack">
    <div class="row"><span class="tag">${esc(short(s))}</span><span class="tag">${esc(m.type)}</span><span class="tag">${esc(m.grade)}-р анги</span></div>
    <p>${esc(m.desc || `${s.name} хичээлийн ${m.grade}-р ангид зориулсан ${m.type.toLowerCase()}.`)}</p>
    <p class="small muted">Зохиогч: ${esc(m.author)}${m.rating ? `. Үнэлгээ ${m.rating.toFixed(1)} / 5` : ''}${m.sold ? `. ${m.sold} удаа авсан` : ''}</p>
    <div class="row between"><span class="price ${m.price ? '' : 'free'}">${money(m.price)}</span>${buyButton(m)}</div></div>`);
}
function openVideo(v) {
  const url = `https://www.youtube.com/watch?v=${encodeURIComponent(v.yt)}`;
  /* Файлаас (file://) нээсэн үед YouTube дотоод тоглуулагч ажилладаггүй тул шинэ tab-д нээнэ */
  let player;
  if (!v.yt) player = '<p style="color:#fff;padding:20px;text-align:center">Энэ видеог хараахан оруулаагүй байна.</p>';
  else if (location.protocol === 'file:') player = `<img src="https://img.youtube.com/vi/${v.yt}/hqdefault.jpg" alt=""><a class="btn primary" href="${url}" target="_blank" rel="noopener">${icon('play', 16)}YouTube дээр үзэх</a>`;
  else player = `<iframe src="https://www.youtube-nocookie.com/embed/${encodeURIComponent(v.yt)}?autoplay=1&rel=0" title="${esc(v.title)}" allow="autoplay; encrypted-media; picture-in-picture" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe>`;
  openModal(v.title, `<div class="stack"><div class="video">${player}</div><p>${esc(v.desc)}</p><p class="small muted">Багш ${esc(v.teacher)}, ${esc(v.duration)}${v.yt ? `. <a class="link" href="${url}" target="_blank" rel="noopener">YouTube дээр нээх</a>` : ''}</p></div>`);
}

/* Хуудасны render-ийг дахин дуудаж, толгойг шинэчилнэ */
function refresh() { window.render?.(); window.updateCount?.(); }

document.addEventListener('click', async (e) => {
  const el = e.target.closest('[data-action]');
  if (!el) return;
  const { action, id } = el.dataset;
  const inModal = !!el.closest('dialog');
  if (action === 'close') closeModal();
  if (action === 'play') openVideo(VIDEOS.find((v) => v.id === id));
  if (action === 'material') openMaterial(id);
  if (action === 'news') { const n = NEWS.find((x) => x.id === id); openModal(n.title, `<p class="small muted">${esc(n.type)}, ${esc(n.date)}</p><p>${esc(n.text)}</p>`); }
  if (action === 'fav') {
    const added = await toggleFav(id);
    toast(added ? 'Хадгаллаа' : 'Хадгалснаас хаслаа'); refresh();
  }
  if (action === 'add') { addToCart(id); if (inModal) openMaterial(id); }
  if (action === 'download') await download(id);
  if (action === 'login') openAuth('login');
  if (action === 'logout') logout();
});
window.addEventListener('unhandledrejection', (e) => e.reason instanceof DOMException || toast(e.reason?.message || 'Алдаа гарлаа. Дахин оролдоно уу.'));
