"use client";
import { useState, useEffect } from 'react';

// Регистрирует service worker и предлагает включить push-уведомления.
// Показывает аккуратную плашку только если: есть телефон, поддержка есть, разрешение ещё не дано/не отклонено навсегда, и пользователь не скрывал.
function urlBase64ToUint8Array(base64String: string) {
  const padding = '='.repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/');
  const raw = atob(base64);
  const arr = new Uint8Array(raw.length);
  for (let i = 0; i < raw.length; i++) arr[i] = raw.charCodeAt(i);
  return arr;
}

export default function PushOptIn() {
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (!('serviceWorker' in navigator) || !('PushManager' in window)) return;

    // Регистрируем SW в фоне
    navigator.serviceWorker.register('/sw.js').catch(() => {});

    const phone = localStorage.getItem('bubble_user_phone');
    const dismissed = localStorage.getItem('bubble_push_dismissed');
    const perm = (typeof Notification !== 'undefined') ? Notification.permission : 'default';

    // Показываем плашку только залогиненным, если ещё не решили и не скрывали
    if (phone && perm === 'default' && !dismissed) {
      const t = setTimeout(() => setShow(true), 2500); // не сразу, чтоб не раздражать
      return () => clearTimeout(t);
    }
  }, []);

  const enable = async () => {
    setBusy(true);
    try {
      const perm = await Notification.requestPermission();
      if (perm !== 'granted') { setShow(false); localStorage.setItem('bubble_push_dismissed', '1'); setBusy(false); return; }

      const reg = await navigator.serviceWorker.ready;
      const keyRes = await fetch('/api/push/public-key').then(r => r.json());
      if (!keyRes.key) { setShow(false); setBusy(false); return; }

      const sub = await reg.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: urlBase64ToUint8Array(keyRes.key),
      });

      const phone = localStorage.getItem('bubble_user_phone');
      await fetch('/api/push/subscribe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone, subscription: sub }),
      });
      setShow(false);
    } catch {
      setShow(false);
    }
    setBusy(false);
  };

  const dismiss = () => {
    localStorage.setItem('bubble_push_dismissed', '1');
    setShow(false);
  };

  if (!show) return null;

  return (
    <div className="fixed bottom-[90px] left-1/2 -translate-x-1/2 z-[9998] w-[360px] max-w-[92vw] bg-surface rounded-[18px] shadow-[0_10px_30px_rgba(46,32,68,0.22)] border border-brd p-[14px] flex items-center gap-[12px]">
      <div className="w-[42px] h-[42px] rounded-full bg-tint flex items-center justify-center shrink-0 text-[22px]">🔔</div>
      <div className="flex flex-col flex-1 min-w-0">
        <span className="font-extrabold text-[13px] text-ink leading-tight">Уведомления о заказе</span>
        <span className="text-[11px] text-muted leading-snug mt-[1px]">Сообщим, когда заказ готов, и о бонусах 🪙</span>
      </div>
      <div className="flex flex-col gap-[6px] shrink-0">
        <button onClick={enable} disabled={busy} className="h-[32px] px-[14px] bg-accent text-cream rounded-[10px] font-bold text-[12px] active:scale-95 disabled:opacity-50">Включить</button>
        <button onClick={dismiss} className="text-muted font-semibold text-[11px] active:scale-95">Позже</button>
      </div>
    </div>
  );
}
