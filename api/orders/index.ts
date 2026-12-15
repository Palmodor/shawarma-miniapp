import { authenticate } from '../../server/auth.js'
import { sql } from '../../server/db.js'
import { HttpError, withHandler } from '../../server/errors.js'
import {
  fetchOrderItems,
  mapOrder,
  type OrderRow,
} from '../../server/orderHelpers.js'

export const GET = withHandler(async (req: Request) => {
  const user = authenticate(req)
  const url = new URL(req.url)
  const scope = url.searchParams.get('scope')
  const status = url.searchParams.get('status')

  let rows: OrderRow[]

  if (scope === 'all') {
    if (!user.isAdmin) {
      throw new HttpError(403, 'Только для оператора')
    }
    if (!status || status === 'all') {
      rows = (await sql`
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
        order by id desc
      `) as OrderRow[]
    } else if (status === 'active') {
      rows = (await sql`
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
        where status not in ('done', 'cancelled')
        order by id desc
      `) as OrderRow[]
    } else {
      rows = (await sql`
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
        where status = ${status}
        order by id desc
      `) as OrderRow[]
    }
  } else {
    rows = (await sql`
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
      where tg_user_id = ${user.id}
      order by id desc
    `) as OrderRow[]
  }

  const ids = rows.map((r) => r.id)
  const items = await fetchOrderItems(ids)
  const byOrder = new Map<number, typeof items>()
  for (const it of items) {
    const list = byOrder.get(it.orderId) ?? []
    list.push(it)
    byOrder.set(it.orderId, list)
  }

  return Response.json({
    orders: rows.map((r) => mapOrder(r, byOrder.get(r.id) ?? [])),
  })
})

type BodyItem = { itemId?: unknown; qty?: unknown }

export const POST = withHandler(async (req: Request) => {
  const user = authenticate(req)
  let body: {
    items?: BodyItem[]
    deliveryType?: unknown
    address?: unknown
    phone?: unknown
    comment?: unknown
  }
  try {
    body = (await req.json()) as typeof body
  } catch {
    throw new HttpError(400, 'Неверные данные')
  }

  const items = body.items
  if (!Array.isArray(items) || items.length === 0 || items.length > 30) {
    throw new HttpError(400, 'Неверный список блюд')
  }

  const parsed: { itemId: number; qty: number }[] = []
  for (const it of items) {
    const itemId = Number(it.itemId)
    const qty = Number(it.qty)
    if (!Number.isInteger(itemId) || itemId <= 0) {
      throw new HttpError(400, 'Неверные данные')
    }
    if (!Number.isInteger(qty) || qty < 1 || qty > 50) {
      throw new HttpError(400, 'Неверное количество')
    }
    parsed.push({ itemId, qty })
  }

  const deliveryType = body.deliveryType
  if (deliveryType !== 'delivery' && deliveryType !== 'pickup') {
    throw new HttpError(400, 'Неверный тип доставки')
  }

  let address: string | null = null
  if (deliveryType === 'delivery') {
    const addr = typeof body.address === 'string' ? body.address.trim() : ''
    if (addr.length < 5) {
      throw new HttpError(400, 'Укажите адрес доставки')
    }
    address = addr
  }

  const phoneRaw = typeof body.phone === 'string' ? body.phone : ''
  const phone = phoneRaw.replace(/[^\d+]/g, '')
  if (!/^\+?\d{10,15}$/.test(phone)) {
    throw new HttpError(400, 'Неверный телефон')
  }

  const comment =
    typeof body.comment === 'string' ? body.comment.trim().slice(0, 500) : ''

  const ids = parsed.map((p) => p.itemId)
  const qtys = parsed.map((p) => p.qty)

  const menuRows = (await sql`
    select id, name, price, is_available as "isAvailable", is_hidden as "isHidden"
    from menu_items
    where id = any(${ids}::int[])
  `) as {
    id: number
    name: string
    price: number
    isAvailable: boolean
    isHidden: boolean
  }[]

  const byId = new Map(menuRows.map((r) => [r.id, r]))
  const bad: string[] = []
  for (const p of parsed) {
    const row = byId.get(p.itemId)
    if (!row || row.isHidden || !row.isAvailable) {
      bad.push(row?.name ?? `#${p.itemId}`)
    }
  }
  if (bad.length) {
    throw new HttpError(409, `Недоступно: ${bad.join(', ')}`)
  }

  const result = (await sql`
    with created as (
      insert into orders (
        tg_user_id, customer_name, phone, delivery_type, address, comment, status, total
      )
      values (
        ${user.id},
        ${user.firstName},
        ${phone},
        ${deliveryType},
        ${address},
        ${comment},
        'new',
        (
          select coalesce(sum(m.price * q.qty), 0)
          from unnest(${ids}::int[], ${qtys}::int[]) as q(item_id, qty)
          join menu_items m on m.id = q.item_id
        )
      )
      returning id
    ),
    inserted_items as (
      insert into order_items (order_id, item_id, name, price, qty)
      select
        created.id,
        m.id,
        m.name,
        m.price,
        q.qty
      from created
      cross join unnest(${ids}::int[], ${qtys}::int[]) as q(item_id, qty)
      join menu_items m on m.id = q.item_id
      returning order_id
    )
    select id from created
  `) as { id: number }[]

  const orderId = result[0]?.id
  if (!orderId) {
    throw new HttpError(500, 'Что-то пошло не так')
  }

  const orderRows = (await sql`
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
    where id = ${orderId}
  `) as OrderRow[]

  const orderItems = await fetchOrderItems([orderId])
  return Response.json(
    { order: mapOrder(orderRows[0], orderItems) },
    { status: 201 },
  )
})
