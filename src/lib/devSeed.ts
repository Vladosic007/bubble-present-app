// Полный каталог напитков bubble present (по стенду, 2026-11).
// Используется и как dev-fallback (NODE_ENV==='development' при пустом API),
// и как ЕДИНЫЙ ИСТОЧНИК для генерации боевого бэкфилла (scripts/gen-drinks-backfill.mjs).

export type MenuDrink = {
  id: number;
  slug: string;
  name: string;
  category: string;
  subcategory?: string | null;
  price_pickup: number;      // цена M (в зале)
  price_delivery: number;    // цена M для доставки (сейчас = залу; сервисный сбор позже)
  price_l?: number | null;   // цена L; null = размера L нет (чай/кофе/какао/бабл-кофе)
  temp_type: string;         // hot_cold | cold_only | hot_only
  image: string;
  description?: string;
  badge?: 'new' | 'hit' | null;
  allow_juice?: boolean;
};

export type Story = { id: number; title: string; image?: string; gradient?: string; icon?: string };
export type ComboOfDay = { name: string; items: string; price: number; oldPrice: number; discount: number; image?: string };

// Категории меню (порядок = порядок чипсов). key — для ?cat=, label — на чипсе.
export const DEV_CATEGORIES = [
  { key: 'tea', label: 'Бабл-ти', category: 'Бабл милк ти' },
  { key: 'coffee', label: 'Бабл-кофе', category: 'Бабл кофе' },
  { key: 'lim', label: 'Лимонады', category: 'Бабл лим' },
  { key: 'matcha', label: 'Матча', category: 'Бабл матча' },
  { key: 'classic-tea', label: 'Чай', category: 'Чай' },
  { key: 'classic-coffee', label: 'Кофе', category: 'Кофе' },
  { key: 'cacao', label: 'Какао', category: 'Какао' },
];

// Подразделы внутри «Бабл-ти» (порядок секций на экране)
export const BABL_TI_SUBCATS = ['Молочные', 'Послаще', 'Покислее', 'С кислинкой'];

// Классика (чип «Классика» объединяет эти категории; порядок секций)
export const CLASSIC_CATS = ['Кофе', 'Чай', 'Какао'];

const M = 'Молочные', P = 'Послаще', K = 'Покислее', KK = 'С кислинкой';

export const DEV_DRINKS: MenuDrink[] = [
  // ——— БАБЛ-ТИ · Молочные ———
  { id: 1001, slug: 'thai-caraoke', name: 'Тайское караоке', category: 'Бабл милк ти', subcategory: M, price_pickup: 300, price_delivery: 300, price_l: 360, temp_type: 'hot_cold', image: '/images/caraoke1.jpg', description: 'Тайский чай с молоком и миндалём — мягкий, сливочный, с лёгкой пряностью.' },
  { id: 1002, slug: 'pomegranate-coconut', name: 'Гранат кокос', category: 'Бабл милк ти', subcategory: M, price_pickup: 330, price_delivery: 330, price_l: 390, temp_type: 'hot_cold', image: '/images/pomegranate1.jpg', badge: 'new', description: 'Молоко, кокос и гранат — тропическая сливочность с ягодной кислинкой.' },
  { id: 1003, slug: 'oreo', name: 'Орео', category: 'Бабл милк ти', subcategory: M, price_pickup: 330, price_delivery: 330, price_l: 390, temp_type: 'hot_cold', image: '/images/oreo1.jpg', badge: 'hit', description: 'Топлёное орео с солёной карамелью на молоке — как жидкое печенье.' },
  { id: 1004, slug: 'choco-straw', name: 'Чоко-клубника', category: 'Бабл милк ти', subcategory: M, price_pickup: 330, price_delivery: 330, price_l: 390, temp_type: 'hot_cold', image: '/images/choco-straw1.jpg', badge: 'new', description: 'Горячий шоколад и клубника на молоке — сладкая классика.' },
  { id: 1005, slug: 'nutella', name: 'Нутелла', category: 'Бабл милк ти', subcategory: M, price_pickup: 330, price_delivery: 330, price_l: 390, temp_type: 'hot_cold', image: '/images/nutella1.jpg', description: 'Нутелла, горячий шоколад и макадамия — густо, шоколадно, по-домашнему.' },
  { id: 1006, slug: 'taro', name: 'Таро: тень луны', category: 'Бабл милк ти', subcategory: M, price_pickup: 330, price_delivery: 330, price_l: 390, temp_type: 'hot_cold', image: '/images/taro1.jpg', badge: 'new', description: 'Таро с чёрной смородиной — бархатный вкус и загадочный цвет.' },
  { id: 1007, slug: 'milk-blueberry', name: 'Молочная черника', category: 'Бабл милк ти', subcategory: M, price_pickup: 320, price_delivery: 320, price_l: 380, temp_type: 'hot_cold', image: '/images/blueberry1.jpg', description: 'Молоко с черникой и клубникой — нежный ягодный милкшейк.' },
  { id: 1008, slug: 'bubble-milk', name: 'Бабл милк ти', category: 'Бабл милк ти', subcategory: M, price_pickup: 280, price_delivery: 280, price_l: 340, temp_type: 'hot_cold', image: '/images/bubble-milk1.jpg', description: 'Классика жанра: ассам с молоком и тапиокой.' },

  // ——— БАБЛ-ТИ · Послаще ———
  { id: 1009, slug: 'jasmine-straw', name: 'Жасминовая клубника', category: 'Бабл милк ти', subcategory: P, price_pickup: 310, price_delivery: 310, price_l: 370, temp_type: 'hot_cold', image: '/images/jasmine-straw1.jpg', badge: 'hit', description: 'Жасминовый чай с клубникой и лимоном — цветочно и сладко.' },
  { id: 1010, slug: 'rasp-cloud', name: 'Малиновое облако', category: 'Бабл милк ти', subcategory: P, price_pickup: 320, price_delivery: 320, price_l: 380, temp_type: 'hot_cold', image: '/images/rasp-cloud1.jpg', badge: 'hit', description: 'Жасмин, малина и фисташка под сырной шапкой — десерт в стакане.' },
  { id: 1011, slug: 'jasmine-rasp', name: 'Жасминовая малина', category: 'Бабл милк ти', subcategory: P, price_pickup: 310, price_delivery: 310, price_l: 370, temp_type: 'hot_cold', image: '/images/jasmine-rasp1.jpg', description: 'Жасминовый чай с малиной — простой и любимый.' },
  { id: 1012, slug: 'red-currant', name: 'Красный со смородиной', category: 'Бабл милк ти', subcategory: P, price_pickup: 310, price_delivery: 310, price_l: 370, temp_type: 'hot_cold', image: '/images/red-currant1.jpg', badge: 'new', description: 'Каркадэ с апельсином, смородиной и мятой — ярко и свежо.' },
  { id: 1013, slug: 'frost-blueberry', name: 'Морозная черника', category: 'Бабл милк ти', subcategory: P, price_pickup: 320, price_delivery: 320, price_l: 380, temp_type: 'hot_cold', image: '/images/frost-blueberry1.jpg', description: 'Жасмин, черника и лайм с мятой под сырной шапкой — прохладный микс.' },
  { id: 1014, slug: 'citrus', name: 'Цитрус', category: 'Бабл милк ти', subcategory: P, price_pickup: 300, price_delivery: 300, price_l: 360, temp_type: 'cold_only', image: '/images/citrus1.jpg', badge: 'new', description: 'Ассам с апельсином и блю кюрасао — цитрусовый заряд.' },

  // ——— БАБЛ-ТИ · Покислее ———
  { id: 1015, slug: 'passion-soda', name: 'Маракуйя с содовой', category: 'Бабл милк ти', subcategory: K, price_pickup: 310, price_delivery: 310, price_l: 370, temp_type: 'cold_only', image: '/images/passion-soda1.jpg', badge: 'hit', description: 'Жасмин, маракуйя и апельсин с содовой — бодрит и освежает.' },
  { id: 1016, slug: 'jasmine-lime', name: 'Жасминовый лайм', category: 'Бабл милк ти', subcategory: K, price_pickup: 310, price_delivery: 310, price_l: 370, temp_type: 'hot_cold', image: '/images/jasmine-lime1.jpg', description: 'Жасминовый чай с лимоном и лаймом — чистая свежесть.' },
  { id: 1017, slug: 'red-dragon', name: 'Рэд драгон', category: 'Бабл милк ти', subcategory: K, price_pickup: 310, price_delivery: 310, price_l: 370, temp_type: 'hot_cold', image: '/images/red-dragon1.jpg', badge: 'hit', description: 'Жасмин, маракуйя и клубника — тропический коктейль.' },
  { id: 1018, slug: 'tai-lung', name: 'Тай лун', category: 'Бабл милк ти', subcategory: K, price_pickup: 310, price_delivery: 310, price_l: 370, temp_type: 'hot_cold', image: '/images/tai-lung1.jpg', description: 'Жасмин, маракуйя и киви — кисло-сладкий баланс.' },

  // ——— БАБЛ-ТИ · С кислинкой ———
  { id: 1019, slug: 'sea-buckthorn', name: 'Облепиховая пряность', category: 'Бабл милк ти', subcategory: KK, price_pickup: 300, price_delivery: 300, price_l: 360, temp_type: 'hot_cold', image: '/images/sea-buckthorn1.jpg', description: 'Тайский чай с облепихой, корицей и апельсином — тёплая пряность.' },
  { id: 1020, slug: 'berry-mix', name: 'Ягодный микс', category: 'Бабл милк ти', subcategory: KK, price_pickup: 310, price_delivery: 310, price_l: 370, temp_type: 'hot_cold', image: '/images/berry-mix1.jpg', badge: 'new', description: 'Жасмин, киви, малина и клубника — ягодный фейерверк.' },
  { id: 1021, slug: 'velvet', name: 'Вельвет', category: 'Бабл милк ти', subcategory: KK, price_pickup: 310, price_delivery: 310, price_l: 370, temp_type: 'hot_cold', image: '/images/velvet1.jpg', description: 'Каркадэ с вишней и мятой — мягкая кислинка.' },
  { id: 1022, slug: 'jasmine-kiwi', name: 'Жасминовый киви', category: 'Бабл милк ти', subcategory: KK, price_pickup: 320, price_delivery: 320, price_l: 380, temp_type: 'hot_cold', image: '/images/jasmine-kiwi1.jpg', badge: 'hit', description: 'Жасминовый чай с киви и лаймом — зелёная свежесть.' },
  { id: 1023, slug: 'forest-berries', name: 'Лесной морс', category: 'Бабл милк ти', subcategory: KK, price_pickup: 310, price_delivery: 310, price_l: 370, temp_type: 'hot_cold', image: '/images/forest-berries1.jpg', description: 'Жасмин, малина, черника и ежевика — как лесной морс.' },
  { id: 1024, slug: 'thai-orange', name: 'Тайский с апельсином', category: 'Бабл милк ти', subcategory: KK, price_pickup: 320, price_delivery: 320, price_l: 380, temp_type: 'hot_cold', image: '/images/thai-orange1.jpg', badge: 'hit', description: 'Тайский чай с апельсином и лимоном — солнечный вкус.' },

  // ——— БАБЛ МАТЧА (L = +50) ———
  { id: 1025, slug: 'matcha-raspberry', name: 'Матча с малиной', category: 'Бабл матча', price_pickup: 330, price_delivery: 330, price_l: 380, temp_type: 'hot_cold', image: '/images/matcha-raspberry1.jpg', description: 'Японская матча с малиной на молоке — ярко и полезно.' },
  { id: 1026, slug: 'pink-sakura', name: 'Розовая сакура', category: 'Бабл матча', price_pickup: 330, price_delivery: 330, price_l: 380, temp_type: 'hot_cold', image: '/images/pink-sakura1.jpg', description: 'Матча с вишней на молоке — нежно, как цветение сакуры.' },
  { id: 1027, slug: 'matcha-pistachio', name: 'Матча с фисташкой', category: 'Бабл матча', price_pickup: 330, price_delivery: 330, price_l: 380, temp_type: 'hot_cold', image: '/images/matcha-pistachio1.jpg', badge: 'hit', description: 'Матча с карамелью и фисташкой — десертный баланс.' },

  // ——— БАБЛ ЛИМ (только холодный) ———
  { id: 1028, slug: 'mojito', name: 'Мохито', category: 'Бабл лим', price_pickup: 300, price_delivery: 300, price_l: 360, temp_type: 'cold_only', image: '/images/mojito1.jpg', description: 'Содовая, мята, лимон и лайм — классический тонизирующий мохито.' },
  { id: 1029, slug: 'caramel-rasp', name: 'Карамельная малина', category: 'Бабл лим', price_pickup: 300, price_delivery: 300, price_l: 360, temp_type: 'cold_only', image: '/images/caramel-rasp1.jpg', description: 'Содовая с сиропом малины и карамели — сладко и игристо.' },
  { id: 1030, slug: 'sorrel', name: 'Щавелевый', category: 'Бабл лим', price_pickup: 300, price_delivery: 300, price_l: 360, temp_type: 'cold_only', image: '/images/sorrel1.jpg', description: 'Содовая со щавелём и лимоном — неожиданно освежающе.' },
  { id: 1031, slug: 'raiesan', name: 'Райзан', category: 'Бабл лим', price_pickup: 300, price_delivery: 300, price_l: 360, temp_type: 'cold_only', image: '/images/raiesan1.jpg', description: 'Содовая с апельсином и гранатом — рубиновый лимонад.' },
  { id: 1032, slug: 'emerald-breeze', name: 'Изумрудный бриз', category: 'Бабл лим', price_pickup: 300, price_delivery: 300, price_l: 360, temp_type: 'cold_only', image: '/images/emerald-breeze1.jpg', description: 'Содовая, маракуйя, апельсин и блю кюрасао — изумрудная свежесть.' },
  { id: 1033, slug: 'banana-lim', name: 'Банановый', category: 'Бабл лим', price_pickup: 300, price_delivery: 300, price_l: 360, temp_type: 'cold_only', image: '/images/banana-lim1.jpg', description: 'Содовая с банановым сиропом — мягкий тропический лимонад.' },

  // ——— БАБЛ-КОФЕ (один размер, 500 мл) ———
  { id: 1034, slug: 'choco-banana', name: 'Чоко-банан', category: 'Бабл кофе', price_pickup: 380, price_delivery: 380, price_l: null, temp_type: 'hot_cold', image: '/images/choco-banana1.jpg', badge: 'new', description: 'Эспрессо с шоколадом и бананом — бодрящий десерт.' },
  { id: 1035, slug: 'cheesecake', name: 'Чизкейк', category: 'Бабл кофе', price_pickup: 380, price_delivery: 380, price_l: null, temp_type: 'hot_cold', image: '/images/cheesecake1.jpg', description: 'Эспрессо со вкусом чизкейка и фисташки — сливочно и мягко.' },
  { id: 1036, slug: 'exploding-caramel', name: 'Взрывная карамель', category: 'Бабл кофе', price_pickup: 380, price_delivery: 380, price_l: null, temp_type: 'hot_cold', image: '/images/exploding-caramel1.jpg', badge: 'hit', description: 'Эспрессо со взрывной карамелью — кофе с характером.' },
  { id: 1037, slug: 'halva', name: 'Халва', category: 'Бабл кофе', price_pickup: 380, price_delivery: 380, price_l: null, temp_type: 'hot_cold', image: '/images/halva1.jpg', badge: 'new', description: 'Эспрессо с шоколадным печеньем и халвой — восточная сладость.' },
  { id: 1038, slug: 'pretty-in-pink', name: 'Красотка в розовом', category: 'Бабл кофе', price_pickup: 380, price_delivery: 380, price_l: null, temp_type: 'hot_cold', image: '/images/pretty-in-pink1.jpg', badge: 'new', description: 'Эспрессо с клубникой — нежный розовый кофе.' },
  { id: 1039, slug: 'rot-front', name: 'Рот фронт', category: 'Бабл кофе', price_pickup: 380, price_delivery: 380, price_l: null, temp_type: 'hot_cold', image: '/images/rot-front1.jpg', description: 'Эспрессо с топлёным шоколадом и ванилью — вкус детства.' },
  { id: 1040, slug: 'toffee-boom', name: 'Тоффи бум', category: 'Бабл кофе', price_pickup: 380, price_delivery: 380, price_l: null, temp_type: 'hot_cold', image: '/images/toffee-boom1.jpg', description: 'Эспрессо с сиропом и белым шоколадом — тягучая карамель.' },
  { id: 1041, slug: 'cheese-raf', name: 'Сырный раф', category: 'Бабл кофе', price_pickup: 380, price_delivery: 380, price_l: null, temp_type: 'hot_only', image: '/images/cheese-raf1.jpg', description: 'Эспрессо со сливками и плавленым сыром — фирменный солёно-сливочный раф.' },
  { id: 1042, slug: 'snickers', name: 'Сникерс', category: 'Бабл кофе', price_pickup: 380, price_delivery: 380, price_l: null, temp_type: 'hot_cold', image: '/images/snickers1.jpg', description: 'Эспрессо с орехом, арахисом и шоколадом под сырной шапкой — сытно.' },
  { id: 1043, slug: 'bumble', name: 'Бамбл', category: 'Бабл кофе', price_pickup: 380, price_delivery: 380, price_l: null, temp_type: 'cold_only', image: '/images/bumble.jpg', badge: 'hit', description: 'Эспрессо с апельсиновым соком и солёной карамелью — летний айс-кофе.' },
  { id: 1044, slug: 'straw-basil', name: 'Клубника-базилик', category: 'Бабл кофе', price_pickup: 380, price_delivery: 380, price_l: null, temp_type: 'hot_cold', image: '/images/straw-basil1.jpg', badge: 'new', description: 'Эспрессо с клубникой и базиликом — свежо и необычно.' },
  { id: 1045, slug: 'dubai', name: 'Дубайский', category: 'Бабл кофе', price_pickup: 380, price_delivery: 380, price_l: null, temp_type: 'hot_cold', image: '/images/dubai1.jpg', badge: 'hit', description: 'Эспрессо со сливками, шоколадом и фисташкой — модный дубайский вкус.' },

  // ——— ЧАЙ (один размер, 380 мл) ———
  { id: 1046, slug: 'assam', name: 'Ассам', category: 'Чай', price_pickup: 120, price_delivery: 120, price_l: null, temp_type: 'hot_cold', image: '', allow_juice: false, description: 'Насыщенный классический чёрный чай ассам.' },
  { id: 1047, slug: 'karkade', name: 'Каркадэ', category: 'Чай', price_pickup: 135, price_delivery: 135, price_l: null, temp_type: 'hot_cold', image: '', allow_juice: false, description: 'Чай каркадэ с вишнёвым сиропом — яркий и кисловатый.' },
  { id: 1048, slug: 'glintwein', name: 'Глинтвейн', category: 'Чай', price_pickup: 180, price_delivery: 180, price_l: null, temp_type: 'hot_only', image: '', allow_juice: false, description: 'Безалкогольный глинтвейн: чай с корицей, апельсином и вишней.' },
  { id: 1049, slug: 'peach-lipton', name: 'Персиковый липтон', category: 'Чай', price_pickup: 125, price_delivery: 125, price_l: null, temp_type: 'hot_cold', image: '', allow_juice: false, description: 'Жасминовый чай с персиком — мягкий и ароматный.' },
  { id: 1050, slug: 'sea-buckthorn-tea', name: 'Облепиховый', category: 'Чай', price_pickup: 115, price_delivery: 115, price_l: null, temp_type: 'hot_cold', image: '', allow_juice: false, description: 'Жасминовый чай с облепихой — витаминный и тёплый.' },

  // ——— КОФЕ ———
  { id: 1051, slug: 'americano', name: 'Американо', category: 'Кофе', price_pickup: 150, price_delivery: 150, price_l: null, temp_type: 'hot_cold', image: '', allow_juice: false, description: 'Классический американо на эспрессо.' },
  { id: 1052, slug: 'latte', name: 'Латте', category: 'Кофе', price_pickup: 200, price_delivery: 200, price_l: null, temp_type: 'hot_cold', image: '', allow_juice: false, description: 'Эспрессо с молоком — мягкий и сбалансированный.' },
  { id: 1053, slug: 'cappuccino', name: 'Капучино', category: 'Кофе', price_pickup: 190, price_delivery: 190, price_l: null, temp_type: 'hot_cold', image: '', allow_juice: false, description: 'Эспрессо с нежной молочной пенкой.' },
  { id: 1054, slug: 'raf', name: 'Раф', category: 'Кофе', price_pickup: 230, price_delivery: 230, price_l: null, temp_type: 'hot_cold', image: '', allow_juice: false, description: 'Эспрессо со сливками и ванильным сиропом — нежный раф.' },
  { id: 1055, slug: 'banana-raf', name: 'Банановый раф', category: 'Кофе', price_pickup: 275, price_delivery: 275, price_l: null, temp_type: 'hot_cold', image: '', allow_juice: false, description: 'Раф со вкусом бананового мороженого.' },
  { id: 1056, slug: 'flat-white', name: 'Флэт уайт', category: 'Кофе', price_pickup: 200, price_delivery: 200, price_l: null, temp_type: 'hot_cold', image: '', allow_juice: false, description: 'Двойной эспрессо с молоком — крепче латте.' },
  { id: 1057, slug: 'mochaccino', name: 'Моккачино', category: 'Кофе', price_pickup: 215, price_delivery: 215, price_l: null, temp_type: 'hot_cold', image: '', allow_juice: false, description: 'Эспрессо с молоком и шоколадом.' },

  // ——— КАКАО ———
  { id: 1058, slug: 'cacao-classic', name: 'Классика', category: 'Какао', price_pickup: 160, price_delivery: 160, price_l: null, temp_type: 'hot_cold', image: '', allow_juice: false, description: 'Горячее какао на молоке.' },
  { id: 1059, slug: 'burenka', name: 'Бурёнка', category: 'Какао', price_pickup: 210, price_delivery: 210, price_l: null, temp_type: 'hot_cold', image: '', allow_juice: false, description: 'Какао со сгущёнкой, маршмэллоу и карамелью — очень сладко.' },
  { id: 1060, slug: 'cacao-caramel', name: 'Карамель', category: 'Какао', price_pickup: 210, price_delivery: 210, price_l: null, temp_type: 'hot_cold', image: '', allow_juice: false, description: 'Какао с карамелью и маршмэллоу.' },
  { id: 1061, slug: 'cacao-chocolate', name: 'Шоколад', category: 'Какао', price_pickup: 215, price_delivery: 215, price_l: null, temp_type: 'hot_cold', image: '', allow_juice: false, description: 'Какао с белым или чёрным шоколадом.' },
];

export const DEV_STORIES: Story[] = [
  { id: 1, title: 'Акция', icon: 'discount' },
  { id: 2, title: 'Новинка', icon: 'star' },
  { id: 3, title: 'Матча', icon: 'cup' },
  { id: 4, title: 'Как мы', icon: 'moon' },
];

export const DEV_COMBO_OF_DAY: ComboOfDay = {
  name: 'Таро + чизкейк', items: 'Таро M + чизкейк', price: 440, oldPrice: 520, discount: 15,
};

export type Combo = { id: number; name: string; items: string; price: number; old_price?: number; image?: string; of_day_discount?: number };
export const DEV_COMBOS: Combo[] = [
  { id: 1, name: 'Таро + чизкейк', items: 'Таро M + чизкейк', price: 440, old_price: 520, of_day_discount: 15 },
  { id: 2, name: 'Матча + печенье', items: 'Матча M + печенье', price: 410, old_price: 480 },
  { id: 3, name: 'Нутелла + чизкейк', items: 'Нутелла M + чизкейк', price: 420, old_price: 500 },
  { id: 4, name: 'Орео + тарт', items: 'Орео M + тарт', price: 430, old_price: 510 },
  { id: 5, name: 'Гранат + эклер', items: 'Гранат кокос M + эклер', price: 455, old_price: 540 },
];

export type Dessert = { id: number; slug: string; name: string; price: number; image?: string };
export const DEV_DESSERTS: Dessert[] = [
  { id: 9001, slug: 'cheesecake-dessert', name: 'Чизкейк', price: 160 },
  { id: 9002, slug: 'cookie', name: 'Печенье', price: 90 },
];
