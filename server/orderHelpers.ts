import { sql } from './db.js'

export type OrderRow = {
  id: number
  tgUserId: number
  customerName: string
  phone: string
  deliveryType: 'delivery' | 'pickup'
  address: string | null
  comment: string
  status: string
  total: number
  notifyError: string | null
  createdAt: string
  updatedAt: string
}

export type OrderItemRow = {
  id: number
  orderId: number
  itemId: number
  name: string
  price: number
  qty: number
}

export async function fetchOrderItems(orderIds: number[]): Promise<OrderItemRow[]> {
  if (orderIds.length === 0) return []
  const rows = await sql`
    select
      id,
      order_id as "orderId",
      item_id as "itemId",
      name,
      price,
      qty
    from order_items
    where order_id = any(${orderIds}::int[])
    order by id
  `
  return rows as OrderItemRow[]
}

export function mapOrder(
  row: OrderRow,
  items: OrderItemRow[],
): Record<string, unknown> {
  return {
    id: row.id,
    tgUserId: Number(row.tgUserId),
    customerName: row.customerName,
    phone: row.phone,
    deliveryType: row.deliveryType,
    address: row.address,
    comment: row.comment,
    status: row.status,
    total: row.total,
    notifyError: row.notifyError,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
    items: items.map((it) => ({
      id: it.id,
      itemId: it.itemId,
      name: it.name,
      price: it.price,
      qty: it.qty,
    })),
  }
}

export function parseIdFromRequest(req: Request): number {
  const url = new URL(req.url)
  const fromQuery = url.searchParams.get('id')
  const seg = url.pathname.split('/').filter(Boolean).pop() ?? ''
  const raw = fromQuery ?? seg
  const id = Number(raw)
  if (!Number.isInteger(id) || id <= 0) {
    return NaN
  }
  return id
}

export const STATUSES = [
  'new',
  'accepted',
  'cooking',
  'delivering',
  'done',
  'cancelled',
] as const
