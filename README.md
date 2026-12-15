# Telegram Mini App — Шаверма

Mini App для заказа шавермы внутри Telegram.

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
- оператор: `http://localhost:3000/?mock=admin` 
