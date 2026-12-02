"use client";
import { useEffect } from 'react';

// Плашку-предложение «включить уведомления» убрали по просьбе — она мешала на входе.
// Оставляем только тихую регистрацию service worker (нужна для PWA). Ничего не рисуем.
export default function PushOptIn() {
  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (!('serviceWorker' in navigator)) return;
    navigator.serviceWorker.register('/sw.js').catch(() => {});
  }, []);
  return null;
}
