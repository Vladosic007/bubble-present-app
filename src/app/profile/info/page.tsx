"use client";
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { IconArrowLeft, IconMapPin } from '@tabler/icons-react';
import { formatPhoneDigits, extractPhoneDigits, handlePhoneInput } from '../../../lib/phone';
import AddressMapPicker from '../../../components/AddressMapPicker';

function Field({ label, value, onChange, type = 'text', placeholder, required, rightIcon, onRightIcon }: any) {
  return (
    <div className="flex flex-col gap-[6px]">
      <label className="text-[11px] text-muted font-bold ml-[4px]">{label}{required && <span className="text-accent"> *</span>}</label>
      <div className="relative">
        <input type={type} value={value} onChange={onChange} placeholder={placeholder}
          className={`w-full h-[46px] bg-surface border border-brd rounded-[12px] px-[14px] ${rightIcon ? 'pr-[44px]' : ''} text-[13px] text-ink outline-none focus:border-accent transition-colors`} />
        {rightIcon && <button onClick={onRightIcon} className="absolute right-[12px] top-1/2 -translate-y-1/2 text-accent active:scale-90">{rightIcon}</button>}
      </div>
    </div>
  );
}

export default function InfoPage() {
  const router = useRouter();
  const [f, setF] = useState({ firstName: '', lastName: '', phone: '+7', email: '', address: '', birthday: '' });
  const [mapOpen, setMapOpen] = useState(false);

  useEffect(() => {
    const p = localStorage.getItem('bubble_user_phone');
    setF({
      firstName: localStorage.getItem('bubble_user_name') || '',
      lastName: localStorage.getItem('bubble_user_lastname') || '',
      phone: p ? formatPhoneDigits(extractPhoneDigits(p)) : '+7',
      email: localStorage.getItem('bubble_user_email') || '',
      address: localStorage.getItem('bubble_user_address') || '',
      birthday: localStorage.getItem('bubble_user_birthday') || '',
    });
  }, []);

  const save = () => {
    const mat = /(х[уy](й|и|я|е|ё)|пизд|еб[аоуеы]|бля|шлюх|хуел|залуп|дроч|гондон|пидр|еблан)/i;
    const gibberish = /[бвгджзклмнпрстфхцчшщ]{4,}/i;
    const cyr = /^[А-Яа-яЁё\s\-]+$/;
    if (!f.firstName || f.firstName.length < 2 || !cyr.test(f.firstName) || mat.test(f.firstName) || gibberish.test(f.firstName)) return alert('Введи нормальное имя кириллицей');
    if (f.lastName && (!cyr.test(f.lastName) || mat.test(f.lastName) || gibberish.test(f.lastName))) return alert('Фамилия только кириллицей, без мата');
    const cleanPhone = f.phone.replace(/[\s\-()]/g, '');
    if (!/^(\+7|8)\d{10}$/.test(cleanPhone)) return alert('Введи корректный номер телефона');
    if (f.email && !/^[a-zA-Z0-9._-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,10}$/.test(f.email)) return alert('Проверь email');
    const addr = f.address.trim();
    if (addr && !addr.toLowerCase().includes('таганрог')) return alert('Доставка только по Таганрогу. Для самовывоза оставь адрес пустым.');

    localStorage.setItem('bubble_user_name', f.firstName);
    localStorage.setItem('bubble_user_lastname', f.lastName);
    localStorage.setItem('bubble_user_phone', cleanPhone);
    if (f.email) localStorage.setItem('bubble_user_email', f.email);
    localStorage.setItem('bubble_user_address', addr);
    if (f.birthday) {
      localStorage.setItem('bubble_user_birthday', f.birthday);
      fetch('/api/profile/birthday', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ phone: cleanPhone, birthday: f.birthday }) }).catch(() => {});
    }
    alert('Данные сохранены ✦');
    router.back();
  };

  return (
    <div className="min-h-screen bg-base text-ink max-w-[440px] mx-auto px-[14px] pt-[14px] pb-[40px]">
      <div className="flex items-center gap-[8px] mb-[18px]">
        <button onClick={() => router.back()} className="active:scale-90"><IconArrowLeft size={21} /></button>
        <span className="text-[16px] font-bold">Мои данные</span>
      </div>

      <div className="flex flex-col gap-[14px]">
        <Field label="Имя" value={f.firstName} onChange={(e: any) => setF({ ...f, firstName: e.target.value })} placeholder="Твоё имя" required />
        <Field label="Фамилия" value={f.lastName} onChange={(e: any) => setF({ ...f, lastName: e.target.value })} placeholder="Необязательно" />
        <Field label="Телефон" value={f.phone} onChange={(e: any) => setF({ ...f, phone: handlePhoneInput(f.phone, e.target.value) })} type="tel" placeholder="+7 (999) 000-00-00" required />
        <Field label="Email (для чека)" value={f.email} onChange={(e: any) => setF({ ...f, email: e.target.value })} type="email" placeholder="example@mail.ru" />
        <Field label="День рождения 🎂 (подарок)" value={f.birthday} onChange={(e: any) => setF({ ...f, birthday: e.target.value })} type="date" />
        <Field label="Адрес доставки" value={f.address} onChange={(e: any) => setF({ ...f, address: e.target.value })} placeholder="Выбери на карте →" rightIcon={<IconMapPin size={20} />} onRightIcon={() => setMapOpen(true)} />

        <button onClick={save} className="h-[50px] mt-[8px] bg-accent text-cream rounded-[14px] text-[15px] font-bold active:scale-[0.99] transition-transform">Сохранить</button>
      </div>

      <AddressMapPicker open={mapOpen} onClose={() => setMapOpen(false)} onPick={(a) => setF(prev => ({ ...prev, address: a }))} />
    </div>
  );
}
