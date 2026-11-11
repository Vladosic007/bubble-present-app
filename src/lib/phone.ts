// Нормализация телефона — общая утилита (раньше жила в coins.ts).
// 10/11 цифр, ведущая 8 → 7.
export function normalizePhone(phone: string): string {
  return (phone || '').replace(/\D/g, '').replace(/^8/, '7');
}

// 0–10 цифр номера без кода страны
export function extractPhoneDigits(val: string): string {
  let d = (val || '').replace(/\D/g, '');
  if (d.startsWith('7') || d.startsWith('8')) d = d.slice(1);
  return d.slice(0, 10);
}

// Форматирует цифры в +7 (XXX) XXX-XX-XX
export function formatPhoneDigits(d: string): string {
  const s = (d || '').slice(0, 10);
  let r = '+7';
  if (s.length > 0) r += ' (' + s.slice(0, 3);
  if (s.length >= 3) r += ') ' + s.slice(3, 6);
  if (s.length >= 6) r += '-' + s.slice(6, 8);
  if (s.length >= 8) r += '-' + s.slice(8, 10);
  return r;
}

// Обработчик ввода телефона с «умным» бэкспейсом (удаление разделителей)
export function handlePhoneInput(prevFormatted: string, rawValue: string): string {
  const prev = extractPhoneDigits(prevFormatted);
  const next = extractPhoneDigits(rawValue);
  let res = next;
  if (next.length === prev.length && rawValue.length < prevFormatted.length) res = prev.slice(0, -1);
  return formatPhoneDigits(res);
}
