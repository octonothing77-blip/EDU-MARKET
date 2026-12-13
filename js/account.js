/* Миний булан: миний материал, хадгалсан, захиалга, ахиц, материал оруулах */
const TABS = [['library', 'Миний материал'], ['fav', 'Хадгалсан'], ['orders', 'Захиалга'], ['progress', 'Ахиц'], ['upload', 'Материал оруулах']];
const tabNow = () => (TABS.some(([k]) => k === location.hash.slice(1)) ? location.hash.slice(1) : 'library');
const user = me();
const STATUS = { pending: 'Хүлээгдэж байна', paid: 'Төлөгдсөн', cancelled: 'Цуцлагдсан' };

if (!user) {
  $('#app').innerHTML = pageHead('Миний булан', 'Авсан материал, захиалга, тестийн дүнгээ харахын тулд нэвтэрнэ үү.') +
    '<div class="wrap section"><div class="row"><button class="btn primary" data-action="login">Нэвтрэх</button><button class="btn" id="reg">Бүртгүүлэх</button></div></div>';
  $('#reg').onclick = () => openAuth('register');
} else {
  $('#app').innerHTML = pageHead(`Сайн байна уу, ${esc(user.name)}`, `${esc(user.email)}, ${user.role === 'admin' ? 'админ' : user.role === 'teacher' ? 'багш' : 'сурагч, оюутан'}`) +
    '<div class="wrap" style="margin-top:28px"><div class="row between" style="margin-bottom:22px"><div class="chips" id="tabs"></div><button class="btn ghost sm" data-action="logout">Гарах</button></div><div id="out"></div></div>';

  window.render = () => {
    const tab = tabNow(), d = myData();
    $('#tabs').innerHTML = TABS.map(([k, t]) => `<a class="chip ${tab === k ? 'on' : ''}" href="#${k}">${t}</a>`).join('');
    const cards = (ids, msg) => (ids.filter(material).length ? grid(ids.filter(material).map((id) => materialCard(material(id)))) : empty(msg, ['Материал үзэх', 'materials.html']));
    const out = $('#out');
    if (tab === 'library') out.innerHTML = cards(d.owned, 'Та хараахан материал аваагүй байна.');
    if (tab === 'fav') out.innerHTML = cards(d.fav, 'Зүрхэн дээр дарсан материал энд харагдана.');
    if (tab === 'orders') out.innerHTML = d.orders.length ? `<p class="note" style="margin-bottom:14px">${esc(CONFIG.paymentInfo)}</p><div class="list">${d.orders.map((o) => `<div class="item"><div class="grow"><b>№ ${esc(String(o.id).slice(-8))}, ${esc(o.created_at.slice(0, 10))}</b> <span class="tag">${STATUS[o.status]}</span><p class="small muted">${o.items.map((i) => esc(material(i.material_id)?.title || 'Устгасан материал')).join('; ')}</p></div><b>${money(o.total)}</b></div>`).join('')}</div>` : empty('Захиалга алга.', ['Материал үзэх', 'materials.html']);
    if (tab === 'progress') {
      const xpBox = levelCard();
      const passed = LESSONS.filter((l) => d.quiz[l.id] >= 75).length;
      out.innerHTML = `${xpBox}<div class="card pad stack" style="margin-bottom:18px"><h3>${LESSONS.length} хичээлээс ${passed}-г амжилттай дуусгасан</h3><div class="bar-track"><i style="width:${(passed / LESSONS.length) * 100}%"></i></div><p class="small muted">Тестэд 75% ба түүнээс дээш авбал дууссанд тооцно.</p></div>${grid(LESSONS.map(lessonCard))}`;
    }
    if (tab === 'upload') renderUpload(out);
  };

  function renderUpload(out) {
    if (!['teacher', 'admin'].includes(user.role)) {
      out.innerHTML = '<div class="empty">Материал оруулах эрх багшид нээлттэй.<br><button class="btn primary sm" id="be-teacher">Би багш</button></div>';
      $('#be-teacher').onclick = async () => { await api.rpc('become_teacher'); location.reload(); };
      return;
    }
    const mine = DB.all.filter((m) => m.owner === user.id);
    const opts = (a) => a.map(([v, t]) => `<option value="${esc(v)}">${esc(t)}</option>`).join('');
    out.innerHTML = `<div class="two"><form class="card pad stack" id="up">
      <label class="field">Гарчиг<input class="input" name="title" required maxlength="120"></label>
      <label class="field">Хичээл<select class="input" name="subject">${opts(SUBJECTS.map((s) => [s.id, short(s)]))}</select></label>
      <label class="field">Төрөл<select class="input" name="type">${opts(MATERIAL_TYPES.map((t) => [t, t]))}</select></label>
      <div class="row" style="flex-wrap:nowrap"><label class="field grow">Анги<input class="input" type="number" name="grade" min="1" max="12" value="9" required></label><label class="field grow">Үнэ (₮)<input class="input" type="number" name="price" min="0" step="500" value="0" required></label></div>
      <label class="field">Тайлбар<textarea class="input" name="desc" maxlength="600"></textarea></label>
      <label class="field">Файл (10 MB хүртэл)<input class="input" type="file" name="file" required></label>
      <button class="btn primary">Материал нэмэх</button>
      <p class="note">${ONLINE ? 'Админ баталсны дараа бүх хэрэглэгчид харагдана.' : 'Туршилтын горим: материал зөвхөн энэ browser дээр хадгалагдана.'}</p></form>
      <div class="list">${mine.map((m) => `<div class="item"><div class="grow"><b>${esc(m.title)}</b><p class="small muted">${money(m.price)}, ${m.status === 'approved' ? 'нийтлэгдсэн' : 'хянагдаж байна'}</p></div><button class="btn sm ghost" data-del="${m.id}">Устгах</button></div>`).join('') || '<p class="item muted">Таны оруулсан материал энд харагдана.</p>'}</div></div>`;
    $('#up').onsubmit = async (e) => {
      e.preventDefault();
      const f = Object.fromEntries(new FormData(e.target)), file = f.file;
      if (file.size > 10 * 1024 * 1024) return toast('Файл 10 MB-аас их байна. Жижиг файл сонгоно уу.');
      const button = $('button.primary', e.target);
      button.disabled = true;
      try {
        await addFileMaterial({ title: f.title.trim(), subject_id: f.subject, type: f.type, grade: String(+f.grade), price: Math.max(0, Math.round(+f.price)), description: f.desc.trim(), author: user.name, owner_id: user.id, rating: 0, sold: 0, featured: false, is_new: true, status: user.role === 'admin' ? 'approved' : 'pending' }, file);
        await loadContent();
        toast(user.role === 'admin' ? 'Материал нэмэгдлээ' : 'Илгээлээ. Админ баталсны дараа нийтлэгдэнэ.'); refresh();
      } catch (err) { button.disabled = false; toast(err.message); }
    };
    $$('[data-del]').forEach((b) => (b.onclick = async () => {
      if (!confirm('Энэ материалыг устгах уу?')) return;
      try { await deleteMaterial(material(b.dataset.del)); await loadContent(); toast('Устгалаа'); refresh(); }
      catch (err) { toast(err.message); }
    }));
  }
  window.addEventListener('hashchange', window.render);
  window.render();
}
