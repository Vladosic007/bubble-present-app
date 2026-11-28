import { NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabaseAdmin';
import { sendToPhone } from '@/lib/push';

export const runtime = 'nodejs';

// Клиент не вышел на связь при доставке → блокируем номер+адрес и отменяем заказ.
// Первая неявка — временная блокировка (снять через поддержку), повтор — навсегда.
export async function POST(req: Request) {
  try {
    const key = req.headers.get('x-admin-key');
    if (!process.env.ADMIN_PASSWORD || key !== process.env.ADMIN_PASSWORD) {
      return NextResponse.json({ error: 'forbidden' }, { status: 403 });
    }
    const { orderId } = await req.json();
    if (!orderId) return NextResponse.json({ error: 'missing' }, { status: 400 });

    const { data: order } = await supabaseAdmin.from('orders').select('id, phone, address').eq('id', orderId).single();
    if (!order) return NextResponse.json({ error: 'not_found' }, { status: 404 });

    const cleanPhone = String(order.phone || '').replace(/\D/g, '').replace(/^8/, '7');
    const addr = String(order.address || '').trim();

    // Уже есть активная блокировка по номеру → эскалация до постоянной
    const { data: existing } = await supabaseAdmin.from('blocks').select('*').eq('phone', cleanPhone).eq('active', true).limit(1);
    let kind = 'temp';
    if (existing && existing[0]) {
      kind = 'perm';
      await supabaseAdmin.from('blocks').update({
        kind: 'perm', strikes: (existing[0].strikes || 1) + 1,
        address: addr || existing[0].address, reason: 'повторная неявка на доставку',
        updated_at: new Date().toISOString(),
      }).eq('id', existing[0].id);
    } else {
      await supabaseAdmin.from('blocks').insert([{
        phone: cleanPhone, address: addr, kind: 'temp', strikes: 1,
        reason: 'неявка на доставку', active: true,
      }]);
    }

    await supabaseAdmin.from('orders').update({ status: 'cancelled', status_updated_at: new Date().toISOString() }).eq('id', orderId);

    // Уведомляем клиента о блокировке (если включены пуши)
    await sendToPhone(cleanPhone, {
      title: 'Доступ к заказам ограничен',
      body: 'Заказ отменён из-за неявки. Чтобы снять блокировку, напишите в поддержку.',
      url: '/profile',
    }).catch(() => {});

    return NextResponse.json({ ok: true, kind });
  } catch (e) {
    console.error('no-show error', e);
    return NextResponse.json({ error: 'server' }, { status: 500 });
  }
}
