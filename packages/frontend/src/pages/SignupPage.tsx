import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Alert, Button, Card, Form, Input, Typography, theme } from 'antd'
import { LockOutlined, MailOutlined, PhoneOutlined, UserOutlined } from '@ant-design/icons'
import { Logo } from '../components/Logo'
import { useAuth } from '../hooks/useAuth'
import { useTheme } from '../context/ThemeContext'

const { Title, Text } = Typography

export function SignupPage() {
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const { signup } = useAuth('admin')
  const { isDark } = useTheme()
  const { token } = theme.useToken()
  const navigate = useNavigate()

  const handleSubmit = async (values: {
    fullname: string
    email: string
    phone: string
    password: string
  }) => {
    setError(null)
    setSubmitting(true)
    try {
      await signup({ ...values, user_type: 'admin' })
      navigate('/admin')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Sign up failed')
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
            Create Admin Account
          </Title>
          <Text type="secondary">Register for the FrameCave admin portal</Text>
        </div>

        {error && <Alert type="error" message={error} showIcon style={{ marginBottom: 20 }} />}

        <Form layout="vertical" onFinish={handleSubmit} requiredMark={false} size="large">
          <Form.Item name="fullname" label="Full name" rules={[{ required: true }]}>
            <Input prefix={<UserOutlined style={{ color: token.colorTextTertiary }} />} />
          </Form.Item>
          <Form.Item
            name="email"
            label="Email"
            rules={[{ required: true, type: 'email' }]}
          >
            <Input prefix={<MailOutlined style={{ color: token.colorTextTertiary }} />} />
          </Form.Item>
          <Form.Item name="phone" label="Phone" rules={[{ required: true }]}>
            <Input prefix={<PhoneOutlined style={{ color: token.colorTextTertiary }} />} placeholder="+91 9876543210" />
          </Form.Item>
          <Form.Item
            name="password"
            label="Password"
            rules={[{ required: true, min: 8 }]}
          >
            <Input.Password prefix={<LockOutlined style={{ color: token.colorTextTertiary }} />} />
          </Form.Item>
          <Form.Item style={{ marginBottom: 12 }}>
            <Button type="primary" htmlType="submit" block loading={submitting}>
              Sign Up
            </Button>
          </Form.Item>
        </Form>

        <Text type="secondary" style={{ display: 'block', textAlign: 'center', fontSize: 13 }}>
          Already have an account?{' '}
          <Link to="/login" style={{ color: token.colorPrimary }}>
            Sign in
          </Link>
        </Text>
      </Card>
    </div>
  )
}
