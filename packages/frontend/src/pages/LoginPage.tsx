import { useState } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { Alert, Button, Card, Form, Input, Typography, theme } from 'antd'
import { LockOutlined, MailOutlined } from '@ant-design/icons'
import { Logo } from '../components/Logo'
import { useAuth } from '../hooks/useAuth'
import { useTheme } from '../context/ThemeContext'

const { Title, Text } = Typography

export function LoginPage() {
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const { login } = useAuth('admin')
  const { isDark } = useTheme()
  const { token } = theme.useToken()
  const navigate = useNavigate()
  const location = useLocation()
  const from = (location.state as { from?: string })?.from || '/admin'

  const handleSubmit = async (values: { email: string; password: string }) => {
    setError(null)
    setSubmitting(true)
    try {
      await login(values.email, values.password)
      navigate(from.startsWith('/admin') ? from : '/admin')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Login failed')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div
      className="auth-page"
      style={{
        background: isDark
          ? 'radial-gradient(ellipse at top, #1a1f2e 0%, #0c0e12 70%)'
          : 'radial-gradient(ellipse at top, #eef2ff 0%, #f0f2f5 70%)',
      }}
    >
      <Card
        className="auth-card"
        bordered={false}
        style={{
          boxShadow: isDark ? '0 8px 32px rgba(0,0,0,0.4)' : '0 8px 32px rgba(99,102,241,0.08)',
          border: `1px solid ${token.colorBorderSecondary}`,
        }}
      >
        <div style={{ textAlign: 'center', marginBottom: 28 }}>
          <Logo height={44} style={{ marginBottom: 16 }} />
          <Title level={3} style={{ margin: 0, fontWeight: 600 }}>
            Admin Sign In
          </Title>
          <Text type="secondary">FrameCave admin portal</Text>
        </div>

        {error && <Alert type="error" message={error} showIcon style={{ marginBottom: 20 }} />}

        <Form layout="vertical" onFinish={handleSubmit} requiredMark={false} size="large">
          <Form.Item
            name="email"
            label="Email"
            rules={[{ required: true, type: 'email', message: 'Enter a valid email' }]}
          >
            <Input prefix={<MailOutlined style={{ color: token.colorTextTertiary }} />} placeholder="admin@framecave.com" />
          </Form.Item>
          <Form.Item
            name="password"
            label="Password"
            rules={[{ required: true, min: 8, message: 'Minimum 8 characters' }]}
          >
            <Input.Password prefix={<LockOutlined style={{ color: token.colorTextTertiary }} />} placeholder="••••••••" />
          </Form.Item>
          <Form.Item style={{ marginBottom: 12 }}>
            <Button type="primary" htmlType="submit" block loading={submitting}>
              Sign In
            </Button>
          </Form.Item>
        </Form>

        <Text type="secondary" style={{ display: 'block', textAlign: 'center', fontSize: 13 }}>
          Need an admin account?{' '}
          <Link to="/signup" style={{ color: token.colorPrimary }}>
            Sign up
          </Link>
        </Text>
      </Card>
    </div>
  )
}
