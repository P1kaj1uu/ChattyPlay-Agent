import React, { useState, useEffect } from 'react'
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation, useNavigate } from 'react-router-dom'
import { GoogleOAuthProvider } from '@react-oauth/google'
import { isAuthenticated } from './utils/token'
import { ConfigProvider, Spin } from 'antd'
import zhCN from 'antd/locale/zh_CN'
import NProgress from 'nprogress'
import Home from './pages/Home'
import Login from './pages/Login'
import Assistant from './pages/Assistant'
import Video from './pages/Video'
import Cartoon from './pages/Cartoon'
import CartoonDetail from './pages/CartoonDetail'
import CartoonChapter from './pages/CartoonChapter'
import Gold from './pages/Gold'
import Trans from './pages/Trans'
import Help from './pages/Help'
import About from './pages/About'
import PaperListPage from './pages/PaperListPage'
import NotFound from './pages/NotFound'
import Navbar from './components/Navbar'
import Footer from './components/Footer'
import ClickEffect from './components/ClickEffect'
import Live2DDashboard from './components/Live2DDashboard'
import VersionUpdateModal from './components/VersionUpdateModal'
import WechatSupport from './components/WechatSupport'
import { GoofishLayout } from './components/goofish'
import Dashboard from './pages/goofish/Dashboard'
import Accounts from './pages/goofish/Accounts'
import { Conversations } from './pages/goofish/Conversations'
import Orders from './pages/goofish/Orders'
import AutoReply from './pages/goofish/AutoReply'
import AutoSell from './pages/goofish/AutoSell'
import Workflow from './pages/goofish/Workflow'
import Logs from './pages/goofish/Logs'
import Goods from './pages/goofish/Goods'
import { scrollToTop } from './utils/backTop'
import { isMobileDevice } from './utils/isMobile'
import WorkerAgent from './pages/WorkerAgent'
import Concert from './pages/Concert'
import Markmap from './pages/Markmap'
import Latex from './pages/Latex'
import Markdown from './pages/Markdown'
import News from './pages/News'
import ShanganLoading from './components/shangan/ShanganLoading'

const Shangan = React.lazy(() => import('./pages/Shangan'))

const dataEnabled = import.meta.env.PROD && import.meta.env.MODE === 'production'

function ShanganRoute() {
  const [showSplash, setShowSplash] = useState(dataEnabled)
  const finishSplash = React.useCallback(() => setShowSplash(false), [])

  return (
    <>
      {showSplash && <ShanganLoading onFinish={finishSplash} />}
      <React.Suspense fallback={<Spin />}>
        <Shangan dataEnabled={dataEnabled} />
      </React.Suspense>
    </>
  )
}

// 公开路由
const publicRoutes = ['/']

// 移动端限制监工路由
const workerAgentRoutes = ['/worker']

// 配置 NProgress
NProgress.configure({
  minimum: 0.1,
  easing: 'ease',
  speed: 300,
  showSpinner: true,
  trickleSpeed: 200,
  parent: 'body'
})

const AppContent: React.FC = () => {
  const location = useLocation()
  const navigate = useNavigate()
  const [loading, setLoading] = useState(
    () => !(location.pathname === '/' && new URLSearchParams(location.search).get('code'))
  )

  // 判断是否是首页
  const isHomePage = location.pathname === '/home'
  const isConcertPage = location.pathname === '/concert'

  // 路由守卫：检查是否登录
  useEffect(() => {
    // 如果是移动端、生产环境下访问监工路由且已登录，重定向到首页
    if (
      process.env.NODE_ENV === 'production' &&
      workerAgentRoutes.includes(location.pathname) &&
      isMobileDevice() &&
      isAuthenticated()
    ) {
      navigate('/home', { replace: true })
      return
    }
    // 如果是移动端、生产环境下访问监工路由且未登录，重定向到登录页
    if (
      process.env.NODE_ENV === 'production' &&
      workerAgentRoutes.includes(location.pathname) &&
      isMobileDevice() &&
      !isAuthenticated()
    ) {
      navigate('/', { replace: true })
      return
    }
    // 如果已登录且在登录页，跳转到首页
    if (
      publicRoutes.includes(location.pathname) &&
      isAuthenticated() &&
      !new URLSearchParams(location.search).get('code')
    ) {
      navigate('/home', { replace: true })
      return
    }
    // 如果不是公开路由且未登录，则跳转到登录页
    if (!publicRoutes.includes(location.pathname) && !isAuthenticated()) {
      navigate('/', { replace: true })
    }
  }, [location.pathname, location.search, navigate])

  // 初始化加载
  useEffect(() => {
    const timer = setTimeout(() => {
      setLoading(false)
    }, 800)

    return () => clearTimeout(timer)
  }, [])

  // 路由变化时显示进度条
  useEffect(() => {
    NProgress.start()

    // 使用 requestAnimationFrame 确保进度条能正确显示
    const frame = requestAnimationFrame(() => {
      NProgress.set(0.4)
    })

    const timer = setTimeout(() => {
      NProgress.done()
      scrollToTop()
    }, 500)

    return () => {
      cancelAnimationFrame(frame)
      clearTimeout(timer)
      NProgress.done()
    }
  }, [location.pathname])

  // 检查是否是登录页面
  const isLoginPage = location.pathname === '/'

  if (loading) {
    return (
      <div
        style={{
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          height: '100vh',
          background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
          position: 'relative',
          overflow: 'hidden'
        }}
      >
        {/* 背景动画效果 */}
        <div
          style={{
            position: 'absolute',
            width: '200%',
            height: '200%',
            background: 'radial-gradient(circle, rgba(255,255,255,0.1) 1px, transparent 1px)',
            backgroundSize: '50px 50px',
            animation: 'moveBackground 20s linear infinite'
          }}
        />
        <style>{`
          @keyframes moveBackground {
            0% { transform: translate(0, 0); }
            100% { transform: translate(-50px, -50px); }
          }
        `}</style>
        <div
          style={{
            textAlign: 'center',
            zIndex: 1,
            animation: 'fadeIn 0.5s ease-out'
          }}
        >
          <Spin size="large" />
          <div
            style={{
              marginTop: '16px',
              color: '#fff',
              fontSize: '1.1rem',
              animation: 'pulse 1.5s ease-in-out infinite'
            }}
          >
            加载中...
          </div>
        </div>
        <style>{`
          @keyframes fadeIn {
            from { opacity: 0; transform: translateY(-20px); }
            to { opacity: 1; transform: translateY(0); }
          }
          @keyframes pulse {
            0%, 100% { opacity: 1; }
            50% { opacity: 0.5; }
          }
        `}</style>
      </div>
    )
  }

  // 登录页面不显示 Header 和 Footer
  if (isLoginPage) {
    return (
      <main style={{ flex: 1, minHeight: '100vh' }}>
        <Routes>
          <Route path="/" element={<Login />} />
        </Routes>
      </main>
    )
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
      <ClickEffect />
      <Navbar />
      <main
        style={{
          flex: 1,
          paddingTop: '64px',
          transition: 'padding-top 0.3s ease',
          backgroundColor: '#f5f5f5'
        }}
      >
        <Routes>
          <Route path="/home" element={<Home />} />
          <Route path="/gpt" element={<Assistant />} />
          <Route path="/video" element={<Video />} />
          <Route path="/music" element={<Navigate to="/video?tab=music" replace />} />
          <Route path="/cartoon" element={<Cartoon dataEnabled={dataEnabled} />} />
          <Route path="/cartoon/:id" element={<CartoonDetail dataEnabled={dataEnabled} />} />
          <Route path="/cartoon/chapter/:comicId" element={<CartoonChapter dataEnabled={dataEnabled} />} />
          <Route path="/gold" element={<Gold />} />
          <Route path="/trans" element={<Trans />} />
          <Route path="/help" element={<Help />} />
          <Route path="/news" element={<News />} />
          <Route path="/shangan/*" element={<ShanganRoute />} />
          <Route path="/about" element={<About />} />
          <Route path="/papers" element={<PaperListPage />} />
          <Route path="/markmap" element={<Markmap />} />
          <Route path="/latex" element={<Latex />} />
          <Route path="/markdown" element={<Markdown />} />
          <Route path="/worker" element={<WorkerAgent />} />
          <Route path="/concert" element={<Concert />} />
          {/* Goofish 闲鱼管理模块 */}
          <Route path="/goofish" element={<GoofishLayout />}>
            <Route index element={<Dashboard />} />
            <Route path="accounts" element={<Accounts />} />
            <Route path="conversations" element={<Conversations />} />
            <Route path="orders" element={<Orders />} />
            <Route path="goods" element={<Goods />} />
            <Route path="autoreply" element={<AutoReply />} />
            <Route path="autosell" element={<AutoSell />} />
            <Route path="workflow" element={<Workflow />} />
            <Route path="logs" element={<Logs />} />
          </Route>
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
      {!isLoginPage && !isConcertPage && !location.pathname.includes('/goofish') && <Footer />}
      {/* 只在 /home 路由下渲染看板娘 */}
      {isHomePage && <Live2DDashboard isVisible={true} />}
      {isAuthenticated() &&
        !isMobileDevice() &&
        !isHomePage &&
        !isConcertPage &&
        location.pathname !== '/about' && <WechatSupport />}
    </div>
  )
}

const App: React.FC = () => {
  const googleClientId = import.meta.env.VITE_GOOGLE_CLIENT_ID || ''

  return (
    <ConfigProvider locale={zhCN}>
      <GoogleOAuthProvider clientId={googleClientId}>
        <Router>
          <VersionUpdateModal />
          <AppContent />
        </Router>
      </GoogleOAuthProvider>
    </ConfigProvider>
  )
}

export default App
