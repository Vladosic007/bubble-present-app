"use client";
import Link from 'next/link';

// Общая панель навигации по меню — одинакова на Главной, Комбо, Десертах.
// С любой страницы можно перейти в любую категорию (меню не «теряется»).
export const MENU_CHIPS = [
  { key: 'tea', label: 'Бабл-ти', href: '/?cat=tea' },
  { key: 'coffee', label: 'Бабл-кофе', href: '/?cat=coffee' },
  { key: 'matcha', label: 'Матча', href: '/?cat=matcha' },
  { key: 'lim', label: 'Лимонады', href: '/?cat=lim' },
  { key: 'classic', label: 'Классика', href: '/?cat=classic' },
  // Десерты временно скрыты (закончились). Вернуть — раскомментировать строку ниже.
  // { key: 'desserts', label: 'Десерты', href: '/menu/desserts' },
];

// Соответствие ключ-чипса ↔ название категории в БД.
// 'classic' — особый ключ: объединяет Чай/Кофе/Какао (обрабатывается на Главной отдельно).
export const CHIP_TO_CATEGORY: Record<string, string> = {
  tea: 'Бабл милк ти', coffee: 'Бабл кофе', lim: 'Бабл лим', matcha: 'Бабл матча',
};

// Обратное: категория в БД → ключ-чипса (для построения ссылок и активного состояния)
export const CATEGORY_TO_CHIP: Record<string, string> = Object.fromEntries(
  Object.entries(CHIP_TO_CATEGORY).map(([k, v]) => [v, k])
);

export default function MenuChips({ active }: { active: string }) {
  return (
    <div className="flex flex-wrap gap-[8px]">
      {MENU_CHIPS.map(c => (
        <Link
          key={c.key}
          href={c.href}
          className={`text-[12px] px-[14px] py-[7px] rounded-[20px] transition-colors ${active === c.key ? 'bg-accent text-cream font-bold' : 'bg-surface text-muted border border-brd'}`}
        >
          {c.label}
        </Link>
      ))}
    </div>
  );
}
