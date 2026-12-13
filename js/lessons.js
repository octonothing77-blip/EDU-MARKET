/* Хичээлүүдийн хуудас */
let current = subj(params.get('subject')) ? params.get('subject') : '';
$('#app').innerHTML = pageHead('Хичээлүүд', 'Хичээлээ сонгоод товч тэмдэглэлийг уншиж, тестээр өөрийгөө шалгаарай.') +
  '<div class="wrap section" style="margin-top:28px"><div class="chips" id="chips"></div><div id="out"></div></div>';

function subjectChips(active) {
  return `<button class="chip ${!active ? 'on' : ''}" data-subject="">Бүгд</button>` +
    SUBJECTS.map((s) => `<button class="chip ${active === s.id ? 'on' : ''}" data-subject="${s.id}">${subjIcon(s, 16)}${esc(short(s))}</button>`).join('');
}
function render() {
  $('#chips').innerHTML = subjectChips(current);
  $('#out').innerHTML = (current ? [subj(current)] : SUBJECTS).map((s) => {
    const lessons = LESSONS.filter((l) => l.subject === s.id);
    const mats = MATERIALS.filter((m) => m.subject === s.id);
    const vids = VIDEOS.filter((v) => v.subject === s.id);
    const extra = !current ? '' : `
      <div class="head section"><h2>Материал</h2><a class="link" href="materials.html?subject=${s.id}">Бүгдийг харах</a></div>
      ${mats.length ? grid(mats.slice(0, 4).map(materialCard)) : empty('Энэ хичээлд материал алга.', ['Материал оруулах', 'account.html#upload'])}
      <div class="head section"><h2>Видео</h2></div>
      ${vids.length ? grid(vids.map(videoCard), 'wide') : empty('Энэ хичээлд видео алга.', ['Бусад видео үзэх', 'videos.html'])}`;
    return `<section class="section" style="margin-top:44px"><div class="head"><div><h2>${esc(s.name)}</h2><p class="muted">${esc(s.desc)}</p></div>${current ? '' : `<a class="link" href="lessons.html?subject=${s.id}">Материал, видеог үзэх</a>`}</div>
      ${lessons.length ? grid(lessons.map(lessonCard)) : empty('Энэ хичээлийн сэдвүүд хараахан ороогүй байна.')}${extra}</section>`;
  }).join('') + officialTests();
}
/* Боловсролын үнэлгээний төв (eec.mn)-ийн нийтэлсэн даалгаврууд */
const OFFICIAL = [
  ['math', 'ЭЕШ 2025, математик A хувилбар', 'https://eec.mn/wp-content/uploads/2025/06/ЭШ-2025-Математик-A-хувилбар.pdf'],
  ['math', 'ЭЕШ 2017, математик B хувилбар', 'https://eyesh.eec.mn/uploads/files/sedev/2017/1/1-B.pdf'],
  ['bio', 'Биологи, 8-р ангийн даалгавар', 'https://www.eec.mn/wp-content/uploads/2026/08/Биологи-2.pdf'],
  ['bio', 'Биологи, 9-р ангийн даалгавар', 'https://www.eec.mn/wp-content/uploads/2026/08/Биологи-3.pdf'],
  ['chem', 'Хими, 8-р ангийн даалгавар', 'https://www.eec.mn/wp-content/uploads/2026/08/Хими-2.pdf'],
];
function officialTests() {
  const rows = OFFICIAL.filter(([id]) => !current || id === current);
  return rows.length ? `<section class="section"><div class="head"><div><h2>Албан ёсны сорил</h2><p class="muted">Боловсролын үнэлгээний төвийн сайт дээр шинэ цонхонд нээгдэнэ.</p></div></div><div class="list">${rows.map(([, t, url]) => `<a class="item" href="${url}" target="_blank" rel="noopener"><span class="grow">${t}</span><span class="tag">PDF</span></a>`).join('')}</div></section>` : '';
}
$('#chips').onclick = (e) => {
  const b = e.target.closest('[data-subject]'); if (!b) return;
  current = b.dataset.subject;
  try { history.replaceState(null, '', current ? `?subject=${current}` : location.pathname); } catch {}
  render();
};
render();
