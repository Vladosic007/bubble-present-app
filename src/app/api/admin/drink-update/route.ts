import { NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabaseAdmin';

export const runtime = 'nodejs';

const BADGES = ['new', 'hit'];
const TEMPS = ['hot_cold', 'cold_only', 'hot_only'];

// Редактирование напитка из админки. Слаг НЕ меняем (чтобы не ломать ссылки). Только админ.
export async function POST(req: Request) {
  try {
    const key = req.headers.get('x-admin-key');
    if (!process.env.ADMIN_PASSWORD || key !== process.env.ADMIN_PASSWORD) {
      return NextResponse.json({ error: 'forbidden' }, { status: 403 });
    }
    const b = await req.json();
    const id = parseInt(String(b.id), 10);
    if (!Number.isFinite(id)) return NextResponse.json({ error: 'bad_id' }, { status: 400 });

    const patch: any = {};
    if (b.name !== undefined) patch.name = String(b.name).trim();
    if (b.category !== undefined) patch.category = String(b.category).trim();
    if (b.subcategory !== undefined) patch.subcategory = b.subcategory ? String(b.subcategory).trim() : null;
    if (b.description !== undefined) patch.description = String(b.description).trim();
    if (b.image !== undefined) patch.image = String(b.image).trim();
    if (b.price_pickup !== undefined && Number.isFinite(Number(b.price_pickup))) patch.price_pickup = Number(b.price_pickup);
    if (b.price_delivery !== undefined && Number.isFinite(Number(b.price_delivery))) patch.price_delivery = Number(b.price_delivery);
    if (b.price_l !== undefined) patch.price_l = (b.price_l === null || b.price_l === '' || !(Number(b.price_l) > 0)) ? null : Number(b.price_l);
    if (b.cost !== undefined) patch.cost = Number.isFinite(Number(b.cost)) ? Number(b.cost) : null;
    if (b.allow_juice !== undefined) patch.allow_juice = b.allow_juice !== false;
    if (b.badge !== undefined) patch.badge = BADGES.includes(b.badge) ? b.badge : null;
    if (b.temp_type !== undefined) patch.temp_type = TEMPS.includes(b.temp_type) ? b.temp_type : 'hot_cold';

    if (!Object.keys(patch).length) return NextResponse.json({ error: 'nothing' }, { status: 400 });

    const { data, error } = await supabaseAdmin.from('drinks').update(patch).eq('id', id).select();
    if (error) {
      console.error('drink-update error', error);
      return NextResponse.json({ error: 'db', message: 'Не удалось сохранить' }, { status: 500 });
    }
    return NextResponse.json({ ok: true, drink: data?.[0] || null });
  } catch (e) {
    console.error('drink-update error', e);
    return NextResponse.json({ error: 'server' }, { status: 500 });
  }
}
