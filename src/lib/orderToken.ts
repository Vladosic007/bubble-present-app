// Токен идемпотентности заказа: один «черновик оплаты» = один client_token.
// Обновление страницы / повторный тап «Оплатить» не плодят заказы (сервер дедупит).
const KEY = 'bubble_order_token';

function newToken(): string {
  try { if (crypto?.randomUUID) return crypto.randomUUID(); } catch {}
  return 'tok-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 10);
}

export function getOrderToken(): string {
  try {
    let t = localStorage.getItem(KEY);
    if (!t) { t = newToken(); localStorage.setItem(KEY, t); }
    return t;
  } catch { return newToken(); }
}

// Следующий заказ — новый токен (вызывать после успешного оформления)
export function resetOrderToken(): void {
  try { localStorage.removeItem(KEY); } catch {}
}
