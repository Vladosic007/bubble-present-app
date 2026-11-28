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

// Снять блокировку (клиент объяснился через поддержку)
export async function POST(req: Request) {
  if (!auth(req)) return NextResponse.json({ error: 'forbidden' }, { status: 403 });
  const { id } = await req.json();
  if (!id) return NextResponse.json({ error: 'missing' }, { status: 400 });
  const { error } = await supabaseAdmin.from('blocks').update({ active: false, updated_at: new Date().toISOString() }).eq('id', id);
  if (error) return NextResponse.json({ error: 'db' }, { status: 500 });
  return NextResponse.json({ ok: true });
}
