import { NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabaseAdmin';

export const runtime = 'nodejs';

function auth(req: Request) {
  const key = req.headers.get('x-admin-key');
  return !!process.env.ADMIN_PASSWORD && key === process.env.ADMIN_PASSWORD;
}

// Список активных блокировок
export async function GET(req: Request) {
  if (!auth(req)) return NextResponse.json({ error: 'forbidden' }, { status: 403 });
  const { data } = await supabaseAdmin.from('blocks').select('*').eq('active', true).order('created_at', { ascending: false }).limit(200);
  return NextResponse.json({ blocks: data || [] });
}

// id → снять блокировку; phone/address → заблокировать вручную
export async function POST(req: Request) {
  if (!auth(req)) return NextResponse.json({ error: 'forbidden' }, { status: 403 });
  const body = await req.json();

  if (body.id) {
    const { error } = await supabaseAdmin.from('blocks').update({ active: false, updated_at: new Date().toISOString() }).eq('id', body.id);
    if (error) return NextResponse.json({ error: 'db' }, { status: 500 });
    return NextResponse.json({ ok: true });
  }

  // Ручная блокировка по номеру и/или адресу
  const cleanPhone = String(body.phone || '').replace(/\D/g, '').replace(/^8/, '7');
  const addr = String(body.address || '').trim();
  if (!cleanPhone && !addr) return NextResponse.json({ error: 'missing', message: 'Укажи номер или адрес' }, { status: 400 });
  const kind = body.kind === 'perm' ? 'perm' : 'temp';
  const { data, error } = await supabaseAdmin.from('blocks').insert([{
    phone: cleanPhone || null, address: addr || null, kind, strikes: 1,
    reason: 'заблокирован вручную', active: true,
  }]).select();
  if (error) return NextResponse.json({ error: 'db' }, { status: 500 });
  return NextResponse.json({ ok: true, block: data?.[0] || null });
}
