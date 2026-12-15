import { sql } from './db.js'

const STATUS_RU: Record<string, string> = {
  new: 'Новый',
  accepted: 'Принят',
  cooking: 'Готовится',
  delivering: 'В пути',
  done: 'Доставлен',
  cancelled: 'Отменён',
}

export async function notifyOrderStatus(
  orderId: number,
  tgUserId: number,
  status: string,
): Promise<void> {
  const token = process.env.BOT_TOKEN
  if (!token) {
    await sql`
      update orders
      set notify_error = ${'BOT_TOKEN не задан'}
      where id = ${orderId}
    `
    return
  }

  const text = `Заказ №${orderId}: ${STATUS_RU[status] ?? status}`

  try {
    const res = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ chat_id: tgUserId, text }),
      signal: AbortSignal.timeout(5000),
    })
    const data = (await res.json()) as { ok?: boolean; description?: string }
    if (!data.ok) {
      await sql`
        update orders
        set notify_error = ${data.description ?? 'Telegram API error'}
        where id = ${orderId}
      `
      return
    }
    await sql`
      update orders
      set notify_error = null
      where id = ${orderId}
    `
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Ошибка отправки'
    await sql`
      update orders
      set notify_error = ${message}
      where id = ${orderId}
    `
  }
}
