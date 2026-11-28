// === ЕДИНЫЙ ИСТОЧНИК ЦЕНЫ (клиент + сервер считают одинаково) ===
// Базовые цены — из БД (drinks.price_pickup / price_delivery / price_l).
// Наценки за добавки — ТОЛЬКО здесь. Любая цена проходит через этот модуль.

export const SURCHARGE = {
  L: 60,       // запасная наценка за L, если у напитка не задана явная price_l
  cheese: 15,  // сырная шапка (+15 ₽)
  x2: 80,      // двойная тапиока/джус-боллы (+80 ₽)
} as const;

// «Классика» — дешёвые классические напитки (чай/кофе/какао).
// Если заказ состоит ТОЛЬКО из них и это доставка: минимум 2 напитка + сервисный сбор.
export const CLASSIC_CATEGORIES = ['Чай', 'Кофе', 'Какао'];
export const CLASSIC_SERVICE_FEE = 80;   // доставка + сервисный сбор на заказ из одной классики
export const CLASSIC_MIN_ITEMS = 2;      // минимум напитков в таком заказе

export function isClassicCategory(category?: string): boolean {
  return !!category && CLASSIC_CATEGORIES.includes(category);
}

export type OrderType = 'pickup' | 'delivery';
export type Size = 'M' | 'L';

// Минимум данных о цене напитка (строка drinks). price_l — явная цена L (может отсутствовать).
export type DrinkPrice = { price_pickup: number; price_delivery: number; price_l?: number | null };

// Выбранные опции позиции
export type ItemOptions = {
  size?: Size;
  cheese?: boolean; // сырная шапка
  x2?: boolean;     // двойная тапиока/джус
};

// Базовая цена (размер M) по типу заказа
export function basePrice(drink: DrinkPrice, orderType: OrderType): number {
  return orderType === 'delivery' ? drink.price_delivery : drink.price_pickup;
}

// Есть ли у напитка размер L (явная цена)
export function hasL(drink: DrinkPrice): boolean {
  return !!(drink.price_l && drink.price_l > 0);
}

// Цена одной позиции: размер + наценки за добавки
export function itemPrice(drink: DrinkPrice, orderType: OrderType, opts: ItemOptions = {}): number {
  let p: number;
  if (opts.size === 'L') {
    // Явная цена L (как на стенде, у матчи она +50, не +60). Фолбэк — M + наценка.
    p = hasL(drink) ? Number(drink.price_l) : basePrice(drink, orderType) + SURCHARGE.L;
  } else {
    p = basePrice(drink, orderType);
  }
  if (opts.cheese) p += SURCHARGE.cheese;
  if (opts.x2) p += SURCHARGE.x2;
  return p;
}

// Разбор опций из текстового названия позиции, например
// «Нутелла (L) (+ Холодный, Тапиока 2X, Сыр)». Добавки берём ТОЛЬКО из части «(+ …)»,
// чтобы название напитка (напр. «Сырный раф») не считалось за сырную шапку.
export function parseOptionsFromName(name: string): ItemOptions {
  const raw = name || '';
  const optsPart = raw.includes('(+') ? raw.slice(raw.indexOf('(+')).toLowerCase() : '';
  return {
    size: /\(l\)/i.test(raw) ? 'L' : 'M',
    cheese: optsPart.includes('сыр'),
    x2: optsPart.includes('2x') || optsPart.includes('2х'),
  };
}

// Удобный шорткат: цена позиции по её названию
export function itemPriceFromName(drink: DrinkPrice, orderType: OrderType, name: string): number {
  return itemPrice(drink, orderType, parseOptionsFromName(name));
}
