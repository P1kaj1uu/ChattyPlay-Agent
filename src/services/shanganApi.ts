import { Hono } from 'hono'

// 仅代理题库公开读取接口，学习记录、登录凭据留在本站。
const routes =
  /^\/(modules|practice-categories|practice-set-facets|practice-sets(?:\/[\w-]+)?|questions\/random|assets\/[\w-]+)$/
const filters = ['module', 'category', 'year', 'region', 'search', 'seed', 'offset', 'limit', 'fromYear']

export function createShanganRoutes(fetcher: typeof fetch = fetch) {
  const app = new Hono()
  app.get('/*', async (c) => {
    const url = new URL(c.req.url)
    const path = url.pathname.replace(/^\/api\/shangan(?=\/)/, '')
    if (!routes.test(path)) return c.json({ error: 'NOT_FOUND' }, 404)

    const image = path.startsWith('/assets/')
    try {
      const origin = process.env.SHANGAN_SOURCE_URL?.trim() || ''
      const target = new URL('/api/v1' + path, origin)
      if (!['https:', 'http:'].includes(target.protocol)) return c.json({ error: 'INVALID_SOURCE' }, 500)
      for (const key of filters) {
        const value = url.searchParams.get(key)
        if (value) target.searchParams.set(key, value)
      }
      const response = await fetcher(target, {
        headers: { Accept: image ? 'image/*' : 'application/json' },
        redirect: 'error',
        signal: AbortSignal.timeout(20000)
      })
      const type = response.headers.get('content-type') || ''
      const valid = image
        ? /^image\/(png|jpeg|webp|gif|avif)\b/i.test(type)
        : /^application\/json\b/i.test(type)
      if (!response.ok || !valid) {
        await response.body?.cancel()
        return c.json({ error: 'SOURCE_UNAVAILABLE' }, response.status === 404 ? 404 : 502)
      }
      return new Response(response.body, {
        headers: {
          'Content-Type': type,
          'X-Content-Type-Options': 'nosniff',
          'Cache-Control': image ? 'public, max-age=86400' : 'no-store'
        }
      })
    } catch (error) {
      const timeout = error instanceof Error && error.name === 'TimeoutError'
      return c.json({ error: timeout ? 'SOURCE_TIMEOUT' : 'SOURCE_UNAVAILABLE' }, timeout ? 504 : 502)
    }
  })
  return app
}
