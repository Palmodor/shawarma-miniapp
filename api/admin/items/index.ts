import { authenticate, requireAdmin } from '../../../server/auth.js'
import { sql } from '../../../server/db.js'
import { HttpError, withHandler } from '../../../server/errors.js'

export const POST = withHandler(async (req: Request) => {
  const user = authenticate(req)
  requireAdmin(user)

  let body: {
    categoryId?: unknown
    name?: unknown
    description?: unknown
    photoUrl?: unknown
    price?: unknown
    isAvailable?: unknown
    sort?: unknown
  }
  try {
    body = (await req.json()) as typeof body
  } catch {
    throw new HttpError(400, 'Неверные данные')
  }

  const categoryId = Number(body.categoryId)
  if (!Number.isInteger(categoryId) || categoryId <= 0) {
    throw new HttpError(400, 'Неверная категория')
  }
  const cat = await sql`select id from categories where id = ${categoryId}`
  if (!cat[0]) {
    throw new HttpError(400, 'Категория не найдена')
  }

  const name = typeof body.name === 'string' ? body.name.trim() : ''
  if (!name) throw new HttpError(400, 'Укажите название')

  const description =
    typeof body.description === 'string' ? body.description.trim() : ''
  const photoUrl =
    typeof body.photoUrl === 'string' ? body.photoUrl.trim() : ''
  if (photoUrl && !photoUrl.startsWith('https://')) {
    throw new HttpError(400, 'photoUrl должен быть https://')
  }

  const price = Number(body.price)
  if (!Number.isInteger(price) || price < 0) {
    throw new HttpError(400, 'Неверная цена')
  }

  const isAvailable =
    body.isAvailable === undefined ? true : Boolean(body.isAvailable)
  const sort = body.sort === undefined ? 0 : Number(body.sort)
  if (!Number.isInteger(sort)) {
    throw new HttpError(400, 'Неверный sort')
  }

  const rows = await sql`
    insert into menu_items (
      category_id, name, description, photo_url, price, is_available, sort
    )
    values (
      ${categoryId}, ${name}, ${description}, ${photoUrl}, ${price}, ${isAvailable}, ${sort}
    )
    returning
      id,
      category_id as "categoryId",
      name,
      description,
      photo_url as "photoUrl",
      price,
      is_available as "isAvailable",
      is_hidden as "isHidden",
      sort
  `
  return Response.json({ item: rows[0] }, { status: 201 })
})
