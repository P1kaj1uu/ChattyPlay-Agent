import React, { useState, useEffect, useCallback } from 'react'
import { Card, Row, Col, Typography, Modal, Spin, message, Tag, Button, Input, InputNumber, Select, Badge, Divider, Tooltip, Form } from 'antd'
import {
  GithubOutlined,
  MailOutlined,
  WechatOutlined,
  ShoppingOutlined,
  DollarOutlined,
  ExclamationCircleOutlined,
  ReloadOutlined,
  ClockCircleOutlined,
  CheckCircleOutlined,
  ThunderboltOutlined,
  CreditCardOutlined,
  FileProtectOutlined,
} from '@ant-design/icons'
import { useTranslation } from 'react-i18next'
import WelcomeFireworks from '@/components/about/WelcomeFireworks'
import styled, { keyframes } from 'styled-components'
import { meImage, payImage, wxImage } from '@/utils/images'

const { Title, Paragraph } = Typography
const { useForm } = Form

// 动画定义
const float = keyframes`
  0%, 100% { transform: translateY(0px); }
  50% { transform: translateY(-10px); }
`

const avatarHint = keyframes`
  0%, 8%, 45%, 100% { opacity: 0; transform: translateY(6px) scale(0.95); }
  14%, 38% { opacity: 1; transform: translateY(0) scale(1); }
`

const slideUp = keyframes`
  from {
    opacity: 0;
    transform: translateY(30px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
`

const PageContainer = styled.div`
  max-width: 1400px;
  margin: 0 auto;
  padding: 40px 20px;
  min-height: calc(100vh - 200px);
  background: linear-gradient(135deg, #f5f7fa 0%, #eef2f7 100%);
`

const SectionTitle = styled.h2`
  margin-bottom: 48px;
  text-align: center;
  font-size: 2.5rem;
  font-weight: 700;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 50%, #f093fb 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
  position: relative;
  
  &::after {
    content: '';
    position: absolute;
    bottom: -12px;
    left: 50%;
    transform: translateX(-50%);
    width: 60px;
    height: 3px;
    background: linear-gradient(90deg, #667eea, #764ba2);
    border-radius: 2px;
  }
`

const AboutCard = styled(Card)`
  border-radius: 20px;
  border: none;
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.06);
  transition: all 0.3s ease;
  height: 100%;
  overflow: hidden;
  backdrop-filter: blur(10px);
  background: rgba(255, 255, 255, 0.95);

  &:hover {
    transform: translateY(-5px);
    box-shadow: 0 16px 40px rgba(102, 126, 234, 0.15);
  }

  .ant-card-head {
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    color: #fff;
    border-radius: 20px 20px 0 0;
    border-bottom: none;
    
    .ant-card-head-title {
      color: #fff;
    }
  }
`

const ProfileCard = styled(Card)`
  border-radius: 20px;
  border: none;
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.06);
  text-align: center;
  height: 100%;
  background: linear-gradient(135deg, rgba(255,255,255,0.98) 0%, rgba(255,255,255,0.95) 100%);
  backdrop-filter: blur(10px);
  transition: all 0.3s ease;

  &:hover {
    transform: translateY(-5px);
    box-shadow: 0 16px 40px rgba(102, 126, 234, 0.15);
  }

  .profile-avatar {
    border: 0;
    appearance: none;
    position: relative;
    text-decoration: none;
    cursor: pointer;
    width: 120px;
    height: 120px;
    border-radius: 50%;
    margin: 0 auto 20px;
    display: flex;
    align-items: center;
    justify-content: center;
    background: linear-gradient(135deg, #667eea, #764ba2);
    padding: 4px;
    animation: ${float} 3s ease-in-out infinite;

    &:focus-visible {
      outline: 3px solid #667eea;
      outline-offset: 5px;
    }

    .avatar-hint {
      position: absolute;
      bottom: calc(100% + 12px);
      right: -96px;
      z-index: 1;
      padding: 8px 14px;
      border: 1px solid rgba(167, 139, 250, 0.35);
      border-radius: 18px;
      background: linear-gradient(135deg, #fffaf5, #f5f0ff);
      color: #764ba2;
      font-family: 'STXingkai', 'Xingkai SC', 'Kaiti SC', 'KaiTi', 'Georgia', serif;
      font-size: 16px;
      font-weight: 800;
      font-style: italic;
      letter-spacing: 0.06em;
      white-space: nowrap;
      pointer-events: none;
      box-shadow: 0 4px 12px rgba(118, 75, 162, 0.2);
      opacity: 0;
      animation: ${avatarHint} 6s ease-in-out infinite;

      &::after {
        content: '';
        position: absolute;
        right: 108px;
        bottom: -6px;
        width: 10px;
        height: 10px;
        background: #f5f0ff;
        border-right: 1px solid rgba(167, 139, 250, 0.35);
        border-bottom: 1px solid rgba(167, 139, 250, 0.35);
        transform: rotate(45deg);
      }

      strong {
        font-weight: 900;
      }

      .avatar-hint-text {
        display: inline-block;
        background: linear-gradient(110deg, #7c3aed 0%, #be185d 55%, #b45309 100%);
        -webkit-background-clip: text;
        background-clip: text;
        -webkit-text-fill-color: transparent;
        filter: drop-shadow(0 2px 5px rgba(190, 24, 93, 0.18));
      }
    }

    &:hover .avatar-hint,
    &:focus-visible .avatar-hint {
      animation: none;
      opacity: 1;
      transform: none;
    }

    @media (prefers-reduced-motion: reduce) {
      animation: none;

      .avatar-hint {
        animation: none;
        opacity: 1;
      }
    }
    
    img {
      border-radius: 50%;
      border: 3px solid #fff;
    }
  }
`

const SocialLinks = styled.div`
  display: flex;
  justify-content: center;
  gap: 20px;
  margin: 24px 0;

  a, span {
    width: 44px;
    height: 44px;
    display: flex;
    align-items: center;
    justify-content: center;
    border-radius: 50%;
    background: linear-gradient(135deg, #667eea15 0%, #764ba215 100%);
    transition: all 0.3s ease;
    font-size: 1.4rem;
    cursor: pointer;

    &:hover {
      transform: translateY(-3px);
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      
      a, span {
        color: #fff !important;
      }
    }
  }

  a {
    color: #667eea;
  }

  span {
    color: #667eea;
  }
`

const TechList = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  justify-content: center;
  margin-top: 16px;

  .tech-tag {
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    color: #fff;
    padding: 6px 14px;
    border-radius: 24px;
    font-size: 0.85rem;
    font-weight: 500;
    transition: all 0.3s ease;
    cursor: default;

    &:hover {
      transform: scale(1.05);
      box-shadow: 0 4px 12px rgba(102, 126, 234, 0.4);
    }
  }
`

const WeChatIcon = styled.span``

const ModalContent = styled.div`
  text-align: center;
  padding: 30px 20px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
`

const CarouselContainer = styled.div`
  position: relative;
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 380px;
`

const CarouselSlide = styled.div<{ isVisible: boolean; slideDirection: 'left' | 'right' }>`
  display: ${props => (props.isVisible ? 'flex' : 'none')};
  width: 100%;
  flex-direction: column;
  align-items: center;
  animation: slide${props => (props.slideDirection === 'left' ? 'Left' : 'Right')} 0.4s
    cubic-bezier(0.4, 0, 0.2, 1);

  @keyframes slideLeft {
    from {
      opacity: 0;
      transform: translateX(50px) scale(0.9);
    }
    to {
      opacity: 1;
      transform: translateX(0) scale(1);
    }
  }

  @keyframes slideRight {
    from {
      opacity: 0;
      transform: translateX(-50px) scale(0.9);
    }
    to {
      opacity: 1;
      transform: translateX(0) scale(1);
    }
  }
`

const QRImage = styled.img`
  width: 100%;
  max-width: 280px;
  border-radius: 20px;
  box-shadow: 0 12px 40px rgba(102, 126, 234, 0.25);
  transition: all 0.3s ease;

  &:hover {
    transform: scale(1.03);
    box-shadow: 0 20px 48px rgba(102, 126, 234, 0.35);
  }
`

const SlideTitle = styled.h3`
  font-size: 1.8rem;
  margin-bottom: 24px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
  font-weight: 700;
  letter-spacing: 1px;
`

const NavigationButton = styled.button`
  position: absolute;
  top: 50%;
  transform: translateY(-50%);
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border: none;
  color: white;
  width: 48px;
  height: 48px;
  border-radius: 50%;
  cursor: pointer;
  font-size: 1.5rem;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  box-shadow: 0 4px 12px rgba(102, 126, 234, 0.3);
  z-index: 10;

  &:hover {
    transform: translateY(-50%) scale(1.15);
    box-shadow: 0 6px 20px rgba(102, 126, 234, 0.5);
  }

  &:active {
    transform: translateY(-50%) scale(1.05);
  }

  &.prev {
    left: -30px;
  }

  &.next {
    right: -30px;
  }
`

// 商品卡片样式
const ProductCard = styled(Card)`
  border-radius: 16px;
  border: 1px solid rgba(102, 126, 234, 0.1);
  background: linear-gradient(135deg, #ffffff 0%, #f8faff 100%);
  transition: all 0.3s ease;
  margin-bottom: 16px;
  cursor: pointer;
  position: relative;
  overflow: hidden;

  &::before {
    content: '';
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    height: 3px;
    background: linear-gradient(90deg, #667eea, #764ba2, #f093fb);
    transform: scaleX(0);
    transition: transform 0.3s ease;
  }

  &:hover {
    transform: translateY(-6px) scale(1.02);
    box-shadow: 0 16px 32px rgba(102, 126, 234, 0.2);
    border-color: rgba(102, 126, 234, 0.3);
    
    &::before {
      transform: scaleX(1);
    }
  }

  .ant-card-body {
    padding: 18px;
  }
`

const ProductHeader = styled.div`
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  margin-bottom: 12px;
  gap: 12px;
`

const ProductName = styled.div`
  font-size: 16px;
  font-weight: 700;
  color: #1a1a2e;
  flex: 1;
  display: flex;
  align-items: center;
  gap: 6px;
`

const ProductTags = styled.div`
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
  justify-content: flex-end;
`

const ProductPrice = styled.div`
  display: flex;
  align-items: baseline;
  gap: 4px;
  font-size: 20px;
  font-weight: bold;
  color: #00b42a;
  margin-top: 12px;
  padding-top: 12px;
  border-top: 1px dashed rgba(0, 0, 0, 0.06);
`

const PriceUnit = styled.span`
  font-size: 12px;
  font-weight: normal;
  color: #999;
`

const ProductDesc = styled(Paragraph)`
  font-size: 13px;
  color: #666;
  margin-bottom: 0;
  line-height: 1.5;
`

const ProductsTitle = styled.h3`
  font-size: 1.3rem;
  font-weight: 700;
  margin-bottom: 20px;
  color: #1a1a2e;
  display: flex;
  align-items: center;
  gap: 10px;
  position: relative;
  
  &::after {
    content: '';
    flex: 1;
    height: 1px;
    background: linear-gradient(90deg, #667eea, transparent);
    margin-left: 12px;
  }
`

const ProductsContainer = styled.div`
  height: 100%;
  display: flex;
  flex-direction: column;
`

// 购买须知样式
const NoticeSection = styled.div`
  margin-top: 28px;
  padding: 18px;
  background: linear-gradient(135deg, #fff9f0 0%, #fff5e6 100%);
  border-radius: 16px;
  border-left: 4px solid #ff9800;
  animation: ${slideUp} 0.5s ease-out;

  .notice-title {
    font-weight: 700;
    margin-bottom: 12px;
    color: #ff9800;
    font-size: 15px;
    display: flex;
    align-items: center;
    gap: 8px;
  }

  .notice-list {
    margin: 0;
    padding-left: 20px;
    color: #666;
    font-size: 12px;
  }

  .notice-list li {
    margin-bottom: 8px;
    line-height: 1.5;
  }

  .notice-list li.red {
    color: #ff4d4f;
    font-weight: 500;
  }
`

// 商品详情弹窗样式
const DetailModal = styled(Modal)`
  && { max-width: calc(100% - 24px); }

  .ant-modal-content {
    padding: 22px;
    border-radius: 20px;
  }

  .ant-modal-header { margin-bottom: 16px; }
  .ant-modal-title { font-size: 18px; }
  .ant-modal-body {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: 16px;
    color: #475569;
  }

  .product-summary {
    display: flex;
    align-items: center;
    gap: 12px;
    background: #f4f5ff;
    border-radius: 12px;
    padding: 12px;
  }

  .thumbnail {
    flex: none;
    width: 52px;
    height: 52px;
    border-radius: 10px;
    object-fit: cover;
    display: grid;
    place-items: center;
    background: #e5e8ff;
    color: #535cca;
    font-size: 24px;
  }

  .product-meta { min-width: 0; overflow-wrap: anywhere; }
  .product-meta strong { display: block; color: #1e293b; font-size: 16px; }
  .price { color: #5046b6; font-weight: 700; font-size: 18px; }
  .stock { font-size: 12px; margin-inline-start: 10px; }
  .description.ant-typography { margin: 8px 0 0; color: #526076; overflow-wrap: anywhere; }
  .buy-section { display: grid; gap: 14px; }
  .form-row { display: grid; grid-template-columns: 120px minmax(0, 1fr); gap: 12px; }
  .ant-form-item { margin: 0; }
  .ant-form-item-label { padding-bottom: 5px; }
  .ant-input-number, .ant-select { width: 100%; }
  .ant-input, .ant-input-number, .ant-select-selector { border-radius: 9px; }
  .order-id.ant-typography { margin: 0; color: #526076; font-size: 13px; overflow-wrap: anywhere; }
  .payment-label { display: flex; align-items: center; justify-content: space-between; margin-bottom: 6px; }
  .payment-label label { color: #1e293b; font-weight: 600; }
  .error { color: #b42318; }
  .submit.ant-btn-primary:not(:disabled) {
    background: linear-gradient(115deg, #505dde, #7044b4);
    border: none;
  }
  .submit { min-height: 42px; font-weight: 600; border-radius: 10px; }
  @media (max-width: 440px) {
    .ant-modal-content { padding: 16px; }
    .form-row { grid-template-columns: 94px minmax(0, 1fr); }
    .thumbnail { width: 42px; height: 42px; }
    .product-summary { gap: 10px; padding: 10px; }
  }
`

// 统计数字样式
const StatsRow = styled.div`
  display: flex;
  justify-content: space-around;
  margin: 20px 0 16px;
  padding: 12px;
  background: linear-gradient(135deg, #667eea08, #764ba208);
  border-radius: 16px;
`

const StatItem = styled.div`
  text-align: center;
  
  .stat-number {
    font-size: 20px;
    font-weight: 700;
    color: #667eea;
  }
  
  .stat-label {
    font-size: 12px;
    color: #999;
    margin-top: 4px;
  }
`

const About: React.FC = () => {
  const { t } = useTranslation()
  const [fireworksId, setFireworksId] = useState(0)
  const closeFireworks = useCallback(() => setFireworksId(0), [])
  const technologies = ['Vue', 'React', 'TypeScript', 'JavaScript', 'Node.js', 'Java', 'Kotlin', 'Python', 'MySQL', 'Docker', 'Nginx']

  const [isModalVisible, setIsModalVisible] = useState(false)
  const [currentSlide, setCurrentSlide] = useState(0)
  const [slideDirection, setSlideDirection] = useState<'left' | 'right'>('right')
  
  // 商品相关状态
  const [productError, setProductError] = useState('')
  const [products, setProducts] = useState<any[]>([])
  const [loading, setLoading] = useState(false)
  const [selectedProduct, setSelectedProduct] = useState<any>(null)
  const [isDetailModalVisible, setIsDetailModalVisible] = useState(false)
  const [orderQuantity, setOrderQuantity] = useState(1)
  const [pendingOrder, setPendingOrder] = useState('')
  const [paymentError, setPaymentError] = useState('')
  const [methods, setMethods] = useState<{ method: string; name: string }[]>([])
  const [paymentMethod, setPaymentMethod] = useState<string>()
  const [buyAction, setBuyAction] = useState<'checkout' | 'refresh' | 'pay' | null>(null)
  const refreshRequest = React.useRef<AbortController | null>(null)
  const buyLoading = buyAction !== null
  const [form] = useForm()

  const slides = [
    { image: payImage, title: t('about.supportMe') },
    { image: wxImage, title: t('about.addMe') }
  ]

  // 获取商品列表
  useEffect(() => {
    const controller = new AbortController()
    const fetchProducts = async () => {
      setLoading(true)
      try {
        const response = await fetch('/api/pay/products', { signal: controller.signal })
        const data = await response.json()
        if (!response.ok || !Array.isArray(data.products)) {
          setProductError(data.error || '获取商品列表失败')
          return
        }
        setProducts(data.products)
      } catch {
        if (!controller.signal.aborted) setProductError('无法连接商品服务，请稍后重试')
      } finally {
        if (!controller.signal.aborted) setLoading(false)
      }
    }

    fetchProducts()
    return () => controller.abort()
  }, [])

  const handlePrevSlide = () => {
    setSlideDirection('right')
    setCurrentSlide(prev => (prev === 0 ? slides.length - 1 : prev - 1))
  }

  const handleNextSlide = () => {
    setSlideDirection('left')
    setCurrentSlide(prev => (prev === slides.length - 1 ? 0 : prev + 1))
  }

  // 打开商品详情
  const handleOpenDetail = (product: any) => {
    setSelectedProduct(product)
    setPendingOrder('')
    setPaymentError('')
    setMethods([])
    setPaymentMethod(undefined)
    setIsDetailModalVisible(true)
  }

  const handleBuy = async (method?: string) => {
    if (buyLoading && !(buyAction === 'refresh' && method)) return
    // 支付优先，避免较晚返回的刷新结果覆盖支付状态。
    if (method) refreshRequest.current?.abort()
    const refresh = method ? null : new AbortController()
    refreshRequest.current = refresh
    setBuyAction(method ? 'pay' : pendingOrder ? 'refresh' : 'checkout')
    setPaymentError('')
    try {
      let orderId = pendingOrder
      if (!orderId) {
        const values = await form.validateFields()
        const response = await fetch('/api/pay/checkout', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            skuId: selectedProduct.id,
            quantity: Number(values.quantity),
            contactInfo: values.contactInfo,
            coupon: values.coupon || ''
          })
        })
        const data = await response.json()
        if (!response.ok || !data.orderId) throw new Error(data.error || '创建订单失败')
        orderId = data.orderId
        setOrderQuantity(values.quantity)
        setPendingOrder(orderId)
        setBuyAction('refresh')
      }

      const res = await fetch('/api/pay/payment', {
        method: 'POST',
        signal: refresh?.signal,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ orderId, method })
      })
      const data = await res.json()
      if (refresh?.signal.aborted) return
      if (Array.isArray(data.methods)) {
        const options: typeof methods = data.methods
        setMethods(options)
        setPaymentMethod((current) => options.some((item) => item.method === current) ? current : options[0]?.method)
      }
      if (!res.ok) throw new Error(data.error || '获取支付链接失败')
      if (data.paid) {
        message.success('订单已完成')
        setIsDetailModalVisible(false)
        return
      }
      if (!method) return
      Modal.info({
        title: '前往支付',
        content: '即将跳转到支付页面。如果无法打开，请关闭 VPN 或切换网络。',
        onOk: () => { window.open(data.payUrl, '_blank', 'noopener,noreferrer') }
      })
    } catch (err) {
      if (!refresh?.signal.aborted && err instanceof Error) setPaymentError(err.message)
    } finally {
      if (!refresh?.signal.aborted) {
        refreshRequest.current = null
        setBuyAction(null)
      }
    }
  }

  return (
    <PageContainer>
      {fireworksId > 0 && <WelcomeFireworks key={fireworksId} onClose={closeFireworks} />}
      <SectionTitle>
        {t('about.title')}
      </SectionTitle>
      
      {/* 三列布局 */}
      <Row gutter={[24, 24]}>
        {/* 第一列：个人信息 */}
        <Col xs={24} md={8} lg={7}>
          <ProfileCard>
            <button type="button" className="profile-avatar" onClick={() => setFireworksId(previous => previous + 1)} aria-label={t('about.avatarLinkLabel')}>
              <span className="avatar-hint" aria-hidden="true">
                <span className="avatar-hint-text">
                  {t('about.avatarHintIntro')}<strong>{t('about.avatarHint')}</strong>
                </span>
              </span>
              <img
                src={meImage}
                alt="My Logo"
                style={{ width: '112px', height: '112px', borderRadius: '50%', objectFit: 'cover' }}
              />
            </button>
            <Title level={4} style={{ marginBottom: 8, color: '#1a1a2e' }}>
              {t('about.name')}
            </Title>
            <Paragraph style={{ color: '#667eea', marginBottom: 8, fontWeight: 500 }}>
              {t('about.role')}
            </Paragraph>
            <Paragraph style={{ color: '#64748b', fontSize: 14, marginBottom: 24 }}>
              {t('about.description')}
            </Paragraph>
            
            <StatsRow>
              <StatItem>
                <div className="stat-number">10+</div>
                <div className="stat-label">{t('about.projectExperience')}</div>
              </StatItem>
              <StatItem>
                <div className="stat-number">15+</div>
                <div className="stat-label">{t('about.technologyStack')}</div>
              </StatItem>
              <StatItem>
                <div className="stat-number">100%</div>
                <div className="stat-label">{t('about.deliveryQuality')}</div>
              </StatItem>
            </StatsRow>

            <SocialLinks>
              <Tooltip title="GitHub">
                <a href="https://github.com/P1kaj1uu" target="_blank" rel="noopener noreferrer">
                  <GithubOutlined />
                </a>
              </Tooltip>
              <Tooltip title="邮箱">
                <a href="mailto:891523233@qq.com">
                  <MailOutlined />
                </a>
              </Tooltip>
              <Tooltip title="微信">
                <WeChatIcon onClick={() => setIsModalVisible(true)}>
                  <WechatOutlined />
                </WeChatIcon>
              </Tooltip>
            </SocialLinks>
            
            <Divider style={{ margin: '16px 0' }} />
            
            <TechList>
              {technologies.map((tech, index) => (
                <span key={index} className="tech-tag">
                  {tech}
                </span>
              ))}
            </TechList>
          </ProfileCard>
        </Col>
        
        {/* 第二列：详细介绍 */}
        <Col xs={24} md={16} lg={10}>
          <AboutCard>
            <Card.Meta
              description={
                <div>
                  <Title level={5} style={{ color: '#667eea' }}>
                    📋 {t('about.contact')}
                  </Title>
                  <ul style={{ paddingLeft: '20px', color: '#64748b', marginBottom: 24 }}>
                    <li style={{ marginBottom: 8 }}>{t('about.wechat')}</li>
                    <li>{t('about.email')}</li>
                  </ul>
                  
                  <Divider style={{ margin: '16px 0' }} />
                  
                  <Title level={5} style={{ marginBottom: 16, color: '#667eea' }}>
                    💼 {t('about.internship')}
                  </Title>
                  <ul style={{ paddingLeft: '20px', color: '#64748b', marginBottom: 24 }}>
                    <li style={{ marginBottom: 8 }}>{t('about.internship1')}</li>
                    <li>{t('about.internship2')}</li>
                  </ul>
                  
                  <Divider style={{ margin: '16px 0' }} />
                  
                  <Title level={5} style={{ marginBottom: 16, color: '#667eea' }}>
                    🏆 {t('about.awards')}
                  </Title>
                  <ul style={{ paddingLeft: '20px', color: '#64748b' }}>
                    <li style={{ marginBottom: 8 }}>{t('about.award1')}</li>
                    <li style={{ marginBottom: 8 }}>{t('about.award2')}</li>
                    <li style={{ marginBottom: 8 }}>{t('about.award3')}</li>
                    <li style={{ marginBottom: 8 }}>{t('about.award4')}</li>
                    <li style={{ marginBottom: 8 }}>{t('about.award5')}</li>
                    <li style={{ marginBottom: 8 }}>{t('about.award6')}</li>
                    <li style={{ marginBottom: 8 }}>{t('about.award7')}</li>
                    <li style={{ marginBottom: 8 }}>{t('about.award8')}</li>
                    <li>{t('about.award9')}</li>
                  </ul>
                </div>
              }
            />
          </AboutCard>
        </Col>
        
        {/* 第三列：商品列表 */}
        <Col xs={24} lg={7}>
          <ProductsContainer>
            <ProductsTitle>
              <ShoppingOutlined style={{ color: '#667eea' }} /> {t('about.products')}
              <Badge count={products.length} style={{ backgroundColor: '#667eea' }} />
            </ProductsTitle>
            
            {loading ? (
              <div style={{ textAlign: 'center', padding: '60px' }}>
                <Spin size="large" tip={t('about.loadingProducts')} />
              </div>
            ) : products.length > 0 ? (
              <div>
                {/* @ts-ignore */}
                {products.map((product, idx) => (
                  <ProductCard key={product.id} onClick={() => handleOpenDetail(product)}>
                    <ProductHeader>
                      <ProductName>
                        <ThunderboltOutlined style={{ color: '#667eea', fontSize: 14 }} />
                        {product.name}
                      </ProductName>
                      <ProductTags>
                        {product.autoDelivery && (
                          <Tag icon={<CheckCircleOutlined />} color="success" style={{ borderRadius: 12 }}>
                            {t('about.autoDelivery')}
                          </Tag>
                        )}
                        {product.stock < 100 && (
                          <Tag icon={<ClockCircleOutlined />} color="orange" style={{ borderRadius: 12 }}>
                            {t('about.stockShort')}
                          </Tag>
                        )}
                      </ProductTags>
                    </ProductHeader>
                    <ProductDesc type="secondary" ellipsis={{ rows: 2 }}>
                      {product.desc || '无限制使用网站所有功能'}
                    </ProductDesc>
                    <ProductPrice>
                      <DollarOutlined />
                      {product.price ?? product.priceLabel ?? '价格待确认'}
                      <PriceUnit>{product.price != null ? 'USD / 件' : '/ 件'}</PriceUnit>
                    </ProductPrice>
                  </ProductCard>
                ))}
              </div>
            ) : (
              <div style={{ textAlign: 'center', padding: '60px', color: '#999', background: '#fafafa', borderRadius: 16 }}>
                <ShoppingOutlined style={{ fontSize: 48, marginBottom: 16, opacity: 0.5 }} />
                <Paragraph style={{ color: '#999' }}>{productError || t('about.noProducts')}</Paragraph>
              </div>
            )}

            {/* 数字商品购买须知 */}
            <NoticeSection>
              <div className="notice-title">
                <FileProtectOutlined /> {t('about.digitalGoodsNotice')}
              </div>
              <ul className="notice-list">
                <li className="red">
                  <ExclamationCircleOutlined style={{ marginRight: 6 }} />
                  {t('about.importantNotice')}
                </li>
              </ul>
            </NoticeSection>
          </ProductsContainer>
        </Col>
      </Row>

      {/* 微信/支付宝弹窗 */}
      <Modal
        open={isModalVisible}
        onCancel={() => setIsModalVisible(false)}
        footer={null}
        width={520}
        centered
        styles={{ body: { padding: 0 } }}
      >
        <ModalContent>
          <CarouselContainer>
            <NavigationButton className="prev" onClick={handlePrevSlide}>
              ‹
            </NavigationButton>
            <NavigationButton className="next" onClick={handleNextSlide}>
              ›
            </NavigationButton>

            {slides.map((slide, index) => (
              <CarouselSlide key={index} isVisible={index === currentSlide} slideDirection={slideDirection}>
                <SlideTitle>{slide.title}</SlideTitle>
                <QRImage src={slide.image} alt={slide.title} />
              </CarouselSlide>
            ))}
          </CarouselContainer>
        </ModalContent>
      </Modal>

      {/* 商品详情弹窗 */}
      <DetailModal
        title={pendingOrder ? '订单支付' : '确认商品'}
        open={isDetailModalVisible}
        closable={!buyLoading || buyAction === 'refresh'}
        maskClosable={!buyLoading}
        keyboard={!buyLoading}
        onCancel={() => {
          if (buyAction === 'refresh') {
            refreshRequest.current?.abort()
            refreshRequest.current = null
            setBuyAction(null)
          }
          setIsDetailModalVisible(false)
        }}
        afterClose={() => setSelectedProduct(null)}
        destroyOnHidden
        footer={null}
        width={464}
        centered
      >
        {selectedProduct && (
          <>
            <div>
              <div className="product-summary">
                {selectedProduct.cover ? (
                  <img className="thumbnail" src={selectedProduct.cover} alt="" />
                ) : (
                  <span className="thumbnail"><ShoppingOutlined /></span>
                )}
                <div className="product-meta">
                  <strong>{selectedProduct.name}</strong>
                  <span className="price">
                    {selectedProduct.price != null ? '$' + selectedProduct.price : selectedProduct.priceLabel ?? '价格待确认'}
                  </span>
                  {selectedProduct.price != null && ' USD / 件'}
                  <span className="stock">
                    {pendingOrder ? '× ' + orderQuantity : '库存 ' + (selectedProduct.stock ?? '未公开')}
                  </span>
                </div>
              </div>
              {!pendingOrder && (
                <Paragraph className="description" ellipsis={{ rows: 2, expandable: true, symbol: '展开' }}>
                  {selectedProduct.desc}
                  {selectedProduct.link && (
                    <a href={selectedProduct.link} target="_blank" rel="noopener noreferrer"> 查看详情 ↗</a>
                  )}
                </Paragraph>
              )}
            </div>
            {pendingOrder ? (
              <>
                <Paragraph className="order-id" copyable={{ text: pendingOrder }}>订单号 {pendingOrder}</Paragraph>
                <div>
                  <div className="payment-label">
                    <label htmlFor="payment-method">选择支付方式</label>
                    <Button type="link" size="small" icon={<ReloadOutlined />} loading={buyAction === 'refresh'}
                      disabled={buyAction === 'pay'} onClick={() => handleBuy()}>
                      获取可用支付方式
                    </Button>
                  </div>
                  <Select
                    id="payment-method"
                    size="large"
                    placeholder={buyLoading ? '正在查询支付方式…' : '暂无可用支付方式'}
                    disabled={buyLoading || !methods.length}
                    value={paymentMethod}
                    onChange={setPaymentMethod}
                    options={methods.map(({ method, name }) => ({ value: method, label: name }))}
                  />
                </div>
              </>
            ) : (
              <Form form={form} layout="vertical" className="buy-section" disabled={buyLoading}
                initialValues={{ quantity: 1 }} clearOnDestroy requiredMark={false}>
                <Form.Item name="contactInfo" label="联系方式（用于找回订单）"
                  rules={[{ required: true, min: 5, max: 100, whitespace: true, message: '请填写 5 至 100 个字符的联系方式' }]}>
                  <Input placeholder="邮箱、手机号、微信或 QQ" autoComplete="off" />
                </Form.Item>
                <div className="form-row">
                  <Form.Item name="quantity" label="购买数量"
                    rules={[{ required: true, type: 'integer', min: 1, max: selectedProduct.stock, message: '请检查数量' }]}>
                    <InputNumber min={1} max={selectedProduct.stock} precision={0} />
                  </Form.Item>
                  <Form.Item name="coupon" label="优惠码（选填）">
                    <Input placeholder="输入优惠码" autoComplete="off" />
                  </Form.Item>
                </div>
              </Form>
            )}
            {paymentError && <div className="error" role="alert">{paymentError}</div>}
            <Button className="submit" type="primary" size="large" block loading={buyAction === 'checkout' || buyAction === 'pay'}
              icon={pendingOrder ? <CreditCardOutlined /> : <ShoppingOutlined />}
              disabled={pendingOrder ? !paymentMethod : selectedProduct.stock === 0}
              onClick={() => handleBuy(pendingOrder ? paymentMethod : undefined)}>
              {pendingOrder ? '去支付' : '立即下单'}
            </Button>
          </>
        )}
      </DetailModal>
    </PageContainer>
  )
}

export default About
