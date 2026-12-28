import type { HttpBindings } from '@hono/node-server'
import { resolve } from 'node:path'
import { Hono } from 'hono'
import { loadLocalBank } from './shanganLocal.js'

export function createShanganRoutes() {
  const app = new Hono()
  const root = resolve('data/xingcezhenti')
  let local: ReturnType<typeof loadLocalBank> | undefined

  app.get('/*', async (c) => {
    const url = new URL(c.req.url)
    const path = url.pathname.replace(/^\/api\/shangan/, '')
    if (
      !/^\/(modules|practice-categories|practice-set-facets|practice-sets(?:\/[\w-]+)?|questions\/random|assets\/xc-[\w-]+)$/.test(
        path
      )
    ) {
      return c.json({ error: 'NOT_FOUND' }, 404)
    }

    // 个人题库仅允许本机回环请求读取。
    const address = (c.env as HttpBindings | undefined)?.incoming?.socket?.remoteAddress
    if (process.env.VERCEL || !address || !['127.0.0.1', '::1', '::ffff:127.0.0.1'].includes(address)) {
      return c.json({ error: 'LOCAL_ONLY' }, 403)
    }

    try {
      // 并发请求共享加载任务，加载失败后允许重试。
      local ??= loadLocalBank(root).catch((error) => {
        local = undefined
        throw error
      })
      const read = await local
      return await read(path, url.searchParams)
    } catch (error) {
      console.error('读取本机题库失败', error)
      return c.json({ error: 'SOURCE_UNAVAILABLE' }, 503)
    }
  })
  return app
}
