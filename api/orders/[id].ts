import { authenticate } from '../../server/auth.js'
import { sql } from '../../server/db.js'
import { HttpError, withHandler } from '../../server/errors.js'
import {
  fetchOrderItems,
  mapOrder,
  parseIdFromRequest,
  STATUSES,
  type OrderRow,
} from '../../server/orderHelpers.js'
import { notifyOrderStatus } from '../../server/telegram.js'

async function loadOrder(id: number): Promise<OrderRow | null> {
  const rows = (await sql`
    select
      id,
      tg_user_id as "tgUserId",
      customer_name as "customerName",
      phone,
      delivery_type as "deliveryType",
      address,
      comment,
      status,
      total,
      notify_error as "notifyError",
      created_at as "createdAt",
      updated_at as "updatedAt"
    from orders
    where id = ${id}
  `) as OrderRow[]
  return rows[0] ?? null
}

export const GET = withHandler(async (req: Request) => {
  const user = authenticate(req)
  const id = parseIdFromRequest(req)
  if (!Number.isInteger(id) || id <= 0) {
    throw new HttpError(400, 'Неверный id заказа')
  }

  const order = await loadOrder(id)
  if (!order || (!user.isAdmin && Number(order.tgUserId) !== user.id)) {
    throw new HttpError(404, 'Заказ не найден')
  }

  const items = await fetchOrderItems([id])
  return Response.json({ order: mapOrder(order, items) })
})

export const PATCH = withHandler(async (req: Request) => {
  const user = authenticate(req)
  const id = parseIdFromRequest(req)
  if (!Number.isInteger(id) || id <= 0) {
    throw new HttpError(400, 'Неверный id заказа')
  }

  let body: { status?: unknown }
  try {
    body = (await req.json()) as typeof body
  } catch {
    throw new HttpError(400, 'Неверные данные')
  }

  const status = body.status
  if (typeof status !== 'string' || !(STATUSES as readonly string[]).includes(status)) {
    throw new HttpError(400, 'Неверный статус')
  }

  const order = await loadOrder(id)
  if (!order) {
    throw new HttpError(404, 'Заказ не найден')
  }

  if (user.isAdmin) {
    if (order.status === 'done' || order.status === 'cancelled') {
      throw new HttpError(409, 'Закрытый заказ нельзя изменить')
    }
  } else {
    if (Number(order.tgUserId) !== user.id) {
      throw new HttpError(404, 'Заказ не найден')
    }
    if (!(order.status === 'new' && status === 'cancelled')) {
      throw new HttpError(403, 'Нельзя изменить статус')
    }
  }

  const updated = (await sql`
    update orders
    set status = ${status}, updated_at = now()
    where id = ${id}
    returning
      id,
      tg_user_id as "tgUserId",
      customer_name as "customerName",
      phone,
      delivery_type as "deliveryType",
      address,
      comment,
      status,
      total,
      notify_error as "notifyError",
      created_at as "createdAt",
      updated_at as "updatedAt"
  `) as OrderRow[]

  await notifyOrderStatus(id, Number(order.tgUserId), status)

  const fresh = (await loadOrder(id)) ?? updated[0]
  const items = await fetchOrderItems([id])
  return Response.json({ order: mapOrder(fresh, items) })
})
