"use client";
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { IconUserCircle, IconCake, IconPlus, IconShoppingCart } from '@tabler/icons-react';
import { useCartStore } from '../../../store/cartStore';
import MenuChips from '../../../components/MenuChips';
import { DEV_DESSERTS, type Dessert } from '../../../lib/devSeed';

export default function DessertsPage() {
  const router = useRouter();
  const { items, addItem } = useCartStore();
  const [desserts, setDesserts] = useState<Dessert[]>([]);

  useEffect(() => {
    fetch('/api/drinks?category=' + encodeURIComponent('Десерты'))
      .then(r => r.json())
      .then(j => {
        const list = (j.drinks || []).map((d: any) => ({ id: d.id, slug: d.slug || String(d.id), name: d.name, price: d.price_pickup, image: d.image }));
        if (list.length) setDesserts(list);
        else if (process.env.NODE_ENV === 'development') setDesserts(DEV_DESSERTS);
      })
      .catch(() => { if (process.env.NODE_ENV === 'development') setDesserts(DEV_DESSERTS); });
  }, []);

  const cartCount = items.reduce((s, it: any) => s + (it.quantity || 0), 0);
  const cartTotal = items.reduce((s, it: any) => s + (it.price || 0) * (it.quantity || 0), 0);

  const add = (d: Dessert) => addItem({ cartItemId: `dessert-${d.slug}`, id: d.id as any, name: d.name, price: d.price, quantity: 1, img: d.image || '', size: '', toppings: [] } as any);

  return (
    <div className="min-h-screen bg-base text-ink max-w-[440px] mx-auto px-[14px] pt-[14px] pb-[96px]">
      <div className="flex items-center justify-between mb-[12px]">
        <span className="text-[16px] font-bold">Десерты</span>
        <Link href="/profile"><IconUserCircle size={24} className="text-muted" /></Link>
      </div>

      <div className="mb-[16px]"><MenuChips active="desserts" /></div>

      {desserts.length === 0 ? (
        <div className="flex flex-col items-center justify-center gap-3 mt-[70px] text-center">
          <IconCake size={44} className="text-lavender" />
          <span className="text-muted text-[13px]">Скоро добавим десерты</span>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-[12px]">
          {desserts.map(d => (
            <div key={d.slug} className="bg-surface rounded-[14px] overflow-hidden">
              <div className="aspect-[3/4] img-ph flex items-center justify-center relative">
                {d.image ? (/* eslint-disable-next-line @next/next/no-img-element */ <img src={d.image} alt={d.name} className="absolute inset-0 w-full h-full object-cover" />) : <IconCake size={28} className="text-lavender" />}
              </div>
              <div className="px-[10px] py-[9px]">
                <div className="text-[13px] font-semibold mb-[6px] truncate">{d.name}</div>
                <div className="flex items-center justify-between">
                  <span className="text-[13px] text-muted">{d.price} ₽</span>
                  <button onClick={() => add(d)} className="w-[28px] h-[28px] rounded-[9px] bg-accent text-cream flex items-center justify-center active:scale-90"><IconPlus size={18} /></button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="fixed bottom-0 left-0 right-0 z-20 max-w-[440px] mx-auto px-[14px] pb-[14px] pt-[6px] pointer-events-none">
        <button onClick={() => router.push('/cart')} className="pointer-events-auto w-full flex items-center justify-between bg-accent text-cream rounded-[14px] px-[16px] py-[13px] shadow-[0_8px_24px_rgba(92,69,145,0.35)] active:scale-[0.99]">
          <span className="flex items-center gap-[8px] text-[14px] font-bold"><IconShoppingCart size={20} /> Корзина · {cartCount}</span>
          <span className="text-[14px] font-bold">{cartTotal} ₽</span>
        </button>
      </div>
    </div>
  );
}
