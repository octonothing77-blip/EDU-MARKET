/* ============================================================
   EduMarket – demo өгөгдөл. Агуулгаа энд нэмж / засна.
   ============================================================ */

const SUBJECTS = [
  { id: 'math',    name: 'Математик',               icon: '➗', color: '#6366f1', desc: 'Алгебр, геометр, функц, магадлал, статистик.' },
  { id: 'it',      name: 'Мэдээллийн технологи (IT)', icon: '💻', color: '#0ea5e9', desc: 'Програмчлал, мэдээллийн сан, сүлжээ, дижитал чадвар.' },
  { id: 'physics', name: 'Физик',                   icon: '⚛️', color: '#3b82f6', desc: 'Механик, дулаан, цахилгаан, оптик, атомын физик.' },
  { id: 'chem',    name: 'Хими',                    icon: '🧪', color: '#8b5cf6', desc: 'Бодис, урвал, органик ба органик бус хими.' },
  { id: 'bio',     name: 'Биологи',                 icon: '🧬', color: '#10b981', desc: 'Эс, организм, удамшил, хүн ба амьтны биологи.' },
  { id: 'geo',     name: 'Газарзүй',                icon: '🌍', color: '#06b6d4', desc: 'Байгаль, хүн ам, эдийн засгийн газарзүй.' },
  { id: 'eco',     name: 'Экологи',                 icon: '🌿', color: '#22c55e', desc: 'Экосистем, орчны бохирдол, тогтвортой хөгжил.' },
  { id: 'science', name: 'Байгалийн ухаан',         icon: '🔬', color: '#f59e0b', desc: 'Бага, дунд ангийн нэгдсэн байгалийн ухаан.' },
];

const MATERIAL_TYPES = [
  'PDF ном', 'Ажлын хуудас', 'Тарааж өгөх материал', 'PPT хичээл',
  'Бие даалтын материал', 'Шалгалтын материал', 'Дасгал ажлын багц',
];

const LESSONS = [
  { id: 'l1',  subject: 'math',    title: 'Тэгшитгэл, тэнцэтгэл биш', grade: '8',  desc: 'Шугаман ба квадрат тэгшитгэл бодох арга.', topics: ['Шугаман тэгшитгэл', 'Квадрат тэгшитгэл', 'Тэнцэтгэл биш'] },
  { id: 'l2',  subject: 'math',    title: 'Гурвалжны геометр',        grade: '9',  desc: 'Гурвалжны шинж чанар, тэнцүү байдал, төсөөтэй байдал.', topics: ['Пифагорын теорем', 'Төсөөтэй байдал', 'Талбай'] },
  { id: 'l3',  subject: 'math',    title: 'Функц ба график',          grade: '10', desc: 'Функцийн ойлголт, график байгуулалт.', topics: ['Шугаман функц', 'Квадрат функц', 'Графикийн хувиргалт'] },
  { id: 'l4',  subject: 'it',      title: 'Програмчлалын үндэс (Python)', grade: '9', desc: 'Хувьсагч, нөхцөл, давталт, функц.', topics: ['Хувьсагч', 'if / else', 'for, while давталт', 'Функц'] },
  { id: 'l5',  subject: 'it',      title: 'Мэдээллийн сангийн үндэс', grade: '11', desc: 'Хүснэгт, түлхүүр, энгийн SQL асуулга.', topics: ['Хүснэгт', 'SELECT', 'Холбоос'] },
  { id: 'l6',  subject: 'it',      title: 'Компьютерийн сүлжээ',      grade: '10', desc: 'Интернет, IP хаяг, протокол.', topics: ['IP хаяг', 'DNS', 'HTTP'] },
  { id: 'l7',  subject: 'physics', title: 'Механик хөдөлгөөн',        grade: '9',  desc: 'Хурд, хурдатгал, Ньютоны хуулиуд.', topics: ['Шулуун хөдөлгөөн', 'Ньютоны хуулиуд', 'Үрэлт'] },
  { id: 'l8',  subject: 'physics', title: 'Цахилгаан гүйдэл',         grade: '10', desc: 'Хэлхээ, Омын хууль, чадал.', topics: ['Омын хууль', 'Цуваа ба зэрэгцээ', 'Чадал'] },
  { id: 'l9',  subject: 'chem',    title: 'Үелэх систем',             grade: '8',  desc: 'Элементүүдийн үелэх хууль.', topics: ['Атомын бүтэц', 'Үелэх хууль', 'Металл, металл бус'] },
  { id: 'l10', subject: 'chem',    title: 'Хүчил, суурь, давс',       grade: '9',  desc: 'Хүчил суурийн урвал, pH.', topics: ['Хүчил', 'Суурь', 'Саармагжих урвал'] },
  { id: 'l11', subject: 'bio',     title: 'Эсийн бүтэц',              grade: '8',  desc: 'Эсийн органеллууд ба үүрэг.', topics: ['Эсийн онол', 'Органеллууд', 'Эсийн хуваагдал'] },
  { id: 'l12', subject: 'bio',     title: 'Удамшлын үндэс',           grade: '11', desc: 'Мендельийн хууль, ДНХ.', topics: ['Мендельийн хууль', 'ДНХ', 'Мутаци'] },
  { id: 'l13', subject: 'geo',     title: 'Монгол орны байгаль',      grade: '8',  desc: 'Нутаг дэвсгэр, уур амьсгал, байгалийн бүс.', topics: ['Тогтоц', 'Уур амьсгал', 'Байгалийн бүс'] },
  { id: 'l14', subject: 'eco',     title: 'Экосистем',                grade: '9',  desc: 'Хүнсний гинж, энергийн урсгал.', topics: ['Хүнсний гинж', 'Энергийн урсгал', 'Тэнцвэр'] },
  { id: 'l15', subject: 'science', title: 'Ус ба агаар',              grade: '5',  desc: 'Усны эргэлт, агаарын шинж чанар.', topics: ['Усны эргэлт', 'Агаарын найрлага', 'Цаг агаар'] },
];

const MATERIALS = [
  { id: 'm1',  title: 'Математик 8-р анги: тэгшитгэлийн бодлогын цуглуулга', subject: 'math',    type: 'PDF ном',              grade: '8',  author: 'Б. Түвшин',   price: 12000, rating: 4.8, sold: 140, featured: true,  isNew: false },
  { id: 'm2',  title: 'Геометрийн ажлын хуудас (гурвалжин)',                  subject: 'math',    type: 'Ажлын хуудас',         grade: '9',  author: 'Д. Сарнай',   price: 5000,  rating: 4.5, sold: 88,  featured: false, isNew: true },
  { id: 'm3',  title: 'Функцийн график – PPT хичээл',                         subject: 'math',    type: 'PPT хичээл',           grade: '10', author: 'Б. Түвшин',   price: 9000,  rating: 4.7, sold: 61,  featured: false, isNew: true },
  { id: 'm4',  title: 'Python эхлэгчдэд: 40 дасгал',                          subject: 'it',      type: 'Дасгал ажлын багц',    grade: '9',  author: 'Э. Гантулга', price: 15000, rating: 4.9, sold: 175, featured: true,  isNew: true },
  { id: 'm5',  title: 'SQL асуулгын гарын авлага',                            subject: 'it',      type: 'PDF ном',              grade: '11', author: 'Э. Гантулга', price: 10000, rating: 4.6, sold: 52,  featured: false, isNew: false },
  { id: 'm6',  title: 'Компьютерийн сүлжээ – шалгалтын материал',             subject: 'it',      type: 'Шалгалтын материал',   grade: '10', author: 'Н. Анхбаяр',  price: 0,     rating: 4.3, sold: 230, featured: false, isNew: false },
  { id: 'm7',  title: 'Физикийн 9-р ангийн бодлогын цуглуулга',               subject: 'physics', type: 'PDF ном',              grade: '9',  author: 'Б. Эрдэнэ',   price: 15000, rating: 4.8, sold: 128, featured: true,  isNew: false },
  { id: 'm8',  title: 'Цахилгаан хэлхээний ажлын хуудас',                     subject: 'physics', type: 'Ажлын хуудас',         grade: '10', author: 'Д. Саруул',   price: 6000,  rating: 4.5, sold: 76,  featured: false, isNew: false },
  { id: 'm9',  title: 'Үелэх систем – PPT хичээл',                            subject: 'chem',    type: 'PPT хичээл',           grade: '8',  author: 'Н. Оюун',     price: 12000, rating: 4.9, sold: 95,  featured: true,  isNew: false },
  { id: 'm10', title: 'Хүчил, суурийн лабораторийн заавар',                   subject: 'chem',    type: 'Тарааж өгөх материал', grade: '9',  author: 'Н. Оюун',     price: 0,     rating: 4.3, sold: 210, featured: false, isNew: false },
  { id: 'm11', title: 'Эсийн бүтэц – зурагт гарын авлага',                    subject: 'bio',     type: 'PDF ном',              grade: '8',  author: 'Ц. Номин',    price: 9000,  rating: 4.7, sold: 64,  featured: false, isNew: true },
  { id: 'm12', title: 'Монгол орны байгалийн бүсүүд',                         subject: 'geo',     type: 'PPT хичээл',           grade: '8',  author: 'Ж. Тэмүүлэн', price: 7000,  rating: 4.4, sold: 41,  featured: false, isNew: false },
  { id: 'm13', title: 'Экосистем – шалгалтын материал',                       subject: 'eco',     type: 'Шалгалтын материал',   grade: '9',  author: 'А. Болормаа', price: 5000,  rating: 4.5, sold: 52,  featured: false, isNew: true },
  { id: 'm14', title: 'Усны эргэлт – тарааж өгөх материал',                   subject: 'science', type: 'Тарааж өгөх материал', grade: '5',  author: 'Г. Мөнхзул',  price: 0,     rating: 4.8, sold: 302, featured: false, isNew: false },
];

// yt = YouTube video ID. Demo ID тул Админ/энд өөрийн видеоны ID-гаар солино.
const VIDEOS = [
  { id: 'v1', title: 'Квадрат тэгшитгэл хэрхэн бодох вэ?', subject: 'math',    teacher: 'Б. Түвшин',   duration: '16:20', views: 2140, yt: 'ZM8ECpBuQYE', featured: true,  desc: 'Дискриминант ашиглан квадрат тэгшитгэл бодох алхмууд.' },
  { id: 'v2', title: 'Пифагорын теорем',                   subject: 'math',    teacher: 'Д. Сарнай',   duration: '12:05', views: 1320, yt: 'HsLiTOhpd6g', featured: false, desc: 'Теоремын батлагаа болон бодлогын жишээнүүд.' },
  { id: 'v3', title: 'Python: эхний програм',              subject: 'it',      teacher: 'Э. Гантулга', duration: '20:45', views: 3050, yt: '0RRVV4Diomg', featured: true,  desc: 'Python суулгаж, эхний програмаа бичнэ.' },
  { id: 'v4', title: 'Давталт ба функц',                   subject: 'it',      teacher: 'Э. Гантулга', duration: '18:10', views: 1980, yt: 'ANi709MYnWg', featured: false, desc: 'for, while давталт болон функц зарлах.' },
  { id: 'v5', title: 'Ньютоны гурван хууль',               subject: 'physics', teacher: 'Б. Эрдэнэ',   duration: '18:24', views: 1240, yt: 'f-ldPgEfAHI', featured: true,  desc: 'Ньютоны хуулиудыг өдөр тутмын жишээгээр тайлбарлана.' },
  { id: 'v6', title: 'Омын хууль',                         subject: 'physics', teacher: 'Д. Саруул',   duration: '14:10', views: 860,  yt: 'o_-6JXLYS-k', featured: false, desc: 'Хүчдэл, гүйдэл, эсэргүүцлийн хамаарал.' },
  { id: 'v7', title: 'Үелэх систем хэрхэн зохион байгуулагдсан бэ?', subject: 'chem', teacher: 'Н. Оюун', duration: '22:05', views: 1980, yt: '3gS1_V4Zv7I', featured: true, desc: 'Бүлэг, үе, шинж чанарын хуулиуд.' },
  { id: 'v8', title: 'Эсийн хуваагдал',                    subject: 'bio',     teacher: 'Ц. Номин',    duration: '20:15', views: 1510, yt: '3b0uV2R5hVk', featured: false, desc: 'Митоз ба мейозын үе шатууд.' },
  { id: 'v9', title: 'Хүнсний гинж ба экосистем',          subject: 'eco',     teacher: 'А. Болормаа', duration: '12:20', views: 670,  yt: '',            featured: false, desc: 'Энергийн урсгал, продуцент, консументууд.' },
];

const NEWS = [
  { id: 'n1', type: 'Шинэ материал',   date: '2026-11-25', title: 'Математик, IT-ийн шинэ материалууд нэмэгдлээ', text: 'Python-ын 40 дасгал, тэгшитгэлийн бодлогын цуглуулга зэрэг шинэ материалууд орлоо. Материал хэсгээс үзээрэй.' },
  { id: 'n2', type: 'Урамшуулал',      date: '2026-11-20', title: 'Өвлийн урамшуулал: PPT хичээлүүд хөнгөлөлттэй', text: 'Энэ сарын турш PPT хичээлүүдийг хөнгөлөлттэй үнээр санал болгож байна.' },
  { id: 'n3', type: 'Шинэ видео',      date: '2026-11-15', title: 'IT хичээлийн шинэ видеонууд', text: 'Python-ын эхлэгчдэд зориулсан видео хичээлүүд нэмэгдлээ.' },
  { id: 'n4', type: 'Сургалтын зар',   date: '2026-11-10', title: 'Багш нарт зориулсан нээлттэй сургалт', text: 'Дижитал материал ашиглан хичээл заах арга зүйн сургалт ирэх сард болно.' },
  { id: 'n5', type: 'Платформын мэдээ', date: '2026-11-01', title: 'Сайтын шинэчлэл', text: 'Хичээл, видео хэсгүүд тусдаа хуудастай болж, ангиллаар хайх боломжтой боллоо.' },
];
