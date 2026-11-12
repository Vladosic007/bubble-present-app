// Проверка загруженного чека по распознанному тексту (OCR).
// Один и тот же код гоняем на клиенте (мгновенная подсказка) и на сервере (не доверяем клиенту).
// Задача — отсечь «фигню» (мемы/левые фото): на настоящем чеке перевода должна быть
// сумма заказа И признаки перевода (СБП / банк / получатель / «успешно»).

export type ReceiptAnalysis = {
  ok: boolean;
  amountFound: boolean;
  markers: string[];
};

// Достаём из текста все денежные числа (целые рубли). Терпим пробелы-разделители тысяч
// и копейки после запятой/точки: "1 500", "1500,00", "250.00 ₽" → 1500, 1500, 250.
function extractAmounts(text: string): number[] {
  const out: number[] = [];
  // Токен: цифра, дальше цифры/пробелы/неразрывные пробелы, опц. копейки
  const re = /\d[\d  ]*(?:[.,]\d{2})?/g;
  const m = text.match(re) || [];
  for (const tok of m) {
    const cleaned = tok.replace(/[  ]/g, '');          // убираем разделители тысяч
    const intPart = cleaned.replace(/[.,]\d{2}$/, '');       // отбрасываем копейки
    if (!intPart) continue;
    const n = parseInt(intPart, 10);
    if (Number.isFinite(n) && n > 0 && n < 1000000) out.push(n);
  }
  return out;
}

// Нормализуем частые ошибки OCR в контексте цифр (буквы, похожие на цифры)
function digitFix(text: string): string {
  return text
    .replace(/[oOоО]/g, '0')
    .replace(/[lІ|]/g, '1')
    .replace(/[Зз]/g, '3')   // кириллическая З ~ 3 (в рус. OCR бывает)
    .replace(/[бБ]/g, '6')
    .replace(/[^\S\r\n]+/g, ' ');
}

export function analyzeReceiptText(rawText: string, amount: number): ReceiptAnalysis {
  const text = (rawText || '').toLowerCase().replace(/ /g, ' ');

  // Сумма: ищем и в исходном тексте, и в «починенном» под цифры
  const nums = new Set<number>([...extractAmounts(text), ...extractAmounts(digitFix(text))]);
  const amountFound = nums.has(amount);

  const markers: string[] = [];
  if (/сбп|быстрых\s*платеж|systema|sbp/.test(text)) markers.push('сбп');
  if (/перевод|перечисл|отправл|оплат|платеж|платёж|перечисление/.test(text)) markers.push('перевод');
  if (/т-?\s*банк|тинькоф|tinkoff|t-?bank|тбанк/.test(text)) markers.push('банк');
  if (/успешн|выполнен|проведен|готово|зачислен|исполнен/.test(text)) markers.push('успешно');
  if (/получател|кому|адресат|контакт/.test(text)) markers.push('получатель');
  if (/\b\d{1,2}[.:]\d{2}\b/.test(text) || /\b\d{1,2}\s*(?:янв|фев|мар|апр|ма[йя]|июн|июл|авг|сен|окт|ноя|дек)/.test(text)) markers.push('дата');

  // Настоящий чек: сумма сошлась И есть хотя бы один признак перевода.
  const ok = amountFound && markers.length >= 1;
  return { ok, amountFound, markers };
}
