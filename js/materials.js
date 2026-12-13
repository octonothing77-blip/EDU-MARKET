/* Материал хайх, шүүх, эрэмбэлэх */
$('#app').innerHTML = pageHead('Сургалтын материал', 'PDF ном, ажлын хуудас, PPT хичээл, шалгалтын материал болон бусад.') + `
<div class="wrap" style="margin-top:28px">
  <div class="filters">
    <input id="q" class="input" type="search" placeholder="Нэр, зохиогчоор хайх" aria-label="Хайх">
    <select id="subject" class="input" aria-label="Хичээл"><option value="">Бүх хичээл</option>${SUBJECTS.map((s) => `<option value="${s.id}">${esc(short(s))}</option>`).join('')}</select>
    <select id="type" class="input" aria-label="Төрөл"><option value="">Бүх төрөл</option>${MATERIAL_TYPES.map((t) => `<option>${t}</option>`).join('')}</select>
    <select id="grade" class="input" aria-label="Анги"><option value="">Бүх анги</option>${[...new Set(MATERIALS.map((m) => String(m.grade)))].sort((a, b) => a - b).map((g) => `<option value="${esc(g)}">${esc(g)}-р анги</option>`).join('')}</select>
    <select id="sort" class="input" aria-label="Эрэмбэ"><option value="new">Шинэ нь эхэндээ</option><option value="popular">Их авсан</option><option value="rating">Өндөр үнэлгээтэй</option><option value="price_asc">Үнэ багаас их</option><option value="price_desc">Үнэ ихээс бага</option></select>
  </div>
  <div class="row between" style="margin-bottom:18px"><label class="row small"><input id="free" type="checkbox">Зөвхөн үнэгүй</label><span class="small muted" id="count" role="status"></span></div>
  <div id="list"></div>
</div>`;
['q', 'subject', 'type', 'grade'].forEach((k) => ($('#' + k).value = params.get(k) || ''));
$('#sort').value = params.get('sort') || 'new';
const SORTERS = {
  new: (a, b) => Number(!!b.upload) - Number(!!a.upload) || Number(b.isNew) - Number(a.isNew) || b.id.localeCompare(a.id, undefined, { numeric: true }),
  popular: (a, b) => b.sold - a.sold,
  rating: (a, b) => b.rating - a.rating,
  price_asc: (a, b) => a.price - b.price,
  price_desc: (a, b) => b.price - a.price,
};
function render() {
  const val = (k) => $('#' + k).value;
  const q = val('q').trim().toLowerCase();
  const list = MATERIALS.filter((m) =>
    (!val('subject') || m.subject === val('subject')) && (!val('type') || m.type === val('type')) &&
    (!val('grade') || String(m.grade) === val('grade')) && (!$('#free').checked || m.price === 0) &&
    (!q || `${m.title} ${m.author} ${m.type}`.toLowerCase().includes(q))).sort(SORTERS[val('sort')] || SORTERS.new);
  $('#count').textContent = `${list.length} материал`;
  $('#list').innerHTML = list.length ? grid(list.map(materialCard)) : empty('Тохирох материал алга. Шүүлтүүрээ өөрчилнө үү.', ['Шүүлтүүр цэвэрлэх', 'materials.html']);
}
$$('.filters > *, #free').forEach((el) => el.addEventListener('input', render));
render();
