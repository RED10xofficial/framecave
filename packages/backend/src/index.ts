import { Hono } from 'hono'
import { cors } from 'hono/cors'
import { uploadPhoto } from './routes/upload'
import { serveFile } from './routes/files'
import { createOrder, getUserOrders } from './routes/orders'
import {
  createRazorpayCheckout,
  razorpayWebhook,
  verifyRazorpayPayment,
} from './routes/payment'
import {
  getAllOrders,
  getDashboardStats,
  getOrdersPaginated,
  getPaymentsPaginated,
  getCustomersPaginated,
  updateOrderStatus,
  updateOrderShipment,
} from './routes/admin'
import {
  getDeliveryPartners,
  createDeliveryPartner,
  updateDeliveryPartner,
  deleteDeliveryPartner,
} from './routes/deliveryPartners'
import {
  getActiveFrames,
  getFramesPaginated,
  createFrame,
  updateFrame,
  deleteFrame,
} from './routes/frames'
import {
  getUserAddresses,
  createUserAddress,
  updateUserAddress,
  deleteUserAddress,
} from './routes/addresses'
import { getCompanySettings, updateCompanySettings } from './routes/companySettings'
import { healthCheck } from './routes/health'
import { signUp, signIn, signOut, getMe, changePassword, refreshTokens, googleSignIn } from './routes/auth'
import { authMiddleware, requireAdmin, requireSelfOrAdmin } from './middleware/auth'
import type { AppContext } from './types/env'

const app = new Hono<AppContext>()

app.use(
  '*',
  cors({
    origin: '*',
    allowHeaders: ['Content-Type', 'Authorization'],
    allowMethods: ['GET', 'POST', 'PATCH', 'DELETE', 'OPTIONS'],
  })
)

// Public routes
app.get('/health', healthCheck)
app.get('/frames', getActiveFrames)
app.get('/company-settings', getCompanySettings)
app.post('/auth/signup', signUp)
app.post('/auth/signin', signIn)
app.post('/auth/google', googleSignIn)
app.post('/auth/refresh', refreshTokens)
app.post('/upload', authMiddleware, uploadPhoto)
app.get('/files/*', serveFile)
app.post('/payment/webhook', razorpayWebhook)

// Auth routes
app.get('/auth/me', authMiddleware, getMe)
app.post('/auth/signout', signOut)
app.post('/auth/change-password', authMiddleware, changePassword)

// Protected user routes
app.post('/orders', authMiddleware, createOrder)
app.post('/payment/razorpay/create', authMiddleware, createRazorpayCheckout)
app.post('/payment/razorpay/verify', authMiddleware, verifyRazorpayPayment)
app.get('/users/:id/orders', authMiddleware, requireSelfOrAdmin('id'), getUserOrders)
app.get('/users/:id/addresses', authMiddleware, requireSelfOrAdmin('id'), getUserAddresses)
app.post('/users/:id/addresses', authMiddleware, requireSelfOrAdmin('id'), createUserAddress)
app.patch(
  '/users/:id/addresses/:addressId',
  authMiddleware,
  requireSelfOrAdmin('id'),
  updateUserAddress
)
app.delete(
  '/users/:id/addresses/:addressId',
  authMiddleware,
  requireSelfOrAdmin('id'),
  deleteUserAddress
)

// Admin routes
app.get('/admin/dashboard', authMiddleware, requireAdmin, getDashboardStats)
app.get('/admin/orders/list', authMiddleware, requireAdmin, getOrdersPaginated)
app.get('/admin/payments', authMiddleware, requireAdmin, getPaymentsPaginated)
app.get('/admin/customers', authMiddleware, requireAdmin, getCustomersPaginated)
app.get('/admin/frames/list', authMiddleware, requireAdmin, getFramesPaginated)
app.post('/admin/frames', authMiddleware, requireAdmin, createFrame)
app.patch('/admin/frames/:id', authMiddleware, requireAdmin, updateFrame)
app.delete('/admin/frames/:id', authMiddleware, requireAdmin, deleteFrame)
app.get('/admin/orders', authMiddleware, requireAdmin, getAllOrders)
app.patch('/admin/orders/:id/status', authMiddleware, requireAdmin, updateOrderStatus)
app.patch('/admin/orders/:id/shipment', authMiddleware, requireAdmin, updateOrderShipment)
app.get('/admin/delivery-partners', authMiddleware, requireAdmin, getDeliveryPartners)
app.post('/admin/delivery-partners', authMiddleware, requireAdmin, createDeliveryPartner)
app.patch('/admin/delivery-partners/:id', authMiddleware, requireAdmin, updateDeliveryPartner)
app.delete('/admin/delivery-partners/:id', authMiddleware, requireAdmin, deleteDeliveryPartner)
app.patch('/admin/company-settings', authMiddleware, requireAdmin, updateCompanySettings)

export default app
