// Нормализация телефона — общая утилита (раньше жила в coins.ts).
// 10/11 цифр, ведущая 8 → 7.
export function normalizePhone(phone: string): string {
  return (phone || '').replace(/\D/g, '').replace(/^8/, '7');
}
