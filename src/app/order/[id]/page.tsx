"use client";
import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { IconArrowLeft, IconCheck, IconMoped, IconPhone, IconCup, IconClockHour3 } from '@tabler/icons-react';

type OrderStatus = { status: string; created_at: string; order_type: string; items: string; total: number };

// Шаги по типу заказа
const STEPS = {
  delivery: [
    { key: 'accepted', label: 'Принят' },
    { key: 'preparing', label: 'Готовится' },
    { key: 'on_the_way', label: 'Курьер в пути', alt: ['ready_for_courier', 'delivering'] },
    { key: 'completed', label: 'У двери' },
  ],
  pickup: [
    { key: 'accepted', label: 'Принят' },
    { key: 'preparing', label: 'Готовится' },
    { key: 'ready_for_pickup', label: 'Готов к выдаче' },
    { key: 'completed', label: 'Выдан' },
  ],
} as const;

const ORDER_IDX: Record<string, number> = {
  pending_payment: -1, review_payment: -1, accepted: 0, preparing: 1,
  ready_for_courier: 2, on_the_way: 2, delivering: 2, ready_for_pickup: 2, completed: 3,
};

function itemsSummary(json: string): string {
  try { return JSON.parse(json).map((it: any) => (it.name || '').replace(/\s*\(\+.+/, '').trim()).filter(Boolean).join(' · '); }
  catch { return ''; }
}

export default function OrderStatusPage() {
  const params = useParams();
  const router = useRouter();
  const id = String(params?.id || '');
  const [o, setO] = useState<OrderStatus | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let alive = true;
    const devSeed: OrderStatus = { status: 'on_the_way', created_at: new Date().toISOString(), order_type: 'delivery', items: JSON.stringify([{ name: 'Нутелла (L)' }, { name: 'Таро (M)' }]), total: 700 };
    const load = () => fetch(`/api/order/status?id=${encodeURIComponent(id)}`)
      .then(r => r.json())
      .then(j => { if (!alive) return; if (j.status) setO(j); else if (process.env.NODE_ENV === 'development') setO(devSeed); setLoading(false); })
      .catch(() => { if (alive && process.env.NODE_ENV === 'development') setO(devSeed); setLoading(false); });
    load();
    const t = setInterval(load, 15000); // живое обновление
    return () => { alive = false; clearInterval(t); };
  }, [id]);

  if (loading) return <div className="min-h-screen bg-base flex items-center justify-center text-muted text-[14px]">Загрузка…</div>;
  if (!o) return (
    <div className="min-h-screen bg-base flex flex-col items-center justify-center gap-4">
      <IconCup size={48} className="text-lavender" />
      <span className="text-ink text-[15px] font-bold">Заказ не найден</span>
      <button onClick={() => router.push('/')} className="h-[46px] px-[24px] bg-accent text-cream rounded-[14px] font-bold text-[13px]">В меню</button>
    </div>
  );

  const isDelivery = o.order_type === 'delivery';
  const steps = isDelivery ? STEPS.delivery : STEPS.pickup;
  const curIdx = ORDER_IDX[o.status] ?? 0;

  return (
    <div className="min-h-screen bg-base text-ink max-w-[440px] mx-auto px-[14px] pt-[14px] pb-[40px]">
      <div className="flex items-center justify-between mb-[14px]">
        <div className="flex items-center gap-[8px]"><button onClick={() => router.push('/profile')} className="active:scale-90"><IconArrowLeft size={21} /></button><span className="text-[16px] font-bold">Заказ #{id}</span></div>
        <span className="text-[11px] text-accent bg-tint px-[10px] py-[4px] rounded-full">{isDelivery ? 'Доставка' : 'Самовывоз'}</span>
      </div>

      {curIdx < 0 && (
        <div className="bg-[#FFF4D6] text-[#9A6B00] rounded-[14px] p-[13px] mb-[14px] flex items-center gap-[9px]">
          <IconClockHour3 size={20} className="shrink-0" />
          <span className="text-[13px] font-semibold">{o.status === 'review_payment' ? 'Проверяем оплату — как подтвердим, сразу начнём готовить' : 'Ждём оплату заказа'}</span>
        </div>
      )}

      <div className="bg-surface rounded-[14px] p-[14px] mb-[14px]">
        <div className="text-[12px] text-muted mb-[2px]">Осталось примерно</div>
        <div className="text-[22px] font-extrabold mb-[14px]">30–60 минут</div>

        {steps.map((s, i) => {
          const done = i < curIdx;
          const current = i === curIdx;
          return (
            <div key={s.key}>
              <div className="flex items-center gap-[10px]">
                <div className={`w-[26px] h-[26px] rounded-full flex items-center justify-center ${done || current ? 'bg-accent' : 'border-[1.5px] border-lav-soft bg-surface'}`}>
                  {(done || current) && (s.label === 'Курьер в пути' ? <IconMoped size={15} className="text-white" /> : <IconCheck size={15} className="text-white" />)}
                </div>
                <span className={`text-[13px] flex-1 ${current ? 'font-bold' : done ? '' : 'text-muted'}`}>{s.label}</span>
                {current && <span className="text-[11px] text-accent">сейчас</span>}
              </div>
              {i < steps.length - 1 && <div className={`w-[2px] h-[14px] ml-[12px] ${i < curIdx ? 'bg-accent' : 'bg-brd'}`} />}
            </div>
          );
        })}
      </div>

      {/* Курьер (для доставки) */}
      {isDelivery && curIdx >= 2 && (
        <a href="tel:+79281265120" className="flex items-center gap-[10px] bg-surface rounded-[14px] px-[12px] py-[11px] mb-[12px]">
          <div className="w-[34px] h-[34px] rounded-full bg-tint flex items-center justify-center text-accent font-bold text-[13px]">К</div>
          <div className="flex-1"><div className="text-[13px] font-semibold">Курьер везёт заказ</div><div className="text-[11px] text-muted">если задерживается — позвони</div></div>
          <span className="flex items-center gap-[5px] text-accent text-[12px] font-semibold"><IconPhone size={16} />Позвонить</span>
        </a>
      )}

      <div className="flex items-center justify-between bg-surface rounded-[14px] px-[12px] py-[11px]">
        <span className="text-[12px] text-muted truncate pr-2">{itemsSummary(o.items)}</span>
        <span className="text-[13px] font-bold shrink-0">{o.total} ₽</span>
      </div>
    </div>
  );
}
