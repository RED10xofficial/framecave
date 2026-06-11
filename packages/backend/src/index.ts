import { Hono } from 'hono'
import { cors } from 'hono/cors'
import { uploadPhoto } from './routes/upload'
import { createOrder, getUserOrders } from './routes/orders'
import { razorpayWebhook } from './routes/payment'
import { getAllOrders, updateOrderStatus } from './routes/admin'
import type { Env } from './routes/upload'

const app = new Hono<{ Bindings: Env }>()

app.use('*', cors())

// Routes
app.post('/upload', uploadPhoto)
app.post('/orders', createOrder)
app.get('/users/:id/orders', getUserOrders)
app.post('/payment/webhook', razorpayWebhook)
app.get('/admin/orders', getAllOrders)
app.patch('/admin/orders/:id/status', updateOrderStatus)

export default app
