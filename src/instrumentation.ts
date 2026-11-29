// Запускается один раз при старте сервера Next.js.
// На Vercel (serverless) фоновый setInterval не живёт — там планировщик
// дёргает внешний крон через /api/cron. Интервальный режим — только для
// обычного сервера/локалки (НЕ Vercel).
export async function register() {
  if (process.env.NEXT_RUNTIME === 'nodejs' && !process.env.VERCEL) {
    const { startScheduler } = await import('./lib/scheduler');
    startScheduler();
  }
}
