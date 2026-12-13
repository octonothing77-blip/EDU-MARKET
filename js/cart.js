/* Сагс ба захиалга (төлбөр нь туршилтын) */
$('#app').innerHTML = pageHead('Сагс', 'Сонгосон материалаа шалгаад захиалгаа баталгаажуулна.') + '<div class="wrap" style="margin-top:28px" id="out"></div>';
function render() {
  const items = cart().map(material), total = items.reduce((n, m) => n + m.price, 0);
  $('#out').innerHTML = !items.length ? empty('Сагс хоосон байна.', ['Материал үзэх', 'materials.html']) : `<div class="two">
    <div class="list">${items.map((m) => `<div class="item"><span class="ico" style="--c:${subj(m.subject).color}">${subjIcon(subj(m.subject), 20)}</span><div class="grow"><b>${esc(m.title)}</b><p class="small muted">${esc(m.type)}</p></div><b>${money(m.price)}</b><button class="icon-btn" data-remove="${m.id}" aria-label="Хасах">${icon('close', 18)}</button></div>`).join('')}</div>
    <div class="card pad stack"><div class="row between"><h3>Нийт дүн</h3><span class="price">${money(total)}</span></div><button class="btn primary" id="pay">Захиалга өгөх</button></div>
  </div>`;
  $$('[data-remove]').forEach((b) => (b.onclick = () => { save('cart', cart().filter((id) => id !== b.dataset.remove)); refresh(); }));
  if ($('#pay')) $('#pay').onclick = () => (me() ? checkout() : openAuth('login', checkout));
}
function checkout() {
  const items = cart().map(material), total = items.reduce((n, m) => n + m.price, 0);
  if (!items.length) return;
  const d = openModal('Захиалга өгөх', `<form class="stack">
    <p>${items.length} материал, нийт <b>${money(total)}</b></p>
    <label class="opt"><input type="radio" name="method" value="Дансаар" checked>Дансаар шилжүүлэх</label>
    <label class="opt"><input type="radio" name="method" value="QPay">QPay (админтай холбогдоно)</label>
    <p class="note">${esc(CONFIG.paymentInfo)}</p>
    <p class="small muted">Админ төлбөрийг баталгаажуулмагц материал татах боломжтой болно.${ONLINE ? '' : ' Туршилтын горимд бодит мөнгө бүү шилжүүлээрэй.'}</p>
    <button class="btn primary">Захиалга илгээх</button></form>`);
  $('form', d).onsubmit = async (e) => {
    e.preventDefault();
    $('button.primary', d).disabled = true;
    try {
      await api.rpc('place_order', { p_items: items.map((m) => m.id), p_method: new FormData(e.target).get('method') });
      save('cart', []); closeModal(); location.href = 'account.html#orders';
    } catch (err) { $('button.primary', d).disabled = false; toast(err.message); }
  };
}
render();
