import { NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabaseAdmin';
import { analyzeReceiptText } from '@/lib/receiptCheck';

export const runtime = 'nodejs';

const MAX_BYTES = 5 * 1024 * 1024; // 5 МБ на чек

// Определяем тип картинки по сигнатуре (magic bytes), не по тому, что прислал клиент
function sniffImage(buf: Buffer): { ext: string; mime: string } | null {
  if (buf.length < 12) return null;
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return { ext: 'jpg', mime: 'image/jpeg' };
  if (buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47) return { ext: 'png', mime: 'image/png' };
  if (buf.toString('ascii', 0, 4) === 'RIFF' && buf.toString('ascii', 8, 12) === 'WEBP') return { ext: 'webp', mime: 'image/webp' };
  return null;
}

export async function POST(req: Request) {
  try {
    const { orderId, token, image, ocrText, override } = await req.json();

    const id = parseInt(String(orderId), 10);
    if (!Number.isFinite(id) || id <= 0) {
      return NextResponse.json({ error: 'bad_order', message: 'Некорректный заказ' }, { status: 400 });
    }
    if (typeof token !== 'string' || !/^[a-z0-9\-]{8,64}$/i.test(token)) {
      return NextResponse.json({ error: 'bad_token', message: 'Нет доступа к заказу' }, { status: 403 });
    }

    // Заказ + авторизация: чек грузит только тот, кто создал заказ (совпадение client_token)
    const { data: order, error: oerr } = await supabaseAdmin
      .from('orders').select('id, total, status, client_token, order_type, order_time').eq('id', id).single();
    if (oerr || !order) {
      return NextResponse.json({ error: 'not_found', message: 'Заказ не найден' }, { status: 404 });
    }
    if (!order.client_token || order.client_token !== token) {
      return NextResponse.json({ error: 'forbidden', message: 'Нет доступа к заказу' }, { status: 403 });
    }
    // Чек принимаем только пока заказ ждёт оплату / на проверке (не после принятия)
    if (order.status !== 'pending_payment' && order.status !== 'review_payment') {
      return NextResponse.json({ error: 'bad_status', message: 'Этот заказ уже обрабатывается' }, { status: 409 });
    }

    // Картинка: data URL → Buffer, проверка сигнатуры и размера
    if (typeof image !== 'string' || !image.startsWith('data:image/')) {
      return NextResponse.json({ error: 'bad_image', message: 'Приложи скриншот чека' }, { status: 400 });
    }
    const b64 = image.slice(image.indexOf(',') + 1);
    let buf: Buffer;
    try { buf = Buffer.from(b64, 'base64'); } catch { return NextResponse.json({ error: 'bad_image' }, { status: 400 }); }
    if (!buf.length || buf.length > MAX_BYTES) {
      return NextResponse.json({ error: 'bad_image', message: 'Файл повреждён или слишком большой' }, { status: 400 });
    }
    const kind = sniffImage(buf);
    if (!kind) {
      return NextResponse.json({ error: 'bad_image', message: 'Нужен скриншот (jpg/png)' }, { status: 400 });
    }

    // Независимая проверка по тексту OCR (клиенту не доверяем): сумма + признаки перевода.
    const analysis = analyzeReceiptText(typeof ocrText === 'string' ? ocrText : '', Number(order.total));
    // Пропускаем, если проверка прошла, ЛИБО клиент осознанно отправил «на ручную проверку»
    if (!analysis.ok && !override) {
      return NextResponse.json({
        error: 'receipt_rejected',
        message: analysis.amountFound ? 'Не похоже на чек перевода' : `Не нашли сумму ${order.total} ₽ на чеке`,
        analysis,
      }, { status: 422 });
    }

    // Гарантируем бакет (на случай, если миграцию не прогнали) — идемпотентно
    try { await (supabaseAdmin as any).storage.createBucket('receipts', { public: false }); } catch { /* уже есть */ }

    const path = `${id}/${Date.now()}.${kind.ext}`;
    const up = await (supabaseAdmin as any).storage.from('receipts').upload(path, buf, {
      contentType: kind.mime, upsert: true,
    });
    if (up.error) {
      console.error('receipt upload error', up.error);
      return NextResponse.json({ error: 'storage', message: 'Не удалось сохранить чек, попробуй ещё раз' }, { status: 500 });
    }

    const receipt_meta = {
      amount: Number(order.total),
      ocr_passed: analysis.ok,
      amount_found: analysis.amountFound,
      markers: analysis.markers,
      manual: !!override && !analysis.ok,
      uploaded_at: new Date().toISOString(),
    };

    // Статус → «на проверке оплаты». В работу уходит только после подтверждения в админке.
    const { error: uerr } = await supabaseAdmin.from('orders').update({
      receipt_url: path,
      receipt_meta,
      payment_method: 'sbp_manual',
      status: 'review_payment',
      status_updated_at: new Date().toISOString(),
    }).eq('id', id);
    if (uerr) {
      console.error('receipt order update error', uerr);
      return NextResponse.json({ error: 'db', message: 'Ошибка сохранения' }, { status: 500 });
    }

    return NextResponse.json({ ok: true, status: 'review_payment', ocr_passed: analysis.ok });
  } catch (e) {
    console.error('receipt route error', e);
    return NextResponse.json({ error: 'server', message: 'Внутренняя ошибка' }, { status: 500 });
  }
}
