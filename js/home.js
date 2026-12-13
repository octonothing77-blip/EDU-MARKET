/* Нүүр хуудас */
const TABS = {
  featured: ['Онцлох', () => MATERIALS.filter((m) => m.featured)],
  isNew: ['Шинэ', () => MATERIALS.filter((m) => m.isNew || m.upload).reverse()],
  popular: ['Их авсан', () => [...MATERIALS].sort((a, b) => b.sold - a.sold)],
};
let tab = 'featured';

$('#app').innerHTML = `
<div class="paper"><div class="wrap hero">
  <div>
    <h1>Мэдлэгийг нэг дороос</h1>
    <p class="lead">Байгалийн ухааны хичээл, сургалтын материал, видео хичээлээ нэг дороос аваарай.</p>
    <form class="search" action="materials.html">${icon('search')}<input name="q" placeholder="Материал хайх" aria-label="Материал хайх"><button class="btn primary">Хайх</button></form>
    <div class="facts">${[[SUBJECTS.length, 'ангилал'], [LESSONS.length, 'хичээл'], [MATERIALS.length, 'материал'], [VIDEOS.length, 'видео']].map(([n, t]) => `<div><b>${n}</b><span>${t}</span></div>`).join('')}</div>
  </div>
  <div class="lab">
    <div class="row between"><h3>Графикаа өөрөө туршаарай</h3><a class="link" href="lesson.html?id=l1">Хичээлийг үзэх</a></div>
    <p class="eq" id="eq" style="margin-top:8px"></p>
    <svg class="plot" id="plot" viewBox="-10 -7 20 14" role="img" aria-label="Квадрат функцийн график"></svg>
    <p class="small muted" id="roots" aria-live="polite" style="min-height:1.6em"></p>
    ${[['a', -2, 2, .5, .5], ['b', -5, 5, .5, -1], ['c', -5, 5, .5, -3]].map(([k, min, max, step, v]) => `<label><span id="v-${k}"></span><input type="range" id="${k}" min="${min}" max="${max}" step="${step}" value="${v}" aria-label="${k} коэффициент"></label>`).join('')}
  </div>
</div></div>

<div class="wrap">
  <section class="section duo" id="daily"></section>
  <section class="section"><div class="head"><h2>Юу судлах вэ?</h2><a class="link" href="lessons.html">Бүх хичээл</a></div>
    <div class="subjects">${SUBJECTS.map((s) => `<a class="subject" style="--c:${s.color};background-color:${s.color}" href="lessons.html?subject=${s.id}">${subjIcon(s, 110)}<b>${esc(short(s))}</b><span>${LESSONS.filter((l) => l.subject === s.id).length} хичээл, ${MATERIALS.filter((m) => m.subject === s.id).length} материал</span></a>`).join('')}</div>
  </section>
  <section class="section"><div class="head"><h2>Материалууд</h2><div class="chips" id="tabs"></div></div><div id="mats"></div></section>
  <section class="section"><div class="head"><h2>Видео хичээл</h2><a class="link" href="videos.html">Бүх видео</a></div>${grid(VIDEOS.filter((v) => v.featured).slice(0, 3).map(videoCard), 'wide')}</section>
  <section class="section"><div class="head"><h2>Зар, мэдээлэл</h2><a class="link" href="news.html">Бүх зар</a></div><div class="list">${NEWS.slice(0, 3).map(newsItem).join('')}</div></section>
  <section class="section cta"><div><h2>Багш уу? Материалаа оруулаарай</h2><p>Багшаар бүртгүүлээд файлаа жагсаалтад нэмнэ.</p></div><a class="btn" href="account.html#upload">Материал оруулах</a></section>
</div>`;

function render() {
  $('#tabs').innerHTML = Object.entries(TABS).map(([k, [label]]) => `<button class="chip ${tab === k ? 'on' : ''}" data-tab="${k}">${label}</button>`).join('');
  $('#mats').innerHTML = grid(TABS[tab][1]().slice(0, 4).map(materialCard));
}
$('#tabs').onclick = (e) => { const b = e.target.closest('[data-tab]'); if (b) { tab = b.dataset.tab; render(); } };

function plot() {
  const [a, b, c] = ['a', 'b', 'c'].map((k) => +$('#' + k).value);
  ['a', 'b', 'c'].forEach((k) => ($('#v-' + k).textContent = `${k} = ${$('#' + k).value}`));
  const sign = (n) => (n < 0 ? `− ${-n}` : `+ ${n}`);
  $('#eq').textContent = `y = ${a}x² ${sign(b)}x ${sign(c)}`;
  let lines = '';
  for (let x = -10; x <= 10; x++) lines += `M${x} -7V7`;
  for (let y = -7; y <= 7; y++) lines += `M-10 ${y}H10`;
  const pts = [];
  for (let x = -10; x <= 10.01; x += 0.2) pts.push(`${x.toFixed(2)},${(-(a * x * x + b * x + c)).toFixed(2)}`);
  const D = b * b - 4 * a * c;
  let roots = [], text;
  if (a === 0) {
    roots = b ? [-c / b] : [];
    text = b ? `a = 0 тул шугаман функц. Шийд: x = ${+(-c / b).toFixed(2)}` : 'x-ээс хамаарахгүй тогтмол функц.';
  } else if (D < 0) text = `D = ${D} < 0 тул бодит шийдгүй.`;
  else {
    roots = [...new Set([(-b - Math.sqrt(D)) / (2 * a), (-b + Math.sqrt(D)) / (2 * a)])].sort((p, q) => p - q);
    text = `D = ${D}. Шийд: ${roots.map((r) => 'x = ' + +r.toFixed(2)).join(', ')}`;
  }
  $('#roots').textContent = text;
  $('#plot').innerHTML = `<path d="${lines}" stroke="var(--grid)" stroke-width=".05" fill="none"/><path d="M-10 0H10M0 -7V7" stroke="var(--muted)" stroke-width=".07"/>
    <polyline points="${pts.join(' ')}" fill="none" stroke="var(--brand)" stroke-width=".22" stroke-linecap="round"/>
    ${roots.map((r) => `<circle cx="${r}" cy="0" r=".35" fill="var(--mark)" stroke="var(--ink)" stroke-width=".08"/>`).join('')}`;
}
['a', 'b', 'c'].forEach((k) => ($('#' + k).oninput = plot));
plot();
render();
renderDaily($('#daily'));
