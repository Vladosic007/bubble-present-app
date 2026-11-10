// === ЕДИНЫЙ ИСТОЧНИК ЦЕНЫ (клиент + сервер считают одинаково) ===
// Базовые цены — из БД (drinks.price_pickup / price_delivery).
// Наценки — ТОЛЬКО здесь, не дублировать в коде. Любая цена проходит через этот модуль.

export const SURCHARGE = {
  L: 60,       // объём L (+60 ₽)
  cheese: 70,  // сырная шапка (+70 ₽)
  x2: 80,      // крафтинг 2X тапиока/джус (+80 ₽)
} as const;

export type OrderType = 'pickup' | 'delivery';
export type Size = 'M' | 'L';

// Минимум данных о цене напитка (строка drinks)
export type DrinkPrice = { price_pickup: number; price_delivery: number };

// Выбранные опции позиции
export type ItemOptions = {
  size?: Size;
  cheese?: boolean; // сырная шапка
  x2?: boolean;     // двойная тапиока/джус
};

// Базовая цена по типу заказа
export function basePrice(drink: DrinkPrice, orderType: OrderType): number {
  return orderType === 'delivery' ? drink.price_delivery : drink.price_pickup;
}

// Цена одной позиции: база + наценки
export function itemPrice(drink: DrinkPrice, orderType: OrderType, opts: ItemOptions = {}): number {
  let p = basePrice(drink, orderType);
  if (opts.size === 'L') p += SURCHARGE.L;
  if (opts.cheese) p += SURCHARGE.cheese;
  if (opts.x2) p += SURCHARGE.x2;
  return p;
}

// Разбор опций из текстового названия позиции (как оно хранится в заказе),
// например «Нутелла (L) (+ Холодный, Тапиока 2X, Сыр)». Единый разбор —
// чтобы сервер считал РОВНО как показывает клиент.
export function parseOptionsFromName(name: string): ItemOptions {
  const raw = name || '';
  const n = raw.toLowerCase();
  return {
    size: /\(l\)/i.test(raw) ? 'L' : 'M',
    cheese: n.includes('сырн') || n.includes('сыр'),
    x2: n.includes('2x') || n.includes('2х'),
  };
}

// Удобный шорткат: цена позиции по её названию
export function itemPriceFromName(drink: DrinkPrice, orderType: OrderType, name: string): number {
  return itemPrice(drink, orderType, parseOptionsFromName(name));
}
