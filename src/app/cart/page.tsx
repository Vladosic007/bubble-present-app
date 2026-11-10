"use client";
import { useRouter } from 'next/navigation';
import { IconArrowLeft, IconCup, IconMinus, IconPlus, IconTrash } from '@tabler/icons-react';
import { useCartStore } from '../../store/cartStore';

// МИНИМАЛЬНАЯ корзина (фаза 3). Полное оформление по эталону — в фазе 4.
export default function CartPage() {
  const router = useRouter();
  const { items, orderType, setOrderType, changeQuantity, removeItem } = useCartStore();

  const total = items.reduce((s, it: any) => s + (it.price || 0) * (it.quantity || 0), 0);

  return (
    <div className="min-h-screen bg-base text-ink max-w-[440px] mx-auto px-[14px] pt-[14px] pb-[120px]">
      <div className="flex items-center gap-[8px] mb-[14px]">
        <button onClick={() => router.back()} className="active:scale-90"><IconArrowLeft size={21} /></button>
        <span className="text-[16px] font-bold">Корзина</span>
      </div>

      {items.length === 0 ? (
        <div className="flex flex-col items-center justify-center gap-4 mt-[80px] text-center">
          <IconCup size={48} className="text-lavender" />
          <span className="text-muted text-[14px]">Корзина пуста</span>
          <button onClick={() => router.push('/')} className="h-[46px] px-[24px] bg-accent text-cream rounded-[14px] font-bold text-[13px]">В меню</button>
        </div>
      ) : (
        <>
          {items.map((it: any) => (
            <div key={it.cartItemId} className="bg-surface rounded-[14px] p-[10px] mb-[8px] flex items-center gap-[10px]">
              <div className="w-[44px] h-[44px] rounded-[10px] bg-tint flex items-center justify-center overflow-hidden shrink-0">
                {it.img ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={it.img} alt="" className="w-full h-full object-cover" />
                ) : <IconCup size={22} className="text-lavender" />}
              </div>
              <div className="flex-1 min-w-0">
                <div className="text-[13px] font-semibold truncate">{it.name}</div>
                <div className="text-[13px] font-bold mt-[2px]">{(it.price || 0) * (it.quantity || 0)} ₽</div>
              </div>
              <div className="flex items-center gap-[10px] bg-tint rounded-[12px] px-[10px] py-[6px]">
                <button onClick={() => it.quantity > 1 ? changeQuantity(it.cartItemId, -1) : removeItem(it.cartItemId)} className="text-accent active:scale-90">
                  {it.quantity > 1 ? <IconMinus size={16} /> : <IconTrash size={16} />}
                </button>
                <span className="text-[14px] font-bold w-[14px] text-center">{it.quantity}</span>
                <button onClick={() => changeQuantity(it.cartItemId, 1)} className="text-accent active:scale-90"><IconPlus size={16} /></button>
              </div>
            </div>
          ))}

          <div className="flex bg-surface rounded-[12px] p-[3px] mt-[14px] mb-[14px]">
            {(['pickup', 'delivery'] as const).map(t => (
              <button key={t} onClick={() => setOrderType(t)} className={`flex-1 text-center text-[13px] py-[8px] rounded-[9px] ${orderType === t ? 'bg-accent text-cream font-bold' : 'text-muted'}`}>
                {t === 'pickup' ? 'Самовывоз' : 'Доставка'}
              </button>
            ))}
          </div>

          <div className="fixed bottom-0 left-0 right-0 max-w-[440px] mx-auto px-[14px] pb-[14px] pt-[6px]">
            <div className="flex items-center justify-between bg-accent text-cream rounded-[14px] px-[16px] py-[14px] opacity-60">
              <span className="text-[14px] font-bold">Оформление · скоро</span>
              <span className="text-[14px] font-bold">{total} ₽</span>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
