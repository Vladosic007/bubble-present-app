import { supabaseAdmin } from '@/lib/supabaseAdmin';
import { itemPrice, parseOptionsFromName, type DrinkPrice } from '@/lib/pricing';

// Полная (без скидок) стоимость заказа по ценам из базы.
// Используется как независимая страховка в оплате: заказ не может стоить
// меньше 50% от этой суммы (максимум скидки — 50%). Считает РОВНО как pricing.ts.

const normalize = (s: string) => (s || '').toLowerCase().replace(/[\s\-\.,()]/g, '');
const NAME_ALIASES: Record<string, string> = { 'вельвет': 'вильвет' };

export const FLOOR_FRACTION = 0.5; // итог не ниже 50% полной цены

function findBase(priceMap: Record<string, DrinkPrice>, rawName: string): DrinkPrice | null {
  const cleanName = normalize((rawName || '').replace(/\s*\(.+/, ''));
  if (!cleanName) return null;
  if (priceMap[cleanName]) return priceMap[cleanName];
  const alias = NAME_ALIASES[cleanName];
  if (alias && priceMap[alias]) return priceMap[alias];
  let best: DrinkPrice | null = null, bestLen = 0;
  for (const k of Object.keys(priceMap)) {
    if (k.length >= 3 && cleanName.includes(k) && k.length > bestLen) { best = priceMap[k]; bestLen = k.length; }
  }
  return best;
}

// Возвращает полную стоимость и список нераспознанных позиций.
export async function computeFullTotal(
  items: any[],
  order_type: string,
): Promise<{ full: number; unmatched: string[] }> {
  const { data: drinks } = await supabaseAdmin
    .from('drinks').select('name, price_pickup, price_delivery, price_l')
    .order('is_active', { ascending: true, nullsFirst: true }).order('id', { ascending: true });

  const priceMap: Record<string, DrinkPrice> = {};
  (drinks || []).forEach((d: any) => {
    priceMap[normalize(d.name)] = { price_pickup: d.price_pickup, price_delivery: d.price_delivery, price_l: d.price_l ?? null };
  });

  let full = 0;
  const unmatched: string[] = [];
  for (const it of items || []) {
    const base = findBase(priceMap, it.name);
    if (!base) { unmatched.push(String(it.name || '?')); continue; }
    full += itemPrice(base, order_type as any, parseOptionsFromName(it.name || '')) * (Number(it.qty) || 1);
  }
  return { full, unmatched };
}
