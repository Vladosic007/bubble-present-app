"use client";
import { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabase';
import {
  IconLock, IconReceipt, IconCup, IconFilter, IconTicket, IconPlus,
  IconTrash, IconRefresh, IconCheck, IconX, IconPhoto, IconPencil, IconLoader2, IconBan,
} from '@tabler/icons-react';

// Сжатие фото напитка перед загрузкой
async function compressImage(file: File, maxDim = 1000, quality = 0.85): Promise<string> {
  const img = await new Promise<HTMLImageElement>((res, rej) => {
    const url = URL.createObjectURL(file);
    const im = new Image();
    im.onload = () => { URL.revokeObjectURL(url); res(im); };
    im.onerror = (e) => { URL.revokeObjectURL(url); rej(e); };
    im.src = url;
  });
  const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
  const w = Math.max(1, Math.round(img.width * scale));
  const h = Math.max(1, Math.round(img.height * scale));
  const canvas = document.createElement('canvas');
  canvas.width = w; canvas.height = h;
  canvas.getContext('2d')!.drawImage(img, 0, 0, w, h);
  return canvas.toDataURL('image/jpeg', quality);
}

const TEMP_LABEL: { v: string; t: string }[] = [
  { v: 'hot_cold', t: 'Горячий и холодный' },
  { v: 'cold_only', t: '❄️ Только холодный' },
  { v: 'hot_only', t: '🔥 Только горячий' },
];
const BADGE_LABEL: { v: string; t: string }[] = [
  { v: '', t: 'Без плашки' },
  { v: 'hit', t: 'ХИТ' },
  { v: 'new', t: 'NEW' },
];

// Форма добавления/редактирования напитка
function DrinkForm({ drink, categories, adminKey, onClose, onSaved }:
  { drink: any; categories: string[]; adminKey: string; onClose: () => void; onSaved: () => void }) {
  const [f, setF] = useState<any>({
    name: drink?.name || '', category: drink?.category || categories[0] || '', subcategory: drink?.subcategory || '',
    description: drink?.description || '', price_pickup: drink?.price_pickup ?? '', price_delivery: drink?.price_delivery ?? '',
    price_l: drink?.price_l ?? '', cost: drink?.cost ?? '', badge: drink?.badge || '', temp_type: drink?.temp_type || 'hot_cold',
    allow_juice: drink?.allow_juice !== false, image: drink?.image || '',
  });
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const set = (k: string, v: any) => setF((s: any) => ({ ...s, [k]: v }));

  const onImg = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]; e.target.value = '';
    if (!file) return;
    setBusy(true); setErr('');
    try {
      const dataUrl = await compressImage(file);
      const res = await fetch('/api/admin/drink-image', { method: 'POST', headers: { 'Content-Type': 'application/json', 'x-admin-key': adminKey }, body: JSON.stringify({ image: dataUrl, name: f.name }) });
      const d = await res.json();
      if (res.ok && d.url) set('image', d.url); else setErr(d.message || 'Фото не загрузилось');
    } catch { setErr('Ошибка загрузки фото'); }
    setBusy(false);
  };

  const save = async () => {
    if (!f.name.trim() || !f.category.trim()) { setErr('Нужны название и категория'); return; }
    if (!Number(f.price_pickup)) { setErr('Укажи цену (M, в зале)'); return; }
    setBusy(true); setErr('');
    const body: any = {
      name: f.name, category: f.category, subcategory: f.subcategory, description: f.description,
      image: f.image, price_pickup: Number(f.price_pickup),
      price_delivery: Number(f.price_delivery) || Number(f.price_pickup),
      price_l: f.price_l === '' ? null : Number(f.price_l),
      cost: f.cost === '' ? null : Number(f.cost), badge: f.badge, temp_type: f.temp_type, allow_juice: f.allow_juice,
    };
    if (drink?.id) body.id = drink.id;
    const res = await fetch(drink?.id ? '/api/admin/drink-update' : '/api/admin/drink-create',
      { method: 'POST', headers: { 'Content-Type': 'application/json', 'x-admin-key': adminKey }, body: JSON.stringify(body) }).catch(() => null);
    if (res && res.ok) { onSaved(); onClose(); }
    else { setErr((res && (await res.json().catch(() => ({})))?.message) || 'Ошибка сохранения'); setBusy(false); }
  };

  const inp = 'w-full h-[42px] bg-tint rounded-[10px] px-[12px] text-[13px] outline-none';
  return (
    <div className="fixed inset-0 z-[9999] bg-black/60 flex items-end sm:items-center justify-center" onClick={onClose}>
      <div onClick={e => e.stopPropagation()} className="w-full max-w-[460px] max-h-[92vh] overflow-y-auto bg-base rounded-t-[22px] sm:rounded-[22px] p-[16px] flex flex-col gap-[10px]">
        <div className="flex items-center justify-between">
          <div className="text-[16px] font-extrabold">{drink?.id ? 'Изменить напиток' : 'Новый напиток'}</div>
          <button onClick={onClose} className="text-muted active:scale-90"><IconX size={20} /></button>
        </div>

        {/* Фото */}
        <div className="flex items-center gap-[12px]">
          <div className="w-[72px] h-[92px] rounded-[12px] bg-tint overflow-hidden flex items-center justify-center shrink-0">
            {f.image ? (/* eslint-disable-next-line @next/next/no-img-element */ <img src={f.image} alt="" className="w-full h-full object-cover" />) : <IconPhoto size={26} className="text-lav-soft" />}
          </div>
          <label className="flex-1">
            <input type="file" accept="image/*" onChange={onImg} className="hidden" />
            <span className="flex items-center justify-center gap-[6px] h-[42px] bg-surface border border-brd rounded-[10px] text-[13px] font-semibold text-accent cursor-pointer active:scale-[0.99]"><IconPhoto size={16} />{f.image ? 'Заменить фото' : 'Загрузить фото'}</span>
          </label>
        </div>

        <input value={f.name} onChange={e => set('name', e.target.value)} placeholder="Название" className={inp} />
        <div className="flex gap-[8px]">
          <input list="cats" value={f.category} onChange={e => set('category', e.target.value)} placeholder="Категория" className={inp} />
          <datalist id="cats">{categories.map(c => <option key={c} value={c} />)}</datalist>
          <input value={f.subcategory} onChange={e => set('subcategory', e.target.value)} placeholder="Подраздел (необяз.)" className={inp} />
        </div>
        <textarea value={f.description} onChange={e => set('description', e.target.value)} placeholder="Описание (состав, вкус)" rows={3} className="w-full bg-tint rounded-[10px] px-[12px] py-[9px] text-[13px] outline-none resize-none" />

        <div className="flex gap-[8px]">
          <div className="flex-1"><div className="text-[11px] text-muted mb-[3px] ml-[4px]">Цена M (зал)</div><input value={f.price_pickup} onChange={e => set('price_pickup', e.target.value)} inputMode="numeric" placeholder="₽" className={inp} /></div>
          <div className="flex-1"><div className="text-[11px] text-muted mb-[3px] ml-[4px]">Цена L</div><input value={f.price_l} onChange={e => set('price_l', e.target.value)} inputMode="numeric" placeholder="нет L" className={inp} /></div>
        </div>
        <div className="flex gap-[8px]">
          <div className="flex-1"><div className="text-[11px] text-muted mb-[3px] ml-[4px]">Цена доставки</div><input value={f.price_delivery} onChange={e => set('price_delivery', e.target.value)} inputMode="numeric" placeholder="= залу" className={inp} /></div>
          <div className="flex-1"><div className="text-[11px] text-muted mb-[3px] ml-[4px]">Себестоимость</div><input value={f.cost} onChange={e => set('cost', e.target.value)} inputMode="numeric" placeholder="₽" className={inp} /></div>
        </div>

        <div className="flex gap-[8px]">
          <select value={f.temp_type} onChange={e => set('temp_type', e.target.value)} className={inp}>{TEMP_LABEL.map(o => <option key={o.v} value={o.v}>{o.t}</option>)}</select>
          <select value={f.badge} onChange={e => set('badge', e.target.value)} className={inp}>{BADGE_LABEL.map(o => <option key={o.v} value={o.v}>{o.t}</option>)}</select>
        </div>

        <label className="flex items-center justify-between bg-surface rounded-[10px] px-[12px] py-[10px]">
          <span className="text-[13px]">Можно джус-боллы</span>
          <button type="button" onClick={() => set('allow_juice', !f.allow_juice)} className={`w-[46px] h-[26px] rounded-full relative transition-colors ${f.allow_juice ? 'bg-accent' : 'bg-brd'}`}><span className={`absolute top-[3px] w-[20px] h-[20px] rounded-full bg-white transition-all ${f.allow_juice ? 'left-[23px]' : 'left-[3px]'}`} /></button>
        </label>

        {err && <div className="text-[12px] text-[#C0392B]">{err}</div>}
        <button onClick={save} disabled={busy} className="h-[48px] bg-accent text-cream rounded-[12px] text-[14px] font-bold flex items-center justify-center gap-[8px] disabled:opacity-60 active:scale-[0.99]">
          {busy ? <><IconLoader2 size={18} className="animate-spin" />Сохраняем…</> : 'Сохранить'}
        </button>
      </div>
    </div>
  );
}

const STATUS_LABEL: Record<string, string> = {
  pending_payment: 'Ждёт оплаты', review_payment: 'Проверка оплаты', accepted: 'Принят', preparing: 'Готовится',
  ready_for_courier: 'Готов, ждёт курьера', on_the_way: 'В пути', delivering: 'В пути',
  ready_for_pickup: 'Готов к выдаче', completed: 'Завершён', cancelled: 'Отменён',
};

// Чек заказа (приватный бакет) — тянем подписанную ссылку по админ-ключу
function ReceiptView({ id, meta, adminKey }: { id: number; meta: any; adminKey: string }) {
  const [url, setUrl] = useState('');
  const [open, setOpen] = useState(false);
  useEffect(() => {
    let alive = true;
    fetch(`/api/admin/receipt?id=${id}`, { headers: { 'x-admin-key': adminKey } })
      .then(r => r.json()).then(j => { if (alive && j.url) setUrl(j.url); }).catch(() => {});
    return () => { alive = false; };
  }, [id, adminKey]);
  const okSum = meta?.ocr_passed;
  return (
    <div className="bg-tint rounded-[12px] p-[8px]">
      <div className="flex items-center gap-[8px]">
        {url ? (
          /* eslint-disable-next-line @next/next/no-img-element */
          <img src={url} alt="чек" onClick={() => setOpen(true)} className="w-[64px] h-[84px] object-cover rounded-[8px] bg-surface cursor-pointer" />
        ) : <div className="w-[64px] h-[84px] rounded-[8px] bg-surface flex items-center justify-center text-[10px] text-muted">чек…</div>}
        <div className="flex-1 min-w-0 text-[11px]">
          <div className={`font-bold ${okSum ? 'text-[#1C7A3D]' : 'text-[#C0392B]'}`}>{okSum ? '✓ сумма совпала' : '⚠ сумму не распознали'}</div>
          <div className="text-muted mt-[2px]">проверено: {(meta?.markers || []).join(', ') || '—'}</div>
          {meta?.manual && <div className="text-[#C0392B] mt-[2px]">отправлен вручную — смотри внимательно</div>}
          <div className="text-muted mt-[2px]">нажми на чек, чтобы открыть</div>
        </div>
      </div>
      {open && url && (
        <div className="fixed inset-0 z-[9999] bg-black/80 flex items-center justify-center p-[16px]" onClick={() => setOpen(false)}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={url} alt="чек" className="max-w-full max-h-full rounded-[10px]" />
        </div>
      )}
    </div>
  );
}

// Следующий статус и подпись кнопки, по текущему статусу и типу заказа
function nextStep(status: string, type: string): { to: string; label: string } | null {
  if (status === 'accepted' || status === 'pending_payment') return { to: 'preparing', label: 'Готовлю' };
  if (status === 'preparing') return type === 'delivery' ? { to: 'ready_for_courier', label: 'Готов, курьеру' } : { to: 'ready_for_pickup', label: 'Готов к выдаче' };
  if (status === 'ready_for_courier') return { to: 'on_the_way', label: 'Выехал' };
  if (status === 'on_the_way' || status === 'delivering') return { to: 'completed', label: 'Доставлен' };
  if (status === 'ready_for_pickup') return { to: 'completed', label: 'Выдан' };
  return null;
}

function itemsSummary(json: string): string {
  try { return JSON.parse(json).map((it: any) => `${it.name}${it.qty > 1 ? ' ×' + it.qty : ''}`).join(', '); } catch { return ''; }
}

export default function AdminPage() {
  const [authed, setAuthed] = useState(false);
  const [pin, setPin] = useState('');
  const [adminKey, setAdminKey] = useState('');
  const [tab, setTab] = useState<'orders' | 'drinks' | 'toppings' | 'promos' | 'blocks'>('orders');

  const [drinks, setDrinks] = useState<any[]>([]);
  const [toppings, setToppings] = useState<any[]>([]);
  const [orders, setOrders] = useState<any[]>([]);
  const [promocodes, setPromocodes] = useState<any[]>([]);
  const [blocks, setBlocks] = useState<any[]>([]);
  const [nb, setNb] = useState({ phone: '', address: '', kind: 'temp' });
  const [loading, setLoading] = useState(false);
  const [showDone, setShowDone] = useState(false);
  const [editDrink, setEditDrink] = useState<any | undefined>(undefined); // undefined=закрыто, null=новый, объект=правка

  const [isBoss, setIsBoss] = useState(false);
  const [bossKey, setBossKey] = useState('');
  const [bossPrompt, setBossPrompt] = useState(false);
  const [bossPin, setBossPin] = useState('');

  const [np, setNp] = useState({ code: '', discount: '', limit: '', applies: '', until: '' });

  useEffect(() => {
    const saved = localStorage.getItem('bubble_boss_pin');
    if (saved) { setBossKey(saved); setIsBoss(true); }
  }, []);

  const login = async (e: React.FormEvent) => {
    e.preventDefault(); setLoading(true);
    try {
      const res = await fetch('/api/admin/orders', { headers: { 'x-admin-key': pin } });
      if (res.ok) { setAdminKey(pin); setAuthed(true); setOrders((await res.json()).orders || []); fetchSide(); }
      else { alert('Неверный PIN'); setPin(''); }
    } catch { alert('Ошибка соединения'); }
    setLoading(false);
  };

  const fetchOrders = async (key = adminKey) => {
    try { const res = await fetch('/api/admin/orders', { headers: { 'x-admin-key': key } }); if (res.ok) setOrders((await res.json()).orders || []); } catch {}
  };
  const fetchSide = async () => {
    const { data: d } = await supabase.from('drinks').select('*').order('id', { ascending: true });
    const { data: t } = await supabase.from('toppings').select('*').order('id', { ascending: true });
    if (d) setDrinks(d); if (t) setToppings(t);
    const bp = bossKey || localStorage.getItem('bubble_boss_pin') || '';
    if (bp) { try { const res = await fetch('/api/admin/promos', { headers: { 'x-boss-key': bp } }); if (res.ok) setPromocodes((await res.json()).promocodes || []); } catch {} }
  };

  useEffect(() => {
    if (!authed) return;
    const poll = setInterval(() => fetchOrders(), 10000);
    return () => clearInterval(poll);
  }, [authed, adminKey]);

  useEffect(() => { if (authed && tab === 'blocks') fetchBlocks(); /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, [authed, tab]);

  const setStatus = async (id: number, to: string) => {
    setOrders(os => os.map(o => o.id === id ? { ...o, status: to } : o));
    await fetch('/api/admin/order-status', { method: 'POST', headers: { 'Content-Type': 'application/json', 'x-admin-key': adminKey }, body: JSON.stringify({ orderId: id, status: to }) }).catch(() => {});
  };
  // «Оплата пришла» — заказ уходит баристам (первое уведомление в ВК шлёт сервер)
  const confirmPayment = async (id: number) => {
    setOrders(os => os.map(o => o.id === id ? { ...o, status: 'accepted' } : o));
    await fetch('/api/admin/confirm-payment', { method: 'POST', headers: { 'Content-Type': 'application/json', 'x-admin-key': adminKey }, body: JSON.stringify({ orderId: id }) }).catch(() => {});
  };
  // «Не вышел на связь» — блокируем номер+адрес и отменяем заказ
  const noShow = async (id: number) => {
    if (!window.confirm('Клиент не вышел на связь? Заблокируем номер и адрес, заказ отменим.')) return;
    const res = await fetch('/api/admin/no-show', { method: 'POST', headers: { 'Content-Type': 'application/json', 'x-admin-key': adminKey }, body: JSON.stringify({ orderId: id }) }).catch(() => null);
    if (res && res.ok) { const j = await res.json(); setOrders(os => os.map(o => o.id === id ? { ...o, status: 'cancelled' } : o)); alert(j.kind === 'perm' ? 'Повторная неявка — заблокирован навсегда' : 'Заблокирован временно (снять можно во вкладке «Баны»)'); }
  };
  const fetchBlocks = async () => {
    try { const res = await fetch('/api/admin/blocks', { headers: { 'x-admin-key': adminKey } }); if (res.ok) setBlocks((await res.json()).blocks || []); } catch {}
  };
  const unblock = async (id: number) => {
    setBlocks(bs => bs.filter(b => b.id !== id));
    await fetch('/api/admin/blocks', { method: 'POST', headers: { 'Content-Type': 'application/json', 'x-admin-key': adminKey }, body: JSON.stringify({ id }) }).catch(() => {});
  };
  const blockManual = async () => {
    if (!nb.phone.trim() && !nb.address.trim()) { alert('Укажи номер или адрес'); return; }
    const res = await fetch('/api/admin/blocks', { method: 'POST', headers: { 'Content-Type': 'application/json', 'x-admin-key': adminKey }, body: JSON.stringify(nb) }).catch(() => null);
    if (res && res.ok) { setNb({ phone: '', address: '', kind: 'temp' }); fetchBlocks(); }
    else alert('Не удалось заблокировать');
  };
  const toggleDrink = async (id: number, cur: boolean) => {
    setDrinks(ds => ds.map(d => d.id === id ? { ...d, is_active: !cur } : d));
    await fetch('/api/admin/drink-toggle', { method: 'POST', headers: { 'Content-Type': 'application/json', 'x-admin-key': adminKey }, body: JSON.stringify({ id, is_active: !cur }) }).catch(() => {});
  };
  const toggleTopping = async (id: number, cur: boolean) => {
    setToppings(ts => ts.map(t => t.id === id ? { ...t, is_active: !cur } : t));
    await fetch('/api/admin/topping-toggle', { method: 'POST', headers: { 'Content-Type': 'application/json', 'x-admin-key': adminKey }, body: JSON.stringify({ id, is_active: !cur }) }).catch(() => {});
  };

  const bossAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/admin/boss-check', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ pin: bossPin }) });
      if (res.ok) { setBossKey(bossPin); setIsBoss(true); setBossPrompt(false); setTab('promos'); localStorage.setItem('bubble_boss_pin', bossPin); setBossPin(''); fetchSide(); }
      else { alert('Неверный PIN босса'); setBossPin(''); }
    } catch { alert('Ошибка'); }
  };
  const createPromo = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!np.code || !np.discount) return;
    const body = { code: np.code.trim().toUpperCase(), discount_percent: parseInt(np.discount), usage_limit: np.limit ? parseInt(np.limit) : null, applies_to: np.applies || null, valid_until: np.until ? `${np.until}T23:59:59+03:00` : null };
    const res = await fetch('/api/admin/promo-create', { method: 'POST', headers: { 'Content-Type': 'application/json', 'x-boss-key': bossKey }, body: JSON.stringify(body) }).catch(() => null);
    if (res && res.ok) { const { promo } = await res.json(); setPromocodes([promo, ...promocodes]); setNp({ code: '', discount: '', limit: '', applies: '', until: '' }); }
    else { const m = res ? (await res.json()).message : null; alert(m || 'Ошибка (возможно, код уже есть или скидка >50%)'); }
  };
  const deletePromo = async (id: string, code: string) => {
    if (!window.confirm(`Удалить промокод «${code}»?`)) return;
    const res = await fetch('/api/admin/promo-delete', { method: 'POST', headers: { 'Content-Type': 'application/json', 'x-boss-key': bossKey }, body: JSON.stringify({ id }) }).catch(() => null);
    if (res && res.ok) setPromocodes(promocodes.filter(p => p.id !== id));
  };
  const togglePromo = async (id: string, cur: boolean) => {
    setPromocodes(ps => ps.map(p => p.id === id ? { ...p, is_active: !cur } : p));
    await fetch('/api/admin/promo-toggle', { method: 'POST', headers: { 'Content-Type': 'application/json', 'x-boss-key': bossKey }, body: JSON.stringify({ id, is_active: !cur }) }).catch(() => {});
  };

  // === ВХОД ===
  if (!authed) {
    return (
      <div className="min-h-screen bg-base flex items-center justify-center px-[20px]">
        <form onSubmit={login} className="w-full max-w-[320px] bg-surface rounded-[20px] p-[26px] flex flex-col items-center gap-[16px] shadow-[0_10px_30px_rgba(46,32,68,0.12)]">
          <div className="w-[56px] h-[56px] rounded-full bg-accent text-cream flex items-center justify-center"><IconLock size={26} /></div>
          <div className="text-[15px] font-bold text-ink">Админка bubble present</div>
          <input value={pin} onChange={e => setPin(e.target.value)} type="password" inputMode="numeric" placeholder="PIN" className="w-full h-[46px] bg-tint rounded-[12px] px-[14px] text-center text-[16px] outline-none" />
          <button disabled={loading} className="w-full h-[46px] bg-accent text-cream rounded-[12px] font-bold text-[14px] disabled:opacity-60">{loading ? '…' : 'Войти'}</button>
        </form>
      </div>
    );
  }

  const activeOrders = orders
    .filter(o => showDone || !['completed', 'cancelled'].includes(o.status))
    .sort((a, b) => (b.status === 'review_payment' ? 1 : 0) - (a.status === 'review_payment' ? 1 : 0));
  const TABS: [typeof tab, string, React.ReactNode][] = [
    ['orders', 'Заказы', <IconReceipt size={16} key="o" />], ['drinks', 'Напитки', <IconCup size={16} key="d" />],
    ['toppings', 'Добавки', <IconFilter size={16} key="t" />], ['promos', 'Промокоды', <IconTicket size={16} key="p" />],
    ['blocks', 'Баны', <IconBan size={16} key="b" />],
  ];

  return (
    <div className="min-h-screen bg-base text-ink max-w-[520px] mx-auto px-[14px] pt-[14px] pb-[40px]">
      <div className="text-[18px] font-extrabold mb-[12px]">Админка</div>

      {/* Вкладки */}
      <div className="flex gap-[8px] mb-[16px] overflow-x-auto no-scrollbar">
        {TABS.map(([k, label, icon]) => (
          <button key={k} onClick={() => { if (k === 'promos' && !isBoss) { setBossPrompt(true); return; } setTab(k); }}
            className={`shrink-0 flex items-center gap-[5px] text-[12px] px-[14px] py-[8px] rounded-[20px] font-bold ${tab === k ? 'bg-accent text-cream' : 'bg-surface text-muted border border-brd'}`}>
            {icon}{label}
          </button>
        ))}
      </div>

      {/* ЗАКАЗЫ */}
      {tab === 'orders' && (
        <>
          <div className="flex items-center justify-between mb-[10px]">
            <button onClick={() => fetchOrders()} className="flex items-center gap-[5px] text-[12px] text-accent font-semibold"><IconRefresh size={15} />Обновить</button>
            <label className="flex items-center gap-[6px] text-[12px] text-muted"><input type="checkbox" checked={showDone} onChange={e => setShowDone(e.target.checked)} className="accent-[var(--c-accent)]" />показать завершённые</label>
          </div>
          {activeOrders.length === 0 ? <div className="text-center text-muted text-[13px] mt-[40px]">Заказов нет</div> : activeOrders.map(o => {
            const step = nextStep(o.status, o.order_type);
            const done = o.status === 'completed', cancelled = o.status === 'cancelled';
            const review = o.status === 'review_payment';
            return (
              <div key={o.id} className={`bg-surface rounded-[14px] p-[12px] mb-[10px] ${done ? 'opacity-60' : ''} ${review ? 'ring-[1.5px] ring-accent' : ''}`}>
                <div className="flex items-center justify-between mb-[6px]">
                  <span className="text-[13px] font-bold">#{o.id} · {o.order_type === 'delivery' ? 'Доставка' : 'Самовывоз'}</span>
                  <span className={`text-[11px] font-bold px-[8px] py-[3px] rounded-full ${cancelled ? 'bg-[#FBE9E7] text-[#C0392B]' : done ? 'bg-tint text-muted' : review ? 'bg-[#FFF4D6] text-[#9A6B00]' : 'bg-accent/10 text-accent'}`}>{STATUS_LABEL[o.status] || o.status}</span>
                </div>
                <div className="text-[12px] text-muted mb-[2px]">{o.customer_name} · {o.phone}</div>
                {o.order_type === 'delivery' && o.address && <div className="text-[12px] text-muted mb-[2px]">{o.address}</div>}
                <div className="text-[12px] mb-[8px]">{itemsSummary(o.items)} · <b>{o.total} ₽</b>{o.order_time ? ` · к ${o.order_time}` : ''}</div>

                {review && (
                  <div className="mb-[8px] flex flex-col gap-[8px]">
                    <ReceiptView id={o.id} meta={o.receipt_meta} adminKey={adminKey} />
                    <div className="flex gap-[8px]">
                      <button onClick={() => confirmPayment(o.id)} className="flex-1 flex items-center justify-center gap-[5px] h-[40px] bg-[#1C7A3D] text-white rounded-[10px] text-[12.5px] font-bold active:scale-95"><IconCheck size={16} />Оплата пришла</button>
                      <button onClick={() => { if (window.confirm('Деньги не пришли — отклонить заказ?')) setStatus(o.id, 'cancelled'); }} className="px-[14px] h-[40px] bg-tint text-[#C0392B] rounded-[10px] text-[12.5px] font-bold active:scale-95">Отклонить</button>
                    </div>
                  </div>
                )}

                {!done && !cancelled && !review && (
                  <div className="flex gap-[8px]">
                    {step && <button onClick={() => setStatus(o.id, step.to)} className="flex-1 flex items-center justify-center gap-[5px] h-[38px] bg-accent text-cream rounded-[10px] text-[12px] font-bold active:scale-95"><IconCheck size={15} />{step.label}</button>}
                    {o.order_type === 'delivery' && ['ready_for_courier', 'on_the_way', 'delivering'].includes(o.status) && (
                      <button onClick={() => noShow(o.id)} title="Не вышел на связь — бан" className="w-[44px] h-[38px] bg-[#FBE9E7] text-[#C0392B] rounded-[10px] flex items-center justify-center active:scale-90"><IconBan size={16} /></button>
                    )}
                    <button onClick={() => { if (window.confirm('Отменить заказ?')) setStatus(o.id, 'cancelled'); }} className="w-[44px] h-[38px] bg-tint text-muted rounded-[10px] flex items-center justify-center active:scale-90"><IconX size={16} /></button>
                  </div>
                )}
              </div>
            );
          })}
        </>
      )}

      {/* НАПИТКИ */}
      {tab === 'drinks' && (
        <div className="flex flex-col gap-[6px]">
          <button onClick={() => setEditDrink(null)} className="flex items-center justify-center gap-[6px] h-[44px] bg-accent text-cream rounded-[12px] text-[13px] font-bold mb-[6px] active:scale-[0.99]"><IconPlus size={17} />Добавить напиток</button>
          {drinks.map(d => (
            <div key={d.id} className="flex items-center gap-[10px] bg-surface rounded-[12px] px-[10px] py-[8px]">
              <div className="w-[40px] h-[52px] rounded-[8px] bg-tint overflow-hidden flex items-center justify-center shrink-0">
                {d.image ? (/* eslint-disable-next-line @next/next/no-img-element */ <img src={d.image} alt="" className="w-full h-full object-cover" />) : <IconCup size={18} className="text-lav-soft" />}
              </div>
              <div className="flex-1 min-w-0">
                <div className="text-[13px] font-semibold truncate">{d.name}
                  {d.badge === 'hit' && <span className="ml-[5px] text-[9px] bg-accent/15 text-accent px-[5px] py-[1px] rounded-full align-middle">ХИТ</span>}
                  {d.badge === 'new' && <span className="ml-[5px] text-[9px] bg-[#E0144C]/10 text-[#E0144C] px-[5px] py-[1px] rounded-full align-middle">NEW</span>}
                </div>
                <div className="text-[11px] text-muted truncate">{d.category} · {d.price_pickup} ₽</div>
              </div>
              <button onClick={() => setEditDrink(d)} className="w-[34px] h-[34px] rounded-[9px] bg-tint text-accent flex items-center justify-center active:scale-90 shrink-0"><IconPencil size={16} /></button>
              <button onClick={() => toggleDrink(d.id, d.is_active)} className={`w-[46px] h-[26px] rounded-full relative transition-colors shrink-0 ${d.is_active ? 'bg-accent' : 'bg-brd'}`}><span className={`absolute top-[3px] w-[20px] h-[20px] rounded-full bg-white transition-all ${d.is_active ? 'left-[23px]' : 'left-[3px]'}`} /></button>
            </div>
          ))}
        </div>
      )}

      {/* ДОБАВКИ */}
      {tab === 'toppings' && (
        <div className="flex flex-col gap-[6px]">
          {toppings.length === 0 && <div className="text-muted text-[13px] text-center mt-[20px]">Нет добавок (или нет доступа к таблице)</div>}
          {toppings.map(t => (
            <div key={t.id} className="flex items-center justify-between bg-surface rounded-[12px] px-[12px] py-[10px]">
              <span className="text-[13px]">{t.name}</span>
              <button onClick={() => toggleTopping(t.id, t.is_active)} className={`w-[46px] h-[26px] rounded-full relative transition-colors ${t.is_active ? 'bg-accent' : 'bg-brd'}`}><span className={`absolute top-[3px] w-[20px] h-[20px] rounded-full bg-white transition-all ${t.is_active ? 'left-[23px]' : 'left-[3px]'}`} /></button>
            </div>
          ))}
        </div>
      )}

      {/* ПРОМОКОДЫ (босс) */}
      {tab === 'promos' && isBoss && (
        <>
          <form onSubmit={createPromo} className="bg-surface rounded-[14px] p-[12px] mb-[14px] flex flex-col gap-[8px]">
            <div className="text-[12px] font-bold text-accent">Создать промокод</div>
            <div className="flex gap-[8px]">
              <input value={np.code} onChange={e => setNp({ ...np, code: e.target.value })} placeholder="КОД" className="flex-1 h-[40px] bg-tint rounded-[10px] px-3 text-[13px] uppercase outline-none" />
              <input value={np.discount} onChange={e => setNp({ ...np, discount: e.target.value })} placeholder="%" inputMode="numeric" className="w-[70px] h-[40px] bg-tint rounded-[10px] px-3 text-[13px] outline-none" />
            </div>
            <div className="flex gap-[8px]">
              <input value={np.limit} onChange={e => setNp({ ...np, limit: e.target.value })} placeholder="Лимит (пусто=∞)" inputMode="numeric" className="flex-1 h-[40px] bg-tint rounded-[10px] px-3 text-[13px] outline-none" />
              <input value={np.until} onChange={e => setNp({ ...np, until: e.target.value })} type="date" className="flex-1 h-[40px] bg-tint rounded-[10px] px-3 text-[13px] outline-none" />
            </div>
            <input value={np.applies} onChange={e => setNp({ ...np, applies: e.target.value })} placeholder="На что: пусто=всё / category:Бабл кофе / drink:taro" className="h-[40px] bg-tint rounded-[10px] px-3 text-[12px] outline-none" />
            <button className="h-[40px] bg-accent text-cream rounded-[10px] text-[13px] font-bold flex items-center justify-center gap-[5px]"><IconPlus size={16} />Создать</button>
          </form>
          {promocodes.map(p => (
            <div key={p.id} className="flex items-center justify-between bg-surface rounded-[12px] px-[12px] py-[10px] mb-[6px]">
              <div className="min-w-0">
                <div className="text-[13px] font-bold">{p.code} · −{p.discount_percent}%</div>
                <div className="text-[11px] text-muted truncate">{p.applies_to || 'на всё'}{p.usage_limit ? ` · ${p.used_count || 0}/${p.usage_limit}` : ''}{p.valid_until ? ` · до ${new Date(p.valid_until).toLocaleDateString('ru-RU')}` : ''}</div>
              </div>
              <div className="flex items-center gap-[8px] shrink-0">
                <button onClick={() => togglePromo(p.id, p.is_active)} className={`w-[40px] h-[24px] rounded-full relative ${p.is_active ? 'bg-accent' : 'bg-brd'}`}><span className={`absolute top-[3px] w-[18px] h-[18px] rounded-full bg-white transition-all ${p.is_active ? 'left-[19px]' : 'left-[3px]'}`} /></button>
                <button onClick={() => deletePromo(p.id, p.code)} className="text-[#C0392B] active:scale-90"><IconTrash size={16} /></button>
              </div>
            </div>
          ))}
        </>
      )}

      {/* БАНЫ */}
      {tab === 'blocks' && (
        <div className="flex flex-col gap-[8px]">
          <div className="flex items-center justify-between mb-[2px]">
            <span className="text-[12px] text-muted">Заблокированы</span>
            <button onClick={fetchBlocks} className="flex items-center gap-[5px] text-[12px] text-accent font-semibold"><IconRefresh size={15} />Обновить</button>
          </div>

          {/* Заблокировать вручную */}
          <div className="bg-surface rounded-[14px] p-[12px] mb-[6px] flex flex-col gap-[8px]">
            <div className="text-[12px] font-bold text-accent">Заблокировать вручную</div>
            <input value={nb.phone} onChange={e => setNb({ ...nb, phone: e.target.value })} placeholder="Номер телефона" inputMode="tel" className="h-[40px] bg-tint rounded-[10px] px-3 text-[13px] outline-none" />
            <input value={nb.address} onChange={e => setNb({ ...nb, address: e.target.value })} placeholder="Адрес (необязательно)" className="h-[40px] bg-tint rounded-[10px] px-3 text-[13px] outline-none" />
            <div className="flex gap-[8px]">
              <select value={nb.kind} onChange={e => setNb({ ...nb, kind: e.target.value })} className="flex-1 h-[40px] bg-tint rounded-[10px] px-3 text-[13px] outline-none">
                <option value="temp">Временно</option>
                <option value="perm">Навсегда</option>
              </select>
              <button onClick={blockManual} className="flex-1 h-[40px] bg-[#C0392B] text-white rounded-[10px] text-[13px] font-bold flex items-center justify-center gap-[5px] active:scale-95"><IconBan size={16} />Заблокировать</button>
            </div>
          </div>

          {blocks.length === 0 ? <div className="text-center text-muted text-[13px] mt-[30px]">Никто не заблокирован</div> : blocks.map(b => (
            <div key={b.id} className="bg-surface rounded-[12px] px-[12px] py-[10px] flex items-center gap-[10px]">
              <div className="flex-1 min-w-0">
                <div className="text-[13px] font-semibold">{b.phone || '—'} <span className={`text-[10px] px-[6px] py-[1px] rounded-full align-middle ${b.kind === 'perm' ? 'bg-[#FBE9E7] text-[#C0392B]' : 'bg-[#FFF4D6] text-[#9A6B00]'}`}>{b.kind === 'perm' ? 'навсегда' : 'временно'}</span></div>
                {b.address && <div className="text-[11px] text-muted truncate">{b.address}</div>}
                <div className="text-[11px] text-muted">{b.reason || 'неявка'} · неявок: {b.strikes || 1}</div>
              </div>
              <button onClick={() => unblock(b.id)} className="px-[12px] h-[34px] bg-tint text-accent rounded-[9px] text-[12px] font-bold active:scale-95 shrink-0">Разблокировать</button>
            </div>
          ))}
        </div>
      )}

      {/* Форма напитка */}
      {editDrink !== undefined && (
        <DrinkForm
          drink={editDrink}
          categories={Array.from(new Set(drinks.map(d => d.category).filter(Boolean))) as string[]}
          adminKey={adminKey}
          onClose={() => setEditDrink(undefined)}
          onSaved={fetchSide}
        />
      )}

      {/* Босс-PIN */}
      {bossPrompt && (
        <div className="fixed inset-0 z-[9999] bg-black/60 flex items-center justify-center px-[24px]" onClick={() => setBossPrompt(false)}>
          <form onClick={e => e.stopPropagation()} onSubmit={bossAuth} className="w-full max-w-[300px] bg-surface rounded-[18px] p-[22px] flex flex-col gap-[14px]">
            <div className="text-[14px] font-bold text-ink text-center">PIN босса</div>
            <input value={bossPin} onChange={e => setBossPin(e.target.value)} type="password" inputMode="numeric" placeholder="PIN" className="h-[44px] bg-tint rounded-[12px] px-[14px] text-center text-[16px] outline-none" />
            <button className="h-[44px] bg-accent text-cream rounded-[12px] font-bold text-[14px]">Войти</button>
          </form>
        </div>
      )}
    </div>
  );
}
