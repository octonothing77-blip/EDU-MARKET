/* Нэг хичээл: 1) Үзэх, 2) Бодлого, 3) Шалгалт */
const lesson = LESSONS.find((l) => l.id === params.get('id'));
if (!lesson) {
  $('#app').innerHTML = `<div class="wrap section">${empty('Хичээл олдсонгүй.', ['Хичээлүүд рүү очих', 'lessons.html'])}</div>`;
} else {
  const s = subj(lesson.subject);
  document.title = lesson.title + ' – EduMarket';
  const shuffle = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const slides = SLIDES[lesson.id]?.length ? SLIDES[lesson.id] : (NOTES[lesson.id] || lesson.topics).map((n, i) => [lesson.topics[i] || 'Гол санаа', n, '']);
  const problems = PRACTICE[lesson.id] || [];
  const questions = QUIZ[lesson.id] || [];
  const mats = MATERIALS.filter((m) => m.subject === s.id).slice(0, 4);
  const vids = VIDEOS.filter((v) => v.subject === s.id);
  const readKey = 'read_' + (me()?.id || 'guest');
  const learned = () => load(readKey, []).includes(lesson.id) || myData().quiz[lesson.id] !== undefined;
  let step = 0, page = 0;

  $('#app').innerHTML = pageHead(esc(lesson.title), `<a class="link" href="lessons.html?subject=${s.id}">${esc(short(s))}</a>, ${esc(lesson.grade)}-р анги. ${esc(lesson.desc)}`) + `
  <div class="wrap section" style="margin-top:28px">
    <div class="two">
      <div class="stack"><div class="chips" id="steps"></div><div class="card pad" id="stage"></div></div>
      <aside class="stack">
        <div class="card pad stack"><h3>Сэдвүүд</h3><div class="row">${lesson.topics.map((t) => `<span class="tag">${esc(t)}</span>`).join('')}</div></div>
        <div class="list">${LESSONS.filter((l) => l.subject === s.id).map((l) => `<a class="item" href="lesson.html?id=${l.id}" ${l.id === lesson.id ? 'aria-current="page" style="background:var(--soft)"' : ''}><span class="grow">${esc(l.title)}</span>${myData().quiz[l.id] >= 75 ? icon('check', 18) : ''}</a>`).join('')}</div>
        <a class="btn" href="games.html?subject=${s.id}">Тоглоомоор бататгах</a>
      </aside>
    </div>
    ${vids.length ? `<div class="head section"><h2>Видео хичээл</h2></div>${grid(vids.map(videoCard), 'wide')}` : ''}
    ${mats.length ? `<div class="head section"><h2>Нэмэлт материал</h2></div><div id="mats"></div>` : ''}
  </div>`;

  function go(n) {
    if (n === 2 && !learned()) return toast('Эхлээд хичээлээ дуустал нь үзээрэй.');
    step = n;
    $('#steps').innerHTML = ['Үзэх', 'Бодлого', 'Шалгалт'].map((t, i) => `<button class="chip ${i === step ? 'on' : ''}" data-step="${i}">${i + 1}. ${t}${i === 2 && !learned() ? ' 🔒' : ''}</button>`).join('');
    [showSlide, showPractice, startQuiz][step]();
  }
  $('#steps').onclick = (e) => { const b = e.target.closest('[data-step]'); if (b) go(+b.dataset.step); };

  function showSlide() {
    const [title, text, example] = slides[page], last = page === slides.length - 1;
    $('#stage').innerHTML = `<div class="bar-track"><i style="width:${((page + 1) / slides.length) * 100}%"></i></div>
      <h2 style="margin:20px 0 10px">${esc(title)}</h2><p style="font-size:1.08rem">${esc(text)}</p>
      ${example ? `<h3 style="margin:18px 0 6px">Жишээ</h3><pre class="example">${esc(example)}</pre>` : ''}
      <div class="row between" style="margin-top:22px"><button class="btn ghost" id="prev" ${page ? '' : 'disabled'}>Өмнөх</button><span class="small muted">${page + 1} / ${slides.length}</span><button class="btn primary" id="next">${last ? 'Ойлголоо, бодлого бодъё' : 'Дараах'}</button></div>`;
    $('#prev').onclick = () => { page--; showSlide(); };
    $('#next').onclick = () => {
      if (!last) { page++; return showSlide(); }
      save(readKey, [...new Set([...load(readKey, []), lesson.id])]); page = 0; go(1);
    };
  }

  function showPractice() {
    const box = $('#stage');
    if (!problems.length) box.innerHTML = '<p class="muted">Энэ хичээлд бодлого хараахан ороогүй байна.</p>';
    else box.innerHTML = problems.map(([q, , ...opts], i) => `<fieldset class="q" data-problem="${i}"><legend>${i + 1}. ${esc(q)}</legend>${shuffle([...opts]).map((o) => `<button type="button" class="opt" style="width:100%;background:none;text-align:left" data-answer="${esc(o)}">${esc(o)}</button>`).join('')}<p class="note" role="status" hidden></p></fieldset>`).join('');
    box.insertAdjacentHTML('beforeend', '<button class="btn primary" id="to-test">Шалгалт өгөх</button>');
    $('#to-test').onclick = () => go(2);
    $$('[data-problem]', box).forEach((f) => (f.onclick = (e) => {
      const b = e.target.closest('[data-answer]'), note = $('.note', f);
      if (!b || !note.hidden) return;
      const [, why, correct] = problems[f.dataset.problem];
      const ok = b.dataset.answer === correct;
      b.classList.add(ok ? 'right' : 'wrong');
      $$('[data-answer]', f).find((x) => x.dataset.answer === correct).classList.add('right');
      note.textContent = `${ok ? 'Зөв байна.' : 'Буруу байна.'} ${why}`;
      note.hidden = false;
    }));
  }

  function startQuiz() {
    const box = $('#stage');
    if (!questions.length) { box.innerHTML = '<p class="muted">Энэ хичээлд шалгалт хараахан ороогүй байна.</p>'; return; }
    const items = questions.map(([q, ...opts]) => ({ q, correct: opts[0], opts: shuffle([...opts]) }));
    box.innerHTML = `<form>${items.map((it, i) => `<fieldset class="q"><legend>${i + 1}. ${esc(it.q)}</legend>${it.opts.map((o) => `<label class="opt"><input type="radio" name="q${i}" value="${esc(o)}" required>${esc(o)}</label>`).join('')}</fieldset>`).join('')}<button class="btn primary">Хариуг шалгах</button></form><div id="result" role="status"></div>`;
    $('form', box).onsubmit = (e) => {
      e.preventDefault();
      let right = 0;
      items.forEach((it, i) => {
        $$(`input[name=q${i}]`, box).forEach((r) => {
          r.disabled = true;
          if (r.value === it.correct) r.parentElement.classList.add('right');
          else if (r.checked) r.parentElement.classList.add('wrong');
          if (r.checked && r.value === it.correct) right++;
        });
      });
      const pct = Math.round((right / items.length) * 100);
      saveQuiz(lesson.id, pct);
      const stars = pct === 100 ? 3 : pct >= 75 ? 2 : pct >= 50 ? 1 : 0;
      $('button', e.target).hidden = true;
      $('#result').innerHTML = `<p style="font-size:2rem" aria-label="3-аас ${stars} од">${'★'.repeat(stars)}${'☆'.repeat(3 - stars)}</p><p style="font-weight:800;font-size:1.2rem;margin-bottom:10px">${items.length} асуултаас ${right} зөв (${pct}%)</p><div class="row"><button class="btn" id="retry">Дахин өгөх</button><button class="btn ghost" id="review">Хичээлээ дахин үзэх</button></div>`;
      if (stars >= 2) window.confetti?.();
      $('#retry').onclick = startQuiz;
      $('#review').onclick = () => go(0);
      $('#result').scrollIntoView({ block: 'center' });
    };
  }
  window.render = () => { if ($('#mats')) $('#mats').innerHTML = grid(mats.map(materialCard)); };
  go(0);
  window.render();
}
