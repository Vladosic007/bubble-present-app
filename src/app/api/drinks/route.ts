import { NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabaseAdmin';

// Категории, которые в тестовом режиме — доступны только под boss-ключом.
// Меняешь тут — открываешь клиентам.
const RESTRICTED_CATEGORIES = new Set(['Азиатка']); // Десерты открыты (переработка v2)

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    if (searchParams.get('debug') === '1') {
      let qErr: string | null = null, cnt: number | null = null;
      try {
        const { data, error } = await supabaseAdmin.from('drinks').select('id').eq('is_active', true).limit(1);
        qErr = error ? error.message : null;
        cnt = data ? data.length : null;
      } catch (e) { qErr = 'throw: ' + String(e); }
      return NextResponse.json({
        hasUrl: !!process.env.NEXT_PUBLIC_SUPABASE_URL,
        hasKey: !!process.env.SUPABASE_SERVICE_ROLE_KEY,
        keyLen: (process.env.SUPABASE_SERVICE_ROLE_KEY || '').length,
        keyPrefix: (process.env.SUPABASE_SERVICE_ROLE_KEY || '').slice(0, 10),
        urlHost: (process.env.NEXT_PUBLIC_SUPABASE_URL || '').replace('https://', '').slice(0, 14),
        qErr, cnt,
      });
    }
    const category = searchParams.get('category');
    const bossKey = req.headers.get('x-boss-key');
    const isBoss = !!process.env.BOSS_PASSWORD && bossKey === process.env.BOSS_PASSWORD;

    // Тестовые категории — только для босса
    if (category && RESTRICTED_CATEGORIES.has(category) && !isBoss) {
      return NextResponse.json({ drinks: [] });
    }

    let q = supabaseAdmin.from('drinks').select('*').eq('is_active', true)
      .order('sort', { ascending: true, nullsFirst: false }).order('id', { ascending: true });
    if (category) {
      q = q.eq('category', category);
    } else if (!isBoss) {
      // Общий запрос без категории — тоже скрываем тестовые
      q = q.not('category', 'in', `(${[...RESTRICTED_CATEGORIES].map(c => `"${c}"`).join(',')})`);
    }

    const { data, error } = await q;
    if (error) return NextResponse.json({ drinks: [] });
    return NextResponse.json({ drinks: data || [] });
  } catch {
    return NextResponse.json({ drinks: [] });
  }
}
