"use client";
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import {
  IconArrowLeft, IconCircleCheck, IconToolsKitchen2, IconMoped, IconRefresh,
  IconUserEdit, IconGift, IconBell, IconMessageCircle, IconChevronRight, IconCup,
  IconPhone, IconBrandTelegram, IconX, IconBrandVk,
} from '@tabler/icons-react';
import { useCartStore } from '../../store/cartStore';
import { SUPPORT_PHONE, SUPPORT_TG, supportPhoneDisplay } from '../../lib/paymentConfig';

function urlBase64ToUint8Array(base64String: string) {
  const padding = '='.repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/');
  const raw = atob(base64);
  const arr = new Uint8Array(raw.length);
  for (let i = 0; i < raw.length; i++) arr[i] = raw.charCodeAt(i);
  return arr;
}

type HistoryOrder = { id: number; status: string; order_type: string; items: string; total: number; created_at: string };

const STATUS_STEP: Record<string, number> = {
  pending_payment: 0, accepted: 1, preparing: 2, ready_for_courier: 3,
  on_the_way: 3, delivering: 3, ready_for_pickup: 3, completed: 4,
};

function itemsSummary(itemsJson: string): string {
  try {
    const arr = JSON.parse(itemsJson);
    return arr.map((it: any) => (it.name || '').replace(/\s*\(\+.+/, '').trim()).filter(Boolean).slice(0, 3).join(', ');
  } catch { return 'Заказ'; }
}

export default function ProfilePage() {
  const router = useRouter();
  const { activeOrders, addItem } = useCartStore();
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [history, setHistory] = useState<HistoryOrder[]>([]);
  const [notifOpen, setNotifOpen] = useState(false);
  const [contactOpen, setContactOpen] = useState(false);
  const [notifState, setNotifState] = useState<'default' | 'granted' | 'denied' | 'unsupported'>('default');
  const [notifBusy, setNotifBusy] = useState(false);
  const [blocked, setBlocked] = useState<{ blocked: boolean; kind?: string }>({ blocked: false });

  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (!('Notification' in window) || !('serviceWorker' in navigator) || !('PushManager' in window)) { setNotifState('unsupported'); return; }
    setNotifState(Notification.permission as any);
  }, []);

  const enablePush = async () => {
    setNotifBusy(true);
    try {
      const perm = await Notification.requestPermission();
      setNotifState(perm as any);
      if (perm !== 'granted') { setNotifBusy(false); return; }
      await navigator.serviceWorker.register('/sw.js').catch(() => {});
      const reg = await navigator.serviceWorker.ready;
      const keyRes = await fetch('/api/push/public-key').then(r => r.json());
      if (keyRes.key) {
        const sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: urlBase64ToUint8Array(keyRes.key) });
        await fetch('/api/push/subscribe', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ phone: localStorage.getItem('bubble_user_phone'), subscription: sub }) });
      }
      setTimeout(() => setNotifOpen(false), 900);
    } catch { /* тихо */ }
    setNotifBusy(false);
  };

  useEffect(() => {
    try { setName(localStorage.getItem('bubble_user_name') || ''); setPhone(localStorage.getItem('bubble_user_phone') || ''); } catch {}
    const ph = (() => { try { return localStorage.getItem('bubble_user_phone') || ''; } catch { return ''; } })();
    if (ph) {
      fetch(`/api/history?phone=${encodeURIComponent(ph)}`)
        .then(r => r.json()).then(j => setHistory((j.orders || []).filter((o: HistoryOrder) => o.status !== 'cancelled'))).catch(() => {});
      fetch(`/api/blocked?phone=${encodeURIComponent(ph)}`)
        .then(r => r.json()).then(j => setBlocked(j || { blocked: false })).catch(() => {});
    }
  }, []);

  const ua = typeof navigator !== 'undefined' ? navigator.userAgent : '';
  const isIOS = /iphone|ipad|ipod/i.test(ua);
  const isStandalone = typeof window !== 'undefined' && (window.matchMedia?.('(display-mode: standalone)')?.matches || (navigator as any).standalone === true);

  const repeat = (o: HistoryOrder) => {
    try {
      const arr = JSON.parse(o.items);
      arr.forEach((it: any, i: number) => addItem({
        cartItemId: `repeat-${o.id}-${i}`, id: 0 as any, name: it.name || '', price: Number(it.price) || 0,
        quantity: it.qty || 1, img: '', size: '', toppings: [],
      } as any));
      router.push('/cart');
    } catch {}
  };

  const active = activeOrders.filter(o => o.status !== 'completed' && o.status !== 'cancelled');

  return (
    <div className="min-h-screen bg-base text-ink max-w-[440px] mx-auto px-[14px] pt-[14px] pb-[40px]">
      <div className="flex items-center gap-[8px] mb-[16px]">
        <button onClick={() => router.push('/')} className="active:scale-90"><IconArrowLeft size={21} /></button>
        <span className="text-[16px] font-bold">Профиль</span>
      </div>

      {/* Пользователь */}
      <div className="flex items-center gap-[12px] mb-[18px]">
        <div className="w-[52px] h-[52px] rounded-full bg-tint flex items-center justify-center text-accent font-bold text-[18px]">{(name || 'Г')[0].toUpperCase()}</div>
        <div><div className="text-[15px] font-bold">{name || 'Гость'}</div><div className="text-[13px] text-muted">{phone || 'телефон не указан'}</div></div>
      </div>

      {/* Блокировка */}
      {blocked.blocked && (
        <div className="bg-[#FBE9E7] rounded-[14px] p-[13px] mb-[16px]">
          <div className="text-[13px] font-bold text-[#C0392B] mb-[3px]">Доступ к заказам ограничен</div>
          <div className="text-[12px] text-[#C0392B]/90 mb-[10px]">{blocked.kind === 'perm' ? 'Номер заблокирован за повторную неявку на доставку.' : 'Заказ был отменён из-за неявки. Чтобы снять блокировку, напишите в поддержку.'}</div>
          {SUPPORT_TG && <a href={`https://t.me/${SUPPORT_TG}`} target="_blank" rel="noreferrer" className="inline-flex items-center gap-[6px] h-[38px] px-[14px] bg-[#C0392B] text-white rounded-[10px] text-[12px] font-bold"><IconBrandTelegram size={16} />Написать в поддержку</a>}
        </div>
      )}

      {/* Активный заказ */}
      {active.map(o => {
        const step = STATUS_STEP[o.status] ?? 1;
        return (
          <button key={o.id} onClick={() => router.push(`/order/${o.id}`)} className="w-full text-left border-[1.5px] border-accent bg-tint rounded-[14px] px-[14px] py-[12px] mb-[16px]">
            <div className="flex items-center justify-between mb-[8px]"><span className="text-[11px] font-bold text-accent">Активный заказ #{o.id}</span><span className="text-[11px] text-accent">подробнее</span></div>
            <div className="flex items-center gap-[6px]">
              <IconCircleCheck size={16} className={step >= 1 ? 'text-accent' : 'text-lav-soft'} />
              <div className={`flex-1 h-[3px] rounded ${step >= 2 ? 'bg-accent' : 'bg-brd'}`} />
              <IconToolsKitchen2 size={16} className={step >= 2 ? 'text-accent' : 'text-muted'} />
              <div className={`flex-1 h-[3px] rounded ${step >= 3 ? 'bg-accent' : 'bg-brd'}`} />
              <IconMoped size={16} className={step >= 3 ? 'text-accent' : 'text-muted'} />
            </div>
          </button>
        );
      })}

      {/* История */}
      <div className="text-[13px] text-muted mb-[8px]">История заказов</div>
      {history.length === 0 ? (
        <div className="text-[12px] text-muted bg-surface rounded-[12px] px-[12px] py-[14px] mb-[18px] text-center">Пока пусто</div>
      ) : history.slice(0, 10).map(o => (
        <div key={o.id} className="flex items-center justify-between border border-brd rounded-[12px] px-[12px] py-[10px] mb-[8px]">
          <div className="min-w-0"><div className="text-[13px] font-semibold truncate">{itemsSummary(o.items)}</div><div className="text-[11px] text-muted">{new Date(o.created_at).toLocaleDateString('ru-RU', { day: 'numeric', month: 'short' })} · {o.total} ₽</div></div>
          <button onClick={() => repeat(o)} className="flex items-center gap-[3px] text-[12px] text-accent font-semibold shrink-0"><IconRefresh size={15} />Повторить</button>
        </div>
      ))}

      {/* Пункты меню */}
      <div className="mt-[10px]">
        {[
          { icon: <IconUserEdit size={19} className="text-muted" />, label: 'Мои данные и адреса', onClick: () => router.push('/profile/info') },
          { icon: <IconGift size={19} className="text-muted" />, label: 'День рождения', right: <span className="text-[12px] text-muted">подарок</span>, onClick: () => router.push('/profile/info') },
          { icon: <IconBell size={19} className="text-muted" />, label: 'Уведомления', right: <span className="text-[12px] text-muted">{notifState === 'granted' ? 'включены' : notifState === 'denied' ? 'выключены' : ''}</span>, onClick: () => setNotifOpen(true) },
          { icon: <IconMessageCircle size={19} className="text-muted" />, label: 'Связаться с кофейней', onClick: () => setContactOpen(true) },
        ].map((r, i, a) => (
          <button key={r.label} onClick={r.onClick} className={`w-full flex items-center gap-[10px] py-[12px] ${i < a.length - 1 ? 'border-b border-brd' : ''}`}>
            {r.icon}<span className="text-[14px] flex-1 text-left">{r.label}</span>
            {r.right || <IconChevronRight size={16} className="text-lav-soft" />}
          </button>
        ))}
      </div>

      {/* Уведомления */}
      {notifOpen && (
        <div className="fixed inset-0 z-[9999] bg-black/60 flex items-center justify-center px-[24px]" onClick={() => setNotifOpen(false)}>
          <div onClick={e => e.stopPropagation()} className="w-full max-w-[320px] bg-surface rounded-[18px] p-[20px] flex flex-col items-center gap-[12px] text-center">
            <div className="w-[48px] h-[48px] rounded-full bg-accent/10 text-accent flex items-center justify-center"><IconBell size={24} /></div>
            <div className="text-[15px] font-bold">Уведомления о заказе</div>
            <div className="text-[12.5px] text-muted">Пришлём уведомление, когда заказ примут, начнём готовить и когда он будет готов.</div>
            {isIOS && !isStandalone ? (
              <div className="text-[12px] text-muted text-left leading-[1.7] bg-tint rounded-[12px] p-[12px]">
                <b className="text-ink">На iPhone</b> уведомления работают только из приложения на экране «Домой»:<br />
                1. Нажмите «Поделиться» <span className="text-accent">↑</span> внизу Safari.<br />
                2. Выберите «На экран „Домой“».<br />
                3. Откройте приложение с новой иконки.<br />
                4. Вернитесь сюда и нажмите «Включить».
              </div>
            ) : notifState === 'granted' ? (
              <div className="text-[13px] font-semibold text-[#1C7A3D]">✓ Уведомления включены</div>
            ) : notifState === 'denied' ? (
              <div className="text-[12px] text-muted">Уведомления отключены в настройках. Разрешите их для сайта в настройках браузера или телефона и вернитесь.</div>
            ) : notifState === 'unsupported' ? (
              <div className="text-[12px] text-muted">Это устройство или браузер не поддерживает уведомления.</div>
            ) : (
              <>
                <div className="text-[12px] text-muted"><b className="text-ink">На Android</b>: нажмите кнопку ниже и разрешите уведомления во всплывающем окне.</div>
                <button onClick={enablePush} disabled={notifBusy} className="h-[44px] w-full bg-accent text-cream rounded-[12px] font-bold text-[13px] disabled:opacity-60">{notifBusy ? 'Включаем…' : 'Включить уведомления'}</button>
              </>
            )}
            <button onClick={() => setNotifOpen(false)} className="text-[12px] text-muted">Закрыть</button>
          </div>
        </div>
      )}

      {/* Связаться с кофейней */}
      {contactOpen && (
        <div className="fixed inset-0 z-[9999] bg-black/60 flex items-center justify-center px-[24px]" onClick={() => setContactOpen(false)}>
          <div onClick={e => e.stopPropagation()} className="w-full max-w-[320px] bg-surface rounded-[18px] p-[20px] flex flex-col gap-[10px]">
            <div className="flex items-center justify-between">
              <div className="text-[15px] font-bold">Связаться с нами</div>
              <button onClick={() => setContactOpen(false)} className="text-muted active:scale-90"><IconX size={20} /></button>
            </div>
            <a href={`tel:${SUPPORT_PHONE}`} className="flex items-center gap-[10px] bg-tint rounded-[12px] px-[12px] py-[11px] active:scale-[0.99]">
              <IconPhone size={19} className="text-accent" /><span className="text-[13px] font-semibold flex-1">Позвонить</span><span className="text-[12px] text-muted">{supportPhoneDisplay()}</span>
            </a>
            {SUPPORT_TG && (
              <a href={`https://t.me/${SUPPORT_TG}`} target="_blank" rel="noreferrer" className="flex items-center gap-[10px] bg-tint rounded-[12px] px-[12px] py-[11px] active:scale-[0.99]">
                <IconBrandTelegram size={19} className="text-accent" /><span className="text-[13px] font-semibold flex-1">Telegram</span><span className="text-[12px] text-muted">@{SUPPORT_TG}</span>
              </a>
            )}
            <a href="https://vk.com/bubblepresent" target="_blank" rel="noreferrer" className="flex items-center gap-[10px] bg-tint rounded-[12px] px-[12px] py-[11px] active:scale-[0.99]">
              <IconBrandVk size={19} className="text-accent" /><span className="text-[13px] font-semibold flex-1">ВКонтакте</span><IconChevronRight size={16} className="text-lav-soft" />
            </a>
          </div>
        </div>
      )}
    </div>
  );
}
