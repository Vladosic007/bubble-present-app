import { NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabaseAdmin';

export const runtime = 'nodejs';

// Админ подтверждает, что перевод по СБП реально пришёл (посмотрев чек + банк).
// Заказ переходит review_payment → accepted и ТОЛЬКО ТОГДА уходит баристам в ВК
// (как делал вебхук ЮKassa после оплаты).
export async function POST(req: Request) {
  try {
    const key = req.headers.get('x-admin-key');
    if (!process.env.ADMIN_PASSWORD || key !== process.env.ADMIN_PASSWORD) {
      return NextResponse.json({ error: 'forbidden' }, { status: 403 });
    }
    const { orderId } = await req.json();
    if (!orderId) return NextResponse.json({ error: 'missing' }, { status: 400 });

    // Идемпотентно: переводим только из review_payment (повторный тап не задвоит ВК)
    const { data: updated } = await supabaseAdmin
      .from('orders')
      .update({ status: 'accepted', status_updated_at: new Date().toISOString() })
      .eq('id', orderId).eq('status', 'review_payment')
      .select('id, order_time');

    if (!updated || !updated.length) {
      // Уже подтверждён или нет такого — считаем успехом, ВК не трогаем
      return NextResponse.json({ ok: true, alreadyDone: true });
    }

    const order = updated[0];
    // ASAP — шлём баристам сразу; «ко времени» — отправит планировщик (как в вебхуке)
    if (!order.order_time) {
      const base = process.env.NEXT_PUBLIC_APP_URL || 'https://www.bubblepresent.ru';
      await fetch(`${base}/api/vk-notify`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ orderId }),
      }).catch(err => console.error('confirm-payment vk-notify error', err));
    }

    return NextResponse.json({ ok: true });
  } catch (e) {
    console.error('confirm-payment error', e);
    return NextResponse.json({ error: 'server' }, { status: 500 });
  }
}
