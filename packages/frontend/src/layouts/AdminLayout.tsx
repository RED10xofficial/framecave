import { useState } from 'react'
import { Outlet, useLocation, useNavigate } from 'react-router-dom'
import { Layout, Menu, Avatar, Dropdown, Button, Typography, Space, theme } from 'antd'
import {
  DashboardOutlined,
  ShoppingOutlined,
  CreditCardOutlined,
  PictureOutlined,
  TeamOutlined,
  CarOutlined,
  InfoCircleOutlined,
  MenuFoldOutlined,
  MenuUnfoldOutlined,
  UserOutlined,
  LogoutOutlined,
  LockOutlined,
  SunOutlined,
  MoonOutlined,
} from '@ant-design/icons'
import type { MenuProps } from 'antd'
import { useAuth } from '../hooks/useAuth'
import { useTheme } from '../context/ThemeContext'
import { ChangePasswordModal } from '../components/admin/ChangePasswordModal'
import { Logo } from '../components/Logo'

const { Header, Sider, Content } = Layout
const { Text } = Typography

const SIDEBAR_WIDTH = 260
const SIDEBAR_COLLAPSED = 72

const menuItems = [
  { key: '/admin', icon: <DashboardOutlined />, label: 'Dashboard' },
  { key: '/admin/orders', icon: <ShoppingOutlined />, label: 'Orders' },
  { key: '/admin/payments', icon: <CreditCardOutlined />, label: 'Payments' },
  { key: '/admin/customers', icon: <TeamOutlined />, label: 'Customers' },
  { key: '/admin/frames', icon: <PictureOutlined />, label: 'Frames' },
  { key: '/admin/delivery-partners', icon: <CarOutlined />, label: 'Delivery partners' },
  { key: '/admin/company-settings', icon: <InfoCircleOutlined />, label: 'Company Info' },
]

export function AdminLayout() {
  const [collapsed, setCollapsed] = useState(false)
  const [passwordOpen, setPasswordOpen] = useState(false)
  const { user, logout } = useAuth('admin')
  const { isDark, toggleTheme } = useTheme()
  const navigate = useNavigate()
  const location = useLocation()
  const { token } = theme.useToken()

  const selectedKey =
    menuItems.find((item) =>
      item.key === '/admin'
        ? location.pathname === '/admin'
        : location.pathname.startsWith(item.key)
    )?.key || '/admin'

  const onMenuClick: MenuProps['onClick'] = ({ key }) => navigate(key)

  const userMenuItems: MenuProps['items'] = [
    {
      key: 'password',
      icon: <LockOutlined />,
      label: 'Change Password',
      onClick: () => setPasswordOpen(true),
    },
    { type: 'divider' },
    {
      key: 'logout',
      icon: <LogoutOutlined />,
      label: 'Logout',
      danger: true,
      onClick: async () => {
        await logout()
        navigate('/login')
      },
    },
  ]

  const siderStyle: React.CSSProperties = {
    background: token.Layout?.siderBg,
    borderRight: `1px solid ${token.colorBorder}`,
    position: 'sticky',
    top: 0,
    height: '100vh',
    overflow: 'auto',
  }

  const logoStyle: React.CSSProperties = {
    height: 64,
    display: 'flex',
    alignItems: 'center',
    paddingInline: collapsed ? 16 : 24,
    borderBottom: `1px solid ${token.colorBorder}`,
    background: token.Layout?.siderBg,
    flexShrink: 0,
  }

  const headerStyle: React.CSSProperties = {
    background: token.Layout?.headerBg,
    borderBottom: `1px solid ${token.colorBorder}`,
    padding: '0 24px',
    height: 64,
    lineHeight: '64px',
    position: 'sticky',
    top: 0,
    zIndex: 10,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
  }

  return (
    <Layout style={{ minHeight: '100vh', background: token.colorBgLayout }}>
      <Sider
        trigger={null}
        collapsible
        collapsed={collapsed}
        width={SIDEBAR_WIDTH}
        collapsedWidth={SIDEBAR_COLLAPSED}
        theme={isDark ? 'dark' : 'light'}
        style={siderStyle}
      >
        <div style={logoStyle}>
          <Logo height={collapsed ? 28 : 32} />
        </div>

        <Menu
          theme={isDark ? 'dark' : 'light'}
          mode="inline"
          selectedKeys={[selectedKey]}
          items={menuItems}
          onClick={onMenuClick}
          style={{
            background: 'transparent',
            border: 'none',
            padding: '12px 0',
          }}
        />
      </Sider>

      <Layout style={{ background: token.colorBgLayout }}>
        <Header style={headerStyle}>
          <Space size={12}>
            <Button
              type="text"
              icon={collapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
              onClick={() => setCollapsed(!collapsed)}
              style={{ color: token.colorTextSecondary }}
            />
            <Text type="secondary" style={{ fontSize: 14 }}>
              Admin Portal
            </Text>
          </Space>

          <Space size={8}>
            <Button
              type="text"
              shape="circle"
              icon={isDark ? <SunOutlined /> : <MoonOutlined />}
              onClick={toggleTheme}
              style={{
                color: isDark ? '#fbbf24' : token.colorPrimary,
              }}
              title={isDark ? 'Light mode' : 'Dark mode'}
            />
            <Dropdown menu={{ items: userMenuItems }} placement="bottomRight" trigger={['click']}>
              <Space
                style={{
                  cursor: 'pointer',
                  padding: '6px 10px',
                  borderRadius: token.borderRadius,
                  transition: 'background 0.2s',
                }}
                className="admin-user-trigger"
              >
                <Avatar
                  size={32}
                  icon={<UserOutlined />}
                  style={{
                    background: 'linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)',
                  }}
                />
                <div className="admin-user-info" style={{ lineHeight: 1.3 }}>
                  <Text style={{ fontSize: 13, fontWeight: 500, display: 'block' }}>
                    {user?.fullname}
                  </Text>
                  <Text type="secondary" style={{ fontSize: 11 }}>
                    Administrator
                  </Text>
                </div>
              </Space>
            </Dropdown>
          </Space>
        </Header>

        <Content
          style={{
            padding: 24,
            minHeight: 'calc(100vh - 64px)',
            background: token.colorBgLayout,
          }}
        >
          <Outlet />
        </Content>
      </Layout>

      <ChangePasswordModal
        open={passwordOpen}
        onClose={() => setPasswordOpen(false)}
        onPasswordChanged={() => {
          logout()
          navigate('/login')
        }}
      />
    </Layout>
  )
}
