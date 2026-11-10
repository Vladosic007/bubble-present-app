import { NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabaseAdmin';

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id');
    if (!id) return NextResponse.json({ error: 'no id' }, { status: 400 });

    const { data, error } = await supabaseAdmin
      .from('orders')
      .select('status, created_at, order_type, items, total')
      .eq('id', id)
      .single();

    if (error || !data) {
      return NextResponse.json({ error: 'not found' }, { status: 404 });
    }

    // Без персональных данных (телефон/адрес не отдаём) — только для экрана статуса
    return NextResponse.json({
      status: data.status, created_at: data.created_at,
      order_type: data.order_type, items: data.items, total: data.total,
    });
  } catch (e) {
    return NextResponse.json({ error: 'server error' }, { status: 500 });
  }
}
