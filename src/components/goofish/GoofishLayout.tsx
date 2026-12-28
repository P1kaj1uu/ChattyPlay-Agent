import React, { useState, useEffect } from 'react'
import { message, Empty, Spin, ConfigProvider, Drawer, Grid, Menu, Button } from 'antd'
import { Outlet, useNavigate, useLocation } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import {
  DashboardOutlined,
  UserOutlined,
  MessageOutlined,
  ShoppingOutlined,
  CommentOutlined,
  ContainerOutlined,
  SendOutlined,
  FileTextOutlined,
  BranchesOutlined,
  MenuFoldOutlined,
  MenuUnfoldOutlined,
  HomeOutlined
} from '@ant-design/icons'

import zhCN from 'antd/locale/zh_CN'
import './workspace.css'
import { useAccounts } from '@/hooks/goofish/useAccounts'

function AccountRequired() {
  const { accounts, state, loadAccounts } = useAccounts()
  const navigate = useNavigate()
  useEffect(() => {
    if (state === 'stale') message.warning('账号刷新失败，已保留当前页面，将自动重试')
  }, [state])

  if (state === 'pending') return <div className="gf-center"><Spin /></div>
  if (state === 'error') {
    return <Empty description="加载账号列表失败"><Button onClick={loadAccounts}>重试</Button></Empty>
  }
  if (!accounts.some(account => account.enabled)) {
    return (
      <Empty description="暂无可用账号，请先添加或启用闲鱼账号">
        <Button type="primary" onClick={() => navigate('/goofish/accounts')}>账号管理</Button>
      </Empty>
    )
  }
  return <Outlet context={accounts.filter(account => account.enabled)} />
}

const workspaceTheme = {
  token: {
    colorPrimary: '#25493f',
    colorText: '#212924',
    colorTextSecondary: '#65706a',
    colorBorder: '#d5dad6',
    colorBorderSecondary: '#e5e8e4',
    colorSuccess: '#21805b',
    colorError: '#b93831',
    colorBgLayout: '#f5f6f3',
    colorLink: '#26634e',
    controlHeight: 36,
    borderRadius: 7,
    borderRadiusLG: 12,
    fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", "PingFang SC", "Microsoft YaHei", sans-serif'
  },
  components: {
    Menu: { itemSelectedBg: '#fff1ae', itemSelectedColor: '#27281d', itemColor: '#49524d',
      itemHoverBg: '#f3f5f1', itemHeight: 42, iconSize: 17, iconMarginInlineEnd: 13 },
    Table: { headerBg: '#f7f8f6', headerColor: '#535d57', rowHoverBg: '#f7f9f6',
      headerSplitColor: 'transparent', cellPaddingBlock: 14, cellPaddingInline: 18 },
    Card: { headerFontSize: 16, headerHeight: 56, bodyPadding: 20 },
    Button: { primaryShadow: 'none', defaultShadow: 'none', fontWeight: 500 },
    Form: { labelColor: '#39433c' }
  }
}

const GoofishLayout: React.FC = () => {
  const navigate = useNavigate()
  const { t, i18n } = useTranslation()
  const { pathname } = useLocation()
  const path = pathname.replace(/\/+$/, '')
  const isMobile = !Grid.useBreakpoint().md
  const [collapsed, setCollapsed] = useState(false)
  const [open, setOpen] = useState(false)
  const compact = !isMobile && collapsed

  useEffect(() => {
    setOpen(false)
  }, [path, isMobile])

  const menuItems = [
    { key: '/goofish', icon: <DashboardOutlined />, label: t('goofish.data') },
    { key: '/goofish/accounts', icon: <UserOutlined />, label: t('goofish.accounts') },
    { key: '/goofish/conversations', icon: <MessageOutlined />, label: t('goofish.conversations') },
    { key: '/goofish/orders', icon: <ContainerOutlined />, label: t('goofish.orders') },
    { key: '/goofish/goods', icon: <ShoppingOutlined />, label: t('goofish.goods') },
    { key: '/goofish/autoreply', icon: <CommentOutlined />, label: t('goofish.autoreply') },
    { key: '/goofish/autosell', icon: <SendOutlined />, label: t('goofish.autosell') },
    { key: '/goofish/workflow', icon: <BranchesOutlined />, label: t('goofish.workflow') },
    { key: '/goofish/logs', icon: <FileTextOutlined />, label: t('goofish.logs') }
  ]

  const title = menuItems.find(item => item.key === path)?.label
  const navigation = (
    <nav className="gf-navigation" aria-label={t('goofish.assistant')}>
      <div className="gf-brand">
        <svg aria-hidden="true" width="34" height="34" viewBox="0 0 36 36" fill="none">
          <rect width="36" height="36" rx="11" fill="#ffdf43" />
          <path d="M7 18c4-6 11-8 17-3l5-3v12l-5-3c-6 5-13 3-17-3Z" fill="#232b24" />
          <circle cx="14" cy="17" r="1.6" fill="#ffdf43" />
        </svg>
        {!compact && t('goofish.assistant')}
      </div>
      <Menu
        mode="inline"
        inlineCollapsed={compact}
        inlineIndent={16}
        selectedKeys={[path]}
        items={menuItems}
        onClick={({ key }) => { setOpen(false); navigate(key) }}
      />
      <Button type="text" className="gf-home" icon={<HomeOutlined />}
        aria-label={t('goofish.home')} onClick={() => navigate('/home')}>
        {compact ? null : t('goofish.home')}
      </Button>
    </nav>
  )

  return (
    <ConfigProvider theme={workspaceTheme} locale={i18n.language?.startsWith('zh') ? zhCN : undefined}>
      <div className="gf-workspace">
        {isMobile ? (
          <Drawer placement="left" zIndex={1100} width={248} open={open} onClose={() => setOpen(false)}
            closable={false} styles={{ body: { padding: 0 } }}>
            {navigation}
          </Drawer>
        ) : (
          <aside className={compact ? 'gf-rail gf-compact' : 'gf-rail'}>{navigation}</aside>
        )}
        <section className="gf-main" aria-label={title}>
          <header className="gf-heading">
            <Button type="text" aria-label={t('goofish.assistant')} aria-expanded={isMobile ? open : !collapsed}
              icon={isMobile || compact ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
              onClick={() => isMobile ? setOpen(true) : setCollapsed(!collapsed)} />
            <h1>{title}</h1>
          </header>
          <div className="gf-scroll" key={path}>
            <div className="goofish-content" data-page={path.split('/').pop()}>
              {path === '/goofish' || path === '/goofish/accounts' ? <Outlet /> : <AccountRequired />}
            </div>
          </div>
        </section>
      </div>
    </ConfigProvider>
  )
}

export default GoofishLayout
