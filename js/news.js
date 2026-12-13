/* Зар, мэдээлэл */
let type = '';
$('#app').innerHTML = pageHead('Зар, мэдээлэл', 'Шинэ материал, урамшуулал, сургалтын зар.') +
  '<div class="wrap" style="margin-top:28px"><div class="chips" id="chips" style="margin-bottom:20px"></div><div class="list" id="list"></div></div>';
function render() {
  $('#chips').innerHTML = ['', ...new Set(NEWS.map((n) => n.type))].map((t) => `<button class="chip ${type === t ? 'on' : ''}" data-type="${esc(t)}">${esc(t || 'Бүгд')}</button>`).join('');
  $('#list').innerHTML = [...NEWS].sort((a, b) => b.date.localeCompare(a.date)).filter((n) => !type || n.type === type).map(newsItem).join('');
}
$('#chips').onclick = (e) => { const b = e.target.closest('[data-type]'); if (b) { type = b.dataset.type; render(); } };
render();
