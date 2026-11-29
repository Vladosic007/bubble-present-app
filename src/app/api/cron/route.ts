import { NextResponse } from 'next/server';
import { runSchedulerTick } from '@/lib/scheduler';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

// Один «тик» планировщика. На Vercel фоновых процессов нет — дёргается внешним
// кроном (cron-job.org) раз в минуту: GET /api/cron?key=CRON_SECRET,
// либо Vercel Cron (Authorization: Bearer CRON_SECRET).
async function handle(req: Request) {
  const { searchParams } = new URL(req.url);
  const auth = req.headers.get('authorization') || '';
  const bearer = auth.startsWith('Bearer ') ? auth.slice(7) : '';
  const key = req.headers.get('x-cron-key') || searchParams.get('key') || bearer;

  if (!process.env.CRON_SECRET || key !== process.env.CRON_SECRET) {
    return NextResponse.json({ error: 'forbidden' }, { status: 403 });
  }
  await runSchedulerTick();
  return NextResponse.json({ ok: true, at: new Date().toISOString() });
}

export async function GET(req: Request) { return handle(req); }
export async function POST(req: Request) { return handle(req); }
