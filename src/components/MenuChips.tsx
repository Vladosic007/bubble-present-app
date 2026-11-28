"use client";
import Link from 'next/link';

// Общая панель навигации по меню — одинакова на Главной, Комбо, Десертах.
// С любой страницы можно перейти в любую категорию (меню не «теряется»).
export const MENU_CHIPS = [
  { key: 'tea', label: 'Бабл-ти', href: '/?cat=tea' },
  { key: 'coffee', label: 'Бабл-кофе', href: '/?cat=coffee' },
  { key: 'matcha', label: 'Матча', href: '/?cat=matcha' },
  { key: 'lim', label: 'Лимонады', href: '/?cat=lim' },
  { key: 'classic-coffee', label: 'Кофе', href: '/?cat=classic-coffee' },
  { key: 'classic-tea', label: 'Чай', href: '/?cat=classic-tea' },
  { key: 'cacao', label: 'Какао', href: '/?cat=cacao' },
  { key: 'combo', label: 'Комбо', href: '/menu/combo' },
  { key: 'desserts', label: 'Десерты', href: '/menu/desserts' },
];

// Соответствие ключ-чипса ↔ название категории в БД
export const CHIP_TO_CATEGORY: Record<string, string> = {
  tea: 'Бабл милк ти', coffee: 'Бабл кофе', lim: 'Бабл лим', matcha: 'Бабл матча',
  'classic-tea': 'Чай', 'classic-coffee': 'Кофе', cacao: 'Какао',
};

// Обратное: категория в БД → ключ-чипса (для построения ссылок и активного состояния)
export const CATEGORY_TO_CHIP: Record<string, string> = Object.fromEntries(
  Object.entries(CHIP_TO_CATEGORY).map(([k, v]) => [v, k])
);

export default function MenuChips({ active }: { active: string }) {
  return (
    <div className="flex gap-[8px] overflow-x-auto no-scrollbar -mx-[14px] px-[14px]">
      {MENU_CHIPS.map(c => (
        <Link
          key={c.key}
          href={c.href}
          className={`shrink-0 text-[12px] px-[15px] py-[7px] rounded-[20px] transition-colors ${active === c.key ? 'bg-accent text-cream font-bold' : 'bg-surface text-muted border border-brd'}`}
        >
          {c.label}
        </Link>
      ))}
    </div>
  );
}
