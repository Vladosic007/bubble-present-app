import { NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabaseAdmin';

// Один напиток по slug — для динамической карточки /menu/[category]/[slug].
export async function GET(_req: Request, { params }: { params: Promise<{ slug: string }> }) {
  try {
    const { slug } = await params;
    if (!slug) return NextResponse.json({ drink: null }, { status: 400 });
    const { data, error } = await supabaseAdmin
      .from('drinks').select('*').eq('slug', slug).eq('is_active', true).limit(1).maybeSingle();
    if (error) return NextResponse.json({ drink: null }, { status: 500 });
    return NextResponse.json({ drink: data || null });
  } catch {
    return NextResponse.json({ drink: null }, { status: 500 });
  }
}
