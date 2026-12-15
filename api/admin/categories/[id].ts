import { authenticate, requireAdmin } from '../../../server/auth.js'
import { sql } from '../../../server/db.js'
import { HttpError, withHandler } from '../../../server/errors.js'
import { parseIdFromRequest } from '../../../server/orderHelpers.js'

export const PATCH = withHandler(async (req: Request) => {
  const user = authenticate(req)
  requireAdmin(user)

  const id = parseIdFromRequest(req)
  if (!Number.isInteger(id) || id <= 0) {
    throw new HttpError(400, 'Неверный id')
  }

  let body: { name?: unknown; sort?: unknown; isHidden?: unknown }
  try {
    body = (await req.json()) as typeof body
  } catch {
    throw new HttpError(400, 'Неверные данные')
  }

  const existing = await sql`select id from categories where id = ${id}`
  if (!existing[0]) {
    throw new HttpError(404, 'Категория не найдена')
  }

  if (body.name !== undefined) {
    const name = typeof body.name === 'string' ? body.name.trim() : ''
    if (!name) throw new HttpError(400, 'Укажите название категории')
    await sql`update categories set name = ${name} where id = ${id}`
  }
  if (body.sort !== undefined) {
    const sort = Number(body.sort)
    if (!Number.isInteger(sort)) throw new HttpError(400, 'Неверный sort')
    await sql`update categories set sort = ${sort} where id = ${id}`
  }
  if (body.isHidden !== undefined) {
    if (typeof body.isHidden !== 'boolean') {
      throw new HttpError(400, 'Неверные данные')
    }
    await sql`update categories set is_hidden = ${body.isHidden} where id = ${id}`
  }

  const rows = await sql`
    select id, name, sort, is_hidden as "isHidden"
    from categories
    where id = ${id}
  `
  return Response.json({ category: rows[0] })
})
