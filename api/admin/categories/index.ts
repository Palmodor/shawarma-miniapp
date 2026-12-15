import { authenticate, requireAdmin } from '../../../server/auth.js'
import { sql } from '../../../server/db.js'
import { HttpError, withHandler } from '../../../server/errors.js'

export const POST = withHandler(async (req: Request) => {
  const user = authenticate(req)
  requireAdmin(user)

  let body: { name?: unknown; sort?: unknown }
  try {
    body = (await req.json()) as typeof body
  } catch {
    throw new HttpError(400, 'Неверные данные')
  }

  const name = typeof body.name === 'string' ? body.name.trim() : ''
  if (!name) {
    throw new HttpError(400, 'Укажите название категории')
  }
  const sort = body.sort === undefined ? 0 : Number(body.sort)
  if (!Number.isInteger(sort)) {
    throw new HttpError(400, 'Неверный sort')
  }

  const rows = await sql`
    insert into categories (name, sort)
    values (${name}, ${sort})
    returning id, name, sort, is_hidden as "isHidden"
  `
  return Response.json({ category: rows[0] }, { status: 201 })
})
