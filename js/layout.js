/* Толгой цэс, footer, хайлтын цонх, харанхуй горим */
const NAV = [
  ['home', 'Нүүр', 'index.html'], ['lessons', 'Хичээлүүд', 'lessons.html'], ['materials', 'Материалууд', 'materials.html'],
  ['videos', 'Видео хичээл', 'videos.html'], ['games', 'Тоглоом', 'games.html'], ['news', 'Зар, мэдээлэл', 'news.html'], ['about', 'Бидний тухай', 'about.html'],
];
const logo = () => `<a class="logo" href="index.html" aria-label="EduMarket нүүр"><i>${icon('book')}</i><span>EduMarket</span></a>`;


function updateCount() {
  const el = $('#cart-count'); if (!el) return;
  el.textContent = cart().length; el.hidden = !cart().length;
}

function renderHeader() {
  const active = document.body.dataset.page, user = me();
  const link = ([key, label, href]) => `<a href="${href}" class="${key === active ? 'on' : ''}">${label}</a>`;
  const menu = SUBJECTS.map((s) => `<a href="lessons.html?subject=${s.id}"><span class="ico" style="--c:${s.color}">${subjIcon(s, 20)}</span>${esc(short(s))}</a>`).join('');
  $('header.top')?.remove();
  document.body.insertAdjacentHTML('afterbegin', `<header class="top">
    <div class="wrap bar">
      ${logo()}
      <nav class="main" aria-label="Үндсэн цэс">${NAV.map((n) => n[0] === 'lessons' ? `<div class="dd">${link(n)}<div class="dd-menu"><div class="dd-box">${menu}</div></div></div>` : link(n)).join('')}</nav>
      <div class="tools">
        <button class="icon-btn" id="search-btn" aria-label="Хайх">${icon('search')}</button>
        <button class="icon-btn" id="theme-btn" aria-label="Өнгөний горим солих">${icon('moon')}</button>
        <a class="icon-btn" href="cart.html" aria-label="Сагс">${icon('cart')}<span class="count" id="cart-count"></span></a>
        ${user?.role === 'admin' ? '<a class="btn sm" href="admin/index.html">Админ</a>' : ''}
        ${user
          ? `<a class="btn sm" href="account.html" aria-label="Миний булан">${icon('user', 16)}<span class="login-label">${esc(user.name.split(' ')[0])}</span></a>`
          : `<button class="btn primary sm" data-action="login">Нэвтрэх</button>`}
        <button class="icon-btn" id="menu-btn" aria-label="Цэс" aria-expanded="false">${icon('menu')}</button>
      </div>
    </div>
    <div id="mobile">${NAV.map(link).join('')}${user ? '<a href="account.html">Миний булан</a>' : ''}</div>
  </header>`);
  $('#menu-btn').onclick = (e) => e.currentTarget.setAttribute('aria-expanded', $('#mobile').classList.toggle('open'));
  $('#theme-btn').onclick = () => { const t = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark'; applyTheme(t); save('theme', t); };
  $('#search-btn').onclick = openSearch;
  updateCount();
}

function openSearch() {
  const d = openModal('Бүх зүйлээс хайх', '<input class="input" type="search" placeholder="Жишээ нь: Python, эс, тэгшитгэл"><div class="list" style="margin-top:12px"></div>');
  const input = $('input', d), out = $('.list', d);
  const all = [
    ...LESSONS.map((l) => ({ kind: 'Хичээл', title: l.title, text: l.topics.join(' '), attr: `href="lesson.html?id=${l.id}"` })),
    ...MATERIALS.map((m) => ({ kind: 'Материал', title: m.title, text: m.author + ' ' + m.type, attr: `data-action="material" data-id="${m.id}"` })),
    ...VIDEOS.map((v) => ({ kind: 'Видео', title: v.title, text: v.teacher + ' ' + v.desc, attr: `data-action="play" data-id="${v.id}"` })),
  ];
  const show = () => {
    const q = input.value.trim().toLowerCase();
    const hits = q ? all.filter((x) => (x.title + ' ' + x.text).toLowerCase().includes(q)).slice(0, 8) : [];
    out.hidden = !q;
    out.innerHTML = hits.map((x) => {
      const tag = x.attr.startsWith('href') ? 'a' : 'button';
      return `<${tag} class="item" ${x.attr}><span class="grow">${esc(x.title)}</span><span class="tag">${x.kind}</span></${tag}>`;
    }).join('') || '<p class="item muted">Олдсонгүй. Өөр үгээр хайгаарай.</p>';
  };
  input.oninput = show; show(); input.focus();
}
document.addEventListener('keydown', (e) => { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); openSearch(); } });

function renderFooter() {
  const col = (t, items) => `<div><h4>${t}</h4><ul>${items.map(([h, x]) => `<li><a href="${h}">${esc(x)}</a></li>`).join('')}</ul></div>`;
  document.body.insertAdjacentHTML('beforeend', `<footer><div class="wrap">
    <div class="foot"><div>${logo()}<p class="small" style="max-width:22rem;margin-top:12px">Математик, мэдээллийн технологи, байгалийн ухааны хичээл, материал, видео.</p></div>
    ${col('Хичээлүүд', SUBJECTS.slice(0, 5).map((s) => ['lessons.html?subject=' + s.id, short(s)]))}
    ${col('Холбоос', [...NAV.slice(2).map((n) => [n[2], n[1]]), ['account.html', 'Миний булан']])}</div>
    <p class="small" style="margin-top:32px">© ${new Date().getFullYear()} EduMarket. info@edumarket.mn</p>
  </div></footer>`);
}
const pageHead = (title, text) => `<div class="paper"><div class="wrap page-head"><h1>${title}</h1><p>${text}</p></div></div>`;
renderHeader();
renderFooter();
