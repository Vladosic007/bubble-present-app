import { NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabaseAdmin';
import { normalizePhone } from '@/lib/phone';

// Сохранить дату рождения клиента (для будущей акции-подарка в ДР).
// Хранится в client_profiles (не в экономике коинов — она вырезана).
export async function POST(req: Request) {
  try {
    const { phone, birthday } = await req.json();
    const phoneNorm = normalizePhone(phone || '');
    if (!phoneNorm || !birthday || !/^\d{4}-\d{2}-\d{2}$/.test(birthday)) {
      return NextResponse.json({ ok: false }, { status: 400 });
    }
    await supabaseAdmin.from('client_profiles').upsert({ phone: phoneNorm, birthday }, { onConflict: 'phone' });
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ ok: false }, { status: 500 });
  }
}
