"use client";
import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { YMaps, Map, GeolocationControl, ZoomControl } from '@pbe/react-yandex-maps';
import { IconArrowLeft, IconMapPin } from '@tabler/icons-react';

const extractPhoneDigits = (val: string) => {
  const all = val.replace(/\D/g, '');
  let d = all;
  if (d.startsWith('7') || d.startsWith('8')) d = d.slice(1);
  return d.slice(0, 10);
};
const formatPhoneDigits = (d: string) => {
  const s = d.slice(0, 10);
  let r = '+7';
  if (s.length > 0) r += ' (' + s.slice(0, 3);
  if (s.length >= 3) r += ') ' + s.slice(3, 6);
  if (s.length >= 6) r += '-' + s.slice(6, 8);
  if (s.length >= 8) r += '-' + s.slice(8, 10);
  return r;
};

function Field({ label, value, onChange, type = 'text', placeholder, required, rightIcon, onRightIcon }: any) {
  return (
    <div className="flex flex-col gap-[6px]">
      <label className="text-[11px] text-muted font-bold ml-[4px]">{label}{required && <span className="text-accent"> *</span>}</label>
      <div className="relative">
        <input
          type={type} value={value} onChange={onChange} placeholder={placeholder}
          className={`w-full h-[46px] bg-surface border border-brd rounded-[12px] px-[14px] ${rightIcon ? 'pr-[44px]' : ''} text-[13px] text-ink outline-none focus:border-accent transition-colors`}
        />
        {rightIcon && <button onClick={onRightIcon} className="absolute right-[12px] top-1/2 -translate-y-1/2 text-accent active:scale-90">{rightIcon}</button>}
      </div>
    </div>
  );
}

export default function InfoPage() {
  const router = useRouter();
  const [f, setF] = useState({ firstName: '', lastName: '', phone: '+7', email: '', address: '', birthday: '' });
  const [isMapOpen, setIsMapOpen] = useState(false);
  const [ymapsInstance, setYmapsInstance] = useState<any>(null);
  const [mapCenter] = useState([47.2197, 38.9325]);
  const [currentAddress, setCurrentAddress] = useState('Двигай карту, чтобы выбрать адрес');
  const mapInstanceRef = useRef<any>(null);
  const geocodeTimerRef = useRef<any>(null);

  useEffect(() => {
    setF({
      firstName: localStorage.getItem('bubble_user_name') || '',
      lastName: localStorage.getItem('bubble_user_lastname') || '',
      phone: localStorage.getItem('bubble_user_phone') ? formatPhoneDigits(extractPhoneDigits(localStorage.getItem('bubble_user_phone')!)) : '+7',
      email: localStorage.getItem('bubble_user_email') || '',
      address: localStorage.getItem('bubble_user_address') || '',
      birthday: localStorage.getItem('bubble_user_birthday') || '',
    });
  }, []);

  useEffect(() => {
    if (isMapOpen && navigator.geolocation) {
      navigator.geolocation.getCurrentPosition((pos) => {
        const c = [pos.coords.latitude, pos.coords.longitude];
        if (mapInstanceRef.current) mapInstanceRef.current.setCenter(c, 16, { duration: 300 });
        if (ymapsInstance) fetchAddress(c, ymapsInstance);
      }, () => {});
    }
  }, [isMapOpen, ymapsInstance]);

  const fetchAddress = (coords: number[], ymaps: any) => {
    setCurrentAddress('Ищем адрес…');
    ymaps.geocode(coords).then((res: any) => {
      const g = res.geoObjects.get(0);
      setCurrentAddress(g ? g.getAddressLine().replace(/^Россия,\s*/i, '') : 'Адрес не найден');
    }).catch(() => setCurrentAddress('Ошибка загрузки адреса'));
  };

  const onPhone = (e: React.ChangeEvent<HTMLInputElement>) => {
    const prev = extractPhoneDigits(f.phone), next = extractPhoneDigits(e.target.value);
    let res = next;
    if (next.length === prev.length && e.target.value.length < f.phone.length) res = prev.slice(0, -1);
    setF({ ...f, phone: formatPhoneDigits(res) });
  };

  const save = () => {
    const mat = /(х[уy](й|и|я|е|ё)|пизд|еб[аоуеы]|бля|шлюх|хуел|залуп|дроч|гондон|пидр|еблан)/i;
    const gibberish = /[бвгджзклмнпрстфхцчшщ]{4,}/i;
    const cyr = /^[А-Яа-яЁё\s\-]+$/;
    if (!f.firstName || f.firstName.length < 2 || !cyr.test(f.firstName) || mat.test(f.firstName) || gibberish.test(f.firstName)) return alert('Введи нормальное имя кириллицей');
    if (f.lastName && (!cyr.test(f.lastName) || mat.test(f.lastName) || gibberish.test(f.lastName))) return alert('Фамилия только кириллицей, без мата');
    const cleanPhone = f.phone.replace(/[\s\-()]/g, '');
    if (!/^(\+7|8)\d{10}$/.test(cleanPhone)) return alert('Введи корректный номер телефона');
    if (f.email && !/^[a-zA-Z0-9._-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,10}$/.test(f.email)) return alert('Проверь email');
    let addr = f.address.trim();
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

  const isTaganrog = currentAddress.toLowerCase().includes('таганрог');
  const confirmMap = () => { if (!isTaganrog) return alert('Доставка только по Таганрогу'); setF({ ...f, address: currentAddress }); setIsMapOpen(false); };

  return (
    <div className="min-h-screen bg-base text-ink max-w-[440px] mx-auto px-[14px] pt-[14px] pb-[40px]">
      <div className="flex items-center gap-[8px] mb-[18px]">
        <button onClick={() => router.back()} className="active:scale-90"><IconArrowLeft size={21} /></button>
        <span className="text-[16px] font-bold">Мои данные</span>
      </div>

      <div className="flex flex-col gap-[14px]">
        <Field label="Имя" value={f.firstName} onChange={(e: any) => setF({ ...f, firstName: e.target.value })} placeholder="Твоё имя" required />
        <Field label="Фамилия" value={f.lastName} onChange={(e: any) => setF({ ...f, lastName: e.target.value })} placeholder="Необязательно" />
        <Field label="Телефон" value={f.phone} onChange={onPhone} type="tel" placeholder="+7 (999) 000-00-00" required />
        <Field label="Email (для чека)" value={f.email} onChange={(e: any) => setF({ ...f, email: e.target.value })} type="email" placeholder="example@mail.ru" />
        <Field label="День рождения 🎂 (подарок)" value={f.birthday} onChange={(e: any) => setF({ ...f, birthday: e.target.value })} type="date" />
        <Field label="Адрес доставки" value={f.address} onChange={(e: any) => setF({ ...f, address: e.target.value })} placeholder="Выбери на карте →" rightIcon={<IconMapPin size={20} />} onRightIcon={() => setIsMapOpen(true)} />

        <button onClick={save} className="h-[50px] mt-[8px] bg-accent text-cream rounded-[14px] text-[15px] font-bold active:scale-[0.99] transition-transform">Сохранить</button>
      </div>

      {isMapOpen && (
        <div className="fixed inset-0 z-[9999] bg-base flex flex-col">
          <div className="flex-1 relative">
            <YMaps query={{ apikey: '9acfbbff-9cc7-4ed2-a594-019b271209eb', load: 'Map,geocode,control.ZoomControl,control.GeolocationControl' }}>
              <Map
                defaultState={{ center: mapCenter, zoom: 16 }} width="100%" height="100%" instanceRef={mapInstanceRef}
                onLoad={(ymaps) => { setYmapsInstance(ymaps); fetchAddress(mapCenter, ymaps); }}
                onBoundsChange={(e: any) => {
                  const c = e.get('newCenter');
                  if (geocodeTimerRef.current) clearTimeout(geocodeTimerRef.current);
                  geocodeTimerRef.current = setTimeout(() => fetchAddress(c, ymapsInstance), 500);
                }}
                options={{ suppressMapOpenBlock: true }}
              >
                <GeolocationControl options={{ float: 'right' } as any} />
                <ZoomControl options={{ float: 'right' } as any} />
              </Map>
            </YMaps>
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-full z-10 pointer-events-none">
              <IconMapPin size={38} className="text-accent drop-shadow" fill="currentColor" />
            </div>
          </div>
          <div className="max-w-[440px] mx-auto w-full bg-surface rounded-t-[24px] -mt-[18px] relative z-20 px-[16px] pt-[14px] pb-[20px] shadow-[0_-5px_20px_rgba(46,32,68,0.12)]">
            <div className="w-[40px] h-[5px] bg-brd rounded-full mx-auto mb-[14px]" />
            <div className="text-[14px] font-bold text-ink text-center mb-[4px] min-h-[36px] flex items-center justify-center">{currentAddress}</div>
            <div className={`text-[11px] text-center mb-[16px] ${isTaganrog ? 'text-muted' : 'text-[#C0392B]'}`}>{isTaganrog ? 'Передвинь карту, чтобы уточнить адрес' : 'Доставляем только по Таганрогу'}</div>
            <div className="flex gap-[12px]">
              <button onClick={() => setIsMapOpen(false)} className="flex-1 h-[48px] rounded-[14px] bg-tint text-muted font-bold text-[13px] active:scale-95">Отмена</button>
              <button onClick={confirmMap} disabled={!isTaganrog} className="flex-[1.5] h-[48px] rounded-[14px] bg-accent text-cream font-bold text-[13px] active:scale-95 disabled:opacity-40">Подтвердить</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
