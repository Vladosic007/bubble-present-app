"use client";
import { useState, useEffect, useMemo } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { IconArrowLeft, IconBolt, IconCheck, IconCup, IconPlus, IconMinus, IconShoppingCart } from '@tabler/icons-react';
import { useCartStore } from '../../../../store/cartStore';
import { itemPrice, hasL, SURCHARGE, type Size } from '../../../../lib/pricing';
import { DEV_DRINKS, type MenuDrink } from '../../../../lib/devSeed';

type Temp = 'cold' | 'hot';
type Topping = 'tapioca' | 'juice' | 'none';

export default function DrinkCardPage() {
  const params = useParams();
  const router = useRouter();
  const slug = String(params?.slug || '');
  const { orderType, items, addItem, changeQuantity } = useCartStore();

  const [drink, setDrink] = useState<MenuDrink | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeToppings, setActiveToppings] = useState<string[] | null>(null); // null = ещё не загрузили → всё доступно

  const [temp, setTemp] = useState<Temp>('cold');
  const [topping, setTopping] = useState<Topping>('tapioca');
  const [x2, setX2] = useState(false);
  const [cheese, setCheese] = useState(false);
  const [size, setSize] = useState<Size>('M');

  useEffect(() => {
    fetch(`/api/drink/${encodeURIComponent(slug)}`)
      .then(r => r.json())
      .then(j => {
        if (j.drink) setDrink(j.drink);
        else if (process.env.NODE_ENV === 'development') setDrink(DEV_DRINKS.find(d => d.slug === slug) || null);
        setLoading(false);
      })
      .catch(() => {
        if (process.env.NODE_ENV === 'development') setDrink(DEV_DRINKS.find(d => d.slug === slug) || null);
        setLoading(false);
      });
    fetch('/api/toppings')
      .then(r => r.json())
      .then(j => setActiveToppings((j.toppings || []).map((t: any) => (t.name || '').toLowerCase())))
      .catch(() => setActiveToppings([]));
  }, [slug]);

  // Доступность по стоп-листу (пустой список или не загружено → доступно)
  const avail = (needle: string) => !activeToppings || activeToppings.length === 0 || activeToppings.some(n => n.includes(needle));
  const tapiocaOk = avail('тапиок');
  // Джус-боллы: глобальный стоп-лист И разрешение на этом напитке (allow_juice, по умолчанию да)
  const juiceOk = avail('джус') && (drink ? drink.allow_juice !== false : true);
  const cheeseOk = avail('сыр');

  // Доступность температуры из temp_type
  const coldOk = !drink || drink.temp_type === 'hot_cold' || drink.temp_type === 'cold_only';
  const hotOk = drink?.temp_type === 'hot_cold' || drink?.temp_type === 'hot_only';

  // Простые напитки (чай/кофе/какао) — без тапиоки/джус-боллов/сыра и без размера L
  const isSimple = !!drink && ['Чай', 'Кофе', 'Какао'].includes(drink.category);

  // Подстройка дефолтов под напиток
  useEffect(() => {
    if (!drink) return;
    if (!coldOk && hotOk) setTemp('hot');
    if (isSimple) { setTopping('none'); return; }
    if (!tapiocaOk && juiceOk) setTopping('juice');
    else if (!tapiocaOk && !juiceOk) setTopping('none');
  }, [drink, coldOk, hotOk, tapiocaOk, juiceOk, isSimple]);

  const price = useMemo(() => drink ? itemPrice(drink, orderType, { size, cheese, x2 }) : 0, [drink, orderType, size, cheese, x2]);

  // Детерминированный id позиции по конфигурации (чтобы ± работал на той же строке)
  const cartItemId = `${slug}-${size}-${temp}-${topping}-${x2 ? '2x' : ''}-${cheese ? 'ch' : ''}`;
  const inCart = items.find((it: any) => it.cartItemId === cartItemId);
  const qty = inCart?.quantity || 0;

  const buildName = () => {
    const tempLabel = temp === 'cold' ? 'Холодный' : 'Горячий';
    const topLabel = topping === 'tapioca' ? 'Тапиока' : topping === 'juice' ? 'Джус-боллы' : '';
    const parts = [tempLabel, topLabel && `${topLabel}${x2 ? ' 2X' : ''}`, cheese && 'Сыр'].filter(Boolean);
    return `${drink!.name} (${size})${parts.length ? ' (+ ' + parts.join(', ') + ')' : ''}`;
  };

  const add = () => {
    if (!drink) return;
    if (inCart) { changeQuantity(cartItemId, 1); return; }
    addItem({
      cartItemId, id: drink.id as any, name: buildName(), price, quantity: 1,
      img: drink.image || '', size, category: drink.category,
      toppings: [temp === 'cold' ? 'Холодный' : 'Горячий', topping !== 'none' ? (topping === 'tapioca' ? 'Тапиока' : 'Джус-боллы') : ''].filter(Boolean),
    } as any);
  };

  if (loading) {
    return <div className="min-h-screen bg-base flex items-center justify-center text-muted text-[14px]">Загрузка…</div>;
  }
  if (!drink) {
    return (
      <div className="min-h-screen bg-base flex flex-col items-center justify-center gap-4 px-6 text-center">
        <IconCup size={48} className="text-lavender" />
        <span className="text-ink text-[15px] font-bold">Напиток не найден</span>
        <button onClick={() => router.push('/')} className="h-[46px] px-[24px] bg-accent text-cream rounded-[14px] font-bold text-[13px]">В меню</button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-base text-ink max-w-[440px] mx-auto pb-[90px]">
      {/* Шапка-картинка */}
      <div className="relative aspect-[4/5] img-ph">
        {drink.image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={drink.image} alt={drink.name} className="absolute inset-0 w-full h-full object-cover" />
        ) : (
          <span className="absolute inset-0 flex items-center justify-center text-[64px] font-extrabold text-lavender/50">{(drink.name || '•')[0]}</span>
        )}
        <button onClick={() => router.back()} className="absolute top-[12px] left-[12px] w-[34px] h-[34px] rounded-full bg-surface flex items-center justify-center shadow active:scale-95 transition-transform">
          <IconArrowLeft size={19} className="text-ink" />
        </button>
      </div>

      <div className="px-[14px] pt-[14px]">
        <div className="text-[18px] font-bold mb-[4px]">{drink.name}</div>
        {drink.description && <div className="text-[12px] text-muted leading-[1.5] mb-[14px]">{drink.description}</div>}

        {/* Подсказка «уже собрано» */}
        <div className="flex items-center gap-[6px] bg-tint rounded-[10px] px-[12px] py-[8px] mb-[16px]">
          <IconBolt size={15} className="text-accent shrink-0" />
          <span className="text-[12px] text-accent font-semibold">{isSimple ? 'Можно просто добавить в корзину.' : 'Уже собрано: M · холодный · тапиока. Можно просто добавить.'}</span>
        </div>

        {/* Тип */}
        {(coldOk || hotOk) && (
          <>
            <div className="text-[13px] font-bold mb-[8px]">Тип</div>
            <div className="flex gap-[8px] mb-[16px]">
              {coldOk && <OptionCard label="Холодный" selected={temp === 'cold'} onClick={() => setTemp('cold')} />}
              {hotOk && <OptionCard label="Горячий" selected={temp === 'hot'} onClick={() => setTemp('hot')} />}
            </div>
          </>
        )}

        {/* Добавка (только для бабл-напитков) */}
        {!isSimple && (
          <>
            <div className="text-[13px] font-bold mb-[8px]">Добавка</div>
            <div className="flex gap-[8px] mb-[10px]">
              <Chip label="Тапиока" selected={topping === 'tapioca'} disabled={!tapiocaOk} onClick={() => setTopping('tapioca')} />
              <Chip label="Джус-боллы" selected={topping === 'juice'} disabled={!juiceOk} onClick={() => setTopping('juice')} />
              <Chip label={`Сыр +${SURCHARGE.cheese}`} selected={cheese} disabled={!cheeseOk} onClick={() => setCheese(v => !v)} />
            </div>
            {/* Крафтинг 2X — активен только при выбранной тапиоке/джусе */}
            <button
              disabled={topping === 'none'}
              onClick={() => setX2(v => !v)}
              className={`mb-[16px] text-[12px] px-[14px] py-[8px] rounded-[12px] font-bold transition-colors ${topping === 'none' ? 'bg-tint text-lav-soft' : x2 ? 'bg-accent text-cream' : 'bg-surface text-muted border border-brd'}`}
            >
              Двойная порция 2X +{SURCHARGE.x2} {x2 ? '✓' : ''}
            </button>
          </>
        )}

        {/* Объём — только если у напитка есть размер L */}
        {hasL(drink) && (
          <>
            <div className="text-[13px] font-bold mb-[8px]">Объём</div>
            <div className="flex gap-[8px]">
              <OptionCard label={`M · ${itemPrice(drink, orderType, { size: 'M' })} ₽`} selected={size === 'M'} onClick={() => setSize('M')} />
              <OptionCard label={`L · ${itemPrice(drink, orderType, { size: 'L' })} ₽`} selected={size === 'L'} onClick={() => setSize('L')} />
            </div>
          </>
        )}
      </div>

      {/* Низ: цена + в корзину / счётчик */}
      <div className="fixed bottom-0 left-0 right-0 max-w-[440px] mx-auto bg-base/95 backdrop-blur px-[14px] py-[12px] border-t border-brd flex items-center gap-[12px]">
        <div className="text-[20px] font-extrabold shrink-0">{price} ₽</div>
        {qty === 0 ? (
          <button onClick={add} className="flex-1 flex items-center justify-center gap-[8px] bg-accent text-cream rounded-[14px] py-[13px] text-[15px] font-bold active:scale-[0.99] transition-transform">
            <IconPlus size={19} /> В корзину
          </button>
        ) : (
          <div className="flex-1 flex items-center gap-[10px]">
            <div className="flex items-center gap-[14px] bg-surface border border-brd rounded-[14px] px-[14px] py-[10px]">
              <button onClick={() => changeQuantity(cartItemId, -1)} className="text-accent active:scale-90"><IconMinus size={18} /></button>
              <span className="text-[15px] font-bold w-[16px] text-center">{qty}</span>
              <button onClick={() => changeQuantity(cartItemId, 1)} className="text-accent active:scale-90"><IconPlus size={18} /></button>
            </div>
            <button onClick={() => router.push('/cart')} className="flex-1 flex items-center justify-center gap-[6px] bg-accent text-cream rounded-[14px] py-[12px] text-[14px] font-bold">
              <IconShoppingCart size={18} /> В корзину
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

function OptionCard({ label, selected, onClick }: { label: string; selected: boolean; onClick: () => void }) {
  return (
    <button onClick={onClick} className={`flex-1 flex items-center justify-between px-[12px] py-[10px] rounded-[12px] bg-surface ${selected ? 'border-[1.5px] border-accent' : 'border border-brd'}`}>
      <span className={`text-[13px] ${selected ? 'text-ink' : 'text-muted'}`}>{label}</span>
      <span className={`w-[20px] h-[20px] rounded-[6px] flex items-center justify-center ${selected ? 'bg-accent' : 'border-[1.5px] border-lav-soft'}`}>
        {selected && <IconCheck size={14} className="text-white" />}
      </span>
    </button>
  );
}

function Chip({ label, selected, disabled, onClick }: { label: string; selected: boolean; disabled?: boolean; onClick: () => void }) {
  return (
    <button
      disabled={disabled}
      onClick={onClick}
      className={`flex-1 text-center px-[6px] py-[9px] rounded-[12px] text-[12px] font-bold transition-colors ${disabled ? 'bg-tint text-lav-soft' : selected ? 'bg-accent text-cream' : 'bg-surface text-muted border border-brd'}`}
    >
      {label}{selected && !disabled ? ' ✓' : ''}
    </button>
  );
}
