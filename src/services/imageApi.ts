import { Hono } from 'hono'
import { bodyLimit } from 'hono/body-limit'
export const imageSizes = ['1024x1024', '768x1344', '864x1152', '1344x768', '1152x864', '1440x720', '720x1440']
export function createImageRoutes(fetcher: typeof fetch = fetch) {
  const app = new Hono()
  app.use('*', async (c, next) => { c.header('Cache-Control', 'no-store'); await next() })
  app.use('*', bodyLimit({ maxSize: 10000 }))
  app.post('/generate', async c => {
    const body = await c.req.json().catch(() => null)
    if (!body || typeof body.prompt !== 'string' || !body.prompt.trim() || body.prompt.length > 1024 || !imageSizes.includes(body.size)) return c.json({ error: 'INVALID_INPUT' }, 400)
    const key = (process.env.VITE_AI_IMAGE_VIDEO_API_KEY || '')?.trim()
    if (!key) return c.json({ error: 'MISSING_API_KEY' }, 503)
    try {
      const response = await fetcher(process.env.VITE_AI_IMAGE_BASE_URL?.trim() || 'https://open.bigmodel.cn/api/paas/v4/images/generations', {
        method: 'POST', headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ model: 'cogview-3-flash', prompt: body.prompt.trim(), size: body.size }),
        signal: AbortSignal.any([c.req.raw.signal, AbortSignal.timeout(50000)]), redirect: 'error'
      })
      if ([401, 403].includes(response.status)) return c.json({ error: 'INVALID_API_KEY' }, 502)
      if (response.status === 429) return c.json({ error: 'RATE_LIMIT' }, 502)
      if (!response.ok) return c.json({ error: 'PROVIDER_ERROR' }, 502)
      const data = await response.json()
      if (data?.error) return c.json({ error: 'PROVIDER_ERROR' }, 502)
      let url: URL
      try { url = new URL(data?.data?.[0]?.url) } catch { return c.json({ error: 'INVALID_RESPONSE' }, 502) }
      if (url.protocol !== 'https:' || url.username || url.password) return c.json({ error: 'INVALID_RESPONSE' }, 502)
      return c.json({ url: url.href })
    } catch { return c.json({ error: 'PROVIDER_ERROR' }, 502) }
  })
  return app
}
