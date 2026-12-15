export type User = {
  id: number
  firstName: string
  isAdmin: boolean
}

export type Category = {
  id: number
  name: string
  sort: number
  isHidden: boolean
}

export type MenuItem = {
  id: number
  categoryId: number
  name: string
  description: string
  photoUrl: string
  price: number
  isAvailable: boolean
  isHidden: boolean
  sort: number
}

export type OrderItem = {
  id: number
  itemId: number
  name: string
  price: number
  qty: number
}

export type Order = {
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
  items: OrderItem[]
}

export const STATUS_LABEL: Record<string, string> = {
  new: 'Новый',
  accepted: 'Принят',
  cooking: 'Готовится',
  delivering: 'В пути',
  done: 'Доставлен',
  cancelled: 'Отменён',
}

export function statusLabel(status: string, deliveryType?: string): string {
  if (status === 'delivering' && deliveryType === 'pickup') {
    return 'Готов к выдаче'
  }
  return STATUS_LABEL[status] ?? status
}
