import { authenticate } from '../server/auth.js'
import { withHandler } from '../server/errors.js'

export const GET = withHandler(async (req: Request) => {
  const user = authenticate(req)
  return Response.json({
    user: {
      id: user.id,
      firstName: user.firstName,
      isAdmin: user.isAdmin,
    },
  })
})
