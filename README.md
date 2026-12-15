# Telegram Mini App — Шаверма

Учебный Mini App для заказа шавермы внутри Telegram.

Ссылка на приложение: `https://t.me/<бот>/app` (подставьте имя бота после публикации).

## Стек

- Vite + React + TypeScript
- react-router v7
- Vercel Functions (`/api`)
- Neon Postgres (`@neondatabase/serverless`)
- Проверка `initData`: `@tma.js/init-data-node`
- Официальный `telegram-web-app.js`

## Локальный запуск

```bash
npm i
npx vercel link
npx vercel env pull .env
npm run db:migrate
npm run db:seed
npx vercel dev
```

Откройте:

- клиент: `http://localhost:3000/?mock=client`
- оператор: `http://localhost:3000/?mock=admin` (id `999999` должен быть в `ADMIN_IDS`)

## Переменные окружения

| Имя | Назначение |
| --- | --- |
| `BOT_TOKEN` | токен бота от BotFather |
| `ADMIN_IDS` | Telegram ID операторов через запятую |
| `DATABASE_URL` | строка подключения Neon |
| `ALLOW_MOCK_AUTH` | `1` только для локальной разработки |

Значения в репозиторий не кладём.

## API

- `GET /api/me`
- `GET /api/menu` (`?all=1` для оператора)
- `GET /api/orders` (`?scope=all&status=…` для оператора)
- `POST /api/orders`
- `GET|PATCH /api/orders/:id`
- `POST|PATCH /api/admin/categories[/:id]`
- `POST|PATCH /api/admin/items[/:id]`

## Бонусы

Ничего дополнительного не делалось.
