import { Hono } from 'hono'
import { HTTPException } from 'hono/http-exception'

const paymentLabels = new Map([
  ['crypto', '加密货币'],
  ['onramp', 'Visa / Mastercard'],
  ['onramp-google', 'Google Pay'],
  ['onramp-apple', 'Apple Pay'],
  ['onramp-paypal', 'PayPal（美国 / 英国 / 欧盟）'],
  ['alipay', '支付宝'],
  ['wxpay', '微信支付']
])

interface Sku {
  id: string
  status?: string
  name: string
  desc?: string
  pricing?: { price?: number }
  priceDesc?: { price?: string }
  stock?: number
  auto_delivery?: boolean
}

interface Project {
  id: string
  cover?: string
  link?: string
  skus?: Sku[]
}

export function createPayRoutes(request: typeof fetch = fetch) {
  const app = new Hono()
  const projectId = () => process.env.IDATARIVER_PROJECT_ID?.trim() || '69f0d53d5bf6c3d12b2ac659'

  async function merchant<T>(path: string, body?: object): Promise<T> {
    const secret = process.env.IDATARIVER_SECRET?.trim()
    if (!secret) throw new HTTPException(503, { message: '商品服务未配置商户密钥' })
    const response = await request('https://open.idatariver.com/mapi/' + path, {
      method: body ? 'POST' : 'GET',
      headers: {
        Authorization: 'Bearer ' + secret,
        'X-Idr-Locale': 'zh-cn',
        ...(body && { 'Content-Type': 'application/json' })
      },
      body: body && JSON.stringify(body),
      signal: AbortSignal.timeout(15000),
      redirect: 'error'
    })
    const data = await response.json().catch(() => null)
    if ([401, 403].includes(response.status) || data?.code === 1004) {
      throw new HTTPException(502, { message: '商户鉴权失败，请检查密钥和接口权限' })
    }
    if (!response.ok || data?.code !== 0 || !data.result) {
      const code = Number.isInteger(data?.code) ? data.code : 'HTTP ' + response.status
      const stage = path.startsWith('order/info') ? '查询支付方式' :
        path === 'order/add' ? '创建订单' : path === 'order/pay' ? '获取支付链接' : '获取商品'
      throw new HTTPException(502, { message: `${stage}失败（iDataRiver ${code}）` })
    }
    return data.result
  }

  app.onError((err, c) => {
    if (err instanceof HTTPException) return c.json({ error: err.message }, err.status)
    return c.json({ error: '商品服务暂时不可用，请稍后重试' }, 502)
  })

  app.get('/products', async (c) => {
    const { projects } = await merchant<{ projects: Project[] }>('merchant/info')
    const project = projects.find((item) => item.id === projectId())
    if (!project) return c.json({ error: '未找到已上架的项目，请检查项目 ID 和上架状态' }, 404)
    const products = (project.skus ?? [])
      .filter((sku) => !sku.status || sku.status === 'ONLINE')
      .map((sku) => ({
        id: sku.id,
        name: sku.name,
        desc: sku.desc,
        price: sku.pricing?.price,
        priceLabel: sku.priceDesc?.price,
        stock: sku.stock,
        autoDelivery: sku.auto_delivery,
        cover: project.cover,
        link: project.link
      }))
    return c.json({ products })
  })

  app.post('/checkout', async (c) => {
    const input = await c.req.json().catch(() => null)
    const { skuId, quantity, contactInfo, coupon = '' } = input ?? {}
    if (typeof skuId !== 'string' || !skuId || !Number.isSafeInteger(quantity) || quantity < 1 ||
        typeof coupon !== 'string' || typeof contactInfo !== 'string' ||
        contactInfo.trim().length < 5 || contactInfo.trim().length > 100) {
      return c.json({ error: '请检查商品、购买数量和联系方式（5 至 100 个字符）' }, 400)
    }
    const { orderId } = await merchant<{ orderId: string }>('order/add', {
      projectId: projectId(), skuId, orderInfo: { quantity, contactInfo: contactInfo.trim(), coupon }
    })
    if (!orderId) throw new Error('Missing order ID')
    return c.json({ orderId })
  })

  app.post('/payment', async (c) => {
    const input = await c.req.json().catch(() => null)
    const { orderId, method = '' } = input ?? {}
    if (typeof orderId !== 'string' || !orderId || orderId.length > 128 || typeof method !== 'string') {
      return c.json({ error: '订单号或支付方式无效' }, 400)
    }
    const order = await merchant<{
      project?: { id: string }
      status: string
      price: number
      mPayments?: { method: string; name?: string; enabled: boolean }[]
    }>('order/info?id=' + encodeURIComponent(orderId))
    if (order.project?.id !== projectId()) return c.json({ error: '订单不属于当前项目' }, 404)
    if (order.status === 'DONE') return c.json({ paid: true })
    if (order.status !== 'NEW') return c.json({ error: '该订单已失效，请重新下单' }, 409)

    // 与 iDataRiver 独立站一致，积分余额只能在平台内支付。
    const methods = (order.mPayments ?? [])
      .filter((item) => item.enabled && item.method && item.method !== 'credits')
      .map(({ method, name }) => ({ method, name: paymentLabels.get(method) ?? (name || method) }))
    if (!methods.length) {
      return c.json({ error: '该订单暂无可用的支付方式，请稍后刷新或联系商户。无需重复下单。', methods }, 409)
    }
    if (!method) return c.json({ methods })
    if (!methods.some((item) => item.method === method)) {
      return c.json({ error: '该支付方式已不可用，请重新选择', methods }, 409)
    }

    const result = await merchant<{ payUrl?: string }>('order/pay', { id: orderId, method })
    if (!result.payUrl && order.price === 0) return c.json({ paid: true })
    if (!result.payUrl || new URL(result.payUrl).protocol !== 'https:') {
      return c.json({ error: '支付链接无效，请稍后重试' }, 502)
    }
    return c.json({ payUrl: result.payUrl })
  })

  return app
}
