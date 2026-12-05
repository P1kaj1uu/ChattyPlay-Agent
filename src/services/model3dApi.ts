import { Hono } from 'hono'
import { bodyLimit } from 'hono/body-limit'
const validId = (id: unknown): id is string => typeof id === 'string' && /^[\w-]{1,200}$/.test(id)
export function createModel3dRoutes(fetcher: typeof fetch = fetch) {
  const app = new Hono()
  app.use('*', async (c, next) => { c.header('Cache-Control', 'no-store'); await next() })
  app.use('*', bodyLimit({ maxSize: 3 * 1024 * 1024, onError: c => c.json({ error: 'INVALID_IMAGE' }, 413) }))
  async function call(path: string, signal: AbortSignal, body?: unknown) {
    const key = (process.env.VITE_AI_3D_API_KEY || '')?.trim()
    if (!key) throw new Error('MISSING_API_KEY')
    const response = await fetcher((process.env.VITE_AI_3D_BASE_URL?.trim() || '').replace(/\/+$/, '') + path, {
      method: body ? 'POST' : 'GET', headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
      ...(body ? { body: JSON.stringify(body) } : {}), signal: AbortSignal.any([signal, AbortSignal.timeout(30000)]), redirect: 'error'
    })
    if ([401, 403].includes(response.status)) throw new Error('INVALID_API_KEY')
    if (response.status === 429) throw new Error('RATE_LIMIT')
    if (response.status === 404) throw new Error('TASK_NOT_FOUND')
    if (!response.ok) throw new Error('PROVIDER_ERROR')
    const data = await response.json()
    if (!data || data.error) throw new Error('PROVIDER_ERROR')
    return data
  }
  app.onError((error, c) => {
    const allowed = ['MISSING_API_KEY', 'INVALID_API_KEY', 'RATE_LIMIT', 'TASK_NOT_FOUND', 'PROVIDER_ERROR', 'INVALID_RESPONSE', 'GENERATION_FAILED']
    return c.json({ error: allowed.includes(error.message) ? error.message : 'PROVIDER_ERROR' }, error.message === 'MISSING_API_KEY' ? 503 : 502)
  })
  app.post('/generate', async c => {
    const body = await c.req.json().catch(() => null)
    if (!body || !['glb', 'obj', 'usd', 'usdz'].includes(body.format) || !['low', 'medium', 'high'].includes(body.detail)) return c.json({ error: 'INVALID_INPUT' }, 400)
    const image = body.image
    if (typeof image !== 'string' || image.length > 2800000 || !/^data:image\/(?:png|jpeg|webp);base64,[A-Za-z0-9+/]+={0,2}$/.test(image)) return c.json({ error: 'INVALID_IMAGE' }, 400)
    if (!(process.env.VITE_AI_3D_API_KEY || '')?.trim()) return c.json({ error: 'MISSING_API_KEY' }, 503)
    const data = await call('', c.req.raw.signal, {
      model: 'doubao-seed3d-2-0-260328',
      content: [{ type: 'image_url', image_url: { url: image } }],
      file_format: body.format, subdivision_level: body.detail
    })
    if (!validId(data.id)) throw new Error('INVALID_RESPONSE')
    return c.json({ id: data.id, status: 'queued' }, 202)
  })
  app.get('/tasks/:id', async c => {
    const id = c.req.param('id')
    if (!validId(id)) return c.json({ error: 'INVALID_INPUT' }, 400)
    const data = await call('/' + encodeURIComponent(id), c.req.raw.signal)
    if (['failed', 'cancelled'].includes(data.status)) throw new Error('GENERATION_FAILED')
    if (data.status === 'succeeded') {
      let url: URL
      try { url = new URL(data.content?.file_url) } catch { throw new Error('INVALID_RESPONSE') }
      if (url.protocol !== 'https:' || url.username || url.password) throw new Error('INVALID_RESPONSE')
      return c.json({ id, status: data.status, url: url.href })
    }
    if (!['queued', 'running'].includes(data.status)) throw new Error('INVALID_RESPONSE')
    return c.json({ id, status: data.status })
  })
  return app
}
