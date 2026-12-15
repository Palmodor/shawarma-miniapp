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

  let body: {
    categoryId?: unknown
    name?: unknown
    description?: unknown
    photoUrl?: unknown
    price?: unknown
    isAvailable?: unknown
    isHidden?: unknown
    sort?: unknown
  }
  try {
    body = (await req.json()) as typeof body
  } catch {
    throw new HttpError(400, 'Неверные данные')
  }

  const existing = await sql`select id from menu_items where id = ${id}`
  if (!existing[0]) {
    throw new HttpError(404, 'Блюдо не найдено')
  }

  if (body.categoryId !== undefined) {
    const categoryId = Number(body.categoryId)
    if (!Number.isInteger(categoryId) || categoryId <= 0) {
      throw new HttpError(400, 'Неверная категория')
    }
    const cat = await sql`select id from categories where id = ${categoryId}`
    if (!cat[0]) throw new HttpError(400, 'Категория не найдена')
    await sql`update menu_items set category_id = ${categoryId} where id = ${id}`
  }
  if (body.name !== undefined) {
    const name = typeof body.name === 'string' ? body.name.trim() : ''
    if (!name) throw new HttpError(400, 'Укажите название')
    await sql`update menu_items set name = ${name} where id = ${id}`
  }
  if (body.description !== undefined) {
    const description =
      typeof body.description === 'string' ? body.description.trim() : ''
    await sql`update menu_items set description = ${description} where id = ${id}`
  }
  if (body.photoUrl !== undefined) {
    const photoUrl =
      typeof body.photoUrl === 'string' ? body.photoUrl.trim() : ''
    if (photoUrl && !photoUrl.startsWith('https://')) {
      throw new HttpError(400, 'photoUrl должен быть https://')
    }
    await sql`update menu_items set photo_url = ${photoUrl} where id = ${id}`
  }
  if (body.price !== undefined) {
    const price = Number(body.price)
    if (!Number.isInteger(price) || price < 0) {
      throw new HttpError(400, 'Неверная цена')
    }
    await sql`update menu_items set price = ${price} where id = ${id}`
  }
  if (body.isAvailable !== undefined) {
    if (typeof body.isAvailable !== 'boolean') {
      throw new HttpError(400, 'Неверные данные')
    }
    await sql`update menu_items set is_available = ${body.isAvailable} where id = ${id}`
  }
  if (body.isHidden !== undefined) {
    if (typeof body.isHidden !== 'boolean') {
      throw new HttpError(400, 'Неверные данные')
    }
    await sql`update menu_items set is_hidden = ${body.isHidden} where id = ${id}`
  }
  if (body.sort !== undefined) {
    const sort = Number(body.sort)
    if (!Number.isInteger(sort)) throw new HttpError(400, 'Неверный sort')
    await sql`update menu_items set sort = ${sort} where id = ${id}`
  }

  const rows = await sql`
    select
      id,
      category_id as "categoryId",
      name,
      description,
      photo_url as "photoUrl",
      price,
      is_available as "isAvailable",
      is_hidden as "isHidden",
      sort
    from menu_items
    where id = ${id}
  `
  return Response.json({ item: rows[0] })
})
