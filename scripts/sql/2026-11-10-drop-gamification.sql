-- =====================================================================
--  Переработка v2: удаление экономики геймификации (коины/колесо/косметика).
--  ВЫПОЛНИТЬ ТОЛЬКО ПРИ ПЕРЕКЛЮЧЕНИИ на новую версию (после мерджа ветки
--  redesign-v2 и деплоя). НЕОБРАТИМО — данные коинов/спинов будут удалены.
--  На проде (main) НЕ выполнять, пока не переключились.
-- =====================================================================

-- SQL-функции экономики (из 2026-10-05-atomic-economy*.sql)
drop function if exists wheel_consume_spin(text);
drop function if exists wheel_buy_spin(text, integer);
drop function if exists coins_add(text, integer);
drop function if exists coins_spend(text, integer);
drop function if exists spins_add(text, integer);
drop function if exists claim_birthday(text, integer, integer, integer);
drop function if exists claim_levelup(text, integer, integer);

-- Таблицы экономики
drop table if exists coin_transactions;
drop table if exists owned_cosmetics;
drop table if exists coin_balances;

-- Колонки коинов в orders больше не нужны
alter table orders drop column if exists coins_used;
alter table orders drop column if exists level_discount;
