"use client";
import { useState, useRef, useEffect } from 'react';
import { YMaps, Map, GeolocationControl, ZoomControl } from '@pbe/react-yandex-maps';
import { IconMapPin } from '@tabler/icons-react';

// Выбор адреса на Яндекс-карте с проверкой «только Таганрог».
// Общий для корзины и профиля. open=false → ничего не рендерит.
export default function AddressMapPicker({ open, onClose, onPick }: { open: boolean; onClose: () => void; onPick: (address: string) => void }) {
  const [ymaps, setYmaps] = useState<any>(null);
  const [addr, setAddr] = useState('Двигай карту, чтобы выбрать адрес');
  const mapRef = useRef<any>(null);
  const timer = useRef<any>(null);
  const center = [47.2197, 38.9325]; // Таганрог

  const fetchAddr = (coords: number[], y: any) => {
    setAddr('Ищем адрес…');
    y.geocode(coords).then((res: any) => {
      const g = res.geoObjects.get(0);
      setAddr(g ? g.getAddressLine().replace(/^Россия,\s*/i, '') : 'Адрес не найден');
    }).catch(() => setAddr('Ошибка загрузки адреса'));
  };

  useEffect(() => {
    if (open && navigator.geolocation) {
      navigator.geolocation.getCurrentPosition((p) => {
        const c = [p.coords.latitude, p.coords.longitude];
        if (mapRef.current) mapRef.current.setCenter(c, 16, { duration: 300 });
        if (ymaps) fetchAddr(c, ymaps);
      }, () => {});
    }
  }, [open, ymaps]);

  if (!open) return null;
  const isTaganrog = addr.toLowerCase().includes('таганрог');
  const confirm = () => { if (!isTaganrog) return; onPick(addr); onClose(); };

  return (
    <div className="fixed inset-0 z-[9999] bg-base flex flex-col">
      <div className="flex-1 relative">
        <YMaps query={{ apikey: '9acfbbff-9cc7-4ed2-a594-019b271209eb', load: 'Map,geocode,control.ZoomControl,control.GeolocationControl' }}>
          <Map
            defaultState={{ center, zoom: 16 }} width="100%" height="100%" instanceRef={mapRef}
            onLoad={(y) => { setYmaps(y); fetchAddr(center, y); }}
            onBoundsChange={(e: any) => {
              const c = e.get('newCenter');
              if (timer.current) clearTimeout(timer.current);
              timer.current = setTimeout(() => fetchAddr(c, ymaps), 500);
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
        <div className="text-[14px] font-bold text-ink text-center mb-[4px] min-h-[36px] flex items-center justify-center">{addr}</div>
        <div className={`text-[11px] text-center mb-[16px] ${isTaganrog ? 'text-muted' : 'text-[#C0392B]'}`}>{isTaganrog ? 'Передвинь карту, чтобы уточнить адрес' : 'Доставляем только по Таганрогу'}</div>
        <div className="flex gap-[12px]">
          <button onClick={onClose} className="flex-1 h-[48px] rounded-[14px] bg-tint text-muted font-bold text-[13px] active:scale-95">Отмена</button>
          <button onClick={confirm} disabled={!isTaganrog} className="flex-[1.5] h-[48px] rounded-[14px] bg-accent text-cream font-bold text-[13px] active:scale-95 disabled:opacity-40">Подтвердить</button>
        </div>
      </div>
    </div>
  );
}
