-- =====================================================================
--  Переработка v2: бэкфилл напитков (slug, фото, описание, себестоимость, порядок).
--  Описания — черновые (Claude), Влад правит в админке. Выполнить при переходе.
--  Сначала оставляем одну активную строку на название (на случай дублей).
-- =====================================================================

update drinks d set is_active = false
 where is_active = true and exists (
   select 1 from drinks x where x.name = d.name and x.is_active = true and x.id > d.id
 );

update drinks set slug='nutella', image='/images/nutella1.jpg', cost=108, sort=1, description='Шоколадно-ореховая классика на нежной молочной основе. Густой и сливочный, с тапиокой на дне.' where name='Нутелла' and is_active=true;
update drinks set slug='taro', image='/images/taro1.jpg', cost=91, sort=2, description='Бархатный таро на молочной основе — нежный, слегка ванильный, с фиолетовым характером.' where name='Таро' and is_active=true;
update drinks set slug='bubble-milk', image='/images/bubble-milk1.jpg', cost=48, sort=3, description='Тот самый бабл-ти: мягкий молочный чай с тапиокой. С него всё начинается.' where name='Бабл милк ти' and is_active=true;
update drinks set slug='choco-straw', image='/images/choco-straw1.jpg', cost=103, sort=4, description='Шоколад и спелая клубника на молоке — любимое сочетание в стакане.' where name='Чоко клубника' and is_active=true;
update drinks set slug='pomegranate', image='/images/pomegranate1.jpg', cost=112, sort=5, description='Сочный гранат и мягкий кокос — немного экзотики на каждый день.' where name='Гранат кокос' and is_active=true;
update drinks set slug='blueberry', image='/images/blueberry1.jpg', cost=NULL, sort=6, description='Спелая черника встречает молочную основу — ягодно и нежно.' where name='Молочная черника' and is_active=true;
update drinks set slug='caraoke', image='/images/caraoke1.jpg', cost=NULL, sort=7, description='Яркий тайский чай на молоке — насыщенный, слегка пряный, с характером.' where name='Тайское караоке' and is_active=true;
update drinks set slug='jasmine-straw', image='/images/jasmine-straw1.jpg', cost=81, sort=8, description='Ароматный жасмин и клубника — цветочно и ягодно одновременно.' where name='Жасминовая клубника' and is_active=true;
update drinks set slug='frost-blueberry', image='/images/frost-blueberry1.jpg', cost=NULL, sort=9, description='Освежающая черника со льдом — прохладно и сочно.' where name='Морозная черника' and is_active=true;
update drinks set slug='rasp-cloud', image='/images/rasp-cloud1.jpg', cost=NULL, sort=10, description='Воздушная малина на молоке — лёгкое и ароматное облако.' where name='Малиновое облако' and is_active=true;
update drinks set slug='red-currant', image='/images/red-currant1.jpg', cost=NULL, sort=11, description='Яркая смородина с приятной ягодной кислинкой.' where name='Красная смородина' and is_active=true;
update drinks set slug='citrus', image='/images/citrus1.jpg', cost=NULL, sort=12, description='Бодрящий микс цитрусов — свежо и сочно.' where name='Цитрус' and is_active=true;
update drinks set slug='jasmine-rasp', image='/images/jasmine-rasp1.jpg', cost=89, sort=13, description='Жасминовый чай с малиной — тонкий аромат и ягодная сладость.' where name='Жасминовая малина' and is_active=true;
update drinks set slug='passion-soda', image='/images/passion-soda1.jpg', cost=80, sort=14, description='Тропическая маракуйя с игристой содовой — ярко и освежающе.' where name='Маракуйя с содовой' and is_active=true;
update drinks set slug='jasmine-lime', image='/images/jasmine-lime1.jpg', cost=62, sort=15, description='Жасмин и лайм — свежесть с нежным цветочным оттенком.' where name='Жасминовый лайм' and is_active=true;
update drinks set slug='red-dragon', image='/images/red-dragon1.jpg', cost=96, sort=16, description='Питайя и ягоды — эффектный вкус и яркий цвет.' where name='Рэд драгон' and is_active=true;
update drinks set slug='tai-lung', image='/images/tai-lung1.jpg', cost=90, sort=17, description='Насыщенный тайский чай — глубокий и ароматный.' where name='Тай лун' and is_active=true;
update drinks set slug='sea-buckthorn', image='/images/sea-buckthorn1.jpg', cost=92, sort=18, description='Облепиха с тёплыми пряностями — ярко и согревающе.' where name='Облепиховая пряность' and is_active=true;
update drinks set slug='jasmine-kiwi', image='/images/jasmine-kiwi1.jpg', cost=57, sort=19, description='Сочный киви на жасминовом чае — свежо и ароматно.' where name='Жасминовый киви' and is_active=true;
update drinks set slug='forest-berries', image='/images/forest-berries1.jpg', cost=NULL, sort=20, description='Лесные ягоды как домашний морс — сочно и по-настоящему.' where name='Лесной морс' and is_active=true;
update drinks set slug='thai-orange', image='/images/thai-orange1.jpg', cost=56, sort=21, description='Тайский чай с апельсином — солнечный и бодрящий.' where name='Тайский с апельсином' and is_active=true;
update drinks set slug='berry-mix', image='/images/berry-mix1.jpg', cost=NULL, sort=22, description='Микс спелых ягод — сочный заряд вкуса.' where name='Ягодный микс' and is_active=true;
update drinks set slug='velvet', image='/images/velvet1.jpg', cost=76, sort=23, description='Мягкий бархатный вкус — нежный и обволакивающий.' where name='Вильвет' and is_active=true;
update drinks set slug='choco-banana', image='/images/choco-banana1.jpg', cost=NULL, sort=1, description='Кофе с шоколадом и бананом — десерт, который бодрит.' where name='Чоко банан' and is_active=true;
update drinks set slug='cheesecake', image='/images/cheesecake1.jpg', cost=NULL, sort=2, description='Кофе со сливочным вкусом чизкейка — нежно и уютно.' where name='Чизкейк' and is_active=true;
update drinks set slug='snickers', image='/images/snickers1.jpg', cost=127, sort=3, description='Кофе с арахисом, карамелью и шоколадом — как любимый батончик.' where name='Сникерс' and is_active=true;
update drinks set slug='cheese-raf', image='/images/cheese-raf1.jpg', cost=121, sort=4, description='Сливочный раф с мягкой сырной ноткой — бархатный вкус.' where name='Сырный раф' and is_active=true;
update drinks set slug='exploding-caramel', image='/images/exploding-caramel1.jpg', cost=121, sort=5, description='Кофе с карамелью и ярким характером.' where name='Взрывная карамель' and is_active=true;
update drinks set slug='halva', image='/images/halva1.jpg', cost=123, sort=6, description='Кофе со вкусом халвы — восточная сладость в стакане.' where name='Халва' and is_active=true;
update drinks set slug='pretty-in-pink', image='/images/pretty-in-pink1.jpg', cost=NULL, sort=7, description='Нежный розовый кофейный микс — красиво и вкусно.' where name='Красотка в розовом' and is_active=true;
update drinks set slug='rot-front', image='/images/rot-front1.jpg', cost=116, sort=8, description='Кофе со вкусом любимых конфет — шоколад и орех.' where name='Рот фронт' and is_active=true;
update drinks set slug='toffee-boom', image='/images/toffee-boom1.jpg', cost=NULL, sort=9, description='Кофе с тягучим тоффи — сладко и насыщенно.' where name='Тоффи бум' and is_active=true;
update drinks set slug='straw-basil', image='/images/straw-basil1.jpg', cost=NULL, sort=10, description='Кофе с клубникой и базиликом — свежо и неожиданно.' where name='Клубника-базилик' and is_active=true;
update drinks set slug='dubai', image='/images/dubai1.jpg', cost=NULL, sort=11, description='Кофе в дубайском стиле — фисташка и шоколад.' where name='Дубайский' and is_active=true;
update drinks set slug='bumble', image='/images/bumble.jpg', cost=93, sort=12, description='Кофе с апельсиновым соком — бодрящий и освежающий бамбл.' where name='Бамбл' and is_active=true;
update drinks set slug='emerald-breeze', image='/images/emerald-breeze1.jpg', cost=NULL, sort=1, description='Освежающий лимонад с мятной свежестью.' where name='Изумрудный бриз' and is_active=true;
update drinks set slug='caramel-rasp', image='/images/caramel-rasp1.jpg', cost=NULL, sort=2, description='Малиновый лимонад с карамельной ноткой.' where name='Карамельная малина' and is_active=true;
update drinks set slug='raiesan', image='/images/raiesan1.jpg', cost=NULL, sort=3, description='Яркий освежающий микс — заряд свежести.' where name='Райзсан' and is_active=true;
update drinks set slug='banana', image='/images/banana-lim1.jpg', cost=NULL, sort=4, description='Мягкий банановый лимонад — сладко и необычно.' where name='Банановый' and is_active=true;
update drinks set slug='sorrel', image='/images/sorrel1.jpg', cost=NULL, sort=5, description='Освежающий лимонад с лёгкой травяной ноткой.' where name='Щавелевый' and is_active=true;
update drinks set slug='mojito', image='/images/mojito1.jpg', cost=NULL, sort=6, description='Классический мохито — лайм, мята и свежесть.' where name='Мохито' and is_active=true;
update drinks set slug='matcha-raspberry', image='/images/matcha-raspberry1.jpg', cost=94, sort=1, description='Японская матча с малиной на молоке — модно и вкусно.' where name='Матча с малиной' and is_active=true;
update drinks set slug='matcha-pistachio', image='/images/matcha-pistachio1.jpg', cost=94, sort=2, description='Матча с нежной фисташкой — насыщенно и сливочно.' where name='Матча с фисташкой' and is_active=true;
update drinks set slug='pink-sakura', image='/images/pink-sakura1.jpg', cost=111, sort=3, description='Нежная матча с сакурой — весна в стакане.' where name='Розовая сакура' and is_active=true;

-- Проверка: у всех активных должен появиться slug
-- select name, slug, cost from drinks where is_active=true and slug is null;
