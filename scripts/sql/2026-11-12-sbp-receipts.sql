-- =====================================================================
--  ВРЕМЕННО (смена банка у ИП): оплата переводом по СБП + загрузка чека.
--  Выполнить в Supabase → SQL Editor. Безопасно: только добавляет.
-- =====================================================================

-- Поля чека на заказе
alter table orders add column if not exists receipt_url  text;   -- путь к чеку в Storage (bucket receipts)
alter table orders add column if not exists receipt_meta jsonb;  -- {amount, ocr_passed, markers, uploaded_at}
alter table orders add column if not exists payment_method text default 'online'; -- online | sbp_manual

-- Приватный бакет для чеков (в чеке персональные данные — публичным быть НЕ должен).
-- Доступ только через service_role (сервер) и подписанные ссылки в админке.
insert into storage.buckets (id, name, public)
values ('receipts', 'receipts', false)
on conflict (id) do nothing;

-- Политики RLS на storage.objects не нужны: сервер ходит service_role-ключом (минует RLS),
-- клиент к бакету напрямую не обращается.
