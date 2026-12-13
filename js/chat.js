/* Сайтын туслах: сайтыг яаж ашиглахыг тайлбарлана, бодлого боддоггүй.
   CONFIG.ai = true бол Supabase-ийн ai-chat функцээр AI хариулна, үгүй бол доорх бэлэн хариултууд. */
(() => {
  const useAI = ONLINE && CONFIG.ai === true;
  const face = '<svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="22" fill="#ffd447"/><g class="eyes" fill="#111a3a"><circle cx="17" cy="21" r="3.500"/><circle cx="31" cy="21" r="3.500"/></g><path d="M16 30q8 7 16 0" fill="none" stroke="#111a3a" stroke-width="3" stroke-linecap="round"/></svg>';
  let history = [];
  try { history = JSON.parse(sessionStorage.getItem('edu_chat')) || []; } catch {}

  document.body.insertAdjacentHTML('beforeend', `<div class="chat">
    <section class="chat-panel" id="chat-panel" role="dialog" aria-label="Туслахтай чатлах" hidden>
      <header><span class="chat-face">${face}</span><div class="grow"><b>Бумба</b><p class="small">${useAI ? 'Сайтын AI туслах. Алдаж болзошгүй.' : 'Сайтын туслах'}</p></div><button class="icon-btn" id="chat-clear" aria-label="Чат цэвэрлэх" title="Чат цэвэрлэх">↺</button><button class="icon-btn" id="chat-close" aria-label="Хаах">${icon('close', 18)}</button></header>
      <div class="chat-log" id="chat-log" aria-live="polite"></div>
      <div class="chat-hints" id="chat-hints"></div>
      <form id="chat-form"><input class="input" id="chat-input" placeholder="Асуултаа бичээрэй" maxlength="800" autocomplete="off" aria-label="Асуулт"><button class="btn primary sm">Илгээх</button></form>
    </section>
    <button class="chat-fab" id="chat-fab" aria-label="Асуулт асуух" aria-expanded="false">${face}</button>
  </div>`);
  const log = $('#chat-log'), panel = $('#chat-panel');

  const bubble = (role, text, links = []) => {
    const el = Object.assign(document.createElement('div'), { className: 'msg ' + role, textContent: text });
    if (links.length) {
      const row = Object.assign(document.createElement('div'), { className: 'msg-links' });
      links.forEach(([label, href]) => row.appendChild(Object.assign(document.createElement('a'), { className: 'btn sm primary', href, textContent: label })));
      el.appendChild(row);
    }
    log.appendChild(el); log.scrollTop = log.scrollHeight; return el;
  };
  const remember = (role, content, links) => { history.push({ role, content, links }); history = history.slice(-20); try { sessionStorage.setItem('edu_chat', JSON.stringify(history)); } catch {} };
  function intro() {
    log.innerHTML = '';
    bubble('assistant', 'Сайн уу! Сайтыг яаж ашиглахыг асуугаарай.');
    history.forEach((m) => bubble(m.role, m.content, m.links));
    $('#chat-hints').innerHTML = ['Хичээлээ яаж үзэх вэ?', 'Материал яаж авах вэ?', 'Шалгалт яаж өгөх вэ?', 'XP гэж юу вэ?'].map((h) => `<button type="button" class="chip">${h}</button>`).join('');
  }

  /* ---------- Бэлэн хариултууд: [таних үг, хариулт, холбоос]. Дээрээс нь эхэлж шалгана ---------- */
  const HELP = [
    [/нууц ?үг.*(март|сэрг|солих)|(март|сэрг).*нууц/, 'Нууц үг сэргээх хэсэг одоогоор алга. info@edumarket.mn хаягаар админд хандаарай.', [['Холбоо барих', 'about.html']]],
    [/админ/, 'Админ хэсэг зөвхөн админ эрхтэй хүнд нээгддэг. Эрх хэрэгтэй бол сайтын эзэнд хандаарай.', [['Холбоо барих', 'about.html']]],
    [/бүртг|нэвтр|гарах|аккаунт|account/, 'Баруун дээд буланд “Нэвтрэх” дарна. Шинэ бол “Шинээр бүртгүүлэх”-ийг сонгоод нэр, и-мэйл, нууц үгээ бичнэ. Гарах товч нь “Миний булан”-д бий.', [['Миний булан', 'account.html']]],
    [/материал.*(оруул|нэм|байршуул|зарах)|(оруул|байршуул).*материал|багш/, 'Багшаар бүртгүүлээд “Миний булан” > “Материал оруулах” хэсэгт гарчиг, үнэ, файлаа оруулна. Админ баталсны дараа нийтлэгдэнэ.', [['Материал оруулах', 'account.html#upload']]],
    [/төлбөр|төлөх|qpay|данс|захиалга|шалгаж байна/, 'Сагсандаа “Захиалга өгөх” дараад дансаар шилжүүлнэ. Админ төлбөрийг баталгаажуулмагц материал татах боломжтой болно. Төлөвөө “Миний булан” > “Захиалга” дээрээс харна.', [['Сагс', 'cart.html'], ['Захиалга', 'account.html#orders']]],
    [/татах|татаж|татна|авсан/, 'Үнэгүй материал дээр “Татах” дарна. Төлбөртэй бол эхлээд захиалж, төлбөр баталгаажсаны дараа “Миний булан” > “Миний материал”-аас татна.', [['Миний материал', 'account.html#library']]],
    [/хадгал|зүрх|дуртай/, 'Материалын карт дээрх зүрхийг дарахад хадгалагдана. “Миний булан” > “Хадгалсан” дээрээс олно.', [['Хадгалсан', 'account.html#fav']]],
    [/сагс|худалда|материал|ном|авах|ppt|pdf/, '“Материалууд” хуудсанд хичээл, төрөл, ангиар шүүнэ. Төлбөртэйг “Сагслах”, үнэгүйг “Татах” дарж авна.', [['Материалууд', 'materials.html'], ['Сагс', 'cart.html']]],
    [/шалгалт|тест|түгжээ|цоож|дүн|одтой|од авах/, 'Хичээл дотор 3 шаттай: 1) Үзэх, 2) Бодлого, 3) Шалгалт. “Үзэх” хэсгийг дуустал нь үзэхэд шалгалтын цоож тайлагдана. 75%-иас дээш авбал хичээл дууссанд тооцно.', [['Хичээлүүд', 'lessons.html'], ['Миний ахиц', 'account.html#progress']]],
    [/xp|түвшин|сорил|дараалсан|оноо/, '“Өдрийн сорил” нүүр хуудсанд өдөрт нэг гарна. Зөв хариулбал 20 XP авна. Шалгалт, тоглоомын оноо ч XP болно. 200 XP тутамд түвшин ахина.', [['Өдрийн сорил', 'index.html#daily']]],
    [/тоглоом|тоглох|хос ол|хурдан хариулт/, '“Тоглоом” хуудсанд “Хурдан хариулт” (60 секунд, 3 амь) ба “Хос ол” гэсэн хоёр тоглоом бий.', [['Тоглоом', 'games.html']]],
    [/видео|бичлэг|youtube/, '“Видео хичээл” хуудсанд хичээлээр нь шүүгээд, карт дээр дарж үзнэ.', [['Видео хичээл', 'videos.html']]],
    [/хай|олох|олдох/, 'Дээд цэсний томруулдаг шилийг дарахад (эсвэл Ctrl+K) хичээл, материал, видеог зэрэг хайна.', []],
    [/харанхуй|гэрэл|өнгө|dark|горим/, 'Дээд цэсний саран дүрсийг дарж гэрэл, харанхуй горимыг солино.', []],
    [/холбоо|утас|хаяг|и-?мэйл|санал|гомдол/, 'info@edumarket.mn, +976 7700-0000. “Бидний тухай” хуудаснаас зурвас илгээж болно.', [['Холбоо барих', 'about.html']]],
    [/зар|мэдээ|урамшуул/, 'Шинэ зар, урамшуулал “Зар, мэдээлэл” хуудсанд гарна.', [['Зар, мэдээлэл', 'news.html']]],
    [/хичээл|сурах|үзэх|эхлэх|бодлого/, '“Хичээлүүд” хуудаснаас сэдвээ сонгоно. Эхлээд тайлбарыг “Дараах” дарж үзээд, бодлого бодож, дараа нь шалгалт өгнө.', [['Хичээлүүд', 'lessons.html']]],
    [/сайн (уу|байна)|hello|^hi/, 'Сайн байна уу! Хичээл үзэх, материал авах, тоглоом тоглох талаар асуугаарай.', []],
    [/баярла|рахмат/, 'Зүгээр дээ. Амжилт хүсье!', []],
  ];
  const NO_SOLVE = 'Би бодлого, даалгавар боддоггүй. Сайтыг яаж ашиглахад тусална. Сэдвээ хичээлээс нь үзээрэй.';
  function localAnswer(text) {
    const t = text.toLowerCase().replace(/\s+/g, ' ').trim();
    const asksHow = /хаана|яаж|хэрхэн|хэсэг/.test(t);
    if ((/\d\s*[-+*/^=]\s*\d|[xх][²^=]|=\s*0/.test(t) || /бодоод|бодож|бодчих|бодоорой|шийдийг|хариуг нь/.test(t)) && !asksHow)
      return { text: NO_SOLVE, links: [['Хичээлүүд', 'lessons.html']] };
    /* Хичээл эсвэл ангиллын нэр дурдвал шууд холбоос өгнө */
    const lesson = LESSONS.find((l) => [l.title, ...l.topics].some((n) => n.length > 3 && t.includes(n.toLowerCase())));
    if (lesson) return { text: `“${lesson.title}” хичээлийг эндээс нээнэ. Үзэх, бодлого, шалгалт гэсэн дарааллаар явна.`, links: [['Хичээлийг нээх', `lesson.html?id=${lesson.id}`]] };
    const s = SUBJECTS.find((x) => t.includes(short(x).toLowerCase().slice(0, 5)));
    if (s) {
      const page = /видео/.test(t) ? 'videos' : /материал|ном/.test(t) ? 'materials' : 'lessons';
      return { text: `${short(s)} хичээлийн хэсэг эндээс нээгдэнэ.`, links: [[`${short(s)} нээх`, `${page}.html?subject=${s.id}`]] };
    }
    const hit = HELP.find(([re]) => re.test(t));
    if (hit) return { text: hit[1], links: hit[2] };
    return { text: 'Үүнийг ойлгосонгүй. Би сайтын талаар хариулна: хичээл үзэх, шалгалт өгөх, материал авах, төлбөр, тоглоом, XP.', links: [] };
  }

  async function ask(text) {
    text = text.trim();
    if (!text) return;
    bubble('user', text); remember('user', text);
    const wait = bubble('assistant typing', '● ● ●');
    let answer, links = [], keep = true;
    try {
      if (useAI && me()) {
        const context = LESSONS.map((l) => `${l.title} (lesson.html?id=${l.id})`).join('; ');
        answer = (await api.call('/functions/v1/ai-chat', { method: 'POST', body: { messages: history.slice(-10), context } })).reply;
      } else {
        await new Promise((r) => setTimeout(r, 350));
        ({ text: answer, links } = localAnswer(text));
      }
    } catch (e) { answer = `Хариулж чадсангүй: ${e.message}`; keep = false; }
    wait.remove(); bubble('assistant', answer, links);
    if (keep) remember('assistant', answer, links); else history.pop();
  }

  const toggle = (open) => { panel.hidden = !open; $('#chat-fab').setAttribute('aria-expanded', open); if (open) { log.scrollTop = log.scrollHeight; $('#chat-input').focus(); } };
  $('#chat-fab').onclick = () => toggle(panel.hidden);
  $('#chat-close').onclick = () => toggle(false);
  $('#chat-clear').onclick = () => { history = []; sessionStorage.removeItem('edu_chat'); intro(); };
  panel.onkeydown = (e) => { if (e.key === 'Escape') toggle(false); };
  let busy = false;
  const send = async (text) => { if (busy) return; busy = true; $('#chat-input').value = ''; await ask(text); busy = false; };
  $('#chat-form').onsubmit = (e) => { e.preventDefault(); send($('#chat-input').value); };
  $('#chat-hints').onclick = (e) => { const b = e.target.closest('button'); if (b) send(b.textContent); };
  intro();
})();
