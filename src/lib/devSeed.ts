// DEV-ТОЛЬКО сид для локального показа новых экранов без боевой БД.
// В проде данные берутся из Supabase; этот сид используется как fallback
// исключительно при NODE_ENV==='development' и пустом ответе API.

export type MenuDrink = {
  id: number;
  slug: string;
  name: string;
  category: string;
  subcategory?: string | null;
  price_pickup: number;
  price_delivery: number;
  temp_type: string;
  image: string;
  description?: string;
  allow_juice?: boolean; // можно ли добавить джус-боллы (по умолчанию да)
};

export type Story = { id: number; title: string; image?: string; gradient?: string; icon?: string };
export type ComboOfDay = { name: string; items: string; price: number; oldPrice: number; discount: number; image?: string };

export const DEV_CATEGORIES = [
  { key: 'Бабл милк ти', label: 'Чай' },
  { key: 'Бабл кофе', label: 'Кофе' },
  { key: 'Бабл лим', label: 'Лим' },
  { key: 'Бабл матча', label: 'Матча' },
];

export const DEV_DRINKS: MenuDrink[] = [
  { id: 273, slug: 'bubble-milk', name: 'Бабл милк ти', category: 'Бабл милк ти', subcategory: 'Молочные', price_pickup: 290, price_delivery: 330, temp_type: 'hot_cold', image: '/images/bubble-milk1.jpg', description: 'Классика на молочной основе с тапиокой.' },
  { id: 271, slug: 'nutella', name: 'Нутелла', category: 'Бабл милк ти', subcategory: 'Молочные', price_pickup: 290, price_delivery: 330, temp_type: 'hot_cold', image: '/images/nutella1.jpg', description: 'Шоколадно-ореховый вкус, густой и сливочный. Текстурный сюрприз на дне — тапиока или джус-боллы.' },
  { id: 278, slug: 'taro', name: 'Таро', category: 'Бабл милк ти', subcategory: 'Молочные', price_pickup: 330, price_delivery: 380, temp_type: 'hot_cold', image: '/images/taro1.jpg', description: 'Бархатный таро на молочной основе. Нежный и слегка ванильный.' },
  { id: 277, slug: 'choco-straw', name: 'Чоко клубника', category: 'Бабл милк ти', subcategory: 'Молочные', price_pickup: 330, price_delivery: 380, temp_type: 'hot_cold', image: '/images/choco-straw1.jpg', description: 'Шоколад и клубника на молоке.' },
  { id: 295, slug: 'choco-banana', name: 'Чоко банан', category: 'Бабл кофе', price_pickup: 380, price_delivery: 500, temp_type: 'hot_cold', image: '/images/choco-banana1.jpg', description: 'Кофе с шоколадом и бананом.' },
  { id: 296, slug: 'cheesecake', name: 'Чизкейк', category: 'Бабл кофе', price_pickup: 380, price_delivery: 500, temp_type: 'hot_cold', image: '/images/cheesecake1.jpg', description: 'Кофе со вкусом чизкейка.' },
  { id: 307, slug: 'emerald-breeze', name: 'Изумрудный бриз', category: 'Бабл лим', price_pickup: 300, price_delivery: 420, temp_type: 'cold_only', image: '/images/emerald-breeze1.jpg', description: 'Освежающий лимонад.' },
  { id: 310, slug: 'banana', name: 'Банановый', category: 'Бабл лим', price_pickup: 300, price_delivery: 420, temp_type: 'cold_only', image: '/images/banana-lim1.jpg', description: 'Банановый лимонад.' },
  { id: 313, slug: 'matcha-raspberry', name: 'Матча с малиной', category: 'Бабл матча', price_pickup: 330, price_delivery: 450, temp_type: 'cold_only', image: '/images/matcha-raspberry1.jpg', description: 'Матча с малиной на молоке.' },
  { id: 315, slug: 'pink-sakura', name: 'Розовая сакура', category: 'Бабл матча', price_pickup: 330, price_delivery: 450, temp_type: 'cold_only', image: '/images/pink-sakura1.jpg', description: 'Нежная матча с сакурой.' },
];

export const DEV_HITS = ['nutella', 'oreo', 'taro', 'matcha-raspberry'];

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
