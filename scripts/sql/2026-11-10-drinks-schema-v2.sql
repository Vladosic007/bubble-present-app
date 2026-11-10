-- =====================================================================
--  Переработка v2: расширение таблицы drinks под динамический роут и маржу.
--  Выполнить в Supabase → SQL Editor при переходе на новую версию.
--  Безопасно: только добавляет поля, ничего не удаляет.
-- =====================================================================

alter table drinks add column if not exists slug text;            -- адрес напитка в URL (/menu/<category>/<slug>)
alter table drinks add column if not exists description text default '';  -- описание для карточки
alter table drinks add column if not exists image text default '';        -- путь/URL фото
alter table drinks add column if not exists cost numeric;         -- себестоимость M+тапиока (для маржи в админке)
alter table drinks add column if not exists sort int default 0;   -- порядок вывода
alter table drinks add column if not exists default_opts jsonb;   -- умные дефолты карточки (size/temp/topping), null = M/холодный/тапиока

-- Слаг уникален среди заполненных (дубли/NULL не ломают миграцию)
create unique index if not exists uq_drinks_slug on drinks(slug) where slug is not null;

-- Индекс для быстрой выборки активного меню по категории и порядку
create index if not exists idx_drinks_active_cat on drinks(category, sort) where is_active = true;

-- Профили клиентов (день рождения для акции-подарка; экономика коинов вырезана)
create table if not exists client_profiles (
  phone text primary key,
  birthday date,
  created_at timestamptz default now()
);

-- Доступность джус-боллов по каждому напитку (true = можно добавить; список включаемых даёт Влад)
alter table drinks add column if not exists allow_juice boolean default true;
