import { supabaseAdmin } from '@/lib/supabaseAdmin';

// Полная (без скидок) стоимость заказа по ценам из базы.
// Используется как независимая страховка в оплате: заказ не может стоить
// меньше 50% от этой суммы (максимум скидки — 50%).

const normalize = (s: string) => (s || '').toLowerCase().replace(/[\s\-\.,()]/g, '');
const NAME_ALIASES: Record<string, string> = { 'вельвет': 'вильвет' };

export const FLOOR_FRACTION = 0.5; // итог не ниже 50% полной цены

function findBase(priceMap: Record<string, { pickup: number; delivery: number }>, rawName: string) {
  const cleanName = normalize((rawName || '').replace(/\s*\(.+/, ''));
  if (!cleanName) return null;
  if (priceMap[cleanName]) return priceMap[cleanName];
  const alias = NAME_ALIASES[cleanName];
  if (alias && priceMap[alias]) return priceMap[alias];
  let best: { pickup: number; delivery: number } | null = null, bestLen = 0;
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
    .from('drinks').select('name, price_pickup, price_delivery')
    .order('is_active', { ascending: true, nullsFirst: true }).order('id', { ascending: true });

  const priceMap: Record<string, { pickup: number; delivery: number }> = {};
  (drinks || []).forEach((d: any) => {
    priceMap[normalize(d.name)] = { pickup: d.price_pickup, delivery: d.price_delivery };
  });

  let full = 0;
  const unmatched: string[] = [];
  for (const it of items || []) {
    const base = findBase(priceMap, it.name);
    if (!base) { unmatched.push(String(it.name || '?')); continue; }
    let itemFull = order_type === 'delivery' ? base.delivery : base.pickup;
    const name = (it.name || '').toLowerCase();
    if (/\(L\)/i.test(it.name || '')) itemFull += 60;
    if (name.includes('сырн')) itemFull += 70;
    if (name.includes('2x') || name.includes('2х')) itemFull += 80;
    full += itemFull * (Number(it.qty) || 1);
  }
  return { full, unmatched };
}
