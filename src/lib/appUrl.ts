// Базовый URL приложения для внутренних вызовов (напр. /api/vk-notify).
// На Vercel без заданного NEXT_PUBLIC_APP_URL берём адрес самого деплоя (VERCEL_URL),
// чтобы превью-деплои работали без ручной настройки.
export function appBaseUrl(): string {
  const explicit = process.env.NEXT_PUBLIC_APP_URL;
  if (explicit) return explicit.replace(/\/$/, '');
  if (process.env.VERCEL_URL) return `https://${process.env.VERCEL_URL}`;
  return 'https://www.bubblepresent.ru';
}
