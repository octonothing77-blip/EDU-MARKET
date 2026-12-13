/* Анимэйшн, XP түвшин, өдрийн сорил. "Хөдөлгөөн багасгах" тохиргоотой үед хөдөлгөөнгүй. */
const CALM = matchMedia('(prefers-reduced-motion: reduce)').matches;

window.confetti = () => {
  if (CALM) return;
  const box = Object.assign(document.createElement('div'), { className: 'confetti' });
  box.setAttribute('aria-hidden', 'true');
  const colors = ['#3448f0', '#ffd447', '#10b981', '#ff6b8b', '#0ea5e9'];
  box.innerHTML = Array.from({ length: 90 }, (_, i) => `<i style="left:${Math.random() * 100}%;background:${colors[i % 5]};animation-delay:${Math.random() * .4}s;--x:${Math.random() * 200 - 100}px;--r:${Math.random() * 900}deg"></i>`).join('');
  document.body.appendChild(box);
  setTimeout(() => box.remove(), 2800);
};

/* XP = шалгалтын шилдэг дүн + тоглоомын оноо + өдрийн сорил */
const playerKey = () => me()?.id || 'guest';
const daily = () => load('daily_' + playerKey(), { date: '', streak: 0, solved: 0, ok: false });
function xp() {
  let games = 0;
  try { Object.keys(localStorage).filter((k) => k.startsWith('edu_best_speed')).forEach((k) => (games += Math.round((+JSON.parse(localStorage.getItem(k)) || 0) / 10))); } catch {}
  return Object.values(myData().quiz).reduce((a, b) => a + b, 0) + daily().solved * 20 + games;
}
function levelCard() {
  const points = xp(), level = Math.floor(points / 200) + 1;
  const stats = [[Object.values(myData().quiz).filter((v) => v >= 75).length, 'дуусгасан хичээл'], [daily().solved, 'зөв сорил'], [200 - (points % 200), 'XP дутуу']];
  return `<div class="card pad level"><span class="level-num">${level}</span>
    <div><b style="font-size:1.25rem">${level}-р түвшин</b><p class="small muted">Нийт ${points} XP</p></div>
    <div class="bar-track" style="width:100%"><i style="width:${(points % 200) / 2}%"></i></div>
    <div class="level-stats">${stats.map(([n, t]) => `<div><b>${n}</b><span class="small muted">${t}</span></div>`).join('')}</div>
    <a class="btn primary" href="lessons.html">Хичээл үзэж XP цуглуулах</a></div>`;
}

const dayText = (offset = 0) => new Date(Date.now() - offset * 864e5).toLocaleDateString('sv');
function renderDaily(host) {
  const pool = Object.values(PRACTICE).flat();
  if (!pool.length) { host.hidden = true; return; }
  const today = dayText(), state = daily(), done = state.date === today;
  const seed = [...today].reduce((n, c) => (n * 31 + c.charCodeAt(0)) >>> 0, 7);
  const [q, why, correct, ...wrong] = pool[seed % pool.length];
  const options = [correct, ...wrong].sort((a, b) => a.localeCompare(b));
  const streak = state.date === today || state.date === dayText(1) ? state.streak : 0;
  host.innerHTML = `<div class="card pad stack daily"><div class="row between"><h2>Өдрийн сорил</h2><span class="tag">🔥 ${streak} өдөр дараалсан</span></div>
    <p style="font-weight:700;font-size:1.15rem">${esc(q)}</p>
    <div>${options.map((o) => `<button class="opt ${done && o === correct ? 'right' : ''}" data-daily="${esc(o)}" ${done ? 'disabled' : ''}>${esc(o)}</button>`).join('')}</div>
    <p class="note" role="status" ${done ? '' : 'hidden'}>${done ? `${state.ok ? 'Та өнөөдөр зөв хариулсан.' : 'Өнөөдрийн оролдлого дууссан.'} ${esc(why)} Маргааш шинэ сорил гарна.` : ''}</p></div>${levelCard()}`;
  host.onclick = (e) => {
    const b = e.target.closest('[data-daily]');
    if (!b || b.disabled) return;
    const ok = b.dataset.daily === correct;
    save('daily_' + playerKey(), { date: today, ok, solved: state.solved + (ok ? 1 : 0), streak: ok ? streak + 1 : 0 });
    if (ok) window.confetti();
    renderDaily(host);
    toast(ok ? 'Зөв! +20 XP' : 'Буруу байлаа. Тайлбарыг уншаарай.');
  };
}

/* Гүйлгэхэд элементүүд дахин дахин гарч ирнэ, томьёонууд бүх хуудсанд хөвнө, график дахин зурагдана */
if (!CALM) {
  const reveal = new IntersectionObserver((list) => {
    list.filter((x) => !x.isIntersecting).forEach(({ target: el }) => { el.classList.remove('rise'); el.classList.add('wait'); });
    list.filter((x) => x.isIntersecting && x.target.classList.contains('wait') && !x.target.classList.contains('rise')).forEach(({ target: el }, i) => {
      el.style.animationDelay = Math.min(i, 8) * 60 + 'ms';
      el.classList.add('rise');
    });
  });
  document.addEventListener('animationend', (e) => {
    if (e.animationName === 'rise') { e.target.classList.remove('rise', 'wait'); e.target.style.animationDelay = ''; }
    if (e.animationName === 'draw') e.target.closest('.plot').classList.remove('draw'); // гулсуур хөдөлгөхөд дахин зурахгүй
  });
  const watch = () => $$('.grid > *, .subjects > *, .head, .cta, .list, .duo > *').forEach((el) => {
    if (el.dataset.seen || el.closest('dialog, .chat')) return;
    el.dataset.seen = 1; el.classList.add('wait'); reveal.observe(el);
  });

  const count = (b) => {
    const end = +b.dataset.end, start = performance.now();
    const tick = (t) => { const p = Math.max(0, Math.min(1, (t - start) / 900)); b.textContent = Math.round(end * p); if (p < 1) requestAnimationFrame(tick); };
    requestAnimationFrame(tick);
  };
  const replay = new IntersectionObserver((list) => list.forEach(({ target: el, isIntersecting }) => {
    if (el.id === 'plot') el.classList.toggle('draw', isIntersecting);
    else if (isIntersecting) $$('b', el).forEach(count);
  }));
  /* Хуудасны агуулга fx.js-ээс хойш зурагддаг тул өөрчлөлт бүрд шалгана */
  const scan = () => {
    watch();
    const plot = $('#plot'), facts = $('.facts');
    if (plot && !plot.dataset.seen) { plot.dataset.seen = 1; replay.observe(plot); }
    if (facts && !facts.dataset.seen) { facts.dataset.seen = 1; $$('b', facts).forEach((b) => (b.dataset.end = b.textContent)); replay.observe(facts); }
  };
  new MutationObserver(scan).observe($('#app'), { childList: true, subtree: true });

  document.body.insertAdjacentHTML('beforeend', `<div class="floaties" aria-hidden="true">${['π', '∑', '⚛', '√x', '</>', 'H₂O', 'Δ', '🧬', 'x²', '÷', '∞', 'F=ma'].map((t, i) => `<span style="left:${(i * 41 + 3) % 94}%;top:${(i * 29 + 6) % 90}%;animation-delay:-${i * 1.3}s">${esc(t)}</span>`).join('')}</div>`);
  document.addEventListener('pointermove', (e) => {
    const t = e.target.closest?.('.subject');
    if (!t || e.pointerType === 'touch') return;
    const r = t.getBoundingClientRect();
    t.style.transform = `perspective(600px) rotateX(${((e.clientY - r.top) / r.height - .5) * -10}deg) rotateY(${((e.clientX - r.left) / r.width - .5) * 10}deg)`;
  });
  document.addEventListener('pointerout', (e) => { const t = e.target.closest?.('.subject'); if (t && !t.contains(e.relatedTarget)) t.style.transform = ''; });
}
