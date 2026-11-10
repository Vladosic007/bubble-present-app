-- =====================================================================
--  Переработка v2: комбо (вкладка «Комбо» + «комбо дня» с ротацией).
--  Выполнить в Supabase при переходе на новую версию.
-- =====================================================================

create table if not exists combos (
  id serial primary key,
  name text not null,
  items text default '',          -- состав (текстом): «Таро M + чизкейк»
  price int not null,             -- цена комбо (уже выгоднее по отдельности)
  old_price int,                  -- старая/сумма по отдельности (зачёркнутая)
  image text default '',
  is_active boolean default true,
  in_rotation boolean default true, -- участвует в «комбо дня»
  of_day_discount int default 15,   -- скидка «комбо дня» (%)
  sort int default 0,
  created_at timestamptz default now()
);

-- Лог «комбо дня» для честной ротации и аналитики
create table if not exists combo_of_day_log (
  day date primary key,
  combo_id int references combos(id),
  created_at timestamptz default now()
);
