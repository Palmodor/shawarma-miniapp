import { parse, validate } from '@tma.js/init-data-node'
import { HttpError } from './errors.js'

export type AuthUser = {
  id: number
  firstName: string
  isAdmin: boolean
}

function adminIds(): number[] {
  return (process.env.ADMIN_IDS ?? '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean)
    .map((s) => Number(s))
    .filter((n) => Number.isFinite(n))
}

export function isAdmin(userId: number): boolean {
  return adminIds().includes(userId)
}

function mockAuthAllowed(req: Request): boolean {
  if (process.env.ALLOW_MOCK_AUTH !== '1') return false
  if ((process.env.VERCEL_ENV ?? 'development') !== 'development') return false
  const host = new URL(req.url).hostname
  return host === 'localhost' || host === '127.0.0.1' || host === '[::1]'
}

export function authenticate(req: Request): AuthUser {
  const header = req.headers.get('authorization') ?? ''
  const space = header.indexOf(' ')
  if (space <= 0) {
    throw new HttpError(401, 'Нет авторизации')
  }
  const scheme = header.slice(0, space).toLowerCase()
  const raw = header.slice(space + 1).trim()
  if (!raw) {
    throw new HttpError(401, 'Нет авторизации')
  }

  if (scheme === 'tma') {
    const token = process.env.BOT_TOKEN
    if (!token) {
      throw new HttpError(401, 'Нет авторизации')
    }
    try {
      validate(raw, token, { expiresIn: 86400 })
    } catch {
      throw new HttpError(401, 'Неверный initData')
    }
    const data = parse(raw)
    const user = data.user
    if (!user) {
      throw new HttpError(401, 'Неверный initData')
    }
    return {
      id: user.id,
      firstName: user.first_name,
      isAdmin: isAdmin(user.id),
    }
  }

  if (scheme === 'mock') {
    if (!mockAuthAllowed(req)) {
      throw new HttpError(401, 'Mock-авторизация недоступна')
    }
    try {
      const parsed = JSON.parse(decodeURIComponent(raw)) as {
        id?: unknown
        first_name?: unknown
        firstName?: unknown
      }
      const id = Number(parsed.id)
      if (!Number.isFinite(id)) {
        throw new Error('bad id')
      }
      const firstName =
        typeof parsed.first_name === 'string'
          ? parsed.first_name
          : typeof parsed.firstName === 'string'
            ? parsed.firstName
            : 'Mock'
      return { id, firstName, isAdmin: isAdmin(id) }
    } catch {
      throw new HttpError(401, 'Неверный mock-пользователь')
    }
  }

  throw new HttpError(401, 'Нет авторизации')
}

export function requireAdmin(user: AuthUser): void {
  if (!user.isAdmin) {
    throw new HttpError(403, 'Только для оператора')
  }
}
