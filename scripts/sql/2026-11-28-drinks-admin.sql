-- =====================================================================
--  Админ-CRUD напитков: подкатегория, бейдж (NEW/ХИТ), публичный бакет под фото.
--  Выполнить в Supabase → SQL Editor. Безопасно: только добавляет.
-- =====================================================================

alter table drinks add column if not exists subcategory text;  -- подраздел внутри категории (Молочные/Послаще/…)
alter table drinks add column if not exists badge text;        -- 'new' | 'hit' | null — плашка на карточке
alter table drinks add column if not exists temp_type text default 'hot_cold'; -- hot_cold | cold_only | hot_only
alter table drinks add column if not exists price_l numeric;   -- цена размера L (null = размера L нет)

-- Публичный бакет для картинок напитков (их видят все гости). Загрузка — только из админки (service_role).
insert into storage.buckets (id, name, public)
values ('drinks', 'drinks', true)
on conflict (id) do nothing;
