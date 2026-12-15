import { authHeader } from './telegram'
import type { Category, MenuItem, Order, User } from './types'

export class ApiError extends Error {
  status: number
  constructor(status: number, message: string) {
    super(message)
    this.status = status
  }
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const headers = new Headers(init?.headers)
  const auth = authHeader()
  if (auth) headers.set('Authorization', auth)
  if (init?.body && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json')
  }

  const res = await fetch(path, { ...init, headers })
  const data = (await res.json().catch(() => ({}))) as {
    error?: string
  } & T

  if (!res.ok) {
    throw new ApiError(res.status, data.error ?? 'Ошибка запроса')
  }
  return data
}

export function getMe() {
  return request<{ user: User }>('/api/me')
}

export function getMenu(all = false) {
  return request<{ categories: Category[]; items: MenuItem[] }>(
    `/api/menu${all ? '?all=1' : ''}`,
  )
}

export function getOrders(params?: { scope?: string; status?: string }) {
  const q = new URLSearchParams()
  if (params?.scope) q.set('scope', params.scope)
  if (params?.status) q.set('status', params.status)
  const s = q.toString()
  return request<{ orders: Order[] }>(`/api/orders${s ? `?${s}` : ''}`)
}

export function getOrder(id: number) {
  return request<{ order: Order }>(`/api/orders/${id}`)
}

export function createOrder(body: {
  items: { itemId: number; qty: number }[]
  deliveryType: 'delivery' | 'pickup'
  address?: string
  phone: string
  comment?: string
}) {
  return request<{ order: Order }>('/api/orders', {
    method: 'POST',
    body: JSON.stringify(body),
  })
}

export function patchOrder(id: number, status: string) {
  return request<{ order: Order }>(`/api/orders/${id}`, {
    method: 'PATCH',
    body: JSON.stringify({ status }),
  })
}

export function createCategory(body: { name: string; sort?: number }) {
  return request<{ category: Category }>('/api/admin/categories', {
    method: 'POST',
    body: JSON.stringify(body),
  })
}

export function patchCategory(
  id: number,
  body: { name?: string; sort?: number; isHidden?: boolean },
) {
  return request<{ category: Category }>(`/api/admin/categories/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(body),
  })
}

export function createItem(body: {
  categoryId: number
  name: string
  description?: string
  photoUrl?: string
  price: number
  isAvailable?: boolean
  sort?: number
}) {
  return request<{ item: MenuItem }>('/api/admin/items', {
    method: 'POST',
    body: JSON.stringify(body),
  })
}

export function patchItem(
  id: number,
  body: Partial<{
    categoryId: number
    name: string
    description: string
    photoUrl: string
    price: number
    isAvailable: boolean
    isHidden: boolean
    sort: number
  }>,
) {
  return request<{ item: MenuItem }>(`/api/admin/items/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(body),
  })
}
