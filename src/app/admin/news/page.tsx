"use client";
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { IconArrowLeft, IconPlus, IconTrash } from '@tabler/icons-react';

type News = { id: number; title: string; text: string; image: string; gradient: string; link: string; is_active: boolean; is_popup: boolean; sort: number };

const GRADIENTS = [
  'linear-gradient(120deg,#5C4591,#A98FD0)',
  'linear-gradient(120deg,#2E2044,#5C4591,#A98FD0)',
  'linear-gradient(120deg,#31234A,#8A6FD0)',
  'linear-gradient(120deg,#5C4591,#D9CBED)',
  'linear-gradient(120deg,#221733,#8A6FD0,#D9CBED)',
];

export default function AdminNewsPage() {
  const [bossKey, setBossKey] = useState<string | null>(null);
  const [news, setNews] = useState<News[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [title, setTitle] = useState('');
  const [text, setText] = useState('');
  const [image, setImage] = useState('');
  const [gradient, setGradient] = useState(GRADIENTS[0]);
  const [link, setLink] = useState('');
  const [isPopup, setIsPopup] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem('bubble_boss_pin');
    if (!saved) { setError('Только для босса'); setLoading(false); return; }
    setBossKey(saved);
  }, []);

  const load = (key: string) => {
    fetch('/api/admin/news', { headers: { 'x-boss-key': key } })
      .then(async r => { if (!r.ok) { setError('Нет доступа'); setLoading(false); return; } setNews((await r.json()).news || []); setLoading(false); })
      .catch(() => { setError('Ошибка'); setLoading(false); });
  };
  useEffect(() => { if (bossKey) load(bossKey); }, [bossKey]);

  const create = async () => {
    if (!bossKey || !title.trim()) return;
    setBusy(true);
    const res = await fetch('/api/admin/news', {
      method: 'POST', headers: { 'Content-Type': 'application/json', 'x-boss-key': bossKey },
      body: JSON.stringify({ title, text, image, gradient: image ? '' : gradient, link, is_popup: isPopup, is_active: true, sort: 0 }),
    }).then(r => r.json()).catch(() => null);
    if (res?.ok) { setTitle(''); setText(''); setImage(''); setLink(''); setIsPopup(false); load(bossKey); } else alert('Не удалось создать');
    setBusy(false);
  };
  const patch = async (id: number, p: Partial<News>) => {
    if (!bossKey) return;
    await fetch('/api/admin/news', { method: 'PATCH', headers: { 'Content-Type': 'application/json', 'x-boss-key': bossKey }, body: JSON.stringify({ id, ...p }) }).catch(() => {});
    setNews(prev => prev.map(n => n.id === id ? { ...n, ...p } as News : n));
  };
  const remove = async (id: number) => {
    if (!bossKey || !confirm('Удалить?')) return;
    await fetch('/api/admin/news', { method: 'DELETE', headers: { 'Content-Type': 'application/json', 'x-boss-key': bossKey }, body: JSON.stringify({ id }) }).catch(() => {});
    setNews(prev => prev.filter(n => n.id !== id));
  };

  return (
    <div className="min-h-screen bg-base text-ink max-w-[440px] mx-auto px-[14px] pt-[14px] pb-[40px]">
      <div className="flex items-center gap-[8px] mb-[16px]">
        <Link href="/admin" className="active:scale-90"><IconArrowLeft size={21} /></Link>
        <span className="text-[16px] font-bold">Сторис / Новости</span>
      </div>

      {loading ? <div className="text-center text-muted text-[13px] mt-[20px]">Загрузка…</div>
        : error ? <div className="bg-[#FBE9E7] text-[#C0392B] rounded-[12px] p-[16px] text-center text-[13px] font-bold">{error}</div>
        : (
          <>
            <div className="bg-surface rounded-[16px] p-[14px] mb-[16px] flex flex-col gap-[10px]">
              <div className="text-[12px] font-bold text-accent">Новая сторис</div>
              <input value={title} onChange={e => setTitle(e.target.value)} placeholder="Заголовок" maxLength={120} className="h-[40px] bg-tint rounded-[10px] px-3 text-[13px] outline-none" />
              <textarea value={text} onChange={e => setText(e.target.value)} placeholder="Текст (необязательно)" maxLength={500} rows={2} className="bg-tint rounded-[10px] px-3 py-2 text-[13px] outline-none resize-none" />
              <input value={image} onChange={e => setImage(e.target.value)} placeholder="Картинка /images/… (или пусто — будет градиент)" className="h-[40px] bg-tint rounded-[10px] px-3 text-[12px] outline-none" />
              {!image && (
                <div className="flex gap-[6px]">
                  {GRADIENTS.map(g => <button key={g} onClick={() => setGradient(g)} className={`w-[36px] h-[28px] rounded-[8px] border-2 ${gradient === g ? 'border-accent' : 'border-transparent'}`} style={{ background: g }} />)}
                </div>
              )}
              <input value={link} onChange={e => setLink(e.target.value)} placeholder="Ссылка: /menu/combo, /menu/tea (или пусто)" className="h-[40px] bg-tint rounded-[10px] px-3 text-[12px] outline-none" />
              <label className="flex items-center gap-[8px] text-[12px] text-ink font-semibold"><input type="checkbox" checked={isPopup} onChange={e => setIsPopup(e.target.checked)} className="w-[18px] h-[18px] accent-[var(--c-accent)]" />Показывать всплывающим окном</label>
              <button onClick={create} disabled={busy || !title.trim()} className="h-[40px] bg-accent text-cream rounded-[10px] text-[13px] font-bold disabled:opacity-40 flex items-center justify-center gap-[5px]"><IconPlus size={16} />Создать</button>
            </div>

            {news.map(n => (
              <div key={n.id} className={`bg-surface rounded-[16px] overflow-hidden mb-[10px] border ${n.is_active ? 'border-brd' : 'border-[#C0392B]/40 opacity-60'}`}>
                <div className="relative h-[80px]" style={{ background: n.image ? undefined : (n.gradient || GRADIENTS[0]) }}>
                  {n.image && (/* eslint-disable-next-line @next/next/no-img-element */ <img src={n.image} alt="" className="absolute inset-0 w-full h-full object-cover" />)}
                  <div className="absolute inset-0 bg-black/25 flex items-end p-[10px]"><span className="text-white font-bold text-[13px] drop-shadow">{n.title}</span></div>
                  {n.is_popup && <span className="absolute top-[8px] right-[8px] bg-accent text-cream text-[9px] font-bold px-[6px] py-[2px] rounded-full">Попап</span>}
                </div>
                <div className="p-[10px] flex items-center gap-[8px]">
                  <button onClick={() => patch(n.id, { is_active: !n.is_active })} className={`flex-1 h-[32px] rounded-[8px] text-[11px] font-bold ${n.is_active ? 'bg-accent/15 text-accent' : 'bg-tint text-muted'}`}>{n.is_active ? 'Активна' : 'Выключена'}</button>
                  <button onClick={() => patch(n.id, { is_popup: !n.is_popup })} className={`flex-1 h-[32px] rounded-[8px] text-[11px] font-bold ${n.is_popup ? 'bg-accent/15 text-accent' : 'bg-tint text-muted'}`}>Попап</button>
                  <button onClick={() => remove(n.id)} className="w-[40px] h-[32px] rounded-[8px] bg-[#FBE9E7] text-[#C0392B] flex items-center justify-center active:scale-90"><IconTrash size={15} /></button>
                </div>
              </div>
            ))}
            {news.length === 0 && <div className="text-center text-muted text-[13px] mt-[10px]">Пока пусто</div>}
          </>
        )}
    </div>
  );
}
