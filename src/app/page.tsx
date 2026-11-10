"use client";
import { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
import {
  IconMapPin, IconSparkles, IconDiscount2, IconStar, IconCup,
  IconMoonStars, IconPlus, IconShoppingCart,
} from '@tabler/icons-react';
import { useCartStore } from '../store/cartStore';
import { basePrice, itemPrice } from '../lib/pricing';
import CosmicBg from '../components/CosmicBg';
import { DEV_DRINKS, DEV_CATEGORIES, DEV_STORIES, DEV_COMBO_OF_DAY, type MenuDrink } from '../lib/devSeed';

// Название категории в БД → сегмент URL (динамический роут /menu/<seg>/<slug>)
const CAT_SLUG: Record<string, string> = {
  'Бабл милк ти': 'tea',
  'Бабл кофе': 'coffee',
  'Бабл лим': 'lim',
  'Бабл матча': 'matcha',
  'Десерты': 'desserts',
};

const STORY_ICON: Record<string, React.ReactNode> = {
  discount: <IconDiscount2 size={22} />,
  star: <IconStar size={22} />,
  cup: <IconCup size={22} />,
  moon: <IconMoonStars size={22} />,
};

export default function Home() {
  const { orderType, setOrderType, items, addItem } = useCartStore();
  const [drinks, setDrinks] = useState<MenuDrink[]>([]);
  const [activeCat, setActiveCat] = useState(DEV_CATEGORIES[0].key);

  useEffect(() => {
    fetch('/api/drinks')
      .then(r => r.json())
      .then(j => {
        const list: MenuDrink[] = j.drinks || [];
        if (list.length) setDrinks(list);
        else if (process.env.NODE_ENV === 'development') setDrinks(DEV_DRINKS);
      })
      .catch(() => { if (process.env.NODE_ENV === 'development') setDrinks(DEV_DRINKS); });
  }, []);

  // Категории, по которым реально есть напитки (в порядке DEV_CATEGORIES)
  const categories = useMemo(() => {
    const present = new Set(drinks.map(d => d.category));
    return DEV_CATEGORIES.filter(c => present.has(c.key));
  }, [drinks]);

  const shown = useMemo(() => drinks.filter(d => d.category === activeCat), [drinks, activeCat]);

  // Корзина: количество и сумма (по сохранённым ценам позиций)
  const cartCount = items.reduce((s, it: any) => s + (it.quantity || 0), 0);
  const cartTotal = items.reduce((s, it: any) => s + (it.price || 0) * (it.quantity || 0), 0);

  // Быстрое добавление с дефолтами (M · холодный · тапиока)
  const quickAdd = (d: MenuDrink) => {
    const price = itemPrice(d, orderType, {});
    addItem({
      cartItemId: `${d.slug}-M-cold-tapioca-${Date.now()}`,
      id: d.id as any,
      name: `${d.name} (M) (+ Холодный, Тапиока)`,
      price,
      quantity: 1,
      img: d.image || '',
      size: 'M',
      toppings: ['Холодный', 'Тапиока'],
    } as any);
  };

  return (
    <div className="relative min-h-screen bg-base text-ink">
      <CosmicBg />

      <div className="relative z-10 max-w-[440px] mx-auto px-[14px] pt-[14px] pb-[96px]">
        {/* Шапка: гео + профиль */}
        <div className="flex items-center justify-between mb-1">
          <span className="flex items-center gap-[5px] text-[13px]">
            <IconMapPin size={17} className="text-accent" /> Таганрог
          </span>
          <Link href="/profile" className="w-[34px] h-[34px] rounded-full bg-accent text-cream flex items-center justify-center font-bold text-[14px] active:scale-95 transition-transform">В</Link>
        </div>

        {/* Логотип + слоган */}
        <div className="text-[19px] font-extrabold mb-[2px]">bubble present</div>
        <div className="flex items-center gap-[5px] text-[12px] text-muted mb-[14px]">
          good drinks. good mood. <IconSparkles size={13} className="text-lavender" />
        </div>

        {/* Самовывоз / Доставка */}
        <div className="flex bg-surface rounded-[12px] p-[3px] mb-[16px] shadow-sm">
          {(['pickup', 'delivery'] as const).map(t => (
            <button
              key={t}
              onClick={() => setOrderType(t)}
              className={`flex-1 text-center text-[13px] py-[8px] rounded-[9px] transition-colors ${orderType === t ? 'bg-accent text-cream font-bold' : 'text-muted'}`}
            >
              {t === 'pickup' ? 'Самовывоз' : 'Доставка'}
            </button>
          ))}
        </div>

        {/* Сторис — кружки в кольце-орбите */}
        <div className="flex gap-[13px] mb-[16px] overflow-x-auto no-scrollbar">
          {DEV_STORIES.map((s, i) => (
            <button key={s.id} className="text-center shrink-0 active:scale-95 transition-transform">
              <div className={`w-[54px] h-[54px] rounded-full flex items-center justify-center mb-[5px] border-2 ${i === 0 ? 'bg-dark border-lavender text-lav-soft' : 'bg-surface border-lav-soft text-lavender'}`}>
                {STORY_ICON[s.icon || 'star']}
              </div>
              <span className="text-[10px] text-muted">{s.title}</span>
            </button>
          ))}
        </div>

        {/* Баннер «Комбо дня» */}
        <div className="flex items-center justify-between bg-dark rounded-[16px] p-[14px] mb-[16px]">
          <div>
            <div className="text-[11px] font-bold text-[#C9B8E8] mb-[3px]">Комбо дня · −{DEV_COMBO_OF_DAY.discount}% сегодня</div>
            <div className="text-[15px] font-bold text-cream mb-[3px]">{DEV_COMBO_OF_DAY.name}</div>
            <div className="text-[14px] text-lav-soft">
              {DEV_COMBO_OF_DAY.price} ₽ <span className="text-muted line-through text-[11px]">{DEV_COMBO_OF_DAY.oldPrice} ₽</span>
            </div>
          </div>
          <button className="w-[46px] h-[46px] rounded-[13px] bg-lavender text-dark flex items-center justify-center active:scale-95 transition-transform">
            <IconPlus size={22} />
          </button>
        </div>

        {/* Чипсы категорий */}
        <div className="flex gap-[8px] mb-[14px] overflow-x-auto no-scrollbar">
          {categories.map(c => (
            <button
              key={c.key}
              onClick={() => setActiveCat(c.key)}
              className={`shrink-0 text-[12px] px-[15px] py-[7px] rounded-[20px] transition-colors ${activeCat === c.key ? 'bg-accent text-cream font-bold' : 'bg-surface text-muted border border-brd'}`}
            >
              {c.label}
            </button>
          ))}
          <Link href="/menu/combo" className="shrink-0 text-[12px] px-[15px] py-[7px] rounded-[20px] bg-surface text-muted border border-brd">Комбо</Link>
          <Link href="/menu/desserts" className="shrink-0 text-[12px] px-[15px] py-[7px] rounded-[20px] bg-surface text-muted border border-brd">Десерты</Link>
        </div>

        {/* Сетка напитков */}
        <div className="grid grid-cols-2 gap-[12px]">
          {shown.map(d => (
            <DrinkCard key={d.id} d={d} orderType={orderType} onAdd={() => quickAdd(d)} />
          ))}
        </div>
      </div>

      {/* Нижняя кнопка корзины — всегда видна */}
      <div className="fixed bottom-0 left-0 right-0 z-20 max-w-[440px] mx-auto px-[14px] pb-[14px] pt-[6px] pointer-events-none">
        <Link
          href="/cart"
          className="pointer-events-auto flex items-center justify-between bg-accent text-cream rounded-[14px] px-[16px] py-[13px] shadow-[0_8px_24px_rgba(92,69,145,0.35)] active:scale-[0.99] transition-transform"
        >
          <span className="flex items-center gap-[8px] text-[14px] font-bold">
            <IconShoppingCart size={20} /> Корзина · {cartCount}
          </span>
          <span className="text-[14px] font-bold">{cartTotal} ₽</span>
        </Link>
      </div>
    </div>
  );
}

function DrinkCard({ d, orderType, onAdd }: { d: MenuDrink; orderType: 'pickup' | 'delivery'; onAdd: () => void }) {
  const catSeg = CAT_SLUG[d.category] || 'tea';
  const from = basePrice(d, orderType);
  return (
    <div className="bg-surface rounded-[14px] overflow-hidden">
      <Link href={`/menu/${catSeg}/${d.slug}`} className="block h-[92px] bg-tint relative">
        {d.image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={d.image} alt={d.name} className="absolute inset-0 w-full h-full object-cover" />
        ) : (
          <span className="absolute inset-0 flex items-center justify-center"><IconCup size={30} className="text-lavender" /></span>
        )}
      </Link>
      <div className="px-[10px] py-[9px]">
        <div className="text-[13px] font-semibold mb-[6px] truncate">{d.name}</div>
        <div className="flex items-center justify-between">
          <span className="text-[13px] text-muted">от {from} ₽</span>
          <button onClick={onAdd} className="w-[28px] h-[28px] rounded-[9px] bg-accent text-cream flex items-center justify-center active:scale-90 transition-transform">
            <IconPlus size={18} />
          </button>
        </div>
      </div>
    </div>
  );
}
