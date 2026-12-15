export class HttpError extends Error {
  status: number

  constructor(status: number, message: string) {
    super(message)
    this.status = status
    this.name = 'HttpError'
  }
}

export function jsonError(status: number, error: string): Response {
  return Response.json({ error }, { status })
}

export function withHandler(
  handler: (req: Request) => Promise<Response>,
): (req: Request) => Promise<Response> {
  return async (req: Request) => {
    try {
      return await handler(req)
    } catch (err) {
      if (err instanceof HttpError) {
        return jsonError(err.status, err.message)
      }
      console.error(err)
      return jsonError(500, 'Что-то пошло не так')
    }
  }
}
