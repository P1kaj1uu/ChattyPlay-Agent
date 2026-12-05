import { Hono } from 'hono'

const validId = (id: unknown): id is string => typeof id === 'string' && /^[\w-]{1,200}$/.test(id)

export function createDramaRoutes(fetcher: typeof fetch = fetch) {
  const app = new Hono()
  app.use('*', async (c, next) => { c.header('Cache-Control', 'no-store'); await next() })
  async function upstream(path: string, signal: AbortSignal, body?: unknown) {
    const key = (process.env.VITE_AI_IMAGE_VIDEO_API_KEY || '')?.trim()
    if (!key) throw new Error('MISSING_API_KEY')
    const response = await fetcher(`${(process.env.VITE_AI_VIDEO_BASE_URL?.trim() || 'https://open.bigmodel.cn/api/paas/v4').replace(/\/+$/, '')}${path}`, {
      method: body ? 'POST' : 'GET',
      headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
      ...(body ? { body: JSON.stringify(body) } : {}),
      signal: AbortSignal.any([signal, AbortSignal.timeout(30000)]), redirect: 'error'
    })
    if (response.status === 401 || response.status === 403) throw new Error('INVALID_API_KEY')
    if (response.status === 429) throw new Error('PROVIDER_LIMIT')
    const data = await response.json().catch(() => { throw new Error('INVALID_MEDIA_RESPONSE') })
    if (!response.ok || !data || data.error) throw new Error('PROVIDER_ERROR')
    return data
  }
  app.onError((error, c) => {
    const allowed = ['MISSING_API_KEY', 'INVALID_API_KEY', 'PROVIDER_LIMIT', 'PROVIDER_ERROR', 'INVALID_MEDIA_RESPONSE', 'GENERATION_FAILED']
    const code = allowed.includes(error.message) ? error.message : 'PROVIDER_ERROR'
    return c.json({ error: code }, code === 'MISSING_API_KEY' ? 503 : 502)
  })
  app.post('/generate', async c => {
    const body = await c.req.json().catch(() => null)
    if (!body || typeof body.prompt !== 'string' || body.prompt.trim().length < 4 || body.prompt.length > 512) return c.json({ error: 'INVALID_INPUT' }, 400)
    if (!(process.env.VITE_AI_IMAGE_VIDEO_API_KEY || '')?.trim()) return c.json({ error: 'MISSING_API_KEY' }, 503)
    // Pin the free model. Do not inherit paid-model audio or size parameters.
    const data = await upstream('/videos/generations', c.req.raw.signal, { model: 'cogvideox-flash', prompt: body.prompt.trim() })
    if (!validId(data.id)) throw new Error('INVALID_MEDIA_RESPONSE')
    return c.json({ id: data.id, status: 'PROCESSING' }, 202)
  })
  app.get('/tasks/:id', async c => {
    const id = c.req.param('id')
    if (!validId(id)) return c.json({ error: 'INVALID_INPUT' }, 400)
    const data = await upstream(`/async-result/${encodeURIComponent(id)}`, c.req.raw.signal)
    if (data.task_status === 'FAIL') throw new Error('GENERATION_FAILED')
    if (data.task_status === 'SUCCESS') {
      const value = data.video_result?.[0]?.url
      let url: URL
      try { url = new URL(value) } catch { throw new Error('INVALID_MEDIA_RESPONSE') }
      if (url.protocol !== 'https:' || url.username || url.password) throw new Error('INVALID_MEDIA_RESPONSE')
      return c.json({ id, status: 'SUCCESS', url: url.href })
    }
    if (!['PROCESSING', 'PENDING'].includes(data.task_status)) throw new Error('INVALID_MEDIA_RESPONSE')
    return c.json({ id, status: 'PROCESSING' })
  })
  return app
}
