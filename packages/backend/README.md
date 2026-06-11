# Backend API

Hono.js API running on Cloudflare Workers with D1 database and R2 storage.

## Features

- Photo upload to Cloudflare R2
- Order management (create, list, update status)
- Razorpay payment webhook handling
- Admin endpoints for order management

## Setup

1. Create a D1 database and R2 bucket in Cloudflare dashboard
2. Update `wrangler.toml` with your database ID and secrets
3. Run migrations: `wrangler d1 execute framecave-db --file=src/db/schema.sql`

## Scripts

- `yarn dev` — Start local development server
- `yarn build` — Type-check with TypeScript
- `yarn deploy` — Deploy to Cloudflare Workers

## Environment

Configure secrets via Wrangler:

```bash
wrangler secret put RAZORPAY_SECRET
```
