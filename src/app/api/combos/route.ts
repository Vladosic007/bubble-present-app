import { NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabaseAdmin';

// Активные комбо + «комбо дня» (ротация среди участвующих, меняется каждый день).
export async function GET() {
  try {
    const { data } = await supabaseAdmin
      .from('combos').select('*').eq('is_active', true)
      .order('sort', { ascending: true }).order('id', { ascending: true });
    const combos = data || [];
    const pool = combos.filter((c: any) => c.in_rotation);
    let ofDay: any = null;
    if (pool.length) {
      const day = Math.floor(Date.now() / 86_400_000); // номер дня — для честной ротации по кругу
      ofDay = pool[day % pool.length];
    }
    return NextResponse.json({ combos, ofDay });
  } catch {
    return NextResponse.json({ combos: [], ofDay: null });
  }
}
