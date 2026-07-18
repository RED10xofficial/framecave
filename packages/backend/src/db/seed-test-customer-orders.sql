-- Seed orders for customer@test.com (Test Customer)
-- User ID: 708030d0-ba58-471c-99c4-c30916998539
-- All orders use the single Premium Frame product.

INSERT INTO orders (
  id,
  user_id,
  delivery_address_id,
  image_url,
  frame_type,
  crop_data,
  amount,
  status,
  razorpay_payment_id,
  razorpay_order_id,
  created_at
) VALUES
  (
    'a1000001-0000-4000-8000-000000000001',
    '708030d0-ba58-471c-99c4-c30916998539',
    NULL,
    'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800',
    'premium',
    '{"x":0,"y":0,"width":800,"height":600,"scale":1.1}',
    999,
    'delivered',
    'pay_test_delivered_001',
    'order_test_delivered_001',
    datetime('now', '-21 days')
  ),
  (
    'a1000001-0000-4000-8000-000000000002',
    '708030d0-ba58-471c-99c4-c30916998539',
    NULL,
    'https://images.unsplash.com/photo-1469474968028-56623f02e42e?w=800',
    'premium',
    '{"x":12,"y":8,"width":780,"height":580,"scale":1.25}',
    999,
    'shipped',
    'pay_test_shipped_002',
    'order_test_shipped_002',
    datetime('now', '-7 days')
  ),
  (
    'a1000001-0000-4000-8000-000000000003',
    '708030d0-ba58-471c-99c4-c30916998539',
    NULL,
    'https://images.unsplash.com/photo-1441974231531-c6227db76b6e?w=800',
    'premium',
    '{"x":0,"y":0,"width":800,"height":600,"scale":1}',
    999,
    'confirmed',
    'pay_test_confirmed_003',
    'order_test_confirmed_003',
    datetime('now', '-2 days')
  ),
  (
    'a1000001-0000-4000-8000-000000000004',
    '708030d0-ba58-471c-99c4-c30916998539',
    NULL,
    'https://images.unsplash.com/photo-1519681393784-d120267933ba?w=800',
    'premium',
    '{"x":0,"y":0,"width":800,"height":600,"scale":0.95}',
    999,
    'pending',
    NULL,
    NULL,
    datetime('now', '-6 hours')
  ),
  (
    'a1000001-0000-4000-8000-000000000005',
    '708030d0-ba58-471c-99c4-c30916998539',
    NULL,
    'https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?w=800',
    'premium',
    '{"x":20,"y":15,"width":760,"height":570,"scale":1.15}',
    999,
    'cancelled',
    NULL,
    NULL,
    datetime('now', '-30 days')
  );
