/* Бидний тухай + холбоо барих */
$('#app').innerHTML = pageHead('Бидний тухай', 'EduMarket бол математик, мэдээллийн технологи, байгалийн ухааны хичээлийн материал, видеог нэг дороос олж авах боловсролын платформ.') + `
<div class="wrap section" style="margin-top:36px"><div class="two">
  <div class="stack">
    <div class="list">${[['Чанартай агуулга', 'Туршлагатай багш нарын бэлтгэсэн, хөтөлбөрт нийцсэн материал.'], ['Хурдан, хялбар', 'Хайж, сагслаад, хэдхэн товшилтоор татна.'], ['Видео, тест', 'Хичээлээ видеогоор үзэж, тестээр бататгана.'], ['Бүх түвшинд', 'Сурагч, оюутан, багш, сургалтын байгууллагад.']].map(([t, x]) => `<div class="item"><div><h3>${t}</h3><p class="muted small">${x}</p></div></div>`).join('')}</div>
    <p class="muted">info@edumarket.mn, +976 7700-0000, Улаанбаатар хот</p>
  </div>
  <form class="card pad stack" id="contact">
    <h2>Холбоо барих</h2>
    <label class="field">Нэр<input class="input" name="name" required></label>
    <label class="field">Зурвас<textarea class="input" name="text" required></textarea></label>
    ${ONLINE
      ? '<label class="field">Утас эсвэл и-мэйл<input class="input" name="contact" required></label><button class="btn primary">Илгээх</button>'
      : '<button class="btn primary">И-мэйлээр илгээх</button><p class="small muted">Таны и-мэйл програм бэлэн бичсэн захидалтай нээгдэнэ.</p>'}
  </form>
</div></div>`;
$('#contact').onsubmit = async (e) => {
  e.preventDefault();
  const f = new FormData(e.target);
  if (ONLINE) {
    await api.insert('messages', { name: f.get('name'), contact: f.get('contact'), body: f.get('text') });
    e.target.reset();
    return toast('Зурвас илгээгдлээ');
  }
  location.href = `mailto:info@edumarket.mn?subject=${encodeURIComponent('EduMarket: ' + f.get('name'))}&body=${encodeURIComponent(f.get('text'))}`;
};
