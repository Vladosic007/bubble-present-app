"use client";
import { useState, useEffect, useMemo, Suspense } from 'react';
import Link from 'next/link';
import { useSearchParams, useRouter } from 'next/navigation';
import {
  IconMapPin, IconSparkles, IconDiscount2, IconStar, IconCup,
  IconMoonStars, IconPlus, IconShoppingCart,
} from '@tabler/icons-react';
import { useCartStore } from '../store/cartStore';
import { basePrice, itemPrice } from '../lib/pricing';
import CosmicBg from '../components/CosmicBg';
import ScrollTopButton from '../components/ScrollTopButton';
import MenuChips, { CHIP_TO_CATEGORY } from '../components/MenuChips';
import { DEV_DRINKS, DEV_STORIES, DEV_COMBOS, BABL_TI_SUBCATS, CLASSIC_CATS, type MenuDrink, type Combo } from '../lib/devSeed';

const CAT_SLUG: Record<string, string> = {
  'Бабл милк ти': 'tea', 'Бабл кофе': 'coffee', 'Бабл лим': 'lim', 'Бабл матча': 'matcha',
  'Чай': 'classic-tea', 'Кофе': 'classic-coffee', 'Какао': 'cacao', 'Десерты': 'desserts',
};
const STORY_ICON: Record<string, React.ReactNode> = {
  discount: <IconDiscount2 size={22} />, star: <IconStar size={22} />, cup: <IconCup size={22} />, moon: <IconMoonStars size={22} />,
};

export default function Home() {
  return <Suspense fallback={<div className="min-h-screen bg-base" />}><HomeInner /></Suspense>;
}

function HomeInner() {
  const searchParams = useSearchParams();
  const activeKey = searchParams.get('cat') || 'tea';
  const activeCat = CHIP_TO_CATEGORY[activeKey] || 'Бабл милк ти';

  const router = useRouter();
  const { orderType, setOrderType, items, addItem } = useCartStore();
  const [drinks, setDrinks] = useState<MenuDrink[]>([]);
  const [ofDay, setOfDay] = useState<Combo | null>(null);

  useEffect(() => {
    fetch('/api/drinks')
      .then(r => r.json())
      .then(j => {
        const list: MenuDrink[] = j.drinks || [];
        if (list.length) setDrinks(list);
        else if (process.env.NODE_ENV === 'development') setDrinks(DEV_DRINKS);
      })
      .catch(() => { if (process.env.NODE_ENV === 'development') setDrinks(DEV_DRINKS); });

    // Комбо дня (ротация по дню — на сервере; в dev крутим из сида)
    const devDay = () => { const d = Math.floor(Date.now() / 86_400_000); return DEV_COMBOS[d % DEV_COMBOS.length]; };
    fetch('/api/combos')
      .then(r => r.json())
      .then(j => {
        if (j.ofDay) setOfDay(j.ofDay);
        else if ((j.combos || []).length) setOfDay(j.combos[0]);
        else if (process.env.NODE_ENV === 'development') setOfDay(devDay());
      })
      .catch(() => { if (process.env.NODE_ENV === 'development') setOfDay(devDay()); });
  }, []);

  const isClassic = activeKey === 'classic';
  const shown = useMemo(
    () => isClassic ? drinks.filter(d => CLASSIC_CATS.includes(d.category)) : drinks.filter(d => d.category === activeCat),
    [drinks, activeCat, isClassic]
  );

  const cartCount = items.reduce((s, it: any) => s + (it.quantity || 0), 0);
  const cartTotal = items.reduce((s, it: any) => s + (it.price || 0) * (it.quantity || 0), 0);

  const dayDiscount = ofDay?.of_day_discount ?? 15;
  const dayPrice = ofDay ? Math.round(ofDay.price * (1 - dayDiscount / 100)) : 0;
  const addComboOfDay = () => {
    if (!ofDay) return;
    addItem({ cartItemId: `combo-day-${ofDay.id}`, id: ofDay.id as any, name: `Комбо дня: ${ofDay.name}`, price: dayPrice || ofDay.price, quantity: 1, img: ofDay.image || '', size: '', toppings: [], category: 'Комбо' } as any);
    router.push('/cart');
  };

  const quickAdd = (d: MenuDrink) => {
    addItem({
      cartItemId: `${d.slug}-M-cold-tapioca`, id: d.id as any,
      name: `${d.name} (M) (+ Холодный, Тапиока)`, price: itemPrice(d, orderType, {}),
      quantity: 1, img: d.image || '', size: 'M', toppings: ['Холодный', 'Тапиока'], category: d.category,
    } as any);
  };

  return (
    <div className="relative min-h-screen bg-base text-ink">
      <CosmicBg />
      <div className="relative z-10 max-w-[440px] mx-auto px-[14px] pt-[14px] pb-[96px]">
        {/* Шапка */}
        <div className="flex items-center justify-between mb-1">
          <span className="flex items-center gap-[5px] text-[13px]"><IconMapPin size={17} className="text-accent" /> Таганрог</span>
          <Link href="/profile" className="w-[34px] h-[34px] rounded-full bg-accent text-cream flex items-center justify-center font-bold text-[14px] active:scale-95 transition-transform">В</Link>
        </div>
        <div className="text-[19px] font-extrabold mb-[2px]">bubble present</div>
        <div className="flex items-center gap-[5px] text-[12px] text-muted mb-[14px]">good drinks. good mood. <IconSparkles size={13} className="text-lavender" /></div>

        {/* Самовывоз / Доставка */}
        <div className="flex bg-surface rounded-[12px] p-[3px] mb-[16px] shadow-sm">
          {(['pickup', 'delivery'] as const).map(t => (
            <button key={t} onClick={() => setOrderType(t)} className={`flex-1 text-center text-[13px] py-[8px] rounded-[9px] transition-colors ${orderType === t ? 'bg-accent text-cream font-bold' : 'text-muted'}`}>{t === 'pickup' ? 'Самовывоз' : 'Доставка'}</button>
          ))}
        </div>

        {/* Сторис */}
        <div className="flex gap-[13px] mb-[16px] overflow-x-auto no-scrollbar">
          {DEV_STORIES.map((s, i) => (
            <button key={s.id} className="text-center shrink-0 active:scale-95 transition-transform">
              <div className={`w-[54px] h-[54px] rounded-full flex items-center justify-center mb-[5px] border-2 ${i === 0 ? 'bg-dark border-lavender text-lav-soft' : 'bg-surface border-lav-soft text-lavender'}`}>{STORY_ICON[s.icon || 'star']}</div>
              <span className="text-[10px] text-muted">{s.title}</span>
            </button>
          ))}
        </div>

        {/* Комбо дня — одно на день, по + сразу в корзину */}
        {ofDay && (
          <button onClick={addComboOfDay} className="w-full text-left flex items-center justify-between bg-dark rounded-[16px] p-[14px] mb-[16px] active:scale-[0.99] transition-transform">
            <div>
              <div className="text-[11px] font-bold text-[#C9B8E8] mb-[3px]">Комбо дня · −{dayDiscount}% сегодня</div>
              <div className="text-[15px] font-bold text-cream mb-[3px]">{ofDay.name}</div>
              <div className="text-[14px] text-lav-soft">{dayPrice} ₽ <span className="text-muted line-through text-[11px]">{ofDay.price} ₽</span></div>
            </div>
            <span className="w-[46px] h-[46px] rounded-[13px] bg-lavender text-dark flex items-center justify-center shrink-0"><IconPlus size={22} /></span>
          </button>
        )}

        {/* Навигация по меню */}
        <div className="mb-[14px]"><MenuChips active={activeKey} /></div>

        {/* Сетка напитков: Классика — по категориям, Бабл-ти — по подразделам, иначе плоская */}
        {isClassic ? (
          CLASSIC_CATS.map(cat => {
            const group = shown.filter(d => d.category === cat);
            if (!group.length) return null;
            return (
              <div key={cat}>
                <div className="text-[15px] font-extrabold mt-[16px] mb-[10px]">{cat}</div>
                <div className="grid grid-cols-2 gap-[12px]">
                  {group.map(d => <DrinkCard key={d.id} d={d} orderType={orderType} onAdd={() => quickAdd(d)} />)}
                </div>
              </div>
            );
          })
        ) : activeCat === 'Бабл милк ти' ? (
          BABL_TI_SUBCATS.map(sub => {
            const group = shown.filter(d => (d.subcategory || '') === sub);
            if (!group.length) return null;
            return (
              <div key={sub}>
                <div className="text-[15px] font-extrabold mt-[16px] mb-[10px]">{sub}</div>
                <div className="grid grid-cols-2 gap-[12px]">
                  {group.map(d => <DrinkCard key={d.id} d={d} orderType={orderType} onAdd={() => quickAdd(d)} />)}
                </div>
              </div>
            );
          })
        ) : (
          <div className="grid grid-cols-2 gap-[12px]">
            {shown.map(d => <DrinkCard key={d.id} d={d} orderType={orderType} onAdd={() => quickAdd(d)} />)}
          </div>
        )}
      </div>

      <ScrollTopButton />

      {/* Кнопка корзины */}
      <div className="fixed bottom-0 left-0 right-0 z-20 max-w-[440px] mx-auto px-[14px] pb-[14px] pt-[6px] pointer-events-none">
        <Link href="/cart" className="pointer-events-auto flex items-center justify-between bg-accent text-cream rounded-[14px] px-[16px] py-[13px] shadow-[0_8px_24px_rgba(92,69,145,0.35)] active:scale-[0.99] transition-transform">
          <span className="flex items-center gap-[8px] text-[14px] font-bold"><IconShoppingCart size={20} /> Корзина · {cartCount}</span>
          <span className="text-[14px] font-bold">{cartTotal} ₽</span>
        </Link>
      </div>
    </div>
  );
}

function DrinkCard({ d, orderType, onAdd }: { d: MenuDrink; orderType: 'pickup' | 'delivery'; onAdd: () => void }) {
  const catSeg = CAT_SLUG[d.category] || 'tea';
  const [spark, setSpark] = useState(false);
  const handleAdd = (e: React.MouseEvent) => { e.preventDefault(); onAdd(); setSpark(true); setTimeout(() => setSpark(false), 550); };
  const tempIcon = d.temp_type === 'cold_only' ? '❄️' : d.temp_type === 'hot_only' ? '🔥' : '';
  return (
    <div className="bg-surface rounded-[14px] overflow-hidden">
      <Link href={`/menu/${catSeg}/${d.slug}`} className="block aspect-[3/4] img-ph relative">
        {d.image ? (/* eslint-disable-next-line @next/next/no-img-element */ <img src={d.image} alt={d.name} className="absolute inset-0 w-full h-full object-cover" />) : <span className="absolute inset-0 flex items-center justify-center"><IconCup size={30} className="text-lavender" /></span>}
        {d.badge === 'hit' && <span className="absolute top-[8px] left-[8px] text-[9px] font-bold bg-accent text-cream px-[7px] py-[2px] rounded-full">ХИТ</span>}
        {d.badge === 'new' && <span className="absolute top-[8px] left-[8px] text-[9px] font-bold bg-[#E0144C] text-white px-[7px] py-[2px] rounded-full">NEW</span>}
        {tempIcon && <span className="absolute top-[7px] right-[8px] text-[13px] drop-shadow">{tempIcon}</span>}
      </Link>
      <div className="px-[10px] py-[9px]">
        <div className="text-[13px] font-semibold mb-[6px] truncate">{d.name}</div>
        <div className="flex items-center justify-between">
          <span className="text-[13px] text-muted">от {basePrice(d, orderType)} ₽</span>
          <button onClick={handleAdd} className="relative w-[28px] h-[28px] rounded-[9px] bg-accent text-cream flex items-center justify-center active:scale-90 transition-transform">
            <IconPlus size={18} />{spark && <span className="spark-ring" />}
          </button>
        </div>
      </div>
    </div>
  );
}
