/* Тоглоом: Хурдан хариулт, Хос ол */
const PAIRS = {
  math: [['a² + b² = c²', 'Пифагор'], ['b² − 4ac', 'Дискриминант'], ['y = kx + b', 'Шулуун'], ['Парабол', 'Квадрат функц'], ['180°', 'Гурвалжны өнцгүүд'], ['7 · 8', '56']],
  it: [['def', 'Функц зарлах'], ['for', 'Давталт'], ['DNS', 'Нэрийг IP болгох'], ['SELECT', 'Өгөгдөл сонгох'], ['404', 'Олдсонгүй'], ['if', 'Нөхцөл']],
  physics: [['F = ma', 'Ньютоны 2-р хууль'], ['I = U / R', 'Омын хууль'], ['Ватт', 'Чадал'], ['Ньютон', 'Хүч'], ['Вольт', 'Хүчдэл'], ['Ампер', 'Гүйдлийн хүч']],
  chem: [['H₂O', 'Ус'], ['NaCl', 'Хоолны давс'], ['Fe', 'Төмөр'], ['Au', 'Алт'], ['O₂', 'Хүчилтөрөгч'], ['pH 7', 'Саармаг']],
  bio: [['Митохондри', 'Энерги ялгаруулна'], ['Рибосом', 'Уураг нийлэгжүүлнэ'], ['Цөм', 'ДНХ хадгална'], ['Хлоропласт', 'Фотосинтез'], ['Митоз', 'Ижил хоёр эс'], ['A', 'T-тэй хослоно']],
  geo: [['Хүйтэн оргил', 'Хамгийн өндөр цэг'], ['Хөвсгөл', 'Гүн цэнгэг нуур'], ['Увс нуур', 'Том давст нуур'], ['Орхон', 'Хамгийн урт гол'], ['Говь', 'Чийг багатай бүс'], ['Тайга', 'Шилмүүст ой']],
};
let game = 'speed', subject = params.get('subject') || '', timer;
const shuffleList = (a) => a.map((v) => [Math.random(), v]).sort((x, y) => x[0] - y[0]).map((x) => x[1]);
const bestKey = () => `best_${game}_${subject || 'all'}`;

$('#app').innerHTML = pageHead('Тоглоом', 'Сурсан зүйлээ тоглонгоо бататгаарай.') + `<div class="wrap" style="margin-top:28px;max-width:860px">
  <div class="row between" style="margin-bottom:18px"><div class="chips" id="modes"></div><select class="input" id="sub" style="width:auto" aria-label="Хичээл"></select></div>
  <div class="card pad" id="board"></div></div>`;

function setup() {
  clearInterval(timer);
  $('#modes').innerHTML = [['speed', 'Хурдан хариулт'], ['pairs', 'Хос ол']].map(([k, t]) => `<button class="chip ${game === k ? 'on' : ''}" data-game="${k}">${t}</button>`).join('');
  const ids = SUBJECTS.filter((s) => (game === 'pairs' ? PAIRS[s.id] : questionsFor(s.id).length)).map((s) => s.id);
  if (subject && !ids.includes(subject)) subject = '';
  $('#sub').innerHTML = '<option value="">Бүх хичээл</option>' + ids.map((id) => `<option value="${id}" ${id === subject ? 'selected' : ''}>${esc(short(subj(id)))}</option>`).join('');
  const best = load(bestKey(), null);
  $('#board').innerHTML = `<div class="stack" style="justify-items:center;text-align:center;padding:24px 0">
    <h2>${game === 'speed' ? '60 секунд, 3 амь' : '6 хосыг ол'}</h2>
    <p class="muted">${game === 'speed' ? 'Дараалан зөв хариулбал оноо өснө. Буруу хариулбал нэг амь хасагдана.' : 'Картуудыг эргүүлж, тохирох хоёрыг нь олоорой. Цөөн нүүдэл хийх тусам сайн.'}</p>
    <p>${best === null ? '' : `Таны дээд амжилт: <b>${best} ${game === 'speed' ? 'оноо' : 'нүүдэл'}</b>`}</p>
    <button class="btn primary" id="start">Эхлэх</button></div>`;
  $('#start').onclick = game === 'speed' ? speed : pairs;
}
function questionsFor(id) {
  return LESSONS.filter((l) => !id || l.subject === id).flatMap((l) => [
    ...(QUIZ[l.id] || []).map(([q, ...o]) => ({ q, o })),
    ...(PRACTICE[l.id] || []).map(([q, , ...o]) => ({ q, o })),
  ]);
}
function finish(title, detail, score, better) {
  clearInterval(timer);
  const old = load(bestKey(), null), record = score !== null && (old === null || better(score, old));
  if (record) save(bestKey(), score);
  $('#board').innerHTML = `<div class="stack" style="justify-items:center;text-align:center;padding:24px 0" role="status"><h2>${title}</h2><p>${detail}</p>${record ? '<p class="tag">Шинэ дээд амжилт!</p>' : ''}<button class="btn primary" id="again">Дахин тоглох</button></div>`;
  if (record || score === null || title.startsWith('Бүх')) window.confetti?.();
  $('#again').onclick = game === 'speed' ? speed : pairs;
}
function speed() {
  clearInterval(timer);
  let pool = [], score = 0, streak = 0, lives = 3, left = 60, right = 0, locked = false;
  const run = (timer = setInterval(() => { left--; update(); if (left <= 0) end(); }, 1000));
  const end = () => finish(`${score} оноо`, `${right} зөв хариулт.`, score, (a, b) => a > b);
  const update = () => { if ($('#hud')) $('#hud').innerHTML = `<b>${left} с</b><b>${score} оноо${streak > 1 ? `, ×${Math.min(streak, 5)}` : ''}</b><b aria-label="${lives} амь">${'❤️'.repeat(lives)}</b>`; };
  const next = () => {
    if (timer !== run || lives <= 0 || left <= 0) return;
    if (!pool.length) pool = shuffleList(questionsFor(subject));
    const it = pool.pop();
    locked = false;
    $('#board').innerHTML = `<div class="row between" id="hud"></div><h3 style="font-size:1.35rem;margin:22px 0 12px">${esc(it.q)}</h3>${shuffleList(it.o).map((o) => `<button class="opt" style="width:100%;background:none;text-align:left" data-answer="${esc(o)}">${esc(o)}</button>`).join('')}`;
    update();
    $$('[data-answer]').forEach((b) => (b.onclick = () => {
      if (locked) return;
      locked = true;
      if (b.dataset.answer === it.o[0]) { streak++; right++; score += 10 * Math.min(streak, 5); b.classList.add('right'); }
      else { streak = 0; lives--; b.classList.add('wrong'); $$('[data-answer]').find((x) => x.dataset.answer === it.o[0]).classList.add('right'); }
      update();
      setTimeout(() => { if (timer !== run) return; lives <= 0 ? end() : next(); }, 700);
    }));
  };
  next();
}
function pairs() {
  clearInterval(timer);
  const source = shuffleList(subject ? PAIRS[subject] : Object.values(PAIRS).flatMap((p) => p.slice(0, 2))).slice(0, 6);
  const cards = shuffleList(source.flatMap(([a, b], i) => [{ t: a, i }, { t: b, i }]));
  let open = [], done = 0, moves = 0;
  $('#board').innerHTML = `<p id="moves" class="muted" role="status">0 нүүдэл</p><div class="tiles">${cards.map((c, n) => `<button class="tile" data-card="${n}" aria-label="Далд карт">?</button>`).join('')}</div>`;
  const run = (timer = setInterval(() => {}, 1e6));
  const show = (b, on) => { const c = cards[b.dataset.card]; b.textContent = on ? c.t : '?'; b.setAttribute('aria-label', on ? c.t : 'Далд карт'); b.classList.toggle('open', on); };
  $$('[data-card]').forEach((b) => (b.onclick = () => {
    if (open.length === 2 || b.classList.contains('open')) return;
    show(b, true); open.push(b);
    if (open.length < 2) return;
    moves++; $('#moves').textContent = `${moves} нүүдэл`;
    const [x, y] = open;
    if (cards[x.dataset.card].i === cards[y.dataset.card].i) {
      x.classList.add('right'); y.classList.add('right'); open = [];
      if (++done === source.length) setTimeout(() => timer === run && finish('Бүх хосыг оллоо!', `${moves} нүүдэл хийлээ.`, moves, (a, c) => a < c), 500);
    } else setTimeout(() => { show(x, false); show(y, false); open = []; }, 900);
  }));
}
$('#modes').onclick = (e) => { const b = e.target.closest('[data-game]'); if (b) { game = b.dataset.game; setup(); } };
$('#sub').onchange = (e) => { subject = e.target.value; setup(); };
setup();
