import { authenticate, requireAdmin } from '../server/auth.js'
import { sql } from '../server/db.js'
import { withHandler } from '../server/errors.js'

export const GET = withHandler(async (req: Request) => {
  const user = authenticate(req)
  const url = new URL(req.url)
  const all = url.searchParams.get('all') === '1'
  if (all) requireAdmin(user)

  const categories = all
    ? await sql`
        select id, name, sort, is_hidden as "isHidden"
        from categories
        order by sort, id
      `
    : await sql`
        select id, name, sort, is_hidden as "isHidden"
        from categories
        where is_hidden = false
        order by sort, id
      `

  const items = all
    ? await sql`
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
        order by sort, id
      `
    : await sql`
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
        where is_hidden = false
        order by sort, id
      `

  return Response.json({ categories, items })
})
