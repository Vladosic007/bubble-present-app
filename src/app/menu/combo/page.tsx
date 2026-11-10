"use client";
import { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { IconUserCircle, IconCup, IconPlus, IconShoppingCart } from '@tabler/icons-react';
import { useCartStore } from '../../../store/cartStore';
import MenuChips from '../../../components/MenuChips';
import { DEV_COMBOS, type Combo } from '../../../lib/devSeed';

export default function CombosPage() {
  const router = useRouter();
  const { items, addItem } = useCartStore();
  const [combos, setCombos] = useState<Combo[]>([]);
  const [ofDay, setOfDay] = useState<Combo | null>(null);

  useEffect(() => {
    fetch('/api/combos')
      .then(r => r.json())
      .then(j => {
        if ((j.combos || []).length) { setCombos(j.combos); setOfDay(j.ofDay || null); }
        else if (process.env.NODE_ENV === 'development') {
          setCombos(DEV_COMBOS);
          const day = Math.floor(Date.now() / 86_400_000);
          setOfDay(DEV_COMBOS[day % DEV_COMBOS.length]);
        }
      })
      .catch(() => {
        if (process.env.NODE_ENV === 'development') { setCombos(DEV_COMBOS); setOfDay(DEV_COMBOS[0]); }
      });
  }, []);

  const cartCount = items.reduce((s, it: any) => s + (it.quantity || 0), 0);
  const cartTotal = items.reduce((s, it: any) => s + (it.price || 0) * (it.quantity || 0), 0);

  const addCombo = (c: Combo, ofDayPrice?: number) => {
    const price = ofDayPrice ?? c.price;
    addItem({ cartItemId: `combo-${c.id}${ofDayPrice ? '-day' : ''}`, id: c.id as any, name: `Комбо: ${c.name}`, price, quantity: 1, img: c.image || '', size: '', toppings: [] } as any);
  };

  const dayPrice = useMemo(() => ofDay ? Math.round(ofDay.price * (1 - (ofDay.of_day_discount || 15) / 100)) : 0, [ofDay]);
  const rest = combos.filter(c => !ofDay || c.id !== ofDay.id);

  return (
    <div className="min-h-screen bg-base text-ink max-w-[440px] mx-auto px-[14px] pt-[14px] pb-[96px]">
      <div className="flex items-center justify-between mb-[12px]">
        <span className="text-[16px] font-bold">Комбо</span>
        <Link href="/profile"><IconUserCircle size={24} className="text-muted" /></Link>
      </div>

      {/* Навигация по меню */}
      <div className="mb-[16px]"><MenuChips active="combo" /></div>

      {/* Комбо дня */}
      {ofDay && (
        <div className="rounded-[16px] overflow-hidden mb-[18px] border-[1.5px] border-accent">
          <div className="relative h-[120px] img-ph flex items-center justify-center">
            {ofDay.image ? (/* eslint-disable-next-line @next/next/no-img-element */ <img src={ofDay.image} alt={ofDay.name} className="absolute inset-0 w-full h-full object-cover" />) : <IconCup size={40} className="text-lavender" />}
            <span className="absolute top-[10px] left-[10px] bg-accent text-cream text-[11px] font-bold px-[10px] py-[4px] rounded-full">Комбо дня · −{ofDay.of_day_discount || 15}% сегодня</span>
          </div>
          <div className="flex items-center justify-between px-[14px] py-[12px]">
            <div>
              <div className="text-[14px] font-bold">{ofDay.name}</div>
              <div className="text-[13px] text-accent">{dayPrice} ₽ <span className="text-muted line-through text-[11px]">{ofDay.price} ₽</span></div>
            </div>
            <button onClick={() => addCombo(ofDay, dayPrice)} className="w-[44px] h-[44px] rounded-[12px] bg-accent text-cream flex items-center justify-center active:scale-95"><IconPlus size={22} /></button>
          </div>
        </div>
      )}

      <div className="text-[13px] text-muted mb-[10px]">Все комбо</div>
      <div className="grid grid-cols-2 gap-[12px]">
        {rest.map(c => (
          <div key={c.id} className="bg-surface rounded-[14px] overflow-hidden">
            <div className="aspect-[3/4] img-ph flex items-center justify-center relative">
              {c.image ? (/* eslint-disable-next-line @next/next/no-img-element */ <img src={c.image} alt={c.name} className="absolute inset-0 w-full h-full object-cover" />) : <IconCup size={26} className="text-lavender" />}
            </div>
            <div className="px-[10px] py-[8px]">
              <div className="text-[12px] font-semibold mb-[5px] truncate">{c.name}</div>
              <div className="flex items-center justify-between">
                <span className="text-[12px] text-muted">{c.price} ₽</span>
                <button onClick={() => addCombo(c)} className="w-[26px] h-[26px] rounded-[8px] bg-accent text-cream flex items-center justify-center active:scale-90"><IconPlus size={16} /></button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Кнопка корзины */}
      <div className="fixed bottom-0 left-0 right-0 z-20 max-w-[440px] mx-auto px-[14px] pb-[14px] pt-[6px] pointer-events-none">
        <button onClick={() => router.push('/cart')} className="pointer-events-auto w-full flex items-center justify-between bg-accent text-cream rounded-[14px] px-[16px] py-[13px] shadow-[0_8px_24px_rgba(92,69,145,0.35)] active:scale-[0.99]">
          <span className="flex items-center gap-[8px] text-[14px] font-bold"><IconShoppingCart size={20} /> Корзина · {cartCount}</span>
          <span className="text-[14px] font-bold">{cartTotal} ₽</span>
        </button>
      </div>
    </div>
  );
}
