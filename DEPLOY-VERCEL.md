# Переезд на Vercel

## Что уже готово в коде
- Планировщик («ко времени», автоотмена брошенных, автозакрытие) вынесен в `/api/cron` —
  на Vercel фоновых процессов нет, его дёргает внешний крон. На обычном сервере работает по-старому.
- Картинки напитков и чеки — в Supabase Storage (не на диск), это Vercel-совместимо.
- Внутренние вызовы берут адрес из `appBaseUrl()` (сам подхватит адрес превью-деплоя).

## 1. Запушить ветку
```bash
git push origin redesign-v2
```

## 2. Подключить Vercel
- vercel.com → **Add New → Project → Import** репозиторий `Vladosic007/bubble-present-app`.
- Framework **Next.js** определится сам, Build/Output не трогать.
- Production Branch оставь `main`. Ветка `redesign-v2` даст **Preview-ссылку** (`…vercel.app`) — на ней и смотришь новую версию, прод не затрагивается.

## 3. Переменные окружения (Vercel → Settings → Environment Variables)
Значения взять с текущего сервера (его `.env`). На Vercel поставить в окружения **Production + Preview**:

**Supabase**
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY`

**Админка**
- `ADMIN_PASSWORD`
- `BOSS_PASSWORD`

**ВКонтакте (бот)**
- `VK_TOKEN`
- `VK_PEER_ID`
- `VK_PEER_ID_COURIER`
- `VK_CONFIRMATION`
- `VK_SECRET`

**Пуши**
- `VAPID_PUBLIC_KEY`
- `VAPID_PRIVATE_KEY`
- `VAPID_SUBJECT`

**Крон (новая)**
- `CRON_SECRET` — придумай длинную строку (напр. 32 случайных символа).

**Прочее**
- `NEXT_PUBLIC_APP_URL` — для превью можно НЕ ставить (подхватит адрес деплоя). Для прода поставить `https://bubblepresent.ru`.

**ЮKassa (на будущее, пока не нужно)**
- `YOOKASSA_SHOP_ID`, `YOOKASSA_SECRET_KEY`

**Необязательные (в коде уже есть значения по умолчанию)**
- `NEXT_PUBLIC_SUPPORT_PHONE` (сейчас +79002759064), `NEXT_PUBLIC_SUPPORT_TG` (сейчас zaotm)
- `NEXT_PUBLIC_SBP_PHONE / _BANK / _NAME`, `NEXT_PUBLIC_PAYMENT_MODE`

## 4. Крон для планировщика (бесплатно, cron-job.org)
1. Зарегистрируйся на cron-job.org.
2. Создай задачу: **каждую 1 минуту**, метод GET, URL:
   `https://<адрес-деплоя>/api/cron?key=<CRON_SECRET>`
3. Проверка: открой этот URL в браузере — должно вернуть `{"ok":true,...}`. Без ключа — `forbidden`.

(Если перейдёшь на Vercel Pro — можно вместо cron-job.org включить Vercel Cron, скажу как.)

## 5. Миграции в Supabase (SQL Editor → по очереди)
**Безопасные — только добавляют колонки/таблицы, старый сайт не ломают (можно хоть сейчас):**
- `scripts/sql/2026-11-10-drinks-schema-v2.sql`
- `scripts/sql/2026-11-10-combos.sql`
- `scripts/sql/2026-11-12-sbp-receipts.sql`
- `scripts/sql/2026-11-28-drinks-admin.sql`
- `scripts/sql/2026-11-29-blocks.sql`

**Каталог напитков — меняет цены/категории (ВНИМАНИЕ: база общая со старым сайтом):**
- `scripts/sql/2026-11-28-catalog-backfill.sql`
  Запускать, когда готов показать новое меню. После него и старый сайт на VPS увидит новые цены
  (у вас одна база). Поэтому лучше делать это в момент переключения домена на Vercel.

## 6. Домен (когда проверил превью и всё ок)
- Vercel → Settings → Domains → добавить `bubblepresent.ru` и `www.bubblepresent.ru`.
- У регистратора прописать DNS-записи, которые покажет Vercel (A / CNAME). SSL выпустится сам.
- Поставить `NEXT_PUBLIC_APP_URL = https://bubblepresent.ru`, сделать Redeploy.
- ВК-бот (callback) и вебхуки по-прежнему бьют на домен — после переключения они идут на Vercel.

## Важно: база общая
Supabase одна и та же у старого сайта (VPS) и нового (Vercel). Пока не переключён домен:
- безопасные миграции — ок;
- каталог-бэкфилл поменяет данные и на старом сайте тоже;
- заказы с обоих сайтов идут в одну базу и одному боту.
Рекомендация: сначала проверить превью с безопасными миграциями (меню покажет текущие данные),
а каталог-бэкфилл + домен сделать вместе = чистое переключение.
