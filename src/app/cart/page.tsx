"use client";
import { useState, useEffect, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import {
  IconArrowLeft, IconCup, IconMinus, IconPlus, IconTrash, IconCake, IconCookie,
  IconUser, IconTicket, IconChevronRight, IconQrcode, IconCash, IconClock, IconMapPin,
} from '@tabler/icons-react';
import { useCartStore } from '../../store/cartStore';
import { getOrderToken, resetOrderToken } from '../../lib/orderToken';
import { formatPhoneDigits, extractPhoneDigits, handlePhoneInput } from '../../lib/phone';
import AddressMapPicker from '../../components/AddressMapPicker';
import { DEV_DESSERTS, type Dessert } from '../../lib/devSeed';
import { PAYMENT_MODE } from '../../lib/paymentConfig';

type Pay = 'sbp' | 'cash';

export default function CartPage() {
  const router = useRouter();
  const { items, orderType, setOrderType, changeQuantity, removeItem, addItem, clearCart, addActiveOrder } = useCartStore();

  // Данные клиента (автоподстановка из localStorage)
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [email, setEmail] = useState('');
  const [editData, setEditData] = useState(false);
  const [mapOpen, setMapOpen] = useState(false);
  const [timeMode, setTimeMode] = useState<'asap' | 'time'>('asap');
  const [orderTime, setOrderTime] = useState('');

  const [promoOpen, setPromoOpen] = useState(false);
  const [promoInput, setPromoInput] = useState('');
  const [promo, setPromo] = useState<{ code: string; discount: number } | null>(null);
  const [promoMsg, setPromoMsg] = useState('');

  const [pay, setPay] = useState<Pay>('sbp');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    try {
      const n = localStorage.getItem('bubble_user_name') || '';
      const p = localStorage.getItem('bubble_user_phone') || '';
      const a = localStorage.getItem('bubble_user_address') || '';
      const e = localStorage.getItem('bubble_user_email') || '';
      setName(n); setPhone(p ? formatPhoneDigits(extractPhoneDigits(p)) : ''); setAddress(a); setEmail(e);
      if (!n || !p) setEditData(true); // первый раз — показываем форму
    } catch {}
  }, []);

  const subtotal = items.reduce((s, it: any) => s + (it.price || 0) * (it.quantity || 0), 0);
  const total = useMemo(() => promo ? Math.round(subtotal * (1 - promo.discount / 100)) : subtotal, [subtotal, promo]);
  const hasDessert = items.some((it: any) => String(it.id).startsWith('90') || /чизкейк|печенье|маффин|тарт|эклер/i.test(it.name || ''));

  const addDessert = (d: Dessert) => {
    addItem({ cartItemId: `dessert-${d.slug}`, id: d.id as any, name: d.name, price: d.price, quantity: 1, img: d.image || '', size: '', toppings: [] } as any);
  };

  const applyPromo = async () => {
    if (!promoInput.trim()) { setPromoMsg('Введите код'); return; }
    setPromoMsg('');
    try {
      const res = await fetch('/api/promo-check', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code: promoInput, items: items.map((it: any) => ({ name: it.name, slug: it.id, qty: it.quantity })), phone }),
      });
      const d = await res.json();
      if (!res.ok) {
        setPromoMsg(d.error === 'not_found' ? 'Код не найден' : d.error === 'not_yours' ? 'Код для другого аккаунта' : d.error === 'expired' ? 'Срок истёк' : d.error === 'limit' ? 'Лимит исчерпан' : d.error === 'not_applicable' ? 'Не для этих напитков' : 'Ошибка');
        return;
      }
      setPromo({ code: d.code, discount: d.discount });
      setPromoMsg('Применён!');
    } catch { setPromoMsg('Ошибка соединения'); }
  };

  const saveData = () => {
    try {
      localStorage.setItem('bubble_user_name', name.trim());
      localStorage.setItem('bubble_user_phone', phone.replace(/[\s\-()]/g, '')); // чистый номер
      localStorage.setItem('bubble_user_address', address.trim());
      if (email.trim()) localStorage.setItem('bubble_user_email', email.trim());
    } catch {}
    setEditData(false);
  };

  const checkout = async () => {
    if (items.length === 0) return;
    if (!name.trim() || !phone.trim() || (orderType === 'delivery' && !address.trim())) {
      setEditData(true); alert('Заполни имя, телефон' + (orderType === 'delivery' ? ' и адрес' : '')); return;
    }
    if (pay === 'cash') { alert('Оплата наличными — скоро. Пока доступна оплата онлайн (СБП/карта).'); return; }
    setBusy(true);
    try {
      const formatted = items.map((it: any) => ({ name: it.name, qty: it.quantity, price: it.price }));
      const createRes = await fetch('/api/order/create', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customer_name: name.trim(), phone: phone.trim(), address: address.trim(),
          items: JSON.stringify(formatted), order_type: orderType,
          order_time: timeMode === 'time' && orderTime ? orderTime : null,
          promo_code: promo?.code || null,
          source: (typeof window !== 'undefined' && localStorage.getItem('bubble_source')) || 'direct',
          client_token: getOrderToken(),
        }),
      });
      const cd = await createRes.json();
      if (!createRes.ok || !cd.id) { alert(cd.message || 'Не удалось создать заказ'); setBusy(false); return; }

      // ВРЕМЕННО (смена банка): перевод по СБП — уводим на экран реквизитов + загрузки чека.
      // client_token тут НЕ сбрасываем — он нужен на /pay для авторизации загрузки чека.
      if (PAYMENT_MODE === 'sbp_manual') {
        addActiveOrder(cd.id, 'pending_payment', new Date(cd.created_at).getTime());
        clearCart();
        router.push(`/pay/${cd.id}`);
        return;
      }

      const payRes = await fetch('/api/payment', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ orderId: cd.id, items: formatted, email: email.trim(), description: `Заказ #${cd.id} bubble present` }),
      });
      const pd = await payRes.json();
      if (pd.confirmation_url) {
        addActiveOrder(cd.id, 'pending_payment', new Date(cd.created_at).getTime());
        clearCart(); resetOrderToken();
        window.location.href = pd.confirmation_url;
      } else {
        alert('Не удалось запустить оплату. Попробуй ещё раз.');
        setBusy(false);
      }
    } catch { alert('Ошибка оформления'); setBusy(false); }
  };

  if (items.length === 0) {
    return (
      <div className="min-h-screen bg-base text-ink max-w-[440px] mx-auto px-[14px] pt-[14px]">
        <div className="flex items-center gap-[8px] mb-[14px]">
          <button onClick={() => router.back()} className="active:scale-90"><IconArrowLeft size={21} /></button>
          <span className="text-[16px] font-bold">Корзина</span>
        </div>
        <div className="flex flex-col items-center justify-center gap-4 mt-[80px] text-center">
          <IconCup size={48} className="text-lavender" />
          <span className="text-muted text-[14px]">Корзина пуста</span>
          <button onClick={() => router.push('/')} className="h-[46px] px-[24px] bg-accent text-cream rounded-[14px] font-bold text-[13px]">В меню</button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-base text-ink max-w-[440px] mx-auto px-[14px] pt-[14px] pb-[96px]">
      <div className="flex items-center gap-[8px] mb-[14px]">
        <button onClick={() => router.back()} className="active:scale-90"><IconArrowLeft size={21} /></button>
        <span className="text-[16px] font-bold">Корзина</span>
      </div>

      {/* Позиции */}
      {items.map((it: any) => (
        <div key={it.cartItemId} className="bg-surface rounded-[14px] p-[10px] mb-[8px] flex items-center gap-[10px]">
          <div className="w-[44px] h-[44px] rounded-[10px] bg-tint flex items-center justify-center overflow-hidden shrink-0">
            {it.img ? (/* eslint-disable-next-line @next/next/no-img-element */ <img src={it.img} alt="" className="w-full h-full object-cover" />) : <IconCup size={22} className="text-lavender" />}
          </div>
          <div className="flex-1 min-w-0">
            <div className="text-[13px] font-semibold truncate">{it.name}</div>
            <div className="text-[13px] font-bold mt-[2px]">{(it.price || 0) * (it.quantity || 0)} ₽</div>
          </div>
          <div className="flex items-center gap-[10px] bg-tint rounded-[12px] px-[10px] py-[6px]">
            <button onClick={() => it.quantity > 1 ? changeQuantity(it.cartItemId, -1) : removeItem(it.cartItemId)} className="text-accent active:scale-90">{it.quantity > 1 ? <IconMinus size={16} /> : <IconTrash size={16} />}</button>
            <span className="text-[14px] font-bold w-[14px] text-center">{it.quantity}</span>
            <button onClick={() => changeQuantity(it.cartItemId, 1)} className="text-accent active:scale-90"><IconPlus size={16} /></button>
          </div>
        </div>
      ))}

      {/* Допродажа десерта */}
      {!hasDessert && (
        <div className="bg-tint rounded-[14px] p-[12px] my-[14px]">
          <div className="text-[12px] font-bold text-accent mb-[8px]">Добавить десерт к заказу?</div>
          <div className="flex gap-[8px]">
            {DEV_DESSERTS.map((d, i) => (
              <div key={d.slug} className="bg-surface rounded-[12px] p-[8px] flex items-center gap-[6px] flex-1">
                {i === 0 ? <IconCake size={18} className="text-lavender" /> : <IconCookie size={18} className="text-lavender" />}
                <div className="flex-1 min-w-0"><div className="text-[11px] font-semibold truncate">{d.name}</div><div className="text-[11px] text-muted">{d.price} ₽</div></div>
                <button onClick={() => addDessert(d)} className="w-[22px] h-[22px] rounded-[7px] bg-accent text-cream flex items-center justify-center active:scale-90"><IconPlus size={14} /></button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Тип заказа */}
      <div className="flex bg-surface rounded-[12px] p-[3px] mb-[12px]">
        {(['pickup', 'delivery'] as const).map(t => (
          <button key={t} onClick={() => setOrderType(t)} className={`flex-1 text-center text-[13px] py-[8px] rounded-[9px] ${orderType === t ? 'bg-accent text-cream font-bold' : 'text-muted'}`}>{t === 'pickup' ? 'Самовывоз' : 'Доставка'}</button>
        ))}
      </div>

      {/* Данные клиента */}
      {!editData ? (
        <button onClick={() => setEditData(true)} className="w-full bg-surface rounded-[14px] px-[12px] py-[11px] mb-[12px] flex items-center gap-[10px] text-left">
          <IconUser size={18} className="text-accent shrink-0" />
          <div className="flex-1 min-w-0">
            <div className="text-[13px] font-semibold truncate">{name || 'Имя'} · {phone || 'телефон'}</div>
            <div className="text-[11px] text-muted truncate">{orderType === 'delivery' ? (address || 'адрес') : 'самовывоз'} · {timeMode === 'asap' ? 'как можно скорее' : orderTime || 'ко времени'}</div>
          </div>
          <span className="text-[12px] text-accent font-semibold shrink-0">Изменить</span>
        </button>
      ) : (
        <div className="bg-surface rounded-[14px] p-[12px] mb-[12px] flex flex-col gap-[8px]">
          <input value={name} onChange={e => setName(e.target.value)} placeholder="Имя" className="h-[40px] bg-tint rounded-[10px] px-3 text-[13px] outline-none" />
          <input value={phone || '+7'} onChange={e => setPhone(handlePhoneInput(phone, e.target.value))} placeholder="+7 (999) 000-00-00" inputMode="tel" className="h-[40px] bg-tint rounded-[10px] px-3 text-[13px] outline-none" />
          {orderType === 'delivery' && (
            <div className="relative">
              <input value={address} onChange={e => setAddress(e.target.value)} placeholder="Адрес доставки" className="w-full h-[40px] bg-tint rounded-[10px] px-3 pr-[42px] text-[13px] outline-none" />
              <button onClick={() => setMapOpen(true)} className="absolute right-[10px] top-1/2 -translate-y-1/2 text-accent active:scale-90" title="Выбрать на карте"><IconMapPin size={20} /></button>
            </div>
          )}
          <input value={email} onChange={e => setEmail(e.target.value)} placeholder="Email для чека (необязательно)" inputMode="email" className="h-[40px] bg-tint rounded-[10px] px-3 text-[13px] outline-none" />
          <div className="flex gap-[8px]">
            <button onClick={() => setTimeMode('asap')} className={`flex-1 flex items-center justify-center gap-[5px] py-[8px] rounded-[10px] text-[12px] font-bold ${timeMode === 'asap' ? 'bg-accent text-cream' : 'bg-tint text-muted'}`}><IconClock size={15} />Побыстрее</button>
            <button onClick={() => setTimeMode('time')} className={`flex-1 py-[8px] rounded-[10px] text-[12px] font-bold ${timeMode === 'time' ? 'bg-accent text-cream' : 'bg-tint text-muted'}`}>Ко времени</button>
          </div>
          {timeMode === 'time' && <input value={orderTime} onChange={e => setOrderTime(e.target.value)} type="time" className="h-[40px] bg-tint rounded-[10px] px-3 text-[13px] outline-none" />}
          <button onClick={saveData} className="h-[40px] bg-accent text-cream rounded-[10px] text-[13px] font-bold">Сохранить</button>
        </div>
      )}

      {/* Промокод */}
      {!promoOpen && !promo ? (
        <button onClick={() => setPromoOpen(true)} className="w-full bg-surface rounded-[14px] px-[12px] py-[11px] mb-[12px] flex items-center gap-[8px]">
          <IconTicket size={18} className="text-lavender" /><span className="text-[13px] text-muted flex-1 text-left">Промокод</span><IconChevronRight size={16} className="text-lav-soft" />
        </button>
      ) : (
        <div className="bg-surface rounded-[14px] px-[12px] py-[10px] mb-[12px]">
          <div className="flex gap-[8px]">
            <input value={promo ? promo.code : promoInput} onChange={e => setPromoInput(e.target.value.toUpperCase())} disabled={!!promo} placeholder="Промокод" className="flex-1 h-[38px] bg-tint rounded-[10px] px-3 text-[13px] outline-none uppercase" />
            {!promo ? <button onClick={applyPromo} className="px-[16px] bg-accent text-cream rounded-[10px] text-[12px] font-bold">ОК</button>
              : <button onClick={() => { setPromo(null); setPromoInput(''); setPromoMsg(''); }} className="px-[14px] bg-tint text-muted rounded-[10px] text-[12px] font-bold">✕</button>}
          </div>
          {promoMsg && <div className={`text-[11px] mt-[6px] ${promo ? 'text-accent' : 'text-[#C0392B]'}`}>{promoMsg}</div>}
        </div>
      )}

      {/* Способ оплаты */}
      <div className="flex gap-[8px] mb-[14px]">
        <button onClick={() => setPay('sbp')} className={`flex-1 flex items-center justify-center gap-[6px] py-[11px] rounded-[12px] text-[12px] font-bold ${pay === 'sbp' ? 'bg-surface border-[1.5px] border-accent text-ink' : 'bg-surface border border-brd text-muted'}`}><IconQrcode size={16} className={pay === 'sbp' ? 'text-accent' : ''} />{PAYMENT_MODE === 'sbp_manual' ? 'Перевод по СБП' : 'СБП / карта'}</button>
        <button onClick={() => setPay('cash')} className={`flex-1 flex items-center justify-center gap-[6px] py-[11px] rounded-[12px] text-[12px] font-bold ${pay === 'cash' ? 'bg-surface border-[1.5px] border-accent text-ink' : 'bg-surface border border-brd text-muted'}`}><IconCash size={16} />Наличные</button>
      </div>

      {/* Итог + оплатить */}
      <div className="fixed bottom-0 left-0 right-0 max-w-[440px] mx-auto px-[14px] pb-[14px] pt-[6px] bg-base/95 backdrop-blur">
        <button onClick={checkout} disabled={busy} className="w-full flex items-center justify-between bg-accent text-cream rounded-[14px] px-[16px] py-[14px] text-[15px] font-bold active:scale-[0.99] disabled:opacity-60 shadow-[0_8px_24px_rgba(92,69,145,0.35)]">
          <span>{busy ? 'Оформляем…' : PAYMENT_MODE === 'sbp_manual' ? 'К оплате по СБП' : 'Оплатить'}</span>
          <span>{total} ₽{promo && <span className="text-[12px] text-cream/60 line-through ml-[6px]">{subtotal}</span>}</span>
        </button>
      </div>

      <AddressMapPicker open={mapOpen} onClose={() => setMapOpen(false)} onPick={(a) => setAddress(a)} />
    </div>
  );
}
