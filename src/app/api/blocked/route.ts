import { NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabaseAdmin';

export const runtime = 'nodejs';

// Проверка «заблокирован ли мой номер» — для баннера в профиле. Публичный, но отдаёт минимум.
export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const cleanPhone = String(searchParams.get('phone') || '').replace(/\D/g, '').replace(/^8/, '7');
    if (!/^7\d{10}$/.test(cleanPhone)) return NextResponse.json({ blocked: false });
    const { data } = await supabaseAdmin.from('blocks').select('kind').eq('phone', cleanPhone).eq('active', true).limit(1);
    if (data && data[0]) return NextResponse.json({ blocked: true, kind: data[0].kind });
    return NextResponse.json({ blocked: false });
  } catch {
    return NextResponse.json({ blocked: false });
  }
}
