import { createContext, useContext, useEffect, useMemo, useState, ReactNode } from 'react'
import { ConfigProvider, theme as antTheme } from 'antd'

type ThemeMode = 'light' | 'dark'

interface ThemeContextValue {
  mode: ThemeMode
  toggleTheme: () => void
  isDark: boolean
}

const ThemeContext = createContext<ThemeContextValue | null>(null)
const STORAGE_KEY = 'framecave_theme'

function buildTheme(isDark: boolean) {
  return {
    algorithm: isDark ? antTheme.darkAlgorithm : antTheme.defaultAlgorithm,
    token: {
      colorPrimary: '#6366f1',
      colorInfo: '#6366f1',
      colorSuccess: '#22c55e',
      colorWarning: '#f59e0b',
      colorError: '#ef4444',
      borderRadius: 10,
      borderRadiusLG: 12,
      fontFamily:
        "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', sans-serif",
      ...(isDark
        ? {
            colorBgLayout: '#0c0e12',
            colorBgContainer: '#151820',
            colorBgElevated: '#1c2030',
            colorBorder: '#2a3040',
            colorBorderSecondary: '#222736',
            colorText: '#e8eaef',
            colorTextSecondary: '#9aa3b5',
            colorTextTertiary: '#6b7385',
            colorFillAlter: '#1a1f2b',
          }
        : {
            colorBgLayout: '#f0f2f5',
            colorBgContainer: '#ffffff',
            colorBgElevated: '#ffffff',
            colorBorder: '#e4e7ec',
            colorBorderSecondary: '#eef0f4',
            colorText: '#111827',
            colorTextSecondary: '#667085',
            colorTextTertiary: '#98a2b3',
            colorFillAlter: '#f9fafb',
          }),
    },
    components: {
      Layout: {
        headerHeight: 64,
        headerPadding: '0 24px',
        bodyBg: isDark ? '#0c0e12' : '#f0f2f5',
        headerBg: isDark ? '#151820' : '#ffffff',
        siderBg: isDark ? '#11141c' : '#ffffff',
        triggerBg: isDark ? '#1c2030' : '#f9fafb',
      },
      Menu: {
        itemHeight: 44,
        itemBorderRadius: 8,
        itemMarginInline: 12,
        itemMarginBlock: 4,
        iconSize: 16,
        iconMarginInlineEnd: 12,
        ...(isDark
          ? {
              itemBg: 'transparent',
              itemColor: '#9aa3b5',
              itemHoverBg: '#1c2030',
              itemHoverColor: '#e8eaef',
              itemSelectedBg: 'rgba(99, 102, 241, 0.15)',
              itemSelectedColor: '#a5b4fc',
            }
          : {
              itemBg: 'transparent',
              itemColor: '#667085',
              itemHoverBg: '#f4f5f7',
              itemHoverColor: '#111827',
              itemSelectedBg: 'rgba(99, 102, 241, 0.08)',
              itemSelectedColor: '#6366f1',
            }),
      },
      Card: {
        paddingLG: 24,
        ...(isDark
          ? { colorBgContainer: '#151820', colorBorderSecondary: '#2a3040' }
          : { colorBgContainer: '#ffffff' }),
      },
      Table: {
        headerBg: isDark ? '#1a1f2b' : '#f9fafb',
        headerColor: isDark ? '#9aa3b5' : '#667085',
        rowHoverBg: isDark ? '#1c2030' : '#f9fafb',
        borderColor: isDark ? '#2a3040' : '#e4e7ec',
      },
      Button: {
        controlHeight: 40,
        paddingContentHorizontal: 16,
      },
    },
  }
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [mode, setMode] = useState<ThemeMode>(() => {
    const stored = localStorage.getItem(STORAGE_KEY) as ThemeMode | null
    return stored === 'dark' ? 'dark' : 'light'
  })

  const isDark = mode === 'dark'
  const themeConfig = useMemo(() => buildTheme(isDark), [isDark])

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, mode)
    document.documentElement.classList.toggle('dark', isDark)
    document.body.style.backgroundColor = isDark ? '#0c0e12' : '#f0f2f5'
  }, [mode, isDark])

  const toggleTheme = () => setMode((m) => (m === 'light' ? 'dark' : 'light'))

  return (
    <ThemeContext.Provider value={{ mode, toggleTheme, isDark }}>
      <ConfigProvider theme={themeConfig}>{children}</ConfigProvider>
    </ThemeContext.Provider>
  )
}

export function useTheme() {
  const ctx = useContext(ThemeContext)
  if (!ctx) throw new Error('useTheme must be used within ThemeProvider')
  return ctx
}
