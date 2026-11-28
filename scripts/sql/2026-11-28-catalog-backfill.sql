-- Боевой бэкфилл каталога напитков. Сгенерирован из src/lib/devSeed.ts — НЕ редактировать руками.
-- Требует колонки: slug/sort (2026-11-10-drinks-schema-v2) + subcategory/badge/temp_type/price_l (2026-11-28-drinks-admin).
-- UPSERT по slug: обновляет существующие строки, вставляет новые. Старые дубли без этих slug не трогает — скрой в админке.

insert into drinks (slug, name, category, subcategory, price_pickup, price_delivery, price_l, temp_type, image, description, badge, allow_juice, sort, is_active) values
  ('thai-caraoke', 'Тайское караоке', 'Бабл милк ти', 'Молочные', 300, 300, 360, 'hot_cold', '/images/caraoke1.jpg', 'Тайский чай с молоком и миндалём — мягкий, сливочный, с лёгкой пряностью.', NULL, true, 1, true)
  on conflict (slug) where slug is not null do update set
    name=excluded.name, category=excluded.category, subcategory=excluded.subcategory,
    price_pickup=excluded.price_pickup, price_delivery=excluded.price_delivery, price_l=excluded.price_l,
    temp_type=excluded.temp_type, image=excluded.image, description=excluded.description,
    badge=excluded.badge, allow_juice=excluded.allow_juice, sort=excluded.sort, is_active=true;

insert into drinks (slug, name, category, subcategory, price_pickup, price_delivery, price_l, temp_type, image, description, badge, allow_juice, sort, is_active) values
  ('pomegranate-coconut', 'Гранат кокос', 'Бабл милк ти', 'Молочные', 330, 330, 390, 'hot_cold', '/images/pomegranate1.jpg', 'Молоко, кокос и гранат — тропическая сливочность с ягодной кислинкой.', 'new', true, 2, true)
  on conflict (slug) where slug is not null do update set
    name=excluded.name, category=excluded.category, subcategory=excluded.subcategory,
    price_pickup=excluded.price_pickup, price_delivery=excluded.price_delivery, price_l=excluded.price_l,
    temp_type=excluded.temp_type, image=excluded.image, description=excluded.description,
    badge=excluded.badge, allow_juice=excluded.allow_juice, sort=excluded.sort, is_active=true;

insert into drinks (slug, name, category, subcategory, price_pickup, price_delivery, price_l, temp_type, image, description, badge, allow_juice, sort, is_active) values
  ('oreo', 'Орео', 'Бабл милк ти', 'Молочные', 330, 330, 390, 'hot_cold', '/images/oreo1.jpg', 'Топлёное орео с солёной карамелью на молоке — как жидкое печенье.', 'hit', true, 3, true)
  on conflict (slug) where slug is not null do update set
    name=excluded.name, category=excluded.category, subcategory=excluded.subcategory,
    price_pickup=excluded.price_pickup, price_delivery=excluded.price_delivery, price_l=excluded.price_l,
    temp_type=excluded.temp_type, image=excluded.image, description=excluded.description,
    badge=excluded.badge, allow_juice=excluded.allow_juice, sort=excluded.sort, is_active=true;

insert into drinks (slug, name, category, subcategory, price_pickup, price_delivery, price_l, temp_type, image, description, badge, allow_juice, sort, is_active) values
  ('choco-straw', 'Чоко-клубника', 'Бабл милк ти', 'Молочные', 330, 330, 390, 'hot_cold', '/images/choco-straw1.jpg', 'Горячий шоколад и клубника на молоке — сладкая классика.', 'new', true, 4, true)
  on conflict (slug) where slug is not null do update set
    name=excluded.name, category=excluded.category, subcategory=excluded.subcategory,
    price_pickup=excluded.price_pickup, price_delivery=excluded.price_delivery, price_l=excluded.price_l,
    temp_type=excluded.temp_type, image=excluded.image, description=excluded.description,
    badge=excluded.badge, allow_juice=excluded.allow_juice, sort=excluded.sort, is_active=true;

insert into drinks (slug, name, category, subcategory, price_pickup, price_delivery, price_l, temp_type, image, description, badge, allow_juice, sort, is_active) values
  ('nutella', 'Нутелла', 'Бабл милк ти', 'Молочные', 330, 330, 390, 'hot_cold', '/images/nutella1.jpg', 'Нутелла, горячий шоколад и макадамия — густо, шоколадно, по-домашнему.', NULL, true, 5, true)
  on conflict (slug) where slug is not null do update set
    name=excluded.name, category=excluded.category, subcategory=excluded.subcategory,
    price_pickup=excluded.price_pickup, price_delivery=excluded.price_delivery, price_l=excluded.price_l,
    temp_type=excluded.temp_type, image=excluded.image, description=excluded.description,
    badge=excluded.badge, allow_juice=excluded.allow_juice, sort=excluded.sort, is_active=true;

insert into drinks (slug, name, category, subcategory, price_pickup, price_delivery, price_l, temp_type, image, description, badge, allow_juice, sort, is_active) values
  ('taro', 'Таро: тень луны', 'Бабл милк ти', 'Молочные', 330, 330, 390, 'hot_cold', '/images/taro1.jpg', 'Таро с чёрной смородиной — бархатный вкус и загадочный цвет.', 'new', true, 6, true)
  on conflict (slug) where slug is not null do update set
    name=excluded.name, category=excluded.category, subcategory=excluded.subcategory,
    price_pickup=excluded.price_pickup, price_delivery=excluded.price_delivery, price_l=excluded.price_l,
    temp_type=excluded.temp_type, image=excluded.image, description=excluded.description,
    badge=excluded.badge, allow_juice=excluded.allow_juice, sort=excluded.sort, is_active=true;

insert into drinks (slug, name, category, subcategory, price_pickup, price_delivery, price_l, temp_type, image, description, badge, allow_juice, sort, is_active) values
  ('milk-blueberry', 'Молочная черника', 'Бабл милк ти', 'Молочные', 320, 320, 380, 'hot_cold', '/images/blueberry1.jpg', 'Молоко с черникой и клубникой — нежный ягодный милкшейк.', NULL, true, 7, true)
  on conflict (slug) where slug is not null do update set
    name=excluded.name, category=excluded.category, subcategory=excluded.subcategory,
    price_pickup=excluded.price_pickup, price_delivery=excluded.price_delivery, price_l=excluded.price_l,
    temp_type=excluded.temp_type, image=excluded.image, description=excluded.description,
    badge=excluded.badge, allow_juice=excluded.allow_juice, sort=excluded.sort, is_active=true;

insert into drinks (slug, name, category, subcategory, price_pickup, price_delivery, price_l, temp_type, image, description, badge, allow_juice, sort, is_active) values
  ('bubble-milk', 'Бабл милк ти', 'Бабл милк ти', 'Молочные', 280, 280, 340, 'hot_cold', '/images/bubble-milk1.jpg', 'Классика жанра: ассам с молоком и тапиокой.', NULL, true, 8, true)
  on conflict (slug) where slug is not null do update set
    name=excluded.name, category=excluded.category, subcategory=excluded.subcategory,
    price_pickup=excluded.price_pickup, price_delivery=excluded.price_delivery, price_l=excluded.price_l,
    temp_type=excluded.temp_type, image=excluded.image, description=excluded.description,
    badge=excluded.badge, allow_juice=excluded.allow_juice, sort=excluded.sort, is_active=true;

insert into drinks (slug, name, category, subcategory, price_pickup, price_delivery, price_l, temp_type, image, description, badge, allow_juice, sort, is_active) values
  ('jasmine-straw', 'Жасминовая клубника', 'Бабл милк ти', 'Послаще', 310, 310, 370, 'hot_cold', '/images/jasmine-straw1.jpg', 'Жасминовый чай с клубникой и лимоном — цветочно и сладко.', 'hit', true, 9, true)
  on conflict (slug) where slug is not null do update set
    name=excluded.name, category=excluded.category, subcategory=excluded.subcategory,
    price_pickup=excluded.price_pickup, price_delivery=excluded.price_delivery, price_l=excluded.price_l,
    temp_type=excluded.temp_type, image=excluded.image, description=excluded.description,
    badge=excluded.badge, allow_juice=excluded.allow_juice, sort=excluded.sort, is_active=true;

insert into drinks (slug, name, category, subcategory, price_pickup, price_delivery, price_l, temp_type, image, description, badge, allow_juice, sort, is_active) values
  ('rasp-cloud', 'Малиновое облако', 'Бабл милк ти', 'Послаще', 320, 320, 380, 'hot_cold', '/images/rasp-cloud1.jpg', 'Жасмин, малина и фисташка под сырной шапкой — десерт в стакане.', 'hit', true, 10, true)
  on conflict (slug) where slug is not null do update set
    name=excluded.name, category=excluded.category, subcategory=excluded.subcategory,
    price_pickup=excluded.price_pickup, price_delivery=excluded.price_delivery, price_l=excluded.price_l,
    temp_type=excluded.temp_type, image=excluded.image, description=excluded.description,
    badge=excluded.badge, allow_juice=excluded.allow_juice, sort=excluded.sort, is_active=true;

insert into drinks (slug, name, category, subcategory, price_pickup, price_delivery, price_l, temp_type, image, description, badge, allow_juice, sort, is_active) values
  ('jasmine-rasp', 'Жасминовая малина', 'Бабл милк ти', 'Послаще', 310, 310, 370, 'hot_cold', '/images/jasmine-rasp1.jpg', 'Жасминовый чай с малиной — простой и любимый.', NULL, true, 11, true)
  on conflict (slug) where slug is not null do update set
    name=excluded.name, category=excluded.category, subcategory=excluded.subcategory,
    price_pickup=excluded.price_pickup, price_delivery=excluded.price_delivery, price_l=excluded.price_l,
    temp_type=excluded.temp_type, image=excluded.image, description=excluded.description,
    badge=excluded.badge, allow_juice=excluded.allow_juice, sort=excluded.sort, is_active=true;

insert into drinks (slug, name, category, subcategory, price_pickup, price_delivery, price_l, temp_type, image, description, badge, allow_juice, sort, is_active) values
  ('red-currant', 'Красный со смородиной', 'Бабл милк ти', 'Послаще', 310, 310, 370, 'hot_cold', '/images/red-currant1.jpg', 'Каркадэ с апельсином, смородиной и мятой — ярко и свежо.', 'new', true, 12, true)
  on conflict (slug) where slug is not null do update set
    name=excluded.name, category=excluded.category, subcategory=excluded.subcategory,
    price_pickup=excluded.price_pickup, price_delivery=excluded.price_delivery, price_l=excluded.price_l,
    temp_type=excluded.temp_type, image=excluded.image, description=excluded.description,
    badge=excluded.badge, allow_juice=excluded.allow_juice, sort=excluded.sort, is_active=true;

insert into drinks (slug, name, category, subcategory, price_pickup, price_delivery, price_l, temp_type, image, description, badge, allow_juice, sort, is_active) values
  ('frost-blueberry', 'Морозная черника', 'Бабл милк ти', 'Послаще', 320, 320, 380, 'hot_cold', '/images/frost-blueberry1.jpg', 'Жасмин, черника и лайм с мятой под сырной шапкой — прохладный микс.', NULL, true, 13, true)
  on conflict (slug) where slug is not null do update set
    name=excluded.name, category=excluded.category, subcategory=excluded.subcategory,
    price_pickup=excluded.price_pickup, price_delivery=excluded.price_delivery, price_l=excluded.price_l,
    temp_type=excluded.temp_type, image=excluded.image, description=excluded.description,
    badge=excluded.badge, allow_juice=excluded.allow_juice, sort=excluded.sort, is_active=true;

insert into drinks (slug, name, category, subcategory, price_pickup, price_delivery, price_l, temp_type, image, description, badge, allow_juice, sort, is_active) values
  ('citrus', 'Цитрус', 'Бабл милк ти', 'Послаще', 300, 300, 360, 'cold_only', '/images/citrus1.jpg', 'Ассам с апельсином и блю кюрасао — цитрусовый заряд.', 'new', true, 14, true)
  on conflict (slug) where slug is not null do update set
    name=excluded.name, category=excluded.category, subcategory=excluded.subcategory,
    price_pickup=excluded.price_pickup, price_delivery=excluded.price_delivery, price_l=excluded.price_l,
    temp_type=excluded.temp_type, image=excluded.image, description=excluded.description,
    badge=excluded.badge, allow_juice=excluded.allow_juice, sort=excluded.sort, is_active=true;

insert into drinks (slug, name, category, subcategory, price_pickup, price_delivery, price_l, temp_type, image, description, badge, allow_juice, sort, is_active) values
  ('passion-soda', 'Маракуйя с содовой', 'Бабл милк ти', 'Покислее', 310, 310, 370, 'cold_only', '/images/passion-soda1.jpg', 'Жасмин, маракуйя и апельсин с содовой — бодрит и освежает.', 'hit', true, 15, true)
  on conflict (slug) where slug is not null do update set
    name=excluded.name, category=excluded.category, subcategory=excluded.subcategory,
    price_pickup=excluded.price_pickup, price_delivery=excluded.price_delivery, price_l=excluded.price_l,
    temp_type=excluded.temp_type, image=excluded.image, description=excluded.description,
    badge=excluded.badge, allow_juice=excluded.allow_juice, sort=excluded.sort, is_active=true;

insert into drinks (slug, name, category, subcategory, price_pickup, price_delivery, price_l, temp_type, image, description, badge, allow_juice, sort, is_active) values
  ('jasmine-lime', 'Жасминовый лайм', 'Бабл милк ти', 'Покислее', 310, 310, 370, 'hot_cold', '/images/jasmine-lime1.jpg', 'Жасминовый чай с лимоном и лаймом — чистая свежесть.', NULL, true, 16, true)
  on conflict (slug) where slug is not null do update set
    name=excluded.name, category=excluded.category, subcategory=excluded.subcategory,
    price_pickup=excluded.price_pickup, price_delivery=excluded.price_delivery, price_l=excluded.price_l,
    temp_type=excluded.temp_type, image=excluded.image, description=excluded.description,
    badge=excluded.badge, allow_juice=excluded.allow_juice, sort=excluded.sort, is_active=true;

insert into drinks (slug, name, category, subcategory, price_pickup, price_delivery, price_l, temp_type, image, description, badge, allow_juice, sort, is_active) values
  ('red-dragon', 'Рэд драгон', 'Бабл милк ти', 'Покислее', 310, 310, 370, 'hot_cold', '/images/red-dragon1.jpg', 'Жасмин, маракуйя и клубника — тропический коктейль.', 'hit', true, 17, true)
  on conflict (slug) where slug is not null do update set
    name=excluded.name, category=excluded.category, subcategory=excluded.subcategory,
    price_pickup=excluded.price_pickup, price_delivery=excluded.price_delivery, price_l=excluded.price_l,
    temp_type=excluded.temp_type, image=excluded.image, description=excluded.description,
    badge=excluded.badge, allow_juice=excluded.allow_juice, sort=excluded.sort, is_active=true;

insert into drinks (slug, name, category, subcategory, price_pickup, price_delivery, price_l, temp_type, image, description, badge, allow_juice, sort, is_active) values
  ('tai-lung', 'Тай лун', 'Бабл милк ти', 'Покислее', 310, 310, 370, 'hot_cold', '/images/tai-lung1.jpg', 'Жасмин, маракуйя и киви — кисло-сладкий баланс.', NULL, true, 18, true)
  on conflict (slug) where slug is not null do update set
    name=excluded.name, category=excluded.category, subcategory=excluded.subcategory,
    price_pickup=excluded.price_pickup, price_delivery=excluded.price_delivery, price_l=excluded.price_l,
    temp_type=excluded.temp_type, image=excluded.image, description=excluded.description,
    badge=excluded.badge, allow_juice=excluded.allow_juice, sort=excluded.sort, is_active=true;

insert into drinks (slug, name, category, subcategory, price_pickup, price_delivery, price_l, temp_type, image, description, badge, allow_juice, sort, is_active) values
  ('sea-buckthorn', 'Облепиховая пряность', 'Бабл милк ти', 'С кислинкой', 300, 300, 360, 'hot_cold', '/images/sea-buckthorn1.jpg', 'Тайский чай с облепихой, корицей и апельсином — тёплая пряность.', NULL, true, 19, true)
  on conflict (slug) where slug is not null do update set
    name=excluded.name, category=excluded.category, subcategory=excluded.subcategory,
    price_pickup=excluded.price_pickup, price_delivery=excluded.price_delivery, price_l=excluded.price_l,
    temp_type=excluded.temp_type, image=excluded.image, description=excluded.description,
    badge=excluded.badge, allow_juice=excluded.allow_juice, sort=excluded.sort, is_active=true;

insert into drinks (slug, name, category, subcategory, price_pickup, price_delivery, price_l, temp_type, image, description, badge, allow_juice, sort, is_active) values
  ('berry-mix', 'Ягодный микс', 'Бабл милк ти', 'С кислинкой', 310, 310, 370, 'hot_cold', '/images/berry-mix1.jpg', 'Жасмин, киви, малина и клубника — ягодный фейерверк.', 'new', true, 20, true)
  on conflict (slug) where slug is not null do update set
    name=excluded.name, category=excluded.category, subcategory=excluded.subcategory,
    price_pickup=excluded.price_pickup, price_delivery=excluded.price_delivery, price_l=excluded.price_l,
    temp_type=excluded.temp_type, image=excluded.image, description=excluded.description,
    badge=excluded.badge, allow_juice=excluded.allow_juice, sort=excluded.sort, is_active=true;

insert into drinks (slug, name, category, subcategory, price_pickup, price_delivery, price_l, temp_type, image, description, badge, allow_juice, sort, is_active) values
  ('velvet', 'Вельвет', 'Бабл милк ти', 'С кислинкой', 310, 310, 370, 'hot_cold', '/images/velvet1.jpg', 'Каркадэ с вишней и мятой — мягкая кислинка.', NULL, true, 21, true)
  on conflict (slug) where slug is not null do update set
    name=excluded.name, category=excluded.category, subcategory=excluded.subcategory,
    price_pickup=excluded.price_pickup, price_delivery=excluded.price_delivery, price_l=excluded.price_l,
    temp_type=excluded.temp_type, image=excluded.image, description=excluded.description,
    badge=excluded.badge, allow_juice=excluded.allow_juice, sort=excluded.sort, is_active=true;

insert into drinks (slug, name, category, subcategory, price_pickup, price_delivery, price_l, temp_type, image, description, badge, allow_juice, sort, is_active) values
  ('jasmine-kiwi', 'Жасминовый киви', 'Бабл милк ти', 'С кислинкой', 320, 320, 380, 'hot_cold', '/images/jasmine-kiwi1.jpg', 'Жасминовый чай с киви и лаймом — зелёная свежесть.', 'hit', true, 22, true)
  on conflict (slug) where slug is not null do update set
    name=excluded.name, category=excluded.category, subcategory=excluded.subcategory,
    price_pickup=excluded.price_pickup, price_delivery=excluded.price_delivery, price_l=excluded.price_l,
    temp_type=excluded.temp_type, image=excluded.image, description=excluded.description,
    badge=excluded.badge, allow_juice=excluded.allow_juice, sort=excluded.sort, is_active=true;

insert into drinks (slug, name, category, subcategory, price_pickup, price_delivery, price_l, temp_type, image, description, badge, allow_juice, sort, is_active) values
  ('forest-berries', 'Лесной морс', 'Бабл милк ти', 'С кислинкой', 310, 310, 370, 'hot_cold', '/images/forest-berries1.jpg', 'Жасмин, малина, черника и ежевика — как лесной морс.', NULL, true, 23, true)
  on conflict (slug) where slug is not null do update set
    name=excluded.name, category=excluded.category, subcategory=excluded.subcategory,
    price_pickup=excluded.price_pickup, price_delivery=excluded.price_delivery, price_l=excluded.price_l,
    temp_type=excluded.temp_type, image=excluded.image, description=excluded.description,
    badge=excluded.badge, allow_juice=excluded.allow_juice, sort=excluded.sort, is_active=true;

insert into drinks (slug, name, category, subcategory, price_pickup, price_delivery, price_l, temp_type, image, description, badge, allow_juice, sort, is_active) values
  ('thai-orange', 'Тайский с апельсином', 'Бабл милк ти', 'С кислинкой', 320, 320, 380, 'hot_cold', '/images/thai-orange1.jpg', 'Тайский чай с апельсином и лимоном — солнечный вкус.', 'hit', true, 24, true)
  on conflict (slug) where slug is not null do update set
    name=excluded.name, category=excluded.category, subcategory=excluded.subcategory,
    price_pickup=excluded.price_pickup, price_delivery=excluded.price_delivery, price_l=excluded.price_l,
    temp_type=excluded.temp_type, image=excluded.image, description=excluded.description,
    badge=excluded.badge, allow_juice=excluded.allow_juice, sort=excluded.sort, is_active=true;

insert into drinks (slug, name, category, subcategory, price_pickup, price_delivery, price_l, temp_type, image, description, badge, allow_juice, sort, is_active) values
  ('matcha-raspberry', 'Матча с малиной', 'Бабл матча', NULL, 330, 330, 380, 'hot_cold', '/images/matcha-raspberry1.jpg', 'Японская матча с малиной на молоке — ярко и полезно.', NULL, true, 25, true)
  on conflict (slug) where slug is not null do update set
    name=excluded.name, category=excluded.category, subcategory=excluded.subcategory,
    price_pickup=excluded.price_pickup, price_delivery=excluded.price_delivery, price_l=excluded.price_l,
    temp_type=excluded.temp_type, image=excluded.image, description=excluded.description,
    badge=excluded.badge, allow_juice=excluded.allow_juice, sort=excluded.sort, is_active=true;

insert into drinks (slug, name, category, subcategory, price_pickup, price_delivery, price_l, temp_type, image, description, badge, allow_juice, sort, is_active) values
  ('pink-sakura', 'Розовая сакура', 'Бабл матча', NULL, 330, 330, 380, 'hot_cold', '/images/pink-sakura1.jpg', 'Матча с вишней на молоке — нежно, как цветение сакуры.', NULL, true, 26, true)
  on conflict (slug) where slug is not null do update set
    name=excluded.name, category=excluded.category, subcategory=excluded.subcategory,
    price_pickup=excluded.price_pickup, price_delivery=excluded.price_delivery, price_l=excluded.price_l,
    temp_type=excluded.temp_type, image=excluded.image, description=excluded.description,
    badge=excluded.badge, allow_juice=excluded.allow_juice, sort=excluded.sort, is_active=true;

insert into drinks (slug, name, category, subcategory, price_pickup, price_delivery, price_l, temp_type, image, description, badge, allow_juice, sort, is_active) values
  ('matcha-pistachio', 'Матча с фисташкой', 'Бабл матча', NULL, 330, 330, 380, 'hot_cold', '/images/matcha-pistachio1.jpg', 'Матча с карамелью и фисташкой — десертный баланс.', 'hit', true, 27, true)
  on conflict (slug) where slug is not null do update set
    name=excluded.name, category=excluded.category, subcategory=excluded.subcategory,
    price_pickup=excluded.price_pickup, price_delivery=excluded.price_delivery, price_l=excluded.price_l,
    temp_type=excluded.temp_type, image=excluded.image, description=excluded.description,
    badge=excluded.badge, allow_juice=excluded.allow_juice, sort=excluded.sort, is_active=true;

insert into drinks (slug, name, category, subcategory, price_pickup, price_delivery, price_l, temp_type, image, description, badge, allow_juice, sort, is_active) values
  ('mojito', 'Мохито', 'Бабл лим', NULL, 300, 300, 360, 'cold_only', '/images/mojito1.jpg', 'Содовая, мята, лимон и лайм — классический тонизирующий мохито.', NULL, true, 28, true)
  on conflict (slug) where slug is not null do update set
    name=excluded.name, category=excluded.category, subcategory=excluded.subcategory,
    price_pickup=excluded.price_pickup, price_delivery=excluded.price_delivery, price_l=excluded.price_l,
    temp_type=excluded.temp_type, image=excluded.image, description=excluded.description,
    badge=excluded.badge, allow_juice=excluded.allow_juice, sort=excluded.sort, is_active=true;

insert into drinks (slug, name, category, subcategory, price_pickup, price_delivery, price_l, temp_type, image, description, badge, allow_juice, sort, is_active) values
  ('caramel-rasp', 'Карамельная малина', 'Бабл лим', NULL, 300, 300, 360, 'cold_only', '/images/caramel-rasp1.jpg', 'Содовая с сиропом малины и карамели — сладко и игристо.', NULL, true, 29, true)
  on conflict (slug) where slug is not null do update set
    name=excluded.name, category=excluded.category, subcategory=excluded.subcategory,
    price_pickup=excluded.price_pickup, price_delivery=excluded.price_delivery, price_l=excluded.price_l,
    temp_type=excluded.temp_type, image=excluded.image, description=excluded.description,
    badge=excluded.badge, allow_juice=excluded.allow_juice, sort=excluded.sort, is_active=true;

insert into drinks (slug, name, category, subcategory, price_pickup, price_delivery, price_l, temp_type, image, description, badge, allow_juice, sort, is_active) values
  ('sorrel', 'Щавелевый', 'Бабл лим', NULL, 300, 300, 360, 'cold_only', '/images/sorrel1.jpg', 'Содовая со щавелём и лимоном — неожиданно освежающе.', NULL, true, 30, true)
  on conflict (slug) where slug is not null do update set
    name=excluded.name, category=excluded.category, subcategory=excluded.subcategory,
    price_pickup=excluded.price_pickup, price_delivery=excluded.price_delivery, price_l=excluded.price_l,
    temp_type=excluded.temp_type, image=excluded.image, description=excluded.description,
    badge=excluded.badge, allow_juice=excluded.allow_juice, sort=excluded.sort, is_active=true;

insert into drinks (slug, name, category, subcategory, price_pickup, price_delivery, price_l, temp_type, image, description, badge, allow_juice, sort, is_active) values
  ('raiesan', 'Райзан', 'Бабл лим', NULL, 300, 300, 360, 'cold_only', '/images/raiesan1.jpg', 'Содовая с апельсином и гранатом — рубиновый лимонад.', NULL, true, 31, true)
  on conflict (slug) where slug is not null do update set
    name=excluded.name, category=excluded.category, subcategory=excluded.subcategory,
    price_pickup=excluded.price_pickup, price_delivery=excluded.price_delivery, price_l=excluded.price_l,
    temp_type=excluded.temp_type, image=excluded.image, description=excluded.description,
    badge=excluded.badge, allow_juice=excluded.allow_juice, sort=excluded.sort, is_active=true;

insert into drinks (slug, name, category, subcategory, price_pickup, price_delivery, price_l, temp_type, image, description, badge, allow_juice, sort, is_active) values
  ('emerald-breeze', 'Изумрудный бриз', 'Бабл лим', NULL, 300, 300, 360, 'cold_only', '/images/emerald-breeze1.jpg', 'Содовая, маракуйя, апельсин и блю кюрасао — изумрудная свежесть.', NULL, true, 32, true)
  on conflict (slug) where slug is not null do update set
    name=excluded.name, category=excluded.category, subcategory=excluded.subcategory,
    price_pickup=excluded.price_pickup, price_delivery=excluded.price_delivery, price_l=excluded.price_l,
    temp_type=excluded.temp_type, image=excluded.image, description=excluded.description,
    badge=excluded.badge, allow_juice=excluded.allow_juice, sort=excluded.sort, is_active=true;

insert into drinks (slug, name, category, subcategory, price_pickup, price_delivery, price_l, temp_type, image, description, badge, allow_juice, sort, is_active) values
  ('banana-lim', 'Банановый', 'Бабл лим', NULL, 300, 300, 360, 'cold_only', '/images/banana-lim1.jpg', 'Содовая с банановым сиропом — мягкий тропический лимонад.', NULL, true, 33, true)
  on conflict (slug) where slug is not null do update set
    name=excluded.name, category=excluded.category, subcategory=excluded.subcategory,
    price_pickup=excluded.price_pickup, price_delivery=excluded.price_delivery, price_l=excluded.price_l,
    temp_type=excluded.temp_type, image=excluded.image, description=excluded.description,
    badge=excluded.badge, allow_juice=excluded.allow_juice, sort=excluded.sort, is_active=true;

insert into drinks (slug, name, category, subcategory, price_pickup, price_delivery, price_l, temp_type, image, description, badge, allow_juice, sort, is_active) values
  ('choco-banana', 'Чоко-банан', 'Бабл кофе', NULL, 380, 380, NULL, 'hot_cold', '/images/choco-banana1.jpg', 'Эспрессо с шоколадом и бананом — бодрящий десерт.', 'new', true, 34, true)
  on conflict (slug) where slug is not null do update set
    name=excluded.name, category=excluded.category, subcategory=excluded.subcategory,
    price_pickup=excluded.price_pickup, price_delivery=excluded.price_delivery, price_l=excluded.price_l,
    temp_type=excluded.temp_type, image=excluded.image, description=excluded.description,
    badge=excluded.badge, allow_juice=excluded.allow_juice, sort=excluded.sort, is_active=true;

insert into drinks (slug, name, category, subcategory, price_pickup, price_delivery, price_l, temp_type, image, description, badge, allow_juice, sort, is_active) values
  ('cheesecake', 'Чизкейк', 'Бабл кофе', NULL, 380, 380, NULL, 'hot_cold', '/images/cheesecake1.jpg', 'Эспрессо со вкусом чизкейка и фисташки — сливочно и мягко.', NULL, true, 35, true)
  on conflict (slug) where slug is not null do update set
    name=excluded.name, category=excluded.category, subcategory=excluded.subcategory,
    price_pickup=excluded.price_pickup, price_delivery=excluded.price_delivery, price_l=excluded.price_l,
    temp_type=excluded.temp_type, image=excluded.image, description=excluded.description,
    badge=excluded.badge, allow_juice=excluded.allow_juice, sort=excluded.sort, is_active=true;

insert into drinks (slug, name, category, subcategory, price_pickup, price_delivery, price_l, temp_type, image, description, badge, allow_juice, sort, is_active) values
  ('exploding-caramel', 'Взрывная карамель', 'Бабл кофе', NULL, 380, 380, NULL, 'hot_cold', '/images/exploding-caramel1.jpg', 'Эспрессо со взрывной карамелью — кофе с характером.', 'hit', true, 36, true)
  on conflict (slug) where slug is not null do update set
    name=excluded.name, category=excluded.category, subcategory=excluded.subcategory,
    price_pickup=excluded.price_pickup, price_delivery=excluded.price_delivery, price_l=excluded.price_l,
    temp_type=excluded.temp_type, image=excluded.image, description=excluded.description,
    badge=excluded.badge, allow_juice=excluded.allow_juice, sort=excluded.sort, is_active=true;

insert into drinks (slug, name, category, subcategory, price_pickup, price_delivery, price_l, temp_type, image, description, badge, allow_juice, sort, is_active) values
  ('halva', 'Халва', 'Бабл кофе', NULL, 380, 380, NULL, 'hot_cold', '/images/halva1.jpg', 'Эспрессо с шоколадным печеньем и халвой — восточная сладость.', 'new', true, 37, true)
  on conflict (slug) where slug is not null do update set
    name=excluded.name, category=excluded.category, subcategory=excluded.subcategory,
    price_pickup=excluded.price_pickup, price_delivery=excluded.price_delivery, price_l=excluded.price_l,
    temp_type=excluded.temp_type, image=excluded.image, description=excluded.description,
    badge=excluded.badge, allow_juice=excluded.allow_juice, sort=excluded.sort, is_active=true;

insert into drinks (slug, name, category, subcategory, price_pickup, price_delivery, price_l, temp_type, image, description, badge, allow_juice, sort, is_active) values
  ('pretty-in-pink', 'Красотка в розовом', 'Бабл кофе', NULL, 380, 380, NULL, 'hot_cold', '/images/pretty-in-pink1.jpg', 'Эспрессо с клубникой — нежный розовый кофе.', 'new', true, 38, true)
  on conflict (slug) where slug is not null do update set
    name=excluded.name, category=excluded.category, subcategory=excluded.subcategory,
    price_pickup=excluded.price_pickup, price_delivery=excluded.price_delivery, price_l=excluded.price_l,
    temp_type=excluded.temp_type, image=excluded.image, description=excluded.description,
    badge=excluded.badge, allow_juice=excluded.allow_juice, sort=excluded.sort, is_active=true;

insert into drinks (slug, name, category, subcategory, price_pickup, price_delivery, price_l, temp_type, image, description, badge, allow_juice, sort, is_active) values
  ('rot-front', 'Рот фронт', 'Бабл кофе', NULL, 380, 380, NULL, 'hot_cold', '/images/rot-front1.jpg', 'Эспрессо с топлёным шоколадом и ванилью — вкус детства.', NULL, true, 39, true)
  on conflict (slug) where slug is not null do update set
    name=excluded.name, category=excluded.category, subcategory=excluded.subcategory,
    price_pickup=excluded.price_pickup, price_delivery=excluded.price_delivery, price_l=excluded.price_l,
    temp_type=excluded.temp_type, image=excluded.image, description=excluded.description,
    badge=excluded.badge, allow_juice=excluded.allow_juice, sort=excluded.sort, is_active=true;

insert into drinks (slug, name, category, subcategory, price_pickup, price_delivery, price_l, temp_type, image, description, badge, allow_juice, sort, is_active) values
  ('toffee-boom', 'Тоффи бум', 'Бабл кофе', NULL, 380, 380, NULL, 'hot_cold', '/images/toffee-boom1.jpg', 'Эспрессо с сиропом и белым шоколадом — тягучая карамель.', NULL, true, 40, true)
  on conflict (slug) where slug is not null do update set
    name=excluded.name, category=excluded.category, subcategory=excluded.subcategory,
    price_pickup=excluded.price_pickup, price_delivery=excluded.price_delivery, price_l=excluded.price_l,
    temp_type=excluded.temp_type, image=excluded.image, description=excluded.description,
    badge=excluded.badge, allow_juice=excluded.allow_juice, sort=excluded.sort, is_active=true;

insert into drinks (slug, name, category, subcategory, price_pickup, price_delivery, price_l, temp_type, image, description, badge, allow_juice, sort, is_active) values
  ('cheese-raf', 'Сырный раф', 'Бабл кофе', NULL, 380, 380, NULL, 'hot_only', '/images/cheese-raf1.jpg', 'Эспрессо со сливками и плавленым сыром — фирменный солёно-сливочный раф.', NULL, true, 41, true)
  on conflict (slug) where slug is not null do update set
    name=excluded.name, category=excluded.category, subcategory=excluded.subcategory,
    price_pickup=excluded.price_pickup, price_delivery=excluded.price_delivery, price_l=excluded.price_l,
    temp_type=excluded.temp_type, image=excluded.image, description=excluded.description,
    badge=excluded.badge, allow_juice=excluded.allow_juice, sort=excluded.sort, is_active=true;

insert into drinks (slug, name, category, subcategory, price_pickup, price_delivery, price_l, temp_type, image, description, badge, allow_juice, sort, is_active) values
  ('snickers', 'Сникерс', 'Бабл кофе', NULL, 380, 380, NULL, 'hot_cold', '/images/snickers1.jpg', 'Эспрессо с орехом, арахисом и шоколадом под сырной шапкой — сытно.', NULL, true, 42, true)
  on conflict (slug) where slug is not null do update set
    name=excluded.name, category=excluded.category, subcategory=excluded.subcategory,
    price_pickup=excluded.price_pickup, price_delivery=excluded.price_delivery, price_l=excluded.price_l,
    temp_type=excluded.temp_type, image=excluded.image, description=excluded.description,
    badge=excluded.badge, allow_juice=excluded.allow_juice, sort=excluded.sort, is_active=true;

insert into drinks (slug, name, category, subcategory, price_pickup, price_delivery, price_l, temp_type, image, description, badge, allow_juice, sort, is_active) values
  ('bumble', 'Бамбл', 'Бабл кофе', NULL, 380, 380, NULL, 'cold_only', '/images/bumble.jpg', 'Эспрессо с апельсиновым соком и солёной карамелью — летний айс-кофе.', 'hit', true, 43, true)
  on conflict (slug) where slug is not null do update set
    name=excluded.name, category=excluded.category, subcategory=excluded.subcategory,
    price_pickup=excluded.price_pickup, price_delivery=excluded.price_delivery, price_l=excluded.price_l,
    temp_type=excluded.temp_type, image=excluded.image, description=excluded.description,
    badge=excluded.badge, allow_juice=excluded.allow_juice, sort=excluded.sort, is_active=true;

insert into drinks (slug, name, category, subcategory, price_pickup, price_delivery, price_l, temp_type, image, description, badge, allow_juice, sort, is_active) values
  ('straw-basil', 'Клубника-базилик', 'Бабл кофе', NULL, 380, 380, NULL, 'hot_cold', '/images/straw-basil1.jpg', 'Эспрессо с клубникой и базиликом — свежо и необычно.', 'new', true, 44, true)
  on conflict (slug) where slug is not null do update set
    name=excluded.name, category=excluded.category, subcategory=excluded.subcategory,
    price_pickup=excluded.price_pickup, price_delivery=excluded.price_delivery, price_l=excluded.price_l,
    temp_type=excluded.temp_type, image=excluded.image, description=excluded.description,
    badge=excluded.badge, allow_juice=excluded.allow_juice, sort=excluded.sort, is_active=true;

insert into drinks (slug, name, category, subcategory, price_pickup, price_delivery, price_l, temp_type, image, description, badge, allow_juice, sort, is_active) values
  ('dubai', 'Дубайский', 'Бабл кофе', NULL, 380, 380, NULL, 'hot_cold', '/images/dubai1.jpg', 'Эспрессо со сливками, шоколадом и фисташкой — модный дубайский вкус.', 'hit', true, 45, true)
  on conflict (slug) where slug is not null do update set
    name=excluded.name, category=excluded.category, subcategory=excluded.subcategory,
    price_pickup=excluded.price_pickup, price_delivery=excluded.price_delivery, price_l=excluded.price_l,
    temp_type=excluded.temp_type, image=excluded.image, description=excluded.description,
    badge=excluded.badge, allow_juice=excluded.allow_juice, sort=excluded.sort, is_active=true;

insert into drinks (slug, name, category, subcategory, price_pickup, price_delivery, price_l, temp_type, image, description, badge, allow_juice, sort, is_active) values
  ('assam', 'Ассам', 'Чай', NULL, 120, 120, NULL, 'hot_cold', NULL, 'Насыщенный классический чёрный чай ассам.', NULL, false, 46, true)
  on conflict (slug) where slug is not null do update set
    name=excluded.name, category=excluded.category, subcategory=excluded.subcategory,
    price_pickup=excluded.price_pickup, price_delivery=excluded.price_delivery, price_l=excluded.price_l,
    temp_type=excluded.temp_type, image=excluded.image, description=excluded.description,
    badge=excluded.badge, allow_juice=excluded.allow_juice, sort=excluded.sort, is_active=true;

insert into drinks (slug, name, category, subcategory, price_pickup, price_delivery, price_l, temp_type, image, description, badge, allow_juice, sort, is_active) values
  ('karkade', 'Каркадэ', 'Чай', NULL, 135, 135, NULL, 'hot_cold', NULL, 'Чай каркадэ с вишнёвым сиропом — яркий и кисловатый.', NULL, false, 47, true)
  on conflict (slug) where slug is not null do update set
    name=excluded.name, category=excluded.category, subcategory=excluded.subcategory,
    price_pickup=excluded.price_pickup, price_delivery=excluded.price_delivery, price_l=excluded.price_l,
    temp_type=excluded.temp_type, image=excluded.image, description=excluded.description,
    badge=excluded.badge, allow_juice=excluded.allow_juice, sort=excluded.sort, is_active=true;

insert into drinks (slug, name, category, subcategory, price_pickup, price_delivery, price_l, temp_type, image, description, badge, allow_juice, sort, is_active) values
  ('glintwein', 'Глинтвейн', 'Чай', NULL, 180, 180, NULL, 'hot_only', NULL, 'Безалкогольный глинтвейн: чай с корицей, апельсином и вишней.', NULL, false, 48, true)
  on conflict (slug) where slug is not null do update set
    name=excluded.name, category=excluded.category, subcategory=excluded.subcategory,
    price_pickup=excluded.price_pickup, price_delivery=excluded.price_delivery, price_l=excluded.price_l,
    temp_type=excluded.temp_type, image=excluded.image, description=excluded.description,
    badge=excluded.badge, allow_juice=excluded.allow_juice, sort=excluded.sort, is_active=true;

insert into drinks (slug, name, category, subcategory, price_pickup, price_delivery, price_l, temp_type, image, description, badge, allow_juice, sort, is_active) values
  ('peach-lipton', 'Персиковый липтон', 'Чай', NULL, 125, 125, NULL, 'hot_cold', NULL, 'Жасминовый чай с персиком — мягкий и ароматный.', NULL, false, 49, true)
  on conflict (slug) where slug is not null do update set
    name=excluded.name, category=excluded.category, subcategory=excluded.subcategory,
    price_pickup=excluded.price_pickup, price_delivery=excluded.price_delivery, price_l=excluded.price_l,
    temp_type=excluded.temp_type, image=excluded.image, description=excluded.description,
    badge=excluded.badge, allow_juice=excluded.allow_juice, sort=excluded.sort, is_active=true;

insert into drinks (slug, name, category, subcategory, price_pickup, price_delivery, price_l, temp_type, image, description, badge, allow_juice, sort, is_active) values
  ('sea-buckthorn-tea', 'Облепиховый', 'Чай', NULL, 115, 115, NULL, 'hot_cold', NULL, 'Жасминовый чай с облепихой — витаминный и тёплый.', NULL, false, 50, true)
  on conflict (slug) where slug is not null do update set
    name=excluded.name, category=excluded.category, subcategory=excluded.subcategory,
    price_pickup=excluded.price_pickup, price_delivery=excluded.price_delivery, price_l=excluded.price_l,
    temp_type=excluded.temp_type, image=excluded.image, description=excluded.description,
    badge=excluded.badge, allow_juice=excluded.allow_juice, sort=excluded.sort, is_active=true;

insert into drinks (slug, name, category, subcategory, price_pickup, price_delivery, price_l, temp_type, image, description, badge, allow_juice, sort, is_active) values
  ('americano', 'Американо', 'Кофе', NULL, 150, 150, NULL, 'hot_cold', NULL, 'Классический американо на эспрессо.', NULL, false, 51, true)
  on conflict (slug) where slug is not null do update set
    name=excluded.name, category=excluded.category, subcategory=excluded.subcategory,
    price_pickup=excluded.price_pickup, price_delivery=excluded.price_delivery, price_l=excluded.price_l,
    temp_type=excluded.temp_type, image=excluded.image, description=excluded.description,
    badge=excluded.badge, allow_juice=excluded.allow_juice, sort=excluded.sort, is_active=true;

insert into drinks (slug, name, category, subcategory, price_pickup, price_delivery, price_l, temp_type, image, description, badge, allow_juice, sort, is_active) values
  ('latte', 'Латте', 'Кофе', NULL, 200, 200, NULL, 'hot_cold', NULL, 'Эспрессо с молоком — мягкий и сбалансированный.', NULL, false, 52, true)
  on conflict (slug) where slug is not null do update set
    name=excluded.name, category=excluded.category, subcategory=excluded.subcategory,
    price_pickup=excluded.price_pickup, price_delivery=excluded.price_delivery, price_l=excluded.price_l,
    temp_type=excluded.temp_type, image=excluded.image, description=excluded.description,
    badge=excluded.badge, allow_juice=excluded.allow_juice, sort=excluded.sort, is_active=true;

insert into drinks (slug, name, category, subcategory, price_pickup, price_delivery, price_l, temp_type, image, description, badge, allow_juice, sort, is_active) values
  ('cappuccino', 'Капучино', 'Кофе', NULL, 190, 190, NULL, 'hot_cold', NULL, 'Эспрессо с нежной молочной пенкой.', NULL, false, 53, true)
  on conflict (slug) where slug is not null do update set
    name=excluded.name, category=excluded.category, subcategory=excluded.subcategory,
    price_pickup=excluded.price_pickup, price_delivery=excluded.price_delivery, price_l=excluded.price_l,
    temp_type=excluded.temp_type, image=excluded.image, description=excluded.description,
    badge=excluded.badge, allow_juice=excluded.allow_juice, sort=excluded.sort, is_active=true;

insert into drinks (slug, name, category, subcategory, price_pickup, price_delivery, price_l, temp_type, image, description, badge, allow_juice, sort, is_active) values
  ('raf', 'Раф', 'Кофе', NULL, 230, 230, NULL, 'hot_cold', NULL, 'Эспрессо со сливками и ванильным сиропом — нежный раф.', NULL, false, 54, true)
  on conflict (slug) where slug is not null do update set
    name=excluded.name, category=excluded.category, subcategory=excluded.subcategory,
    price_pickup=excluded.price_pickup, price_delivery=excluded.price_delivery, price_l=excluded.price_l,
    temp_type=excluded.temp_type, image=excluded.image, description=excluded.description,
    badge=excluded.badge, allow_juice=excluded.allow_juice, sort=excluded.sort, is_active=true;

insert into drinks (slug, name, category, subcategory, price_pickup, price_delivery, price_l, temp_type, image, description, badge, allow_juice, sort, is_active) values
  ('banana-raf', 'Банановый раф', 'Кофе', NULL, 275, 275, NULL, 'hot_cold', NULL, 'Раф со вкусом бананового мороженого.', NULL, false, 55, true)
  on conflict (slug) where slug is not null do update set
    name=excluded.name, category=excluded.category, subcategory=excluded.subcategory,
    price_pickup=excluded.price_pickup, price_delivery=excluded.price_delivery, price_l=excluded.price_l,
    temp_type=excluded.temp_type, image=excluded.image, description=excluded.description,
    badge=excluded.badge, allow_juice=excluded.allow_juice, sort=excluded.sort, is_active=true;

insert into drinks (slug, name, category, subcategory, price_pickup, price_delivery, price_l, temp_type, image, description, badge, allow_juice, sort, is_active) values
  ('flat-white', 'Флэт уайт', 'Кофе', NULL, 200, 200, NULL, 'hot_cold', NULL, 'Двойной эспрессо с молоком — крепче латте.', NULL, false, 56, true)
  on conflict (slug) where slug is not null do update set
    name=excluded.name, category=excluded.category, subcategory=excluded.subcategory,
    price_pickup=excluded.price_pickup, price_delivery=excluded.price_delivery, price_l=excluded.price_l,
    temp_type=excluded.temp_type, image=excluded.image, description=excluded.description,
    badge=excluded.badge, allow_juice=excluded.allow_juice, sort=excluded.sort, is_active=true;

insert into drinks (slug, name, category, subcategory, price_pickup, price_delivery, price_l, temp_type, image, description, badge, allow_juice, sort, is_active) values
  ('mochaccino', 'Моккачино', 'Кофе', NULL, 215, 215, NULL, 'hot_cold', NULL, 'Эспрессо с молоком и шоколадом.', NULL, false, 57, true)
  on conflict (slug) where slug is not null do update set
    name=excluded.name, category=excluded.category, subcategory=excluded.subcategory,
    price_pickup=excluded.price_pickup, price_delivery=excluded.price_delivery, price_l=excluded.price_l,
    temp_type=excluded.temp_type, image=excluded.image, description=excluded.description,
    badge=excluded.badge, allow_juice=excluded.allow_juice, sort=excluded.sort, is_active=true;

insert into drinks (slug, name, category, subcategory, price_pickup, price_delivery, price_l, temp_type, image, description, badge, allow_juice, sort, is_active) values
  ('cacao-classic', 'Классика', 'Какао', NULL, 160, 160, NULL, 'hot_cold', NULL, 'Горячее какао на молоке.', NULL, false, 58, true)
  on conflict (slug) where slug is not null do update set
    name=excluded.name, category=excluded.category, subcategory=excluded.subcategory,
    price_pickup=excluded.price_pickup, price_delivery=excluded.price_delivery, price_l=excluded.price_l,
    temp_type=excluded.temp_type, image=excluded.image, description=excluded.description,
    badge=excluded.badge, allow_juice=excluded.allow_juice, sort=excluded.sort, is_active=true;

insert into drinks (slug, name, category, subcategory, price_pickup, price_delivery, price_l, temp_type, image, description, badge, allow_juice, sort, is_active) values
  ('burenka', 'Бурёнка', 'Какао', NULL, 210, 210, NULL, 'hot_cold', NULL, 'Какао со сгущёнкой, маршмэллоу и карамелью — очень сладко.', NULL, false, 59, true)
  on conflict (slug) where slug is not null do update set
    name=excluded.name, category=excluded.category, subcategory=excluded.subcategory,
    price_pickup=excluded.price_pickup, price_delivery=excluded.price_delivery, price_l=excluded.price_l,
    temp_type=excluded.temp_type, image=excluded.image, description=excluded.description,
    badge=excluded.badge, allow_juice=excluded.allow_juice, sort=excluded.sort, is_active=true;

insert into drinks (slug, name, category, subcategory, price_pickup, price_delivery, price_l, temp_type, image, description, badge, allow_juice, sort, is_active) values
  ('cacao-caramel', 'Карамель', 'Какао', NULL, 210, 210, NULL, 'hot_cold', NULL, 'Какао с карамелью и маршмэллоу.', NULL, false, 60, true)
  on conflict (slug) where slug is not null do update set
    name=excluded.name, category=excluded.category, subcategory=excluded.subcategory,
    price_pickup=excluded.price_pickup, price_delivery=excluded.price_delivery, price_l=excluded.price_l,
    temp_type=excluded.temp_type, image=excluded.image, description=excluded.description,
    badge=excluded.badge, allow_juice=excluded.allow_juice, sort=excluded.sort, is_active=true;

insert into drinks (slug, name, category, subcategory, price_pickup, price_delivery, price_l, temp_type, image, description, badge, allow_juice, sort, is_active) values
  ('cacao-chocolate', 'Шоколад', 'Какао', NULL, 215, 215, NULL, 'hot_cold', NULL, 'Какао с белым или чёрным шоколадом.', NULL, false, 61, true)
  on conflict (slug) where slug is not null do update set
    name=excluded.name, category=excluded.category, subcategory=excluded.subcategory,
    price_pickup=excluded.price_pickup, price_delivery=excluded.price_delivery, price_l=excluded.price_l,
    temp_type=excluded.temp_type, image=excluded.image, description=excluded.description,
    badge=excluded.badge, allow_juice=excluded.allow_juice, sort=excluded.sort, is_active=true;

