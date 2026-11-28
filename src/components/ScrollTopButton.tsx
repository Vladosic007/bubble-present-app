"use client";
import { useState, useEffect } from 'react';
import { IconChevronUp } from '@tabler/icons-react';

// Кнопка «наверх»: появляется когда прокрутили вниз, плавно поднимает страницу.
export default function ScrollTopButton({ bottom = 74 }: { bottom?: number }) {
  const [show, setShow] = useState(false);
  useEffect(() => {
    const onScroll = () => setShow(window.scrollY > 500);
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  if (!show) return null;
  return (
    <button
      aria-label="Наверх"
      onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
      style={{ bottom }}
      className="fixed right-[16px] z-30 w-[44px] h-[44px] rounded-full bg-surface border border-brd text-accent shadow-[0_6px_18px_rgba(46,32,68,0.18)] flex items-center justify-center active:scale-90 transition-all"
    >
      <IconChevronUp size={22} />
    </button>
  );
}
