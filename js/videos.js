/* Видео хичээл */
const state = { subject: params.get('subject') || '', q: '' };
$('#app').innerHTML = pageHead('Видео хичээл', 'Хичээлээр нь шүүж, эсвэл нэрээр нь хайгаад үзээрэй.') +
  '<div class="wrap" style="margin-top:28px"><input id="q" class="input" type="search" placeholder="Видео хайх" aria-label="Видео хайх" style="max-width:360px;margin-bottom:14px"><div class="chips" id="chips" style="margin-bottom:22px"></div><div id="list"></div></div>';
function render() {
  $('#chips').innerHTML = `<button class="chip ${!state.subject ? 'on' : ''}" data-subject="">Бүгд</button>` +
    SUBJECTS.map((s) => `<button class="chip ${state.subject === s.id ? 'on' : ''}" data-subject="${s.id}">${subjIcon(s, 16)}${esc(short(s))}</button>`).join('');
  const q = state.q.trim().toLowerCase();
  const list = VIDEOS.filter((v) => (!state.subject || v.subject === state.subject) && (!q || `${v.title} ${v.teacher} ${v.desc}`.toLowerCase().includes(q)));
  $('#list').innerHTML = list.length ? grid(list.map(videoCard), 'wide') : empty('Тохирох видео алга. Өөр хичээл эсвэл үг сонгоно уу.');
}
$('#chips').onclick = (e) => { const b = e.target.closest('[data-subject]'); if (b) { state.subject = b.dataset.subject; render(); } };
$('#q').oninput = (e) => { state.q = e.target.value; render(); };
render();
