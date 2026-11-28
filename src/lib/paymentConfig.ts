// Режим оплаты. ВРЕМЕННО (на период смены банка у ИП) — ручной перевод по СБП с чеком.
// Через неделю вернуть онлайн-оплату: NEXT_PUBLIC_PAYMENT_MODE=online (или убрать переменную).
//   online     — ЮKassa (как было)
//   sbp_manual — перевод по СБП на номер + загрузка чека + проверка в админке
export const PAYMENT_MODE: 'online' | 'sbp_manual' =
  (process.env.NEXT_PUBLIC_PAYMENT_MODE === 'sbp_manual') ? 'sbp_manual' : 'online';

// Реквизиты для перевода по СБП. Показываются клиенту (не секрет — это и есть платёжный номер).
// Можно переопределить через переменные окружения, не трогая код.
export const SBP_PHONE_RAW = (process.env.NEXT_PUBLIC_SBP_PHONE || '89959300704').replace(/\D/g, '');
export const SBP_BANK = process.env.NEXT_PUBLIC_SBP_BANK || 'Т-Банк';
export const SBP_NAME = process.env.NEXT_PUBLIC_SBP_NAME || 'Владислав Олегович К.';

// Поддержка (связаться с кофейней / разблокировка).
export const SUPPORT_PHONE = process.env.NEXT_PUBLIC_SUPPORT_PHONE || '+79002759064';
export const SUPPORT_TG = process.env.NEXT_PUBLIC_SUPPORT_TG || 'zaotm'; // t.me/zaotm

export function supportPhoneDisplay(): string {
  const d = SUPPORT_PHONE.replace(/\D/g, '').replace(/^8/, '7').slice(1, 11);
  return d.length === 10 ? `+7 (${d.slice(0, 3)}) ${d.slice(3, 6)}-${d.slice(6, 8)}-${d.slice(8, 10)}` : SUPPORT_PHONE;
}

// Телефон в виде +7 (XXX) XXX-XX-XX для показа
export function sbpPhoneDisplay(): string {
  const d = SBP_PHONE_RAW.replace(/^8/, '7').replace(/^7/, '').slice(0, 10);
  if (d.length !== 10) return SBP_PHONE_RAW;
  return `+7 (${d.slice(0, 3)}) ${d.slice(3, 6)}-${d.slice(6, 8)}-${d.slice(8, 10)}`;
}

// Телефон для копирования/набора: +7XXXXXXXXXX
export function sbpPhonePlain(): string {
  const d = SBP_PHONE_RAW.replace(/^8/, '7');
  return d.startsWith('7') ? '+' + d : '+7' + d;
}
