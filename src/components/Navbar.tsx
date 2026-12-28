import React, { useState, useEffect } from 'react'
import { Menu, Button, Drawer, message, Dropdown, Avatar } from 'antd'
import type { MenuProps } from 'antd'
import {
  HomeOutlined,
  RobotOutlined,
  VideoCameraOutlined,
  BookOutlined,
  UserOutlined,
  LogoutOutlined,
  MenuOutlined,
  ReadOutlined,
  TrophyOutlined,
  GoldOutlined,
  AndroidOutlined,
  NodeIndexOutlined,
  NotificationOutlined
} from '@ant-design/icons'
import { IoMicOutline } from 'react-icons/io5'
import { useLocation, useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import styled from 'styled-components'
import { logoImage, translateImage } from '@/utils/images'
import { isAuthenticated, removeToken } from '@/utils/token'

const NavbarContainer = styled.nav`
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  z-index: 1000;
  background: rgba(255, 255, 255, 0.95);
  backdrop-filter: blur(10px);
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  transition: all 0.3s ease;

  .ant-menu {
    border-bottom: none;
    background: transparent;
  }

  .ant-menu-item {
    transition: all 0.3s ease;
  }

  .ant-menu-item:hover {
    background: rgba(102, 126, 234, 0.1) !important;
  }

  .ant-menu-item-selected {
    background: rgba(102, 126, 234, 0.15) !important;
    color: #667eea !important;
  }

  /* 剩余空间均分到可见菜单项两侧，长文案仍可自动折叠。 */
  .ant-menu-horizontal {
    justify-content: space-around;
    max-width: 1240px;

    /* Ant Design 的清浮动伪元素会参与弹性布局，在第一项前后多占一份间距。 */
    &::before,
    &::after {
      content: none;
    }
  }

  .ant-menu-horizontal > :is(.ant-menu-item, .ant-menu-submenu) {
    padding-inline: 8px;

    &::after {
      inset-inline: 8px;
    }

    .ant-menu-title-content {
      margin-inline-start: 8px;
    }
  }
`

const Logo = styled.div`
  display: flex;
  align-items: center;
  gap: 12px;
  font-size: 1.2rem;
  font-weight: bold;
  color: #667eea;
  flex: none;
  white-space: nowrap;
  cursor: pointer;
  transition: all 0.3s ease;

  &:hover {
    transform: translateY(-2px);
  }

  img {
    width: 40px;
    height: 40px;
    border-radius: 8px;
  }

  @media (max-width: 768px) {
    gap: 6px;
    font-size: 1rem;

    img {
      width: 32px;
      height: 32px;
    }
  }
`

const NavbarContent = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  height: 64px;
  padding: 0 clamp(16px, 1.65vw, 32px);

  > .ant-menu {
    flex: 1 1 0;
    min-width: 0;
  }

  @media (max-width: 768px) {
    padding: 0 12px;
    gap: 8px;
  }

  @media (max-width: 310px) {
    ${Logo} span {
      display: none;
    }
  }
`

const NavbarActions = styled.div`
  display: flex;
  flex: none;
  align-items: center;
  gap: 8px;

  @media (max-width: 420px) {
    gap: 4px;
  }
`

const LogoutButton = styled(Button)`
  border-radius: 20px;
  height: 36px;
  padding: 0 20px;
  font-weight: 500;
  transition: all 0.3s ease;

  @media (max-width: 420px) {
    width: 32px;
    padding: 0;
    gap: 0;

    .logout-label {
      display: none;
    }
  }

  &:hover {
    transform: translateY(-2px);
    box-shadow: 0 4px 12px rgba(102, 126, 234, 0.3);
  }
`

const UserAvatar = styled(Avatar)`
  cursor: pointer;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  transition: all 0.3s ease;

  &:hover {
    transform: scale(1.1);
    box-shadow: 0 4px 12px rgba(102, 126, 234, 0.4);
  }
`

const UserDropdownMenu = styled.div`
  padding: 12px 16px;
  border-radius: 8px;
  background: linear-gradient(135deg, rgba(102, 126, 234, 0.1) 0%, rgba(118, 75, 162, 0.1) 100%);
  border: 1px solid rgba(102, 126, 234, 0.2);

  .user-info {
    display: flex;
    flex-direction: column;
    gap: 4px;
  }

  .user-label {
    font-size: 12px;
    color: #888;
  }

  .user-name {
    font-size: 14px;
    font-weight: 600;
    color: #333;
  }
`

const Navbar: React.FC = () => {
  const { t, i18n } = useTranslation()
  const location = useLocation()
  const navigate = useNavigate()
  const [drawerVisible, setDrawerVisible] = useState(false)
  const [isMobile, setIsMobile] = useState(() => window.innerWidth <= 768)
  const [isLoggedIn, setIsLoggedIn] = useState(false)
  const getDisplayName = () => {
    const provider = localStorage.getItem('authProvider')
    return provider === 'google'
      ? 'Google'
      : provider === 'github'
        ? 'Github'
        : localStorage.getItem('username') || ''
  }
  const [username, setUsername] = useState<string>(getDisplayName)

  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth <= 768)
    }

    checkMobile()
    window.addEventListener('resize', checkMobile)

    return () => window.removeEventListener('resize', checkMobile)
  }, [])

  useEffect(() => {
    // 检查登录状态
    setIsLoggedIn(isAuthenticated())
  }, [])

  useEffect(() => {
    // 检查登录状态
    const checkLoginStatus = () => {
      const loginStatus = localStorage.getItem('isLoggedIn')
      setIsLoggedIn(loginStatus === 'true')
      setUsername(getDisplayName())
    }

    checkLoginStatus()

    // 监听存储变化
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === 'isLoggedIn') {
        setIsLoggedIn(e.newValue === 'true')
      }
      if (e.key === 'username' || e.key === 'authProvider') {
        setUsername(getDisplayName())
      }
    }

    window.addEventListener('storage', handleStorageChange)
    return () => window.removeEventListener('storage', handleStorageChange)
  }, [])

  const menuItems = [
    { key: '/home', label: t('nav.home'), icon: <HomeOutlined /> },
    { key: '/cartoon', label: t('nav.cartoon'), icon: <ReadOutlined /> },
    { key: '/papers', label: t('nav.paper'), icon: <BookOutlined /> },
    { key: '/goofish', label: t('nav.goofish'), icon: <AndroidOutlined /> },
    { key: '/video', label: t('nav.video'), icon: <VideoCameraOutlined /> },
    { key: '/gold', label: t('nav.gold'), icon: <GoldOutlined /> },
    { key: '/gpt', label: t('nav.chatgpt'), icon: <RobotOutlined /> },
    { key: '/markmap', label: t('nav.aimarkmap'), icon: <NodeIndexOutlined /> },
    { key: '/concert', label: t('nav.concert'), icon: <IoMicOutline /> },
    { key: '/news', label: t('nav.news'), icon: <NotificationOutlined /> },
    { key: '/shangan', label: t('nav.shangan'), icon: <TrophyOutlined /> },
    { key: '/about', label: t('nav.about'), icon: <UserOutlined /> }
  ]

  const handleMenuClick = (e: { key: string }) => {
    navigate(e.key)
    if (isMobile) {
      setDrawerVisible(false)
    }
  }

  const handleLogout = () => {
    removeToken()
    localStorage.removeItem('isLoggedIn')
    localStorage.removeItem('username')
    localStorage.removeItem('authProvider')
    setIsLoggedIn(false)
    message.success(t('common.logoutSuccess'))
    navigate('/')
  }

  const handleLogoClick = () => {
    navigate('/home')
  }

  const handleLanguageChange = (lang: string) => {
    i18n.changeLanguage(lang)
    localStorage.setItem('language', lang)
  }

  const languageItems: MenuProps['items'] = [
    {
      key: 'zh',
      label: t('common.chinese'),
      onClick: () => handleLanguageChange('zh')
    },
    {
      key: 'en',
      label: t('common.english'),
      onClick: () => handleLanguageChange('en')
    }
  ]

  const currentKey =
    menuItems.find(({ key }) => location.pathname === key || location.pathname.startsWith(`${key}/`))?.key ??
    location.pathname

  // 移动端视图
  if (isMobile) {
    return (
      <NavbarContainer>
        <NavbarContent>
          <Logo onClick={handleLogoClick}>
            <img src={logoImage} alt="Logo" />
            <span>ChattyPlay</span>
          </Logo>
          <NavbarActions>
            <Dropdown menu={{ items: languageItems }} placement="bottomRight">
              <Button
                type="text"
                aria-label={t('nav.language')}
                icon={<img src={translateImage} alt="" width={24} height={24} />}
                style={{ fontSize: '1.2rem' }}
              />
            </Dropdown>
            {isLoggedIn && (
              <>
                <LogoutButton
                  type="default"
                  icon={<LogoutOutlined />}
                  onClick={handleLogout}
                  size="small"
                  aria-label={t('nav.logout')}
                >
                  <span className="logout-label">{t('nav.logout')}</span>
                </LogoutButton>
                <Dropdown
                  menu={{ items: [] }}
                  dropdownRender={() => (
                    <UserDropdownMenu>
                      <div className="user-info">
                        <span className="user-label">{t('nav.user')}</span>
                        <span className="user-name">{username}</span>
                      </div>
                    </UserDropdownMenu>
                  )}
                  placement="bottomRight"
                  trigger={['hover']}
                >
                  <UserAvatar icon={<UserOutlined />} />
                </Dropdown>
              </>
            )}
            <Button
              type="text"
              aria-label={t('nav.navigationMenu')}
              icon={<MenuOutlined />}
              onClick={() => setDrawerVisible(true)}
              style={{ fontSize: '1.5rem' }}
            />
          </NavbarActions>
        </NavbarContent>

        <Drawer
          title={t('nav.navigationMenu')}
          placement="left"
          onClose={() => setDrawerVisible(false)}
          open={drawerVisible}
        >
          <Menu
            mode="inline"
            selectedKeys={[currentKey]}
            onClick={handleMenuClick}
            items={menuItems}
            style={{ borderRight: 0 }}
          />
        </Drawer>
      </NavbarContainer>
    )
  }

  // PC端视图
  return (
    <NavbarContainer>
      <NavbarContent>
        <Logo onClick={handleLogoClick}>
          <img src={logoImage} alt="Logo" />
          <span>ChattyPlay</span>
        </Logo>

        <Menu
          mode="horizontal"
          selectedKeys={[currentKey]}
          onClick={handleMenuClick}
          items={menuItems}
          style={{ border: 'none', height: '64px', lineHeight: '64px' }}
        />

        <NavbarActions>
          <Dropdown menu={{ items: languageItems }} placement="bottomRight">
            <Button
              type="text"
              aria-label={t('nav.language')}
              icon={<img src={translateImage} alt="" width={24} height={24} />}
              style={{ fontSize: '1.2rem' }}
            />
          </Dropdown>

          {isLoggedIn ? (
            <>
              <LogoutButton
                type="primary"
                icon={<LogoutOutlined />}
                onClick={handleLogout}
                style={{
                  background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                  border: 'none'
                }}
              >
                {t('nav.logout')}
              </LogoutButton>
              <Dropdown
                menu={{ items: [] }}
                dropdownRender={() => (
                  <UserDropdownMenu>
                    <div className="user-info">
                      <span className="user-label">{t('nav.user')}</span>
                      <span className="user-name">{username}</span>
                    </div>
                  </UserDropdownMenu>
                )}
                placement="bottomRight"
                trigger={['hover']}
              >
                <UserAvatar icon={<UserOutlined />} />
              </Dropdown>
            </>
          ) : (
            <Button
              type="primary"
              icon={<UserOutlined />}
              onClick={() => navigate('/')}
              style={{
                borderRadius: '20px',
                height: '36px',
                padding: '0 20px',
                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                border: 'none',
                fontWeight: '500'
              }}
            >
              {t('nav.login')}
            </Button>
          )}
        </NavbarActions>
      </NavbarContent>
    </NavbarContainer>
  )
}

export default Navbar
