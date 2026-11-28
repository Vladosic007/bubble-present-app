import { NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabaseAdmin';
import { slugify } from '@/lib/translit';

export const runtime = 'nodejs';

const MAX_BYTES = 3 * 1024 * 1024; // 3 МБ (жёсткий лимит)

function sniffImage(buf: Buffer): { ext: string; mime: string } | null {
  if (buf.length < 12) return null;
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return { ext: 'jpg', mime: 'image/jpeg' };
  if (buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47) return { ext: 'png', mime: 'image/png' };
  if (buf.toString('ascii', 0, 4) === 'RIFF' && buf.toString('ascii', 8, 12) === 'WEBP') return { ext: 'webp', mime: 'image/webp' };
  return null;
}

// Загрузка фото напитка в ПУБЛИЧНЫЙ бакет drinks. Только админ. Возвращает публичный URL.
export async function POST(req: Request) {
  try {
    const key = req.headers.get('x-admin-key');
    if (!process.env.ADMIN_PASSWORD || key !== process.env.ADMIN_PASSWORD) {
      return NextResponse.json({ error: 'forbidden' }, { status: 403 });
    }
    const { image, name } = await req.json();
    if (typeof image !== 'string' || !image.startsWith('data:image/')) {
      return NextResponse.json({ error: 'bad_image', message: 'Нужна картинка' }, { status: 400 });
    }
    const buf = Buffer.from(image.slice(image.indexOf(',') + 1), 'base64');
    if (!buf.length || buf.length > MAX_BYTES) {
      return NextResponse.json({ error: 'bad_image', message: 'Файл повреждён или больше 6 МБ' }, { status: 400 });
    }
    const kind = sniffImage(buf);
    if (!kind) return NextResponse.json({ error: 'bad_image', message: 'Поддерживаем jpg/png/webp' }, { status: 400 });

    try { await (supabaseAdmin as any).storage.createBucket('drinks', { public: true }); } catch { /* уже есть */ }

    const base = slugify(name || 'drink');
    const path = `${base}-${Date.now()}.${kind.ext}`;
    const up = await (supabaseAdmin as any).storage.from('drinks').upload(path, buf, { contentType: kind.mime, upsert: true });
    if (up.error) {
      console.error('drink-image upload error', up.error);
      return NextResponse.json({ error: 'storage', message: 'Не удалось загрузить фото' }, { status: 500 });
    }
    const { data } = (supabaseAdmin as any).storage.from('drinks').getPublicUrl(path);
    return NextResponse.json({ ok: true, url: data?.publicUrl || '' });
  } catch (e) {
    console.error('drink-image error', e);
    return NextResponse.json({ error: 'server' }, { status: 500 });
  }
}
