import { NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabaseAdmin';
import { slugify } from '@/lib/translit';

export const runtime = 'nodejs';

const BADGES = ['new', 'hit'];
const TEMPS = ['hot_cold', 'cold_only', 'hot_only'];

// Создание напитка из админки. Только админ.
export async function POST(req: Request) {
  try {
    const key = req.headers.get('x-admin-key');
    if (!process.env.ADMIN_PASSWORD || key !== process.env.ADMIN_PASSWORD) {
      return NextResponse.json({ error: 'forbidden' }, { status: 403 });
    }
    const b = await req.json();
    const name = String(b.name || '').trim();
    const category = String(b.category || '').trim();
    const pricePickup = Number(b.price_pickup);
    if (!name || !category) return NextResponse.json({ error: 'missing', message: 'Нужны название и категория' }, { status: 400 });
    if (!Number.isFinite(pricePickup) || pricePickup <= 0) return NextResponse.json({ error: 'bad_price', message: 'Укажи цену (M)' }, { status: 400 });

    // Уникальный слаг
    let slug = slugify(name);
    const { data: taken } = await supabaseAdmin.from('drinks').select('slug').like('slug', `${slug}%`);
    const existing = new Set((taken || []).map((r: any) => r.slug));
    if (existing.has(slug)) { let i = 2; while (existing.has(`${slug}-${i}`)) i++; slug = `${slug}-${i}`; }

    // Порядок вывода — в конец категории
    const { data: last } = await supabaseAdmin.from('drinks').select('sort').eq('category', category).order('sort', { ascending: false }).limit(1);
    const sort = (last && last[0]?.sort ? Number(last[0].sort) : 0) + 1;

    const priceDelivery = Number.isFinite(Number(b.price_delivery)) && Number(b.price_delivery) > 0 ? Number(b.price_delivery) : pricePickup;
    const badge = BADGES.includes(b.badge) ? b.badge : null;
    const temp = TEMPS.includes(b.temp_type) ? b.temp_type : 'hot_cold';

    const row: any = {
      name, category,
      subcategory: b.subcategory ? String(b.subcategory).trim() : null,
      description: b.description ? String(b.description).trim() : '',
      image: b.image ? String(b.image).trim() : '',
      price_pickup: pricePickup,
      price_delivery: priceDelivery,
      price_l: (Number.isFinite(Number(b.price_l)) && Number(b.price_l) > 0) ? Number(b.price_l) : null,
      cost: Number.isFinite(Number(b.cost)) ? Number(b.cost) : null,
      allow_juice: b.allow_juice !== false,
      badge, temp_type: temp, sort,
      slug, is_active: true,
    };

    const { data, error } = await supabaseAdmin.from('drinks').insert([row]).select();
    if (error || !data?.[0]) {
      console.error('drink-create error', error);
      return NextResponse.json({ error: 'db', message: 'Не удалось создать (возможно, такой слаг уже есть)' }, { status: 500 });
    }
    return NextResponse.json({ ok: true, drink: data[0] });
  } catch (e) {
    console.error('drink-create error', e);
    return NextResponse.json({ error: 'server' }, { status: 500 });
  }
}
