-- =====================================================================
--  Блокировки клиентов за неявку на доставку (номер + адрес).
--  temp — временная (снимается через поддержку), perm — навсегда (повтор).
--  Выполнить в Supabase → SQL Editor. Безопасно: только добавляет.
-- =====================================================================

create table if not exists blocks (
  id bigserial primary key,
  phone text,
  address text,
  kind text default 'temp',     -- temp | perm
  strikes int default 1,        -- число неявок
  reason text,
  active boolean default true,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create index if not exists idx_blocks_phone_active on blocks(phone) where active = true;

-- Способ оплаты заказа (дополнительно к payment_method из 2026-11-12):
-- 'cash' | 'transfer' + prepay (предоплата переводом с чеком) — пишем в payment_method/receipt_meta.
