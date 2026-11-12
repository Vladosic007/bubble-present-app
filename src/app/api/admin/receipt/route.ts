import { NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabaseAdmin';

export const runtime = 'nodejs';

// Подписанная ссылка на чек заказа — только для админки (бакет приватный).
// Ссылка живёт недолго, наружу приватные данные не утекают.
export async function GET(req: Request) {
  try {
    const key = req.headers.get('x-admin-key');
    if (!process.env.ADMIN_PASSWORD || key !== process.env.ADMIN_PASSWORD) {
      return NextResponse.json({ error: 'forbidden' }, { status: 403 });
    }
    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id');
    if (!id) return NextResponse.json({ error: 'no_id' }, { status: 400 });

    const { data: order } = await supabaseAdmin.from('orders').select('receipt_url').eq('id', id).single();
    if (!order || !order.receipt_url) {
      return NextResponse.json({ error: 'no_receipt' }, { status: 404 });
    }

    const { data, error } = await (supabaseAdmin as any).storage
      .from('receipts').createSignedUrl(order.receipt_url, 300); // 5 минут
    if (error || !data?.signedUrl) {
      return NextResponse.json({ error: 'sign_failed' }, { status: 500 });
    }
    return NextResponse.json({ url: data.signedUrl });
  } catch (e) {
    return NextResponse.json({ error: 'server' }, { status: 500 });
  }
}
