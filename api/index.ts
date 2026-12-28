import { createPayRoutes } from '../src/services/payApi.js'
import { createShanganRoutes } from '../src/services/shanganApi.js'
import { getRequestListener } from '@hono/node-server'
import ssh2 from '../src/components/terminal/server/vendor/ssh2.cjs'
import { createSshServer } from '../src/components/terminal/server/sshServer.js'
import { sshSigningSecret } from '../src/components/terminal/server/sshSecurity.js'
import { resolveSshTarget } from '../src/components/terminal/server/sshTarget.js'
import { createTerminalRoutes } from '../src/services/terminalApi.js'
import { createFortuneRoutes } from '../src/services/fortuneApi.js'
import { createDramaRoutes } from '../src/services/dramaApi.js'
import { createImageRoutes } from '../src/services/imageApi.js'
import { createModel3dRoutes } from '../src/services/model3dApi.js'
import { createCartoonRoutes } from '../src/services/cartoonApi.js'
import { Hono } from 'hono'
import { cors } from 'hono/cors'
import CryptoJS from 'crypto-js'
import { createConcertRoutes } from '../src/services/concertApi.js'

const app = new Hono()
const videoParseBaseURL = (process.env.VIDEO_PARSE_API_BASE_URL || '').replace(/\/+$/, '')

// 跨域资源共享（CORS）
app.use('/*', cors())
app.route(
  '/api/terminal',
  createTerminalRoutes({ connect: (socket, origin) => sshEndpoint.connect(socket, origin) })
)
app.get('/api/terminal-ssh', (c) => c.json({ error: 'WebSocket upgrade required' }, 426))
app.route('/api/pay', createPayRoutes())
app.route('/api/shangan', createShanganRoutes())
app.route('/api/drama', createDramaRoutes())
app.route('/api/images', createImageRoutes())
app.route('/api/model3d', createModel3dRoutes())
app.route('/api/fortune', createFortuneRoutes())
app.route('/api/concert', createConcertRoutes())
app.route('/api/bcomic', createCartoonRoutes())

// 漫画 API 使用服务端环境变量，保留前端同源请求地址。
app.get('/api/bcomic/*', async (c) => {
  let target: URL
  try {
    target = new URL(process.env.BCOMIC_API_BASE_URL || '')
    if (!['http:', 'https:'].includes(target.protocol)) throw new Error('Invalid protocol')
  } catch {
    return c.json({ code: -1, msg: '请配置有效的 BCOMIC_API_BASE_URL', data: null }, 503)
  }
  target.pathname = c.req.path.replace(/^\/api\/bcomic/, '/bcomic')
  target.search = new URL(c.req.url).search
  target.hash = ''

  try {
    const response = await fetch(target, {
      headers: {
        'User-Agent':
          'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
        Accept: 'application/json, text/plain, */*',
        'Accept-Language': 'zh-CN,zh;q=0.9,en;q=0.8'
      },
      signal: AbortSignal.timeout(30000)
    })
    if (!response.ok) {
      console.error(`[Bcomic upstream] ${c.req.path}: HTTP ${response.status}`)
    }
    return new Response(response.body, {
      status: response.status,
      headers: {
        'Content-Type': response.headers.get('Content-Type') || 'application/json',
        'Cache-Control': 'no-store'
      }
    })
  } catch {
    return c.json({ code: -1, msg: '漫画接口请求失败', data: null }, 502)
  }
})

// ============ 认证相关常量 ============

const JWT_SECRET = process.env.JWT_SECRET || 'chattyplay-jwt-secret-2024'
const PASSWORD_SECRET = 'chattyplay-secret-key-2024'
const TOKEN_EXPIRY = 7 * 24 * 60 * 60 * 1000 // 7天

// Redis 配置
const REDIS_REST_URL = process.env.UPSTASH_REDIS_REST_URL
const REDIS_REST_TOKEN = process.env.UPSTASH_REDIS_REST_TOKEN

// 用户计数器 key
const USER_COUNTER_KEY = 'user:id_counter'
// 用户 Hash key prefix
const USER_HASH_PREFIX = 'user:'
// 用户名索引 key
const USERNAME_INDEX_KEY = 'user:username_index'

// ============ Redis HTTP API 调用函数 ============

interface RedisResult {
  result?: any
  error?: string
}

async function redisCommand(command: string[]): Promise<RedisResult> {
  if (!REDIS_REST_URL || !REDIS_REST_TOKEN) {
    return { error: 'Redis 未配置' }
  }

  try {
    const response = await fetch(`${REDIS_REST_URL}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${REDIS_REST_TOKEN}`
      },
      body: JSON.stringify(command)
    })

    if (!response.ok) {
      return { error: `Redis 请求失败: ${response.status}` }
    }

    const data = await response.json()
    return { result: data.result }
  } catch (error) {
    return { error: `Redis 连接错误: ${error instanceof Error ? error.message : '未知错误'}` }
  }
}

// Redis 操作函数
async function getNextUserId(): Promise<number | null> {
  const { result, error } = await redisCommand(['INCR', USER_COUNTER_KEY])
  if (error || result === null) return null
  return result as number
}

async function getUserById(id: number): Promise<User | null> {
  const { result, error } = await redisCommand(['HGETALL', `${USER_HASH_PREFIX}${id}`])
  if (error || !result || result.length === 0) return null

  // HGETALL 返回 [key1, val1, key2, val2, ...] 格式
  const user: any = {}
  for (let i = 0; i < result.length; i += 2) {
    user[result[i]] = result[i + 1]
  }
  user.id = Number(user.id)
  return user as User
}

async function getUserByUsername(username: string): Promise<User | null> {
  // 从用户名索引获取用户 ID
  const { result: userId, error } = await redisCommand(['HGET', USERNAME_INDEX_KEY, username])
  if (error || !userId) return null
  return getUserById(Number(userId))
}

async function getUserByEmail(email: string): Promise<User | null> {
  // 扫描查找邮箱匹配的用户（较慢但可行）
  const { result: keys, error } = await redisCommand(['KEYS', `${USER_HASH_PREFIX}*`])
  if (error || !keys || keys.length === 0) return null

  for (const key of keys) {
    const { result: emailVal, error: emailError } = await redisCommand(['HGET', key, 'email'])
    if (!emailError && emailVal === email) {
      return getUserById(Number(key.replace(USER_HASH_PREFIX, '')))
    }
  }
  return null
}

async function createUser(user: User): Promise<void> {
  const { error } = await redisCommand([
    'HMSET',
    `${USER_HASH_PREFIX}${user.id}`,
    'id',
    String(user.id),
    'username',
    user.username,
    'password',
    user.password,
    'email',
    user.email || '',
    'created_at',
    user.created_at
  ])
  if (error) throw new Error(error)

  // 保存用户名索引
  await redisCommand(['HSET', USERNAME_INDEX_KEY, user.username, String(user.id)])
}

async function updateUserField(id: number, field: string, value: string): Promise<void> {
  await redisCommand(['HSET', `${USER_HASH_PREFIX}${id}`, field, value])
}

// ============ 数据类型定义 ============

interface User {
  id: number
  username: string
  password: string
  email?: string
  avatar?: string
  created_at: string
  last_login?: string
}

interface UserWithoutPassword {
  id: number
  username: string
  email?: string
  avatar?: string
  created_at: string
  last_login?: string
}

// ============ 密码工具函数 ============

function hashPassword(password: string): string {
  return CryptoJS.SHA256(password + PASSWORD_SECRET).toString()
}

function verifyPassword(password: string, hashedPassword: string): boolean {
  const hashed = hashPassword(password)
  return hashed === hashedPassword
}

// ============ JWT Token 函数 ============

function generateToken(payload: { userId: number; username: string }): string {
  const tokenPayload = {
    ...payload,
    exp: Date.now() + TOKEN_EXPIRY
  }

  const header = {
    alg: 'HS256',
    typ: 'JWT'
  }

  const encodedHeader = base64UrlEncode(JSON.stringify(header))
  const encodedPayload = base64UrlEncode(JSON.stringify(tokenPayload))
  const signature = CryptoJS.HmacSHA256(`${encodedHeader}.${encodedPayload}`, JWT_SECRET).toString()
  const encodedSignature = base64UrlEncode(signature)

  return `${encodedHeader}.${encodedPayload}.${encodedSignature}`
}

function verifyToken(token: string): { userId: number; username: string } | null {
  try {
    const [encodedHeader, encodedPayload, encodedSignature] = token.split('.')

    if (!encodedHeader || !encodedPayload || !encodedSignature) {
      return null
    }

    const signature = CryptoJS.HmacSHA256(`${encodedHeader}.${encodedPayload}`, JWT_SECRET).toString()
    const encodedSignatureCheck = base64UrlEncode(signature)

    if (encodedSignature !== encodedSignatureCheck) {
      return null
    }

    const payload = JSON.parse(base64UrlDecode(encodedPayload)) as {
      userId: number
      username: string
      exp?: number
    }

    if (payload.exp && payload.exp < Date.now()) {
      return null
    }

    return payload
  } catch (error) {
    console.error('Token verification failed:', error)
    return null
  }
}

function base64UrlEncode(str: string): string {
  return CryptoJS.enc.Base64.stringify(CryptoJS.enc.Utf8.parse(str))
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=/g, '')
}

function base64UrlDecode(str: string): string {
  let base64 = str.replace(/-/g, '+').replace(/_/g, '/')
  while (base64.length % 4) {
    base64 += '='
  }
  return CryptoJS.enc.Base64.parse(base64).toString(CryptoJS.enc.Utf8)
}

// ============ 认证路由 ============

/**
 * 用户注册
 * POST /api/auth/register
 */
app.post('/api/auth/register', async (c) => {
  try {
    const body = await c.req.json()
    const { username, password, email } = body

    if (!username || !password) {
      return c.json(
        {
          success: false,
          message: '用户名和密码不能为空'
        },
        400
      )
    }

    if (username.length < 3 || username.length > 20) {
      return c.json(
        {
          success: false,
          message: '用户名长度必须在3-20个字符之间'
        },
        400
      )
    }

    if (password.length < 6 || password.length > 20) {
      return c.json(
        {
          success: false,
          message: '密码长度必须在6-20个字符之间'
        },
        400
      )
    }

    if (email) {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
      if (!emailRegex.test(email)) {
        return c.json(
          {
            success: false,
            message: '邮箱格式不正确'
          },
          400
        )
      }
    }

    // 检查用户名是否已存在
    const existingUser = await getUserByUsername(username)
    if (existingUser) {
      return c.json(
        {
          success: false,
          message: '用户名已存在'
        },
        400
      )
    }

    // 检查邮箱是否已存在
    if (email) {
      const existingEmail = await getUserByEmail(email)
      if (existingEmail) {
        return c.json(
          {
            success: false,
            message: '邮箱已被注册'
          },
          400
        )
      }
    }

    // 创建用户
    const userId = await getNextUserId()
    if (userId === null) {
      return c.json(
        {
          success: false,
          message: '用户服务暂不可用，请检查 Redis 配置'
        },
        500
      )
    }

    const hashedPassword = hashPassword(password)
    const createdAt = new Date().toISOString()

    const newUser: User = {
      id: userId,
      username,
      password: hashedPassword,
      email,
      created_at: createdAt
    }

    await createUser(newUser)

    // 生成 token
    const token = generateToken({
      userId: newUser.id,
      username: newUser.username
    })

    const userWithoutPassword: UserWithoutPassword = {
      id: newUser.id,
      username: newUser.username,
      email: newUser.email,
      created_at: newUser.created_at
    }

    return c.json({
      success: true,
      message: '注册成功',
      token,
      user: userWithoutPassword
    })
  } catch (error) {
    console.error('注册接口错误:', error)
    return c.json(
      {
        success: false,
        message: '服务器错误'
      },
      500
    )
  }
})

/**
 * 用户登录
 * POST /api/auth/login
 */
app.post('/api/auth/login', async (c) => {
  try {
    const body = await c.req.json()
    const { username, password } = body

    if (!username || !password) {
      return c.json(
        {
          success: false,
          message: '用户名和密码不能为空'
        },
        400
      )
    }

    // 查找用户
    const user = await getUserByUsername(username)
    if (!user) {
      return c.json(
        {
          success: false,
          message: '用户名或密码错误'
        },
        400
      )
    }

    // 验证密码
    const isPasswordValid = verifyPassword(password, user.password)
    if (!isPasswordValid) {
      return c.json(
        {
          success: false,
          message: '用户名或密码错误'
        },
        400
      )
    }

    // 更新最后登录时间
    const lastLogin = new Date().toISOString()
    await updateUserField(user.id, 'last_login', lastLogin)

    // 生成 token
    const token = generateToken({
      userId: user.id,
      username: user.username
    })

    const userWithoutPassword: UserWithoutPassword = {
      id: user.id,
      username: user.username,
      email: user.email,
      avatar: user.avatar,
      created_at: user.created_at,
      last_login: lastLogin
    }

    return c.json({
      success: true,
      message: '登录成功',
      token,
      user: userWithoutPassword
    })
  } catch (error) {
    console.error('登录接口错误:', error)
    return c.json(
      {
        success: false,
        message: '服务器错误'
      },
      500
    )
  }
})

/**
 * Google OAuth 登录
 * POST /api/auth/google
 * 用 Google access_token 验证身份，找到或自动创建本站用户，签发本站 JWT
 */
app.post('/api/auth/google', async (c) => {
  try {
    const body = await c.req.json()
    const { accessToken } = body

    if (!accessToken) {
      return c.json({ success: false, message: '缺少 access_token' }, 400)
    }

    // 用 access_token 调 Google userinfo 验证身份（access_token 无需 client_secret）
    const profileResponse = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
      headers: {
        Authorization: `Bearer ${accessToken}`,
        Accept: 'application/json'
      }
    })

    if (!profileResponse.ok) {
      return c.json({ success: false, message: 'Google 身份验证失败' }, 401)
    }

    const profile = await profileResponse.json()
    if (!profile || !profile.sub) {
      return c.json({ success: false, message: 'Google 身份验证失败' }, 401)
    }

    const email = profile.email || ''
    const avatar = profile.picture || ''
    let username = email ? email.split('@')[0] : `google_${profile.sub}`

    // 按邮箱查找已有用户，没有则自动创建
    let user = email ? await getUserByEmail(email) : null
    if (!user) {
      // 用户名冲突时追加后缀保证唯一
      const baseUsername = username
      let suffix = 0
      while (await getUserByUsername(username)) {
        suffix += 1
        username = `${baseUsername}_${suffix}`
      }

      const userId = await getNextUserId()
      if (userId === null) {
        return c.json({ success: false, message: '用户服务暂不可用，请检查 Redis 配置' }, 500)
      }

      const createdAt = new Date().toISOString()
      user = {
        id: userId,
        username,
        password: '',
        email,
        avatar,
        created_at: createdAt,
        last_login: createdAt
      }
      await createUser(user)
      if (avatar) await updateUserField(user.id, 'avatar', avatar)
    } else {
      await updateUserField(user.id, 'last_login', new Date().toISOString())
      if (avatar) await updateUserField(user.id, 'avatar', avatar)
    }

    const token = generateToken({ userId: user.id, username: user.username })

    return c.json({
      success: true,
      message: '登录成功',
      token,
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
        avatar: user.avatar,
        created_at: user.created_at,
        last_login: user.last_login
      }
    })
  } catch (error) {
    console.error('Google 登录接口错误:', error)
    return c.json({ success: false, message: '服务器错误' }, 500)
  }
})

/**
 * GitHub OAuth 登录
 * POST /api/auth/github
 * 用 GitHub 授权 code 换取 access_token，验证身份后签发本站 JWT
 */
app.post('/api/auth/github', async (c) => {
  try {
    const body = await c.req.json()
    const { code } = body

    if (!code) {
      return c.json({ success: false, message: '缺少 code' }, 400)
    }

    // client_id 复用现有的 VITE_GITHUB_CLIENT_ID（Vercel 平台环境变量中配置）
    // client_secret 从 GITHUB_CLIENT_SECRET 读取（可选，仅部署到 Vercel 平台时配置；未配置则 GitHub JWT 登录不可用）
    const clientId = process.env.VITE_GITHUB_CLIENT_ID
    const clientSecret = process.env.GITHUB_CLIENT_SECRET

    if (!clientId || !clientSecret) {
      return c.json(
        {
          success: false,
          message:
            'GitHub OAuth 未配置，请在 Vercel 环境变量中设置 VITE_GITHUB_CLIENT_ID 和 GITHUB_CLIENT_SECRET'
        },
        500
      )
    }

    // code 换取 access_token
    const tokenResponse = await fetch('https://github.com/login/oauth/access_token', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json'
      },
      body: JSON.stringify({
        client_id: clientId,
        client_secret: clientSecret,
        code
      })
    })

    const tokenData = await tokenResponse.json()
    if (!tokenData.access_token) {
      return c.json({ success: false, message: 'GitHub 授权失败，请重试' }, 401)
    }

    // 获取 GitHub 用户信息
    const userResponse = await fetch('https://api.github.com/user', {
      headers: {
        Authorization: `Bearer ${tokenData.access_token}`,
        Accept: 'application/vnd.github+json',
        'User-Agent': 'ChattyPlay'
      }
    })

    if (!userResponse.ok) {
      return c.json({ success: false, message: '获取 GitHub 用户信息失败' }, 401)
    }

    const profile = await userResponse.json()
    const username = profile.login
    const email = profile.email || ''
    const avatar = profile.avatar_url || ''

    // 按用户名查找已有用户（GitHub 用户名全局唯一），没有则自动创建
    let user = await getUserByUsername(username)
    if (!user) {
      const userId = await getNextUserId()
      if (userId === null) {
        return c.json({ success: false, message: '用户服务暂不可用，请检查 Redis 配置' }, 500)
      }

      const createdAt = new Date().toISOString()
      user = {
        id: userId,
        username,
        password: '',
        email,
        avatar,
        created_at: createdAt,
        last_login: createdAt
      }
      await createUser(user)
      if (avatar) await updateUserField(user.id, 'avatar', avatar)
    } else {
      await updateUserField(user.id, 'last_login', new Date().toISOString())
      if (avatar) await updateUserField(user.id, 'avatar', avatar)
    }

    const token = generateToken({ userId: user.id, username: user.username })

    return c.json({
      success: true,
      message: '登录成功',
      token,
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
        avatar: user.avatar,
        created_at: user.created_at,
        last_login: user.last_login
      }
    })
  } catch (error) {
    console.error('GitHub 登录接口错误:', error)
    return c.json({ success: false, message: '服务器错误' }, 500)
  }
})

/**
 * 验证 token 并获取用户信息
 * GET /api/auth/me
 */
app.get('/api/auth/me', async (c) => {
  try {
    const token = c.req.header('Authorization')?.replace('Bearer ', '')

    if (!token) {
      return c.json(
        {
          success: false,
          message: '未提供认证令牌'
        },
        401
      )
    }

    const payload = verifyToken(token)

    if (!payload) {
      return c.json(
        {
          success: false,
          message: '无效的认证令牌'
        },
        401
      )
    }

    // 查找用户
    const user = await getUserById(payload.userId)
    if (!user) {
      return c.json(
        {
          success: false,
          message: '用户不存在'
        },
        401
      )
    }

    const userWithoutPassword: UserWithoutPassword = {
      id: user.id,
      username: user.username,
      email: user.email,
      avatar: user.avatar,
      created_at: user.created_at,
      last_login: user.last_login
    }

    return c.json({
      success: true,
      user: userWithoutPassword
    })
  } catch (error) {
    console.error('获取用户信息接口错误:', error)
    return c.json(
      {
        success: false,
        message: '服务器错误'
      },
      500
    )
  }
})

// 简单的健康检查
app.get('/api/health', (c) => {
  c.header('X-API-Revision', 'ssh-native-export-v2')
  return c.json({ status: 'ok' })
})

// Vercel Cron 定期唤醒常驻的 Hugging Face 闲鱼后端
app.get('/api/goofish-health', async (c) => {
  const cronSecret = process.env.CRON_SECRET
  if (cronSecret && c.req.header('Authorization') !== `Bearer ${cronSecret}`) {
    return c.json({ status: 'unauthorized' }, 401)
  }

  const backendUrl = (
    process.env.GOOFISH_BACKEND_URL || 'https://wangdsd-chattyplay-goofish.hf.space'
  ).replace(/\/+$/, '')
  const controller = new AbortController()
  const timeout = setTimeout(() => controller.abort(), 15000)

  try {
    const response = await fetch(`${backendUrl}/health`, {
      headers: { Accept: 'application/json' },
      signal: controller.signal
    })
    const body = await response.json().catch(() => null)
    return c.json(
      {
        status: response.ok ? 'ok' : 'unavailable',
        backendStatus: response.status,
        backend: body
      },
      response.ok ? 200 : 502
    )
  } catch (error) {
    return c.json(
      {
        status: 'unavailable',
        message: error instanceof Error ? error.message : 'Unknown error'
      },
      502
    )
  } finally {
    clearTimeout(timeout)
  }
})

// 视频下载代理端点
app.post('/api/resolve', async (c) => {
  const targetUrl = `${videoParseBaseURL}/api/resolve`
  const body = await c.req.json()

  const response = await fetch(targetUrl, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Referer: `${videoParseBaseURL}/`,
      Origin: videoParseBaseURL,
      Accept: 'application/json, text/plain, */*',
      'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
    },
    body: JSON.stringify(body)
  })

  const responseData = await response.json()

  if (responseData.thumbnail) {
    responseData.thumbnail = `/api/image-proxy?url=${encodeURIComponent(responseData.thumbnail)}`
  }

  return c.json(responseData, response.status as any)
})

// 图片代理 - 绕过防盗链
app.get('/api/image-proxy', async (c) => {
  const imageUrl = c.req.query('url')

  if (!imageUrl) {
    return c.json({ error: 'Missing url parameter' }, 400)
  }

  try {
    const response = await fetch(imageUrl, {
      headers: {
        Referer: 'https://www.bilibili.com/',
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
      }
    })

    if (!response.ok) {
      throw new Error(`Failed to fetch image: ${response.status}`)
    }

    const imageBuffer = await response.arrayBuffer()
    const contentType = response.headers.get('Content-Type') || 'image/jpeg'

    return new Response(imageBuffer, {
      headers: {
        'Content-Type': contentType,
        'Cache-Control': 'public, max-age=86400'
      }
    })
  } catch (error) {
    return c.json(
      {
        error: 'Failed to proxy image',
        message: error instanceof Error ? error.message : 'Unknown error'
      },
      500
    )
  }
})

// B站视频下载代理
app.post('/api/bilibili-download', async (c) => {
  const targetUrl = `${videoParseBaseURL}/api/bilibili-download`
  const body = await c.req.json()

  const response = await fetch(targetUrl, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Referer: `${videoParseBaseURL}/`,
      Origin: videoParseBaseURL,
      Accept: '*/*',
      'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
    },
    body: JSON.stringify(body)
  })

  const contentType = response.headers.get('content-type') || ''

  if (contentType.includes('application/json')) {
    const jsonData = await response.json()
    return c.json(jsonData)
  } else {
    const reader = response.body?.getReader()

    if (!reader) {
      throw new Error('无法获取响应流')
    }

    const stream = new ReadableStream({
      async start(controller) {
        try {
          while (true) {
            const { done, value } = await reader.read()
            if (done) {
              controller.close()
              break
            }
            controller.enqueue(value)
          }
        } catch (error) {
          controller.error(error)
        } finally {
          reader.releaseLock()
        }
      }
    })

    return new Response(stream, {
      status: response.status,
      headers: {
        'Content-Type': contentType,
        'Content-Disposition':
          response.headers.get('Content-Disposition') || `attachment; filename="video.mp4"`,
        'Content-Length': response.headers.get('Content-Length') || '',
        'Cache-Control': 'no-cache'
      }
    })
  }
})

// 抖音/其他视频下载代理
app.post('/api/proxy-download', async (c) => {
  const targetUrl = `${videoParseBaseURL}/api/proxy-download`
  const body = await c.req.json()

  const response = await fetch(targetUrl, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Referer: `${videoParseBaseURL}/`,
      Origin: videoParseBaseURL,
      Accept: '*/*',
      'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
    },
    body: JSON.stringify(body)
  })

  const contentType = response.headers.get('content-type') || ''

  if (contentType.includes('application/json')) {
    const jsonData = await response.json()
    return c.json(jsonData)
  } else {
    const reader = response.body?.getReader()

    if (!reader) {
      throw new Error('无法获取响应流')
    }

    const stream = new ReadableStream({
      async start(controller) {
        try {
          while (true) {
            const { done, value } = await reader.read()
            if (done) {
              controller.close()
              break
            }
            controller.enqueue(value)
          }
        } catch (error) {
          controller.error(error)
        } finally {
          reader.releaseLock()
        }
      }
    })

    return new Response(stream, {
      status: response.status,
      headers: {
        'Content-Type': contentType,
        'Content-Disposition':
          response.headers.get('Content-Disposition') || `attachment; filename="video.mp4"`,
        'Content-Length': response.headers.get('Content-Length') || '',
        'Cache-Control': 'no-cache'
      }
    })
  }
})

// ============ LaTeX 编译 API 代理 ============

// LaTeX 编译 API 代理
app.post('/api/latex/compile', async (c) => {
  try {
    const { code, compiler = 'xelatex', files = [] } = await c.req.json()

    // 添加时间戳确保请求唯一性
    const timestamp = new Date().toISOString()
    console.log(`[${timestamp}] LaTeX 编译请求`)

    if (!code || typeof code !== 'string') {
      return c.json(
        {
          success: false,
          error: '请提供有效的 LaTeX 代码'
        },
        400
      )
    }

    console.log('LaTeX 编译请求:', {
      compiler,
      codeLength: code.length,
      codePreview: code.substring(0, 100) + (code.length > 100 ? '...' : ''),
      filesCount: files.length,
      files: files.map((f: any) => ({ name: f.name, contentLength: f.content?.length }))
    })

    // 如果有图片文件，使用正确的 API 格式传递
    const processedCode = code
    if (files && files.length > 0) {
      console.log('检测到图片文件，使用多文件资源格式')
    }

    // 检测是否包含中文字符
    const hasChinese = /[一-龥]/.test(processedCode)
    console.log('包含中文:', hasChinese)

    // 如果包含中文，尝试使用专门处理中文的服务
    if (hasChinese) {
      console.log('检测到中文内容，使用特殊的中文处理方案')

      // 方案1: 尝试使用 Overleaf-style API
      try {
        const overleafUrl = 'https://compile.overleaf.com/docs'

        // 构建文件列表：主文件（图片已嵌入）
        const requestFiles: any[] = [
          {
            name: 'main.tex',
            content: processedCode
          }
        ]

        const response = await fetch(overleafUrl, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            compiler: compiler,
            files: requestFiles,
            options: {
              timeout: 60
            }
          })
        })

        if (response.ok) {
          const data = await response.json()
          if (data.pdfs && data.pdfs['main.pdf']) {
            const pdfData = data.pdfs['main.pdf']
            const pdfBuffer = Buffer.from(pdfData, 'base64')

            return new Response(pdfBuffer, {
              headers: {
                'Content-Type': 'application/pdf',
                'Content-Disposition': 'attachment; filename="document.pdf"',
                'Access-Control-Allow-Origin': '*'
              }
            })
          }
        }
      } catch (error) {
        console.error('Overleaf API 失败:', error)
      }

      // 方案2: 修改LaTeX代码以使用更通用的字体设置
      console.log('尝试修改LaTeX代码以支持中文')
      let modifiedCode = processedCode

      // 如果代码中没有ctex相关包，添加中文支持
      if (!processedCode.includes('ctex') && !processedCode.includes('CJK')) {
        // 在documentclass后添加中文支持
        modifiedCode = processedCode.replace(
          /\\documentclass(\[[^\]]*\])?\{([^}]+)\}/,
          (match: string, options: string, docclass: string) => {
            if (docclass === 'ctexart') {
              return match
            }
            return `\\documentclass${options || ''}{${docclass}}\n\\usepackage{CJKutf8}\n\\usepackage{CJK}`
          }
        )

        // 在document环境中添加CJK支持
        if (modifiedCode.includes('\\begin{document}')) {
          modifiedCode = modifiedCode.replace(
            '\\begin{document}',
            '\\begin{document}\n\\begin{CJK*}{UTF8}{gbsn}'
          )
        }

        if (modifiedCode.includes('\\end{document}')) {
          modifiedCode = modifiedCode.replace('\\end{document}', '\\end{CJK*}\n\\end{document}')
        }
      }

      console.log('修改后的代码预览:', modifiedCode.substring(0, 200) + '...')

      // 使用修改后的代码尝试编译
      const latexApiUrl = 'https://latex.ytotech.com/builds/sync'

      // 构建请求数据 - 使用正确的 resources 格式
      const resources: any[] = [
        {
          main: true,
          content: modifiedCode
        }
      ]

      // 添加附加文件（图片等）- 使用正确的格式
      if (files && files.length > 0) {
        for (const file of files) {
          if (file.name && file.content) {
            let base64Data = file.content
            if (base64Data.startsWith('data:')) {
              base64Data = base64Data.split(',')[1] || base64Data
            }

            resources.push({
              path: file.name,
              file: base64Data
            })

            console.log(`添加图片资源（中文处理）: ${file.name}`)
          }
        }
      }

      const requestData = {
        compiler: compiler,
        resources: resources
      }

      console.log('发送到 LaTeX API 的请求（中文处理）:', {
        compiler,
        codeLength: modifiedCode.length,
        资源数量: resources.length,
        包含图片: files && files.length > 0
      })

      const response = await fetch(latexApiUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(requestData)
      })

      if (response.ok) {
        const contentType = response.headers.get('content-type') || ''
        if (contentType.includes('application/pdf')) {
          const pdfBuffer = await response.arrayBuffer()
          console.log('中文PDF生成成功，大小:', pdfBuffer.byteLength, '字节')

          return new Response(pdfBuffer, {
            headers: {
              'Content-Type': 'application/pdf',
              'Content-Disposition': 'attachment; filename="document.pdf"',
              'Access-Control-Allow-Origin': '*'
            }
          })
        }
      }
    }

    // 非中文内容或中文处理失败，使用标准流程
    const latexApiUrl = 'https://latex.ytotech.com/builds/sync'

    // 构建请求数据 - 使用正确的 resources 格式
    const resources: any[] = [
      {
        main: true,
        content: processedCode
      }
    ]

    // 添加附加文件（图片等）- 使用正确的格式
    if (files && files.length > 0) {
      for (const file of files) {
        if (file.name && file.content) {
          let base64Data = file.content
          if (base64Data.startsWith('data:')) {
            base64Data = base64Data.split(',')[1] || base64Data
          }

          resources.push({
            path: file.name,
            file: base64Data
          })

          console.log(`添加图片资源: ${file.name}`)
        }
      }
    }

    const requestData = {
      compiler: compiler,
      resources: resources
    }

    console.log('发送到 LaTeX API 的请求:', {
      compiler,
      codeLength: processedCode.length,
      资源数量: resources.length,
      包含图片: files && files.length > 0
    })

    const response = await fetch(latexApiUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(requestData)
    })

    console.log('API 响应状态:', response.status, response.statusText)

    if (!response.ok) {
      const errorText = await response.text()
      console.error('LaTeX API 错误响应:', errorText)
      console.error('请求体详情:', JSON.stringify(requestData, null, 2))
      throw new Error(`LaTeX API 返回错误: ${response.status} ${response.statusText} - ${errorText}`)
    }

    const contentType = response.headers.get('content-type') || ''
    console.log('响应内容类型:', contentType)

    if (contentType.includes('application/pdf')) {
      const pdfBuffer = await response.arrayBuffer()
      console.log('PDF 生成成功，大小:', pdfBuffer.byteLength, '字节')

      return new Response(pdfBuffer, {
        headers: {
          'Content-Type': 'application/pdf',
          'Content-Disposition': 'attachment; filename="document.pdf"',
          'Access-Control-Allow-Origin': '*',
          'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
          'Access-Control-Allow-Headers': 'Content-Type, Authorization'
        }
      })
    }

    const errorText = await response.text()
    console.error('非 PDF 响应:', errorText)
    return c.json(
      {
        success: false,
        error: `编译失败，服务器返回非 PDF 内容: ${errorText.substring(0, 200)}`
      },
      500
    )
  } catch (error) {
    console.error('LaTeX 编译代理错误:', error)

    const errorMessage = error instanceof Error ? error.message : '未知错误'
    return c.json(
      {
        success: false,
        error: `LaTeX 编译失败: ${errorMessage}`
      },
      500
    )
  }
})

// LaTeX 编译健康检查
app.get('/api/latex/health', async (c) => {
  try {
    const testCode = '\\documentclass{article}\\begin{document}Hello World\\end{document}'
    const response = await fetch(
      `https://latex.ytotech.com/builds/sync?content=${encodeURIComponent(testCode)}`,
      {
        method: 'GET'
      }
    )

    return c.json({
      status: response.ok ? 'available' : 'unavailable',
      statusCode: response.status,
      timestamp: new Date().toISOString()
    })
  } catch (error) {
    return c.json(
      {
        status: 'error',
        error: error instanceof Error ? error.message : '未知错误',
        timestamp: new Date().toISOString()
      },
      503
    )
  }
})

// 同一个 Vercel 入口处理 Hono 的 HTTP 路由和 SSH 的 WebSocket 升级请求。
const httpListener = getRequestListener(app.fetch)
const sshEndpoint = createSshServer({
  secret: sshSigningSecret(JWT_SECRET),
  paths: ['/api/terminal-ssh', '/api/index.ts'],
  allowOrigin: (origin) => {
    try {
      return (process.env.JWT_SECRET || '').length >= 32 && new URL(origin).protocol === 'https:'
    } catch {
      return false
    }
  },
  resolveTarget: resolveSshTarget,
  createClient: () => new ssh2.Client(),
  maxDurationMs: 285000,
  requestListener: (request, response) => {
    // Vercel 会先终止 TLS 连接，再将 HTTP 请求转发给 Node。
    // 保留 HTTPS 协议，以便 Hono 校验同源请求并生成 WSS 地址。
    if (process.env.VERCEL && request.url?.startsWith('/') && request.headers.host) {
      request.url = `https://${request.headers.host}${request.url}`
    }
    void httpListener(request, response)
  }
})

// 由 Vercel 管理监听端口，自行绑定会影响生产环境适配器。
export const config = { supportsResponseStreaming: true }
export { app }
export default sshEndpoint.server
