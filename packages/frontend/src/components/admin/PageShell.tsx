import { ReactNode } from 'react'
import { Typography, theme } from 'antd'

const { Title, Text } = Typography

interface PageShellProps {
  title: string
  description?: string
  extra?: ReactNode
  children: ReactNode
  /** Remove inner padding — useful for tables */
  flush?: boolean
}

export function PageShell({ title, description, extra, children, flush }: PageShellProps) {
  const { token } = theme.useToken()

  return (
    <div>
      <div
        style={{
          display: 'flex',
          alignItems: 'flex-start',
          justifyContent: 'space-between',
          marginBottom: 20,
          gap: 16,
          flexWrap: 'wrap',
        }}
      >
        <div>
          <Title level={4} style={{ margin: 0, fontWeight: 600, letterSpacing: '-0.02em' }}>
            {title}
          </Title>
          {description && (
            <Text type="secondary" style={{ fontSize: 14, marginTop: 4, display: 'block' }}>
              {description}
            </Text>
          )}
        </div>
        {extra}
      </div>
      <div
        style={{
          background: token.colorBgContainer,
          borderRadius: token.borderRadiusLG,
          border: `1px solid ${token.colorBorderSecondary}`,
          padding: flush ? 0 : 24,
          overflow: 'hidden',
        }}
      >
        {children}
      </div>
    </div>
  )
}
