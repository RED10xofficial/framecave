import { useEffect, useState } from 'react'
import { Form, Input, Button, Alert, message, Skeleton } from 'antd'
import { getCompanySettings, updateCompanySettings } from '@shared/api/client'
import type { CompanySettings } from '@shared/types/companySettings'
import { PageShell } from '../../components/admin/PageShell'

const { TextArea } = Input

interface CompanySettingsFormValues {
  about: string
  phone: string
  email: string
}

export function CompanySettingsPage() {
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [form] = Form.useForm<CompanySettingsFormValues>()

  useEffect(() => {
    let cancelled = false

    getCompanySettings()
      .then((settings: CompanySettings) => {
        if (cancelled) return
        form.setFieldsValue({
          about: settings.about,
          phone: settings.phone,
          email: settings.email,
        })
      })
      .catch((err) => {
        if (!cancelled) setError(err instanceof Error ? err.message : 'Failed to load company settings')
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })

    return () => {
      cancelled = true
    }
  }, [form])

  const handleSave = async () => {
    try {
      const values = await form.validateFields()
      setSaving(true)
      await updateCompanySettings({
        about: values.about.trim(),
        phone: values.phone.trim(),
        email: values.email.trim(),
      })
      message.success('Company settings updated')
    } catch (err) {
      if (err instanceof Error && err.message) {
        message.error(err.message)
      }
    } finally {
      setSaving(false)
    }
  }

  return (
    <PageShell
      title="Company Info"
      description="Shown on the Help screen in the customer portal and mobile app"
    >
      {error && <Alert type="error" message={error} showIcon style={{ marginBottom: 20 }} />}

      {loading ? (
        <Skeleton active paragraph={{ rows: 5 }} />
      ) : (
        <Form
          form={form}
          layout="vertical"
          style={{ maxWidth: 560 }}
          onFinish={handleSave}
        >
          <Form.Item
            name="about"
            label="About FrameCave"
            rules={[{ required: true, message: 'About description is required' }]}
          >
            <TextArea rows={5} placeholder="Tell customers what FrameCave does…" />
          </Form.Item>
          <Form.Item
            name="phone"
            label="Support phone number"
            rules={[{ required: true, message: 'Phone number is required' }]}
          >
            <Input placeholder="+91 90000 00000" />
          </Form.Item>
          <Form.Item
            name="email"
            label="Support email"
            rules={[
              { required: true, message: 'Email is required' },
              { type: 'email', message: 'Enter a valid email address' },
            ]}
          >
            <Input placeholder="support@framecave.com" />
          </Form.Item>
          <Form.Item>
            <Button type="primary" htmlType="submit" loading={saving}>
              Save changes
            </Button>
          </Form.Item>
        </Form>
      )}
    </PageShell>
  )
}
