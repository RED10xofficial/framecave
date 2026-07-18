import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { setApiBase } from '@shared'
import { ThemeProvider } from './context/ThemeContext'
import { AdminLayout } from './layouts/AdminLayout'
import { DashboardPage } from './pages/admin/DashboardPage'
import { AdminOrdersPage } from './pages/admin/OrdersPage'
import { PaymentsPage } from './pages/admin/PaymentsPage'
import { CustomersPage } from './pages/admin/CustomersPage'
import { FramesPage } from './pages/admin/FramesPage'
import { DeliveryPartnersPage } from './pages/admin/DeliveryPartnersPage'
import { CompanySettingsPage } from './pages/admin/CompanySettingsPage'
import { LoginPage } from './pages/LoginPage'
import { SignupPage } from './pages/SignupPage'
import { ProtectedRoute } from './components/ProtectedRoute'
import './index.css'

setApiBase(import.meta.env.VITE_API_URL || 'https://framecave-api.amdofficialmailbox.workers.dev')

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <ThemeProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Navigate to="/admin" replace />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/signup" element={<SignupPage />} />
          <Route
            path="/admin"
            element={
              <ProtectedRoute requiredType="admin">
                <AdminLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<DashboardPage />} />
            <Route path="orders" element={<AdminOrdersPage />} />
            <Route path="payments" element={<PaymentsPage />} />
            <Route path="customers" element={<CustomersPage />} />
            <Route path="frames" element={<FramesPage />} />
            <Route path="delivery-partners" element={<DeliveryPartnersPage />} />
            <Route path="company-settings" element={<CompanySettingsPage />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </ThemeProvider>
  </React.StrictMode>
)
