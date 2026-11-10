"use client";
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import {
  IconArrowLeft, IconCircleCheck, IconToolsKitchen2, IconMoped, IconRefresh,
  IconUserEdit, IconGift, IconBell, IconMessageCircle, IconChevronRight, IconCup,
} from '@tabler/icons-react';
import { useCartStore } from '../../store/cartStore';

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

  useEffect(() => {
    try { setName(localStorage.getItem('bubble_user_name') || ''); setPhone(localStorage.getItem('bubble_user_phone') || ''); } catch {}
    const ph = (() => { try { return localStorage.getItem('bubble_user_phone') || ''; } catch { return ''; } })();
    if (ph) {
      fetch(`/api/history?phone=${encodeURIComponent(ph)}`)
        .then(r => r.json()).then(j => setHistory((j.orders || []).filter((o: HistoryOrder) => o.status !== 'cancelled'))).catch(() => {});
    }
  }, []);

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
          { icon: <IconBell size={19} className="text-muted" />, label: 'Уведомления', onClick: () => {} },
          { icon: <IconMessageCircle size={19} className="text-muted" />, label: 'Связаться с кофейней', onClick: () => { window.location.href = 'tel:+79281265120'; } },
        ].map((r, i, a) => (
          <button key={r.label} onClick={r.onClick} className={`w-full flex items-center gap-[10px] py-[12px] ${i < a.length - 1 ? 'border-b border-brd' : ''}`}>
            {r.icon}<span className="text-[14px] flex-1 text-left">{r.label}</span>
            {r.right || <IconChevronRight size={16} className="text-lav-soft" />}
          </button>
        ))}
      </div>
    </div>
  );
}
