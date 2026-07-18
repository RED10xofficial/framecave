# Backend API

Hono.js API running on Cloudflare Workers with D1, KV, and R2 storage.

## Cloudflare resources (configured)

| Resource | Name | ID |
|----------|------|-----|
| Account | amdofficialmailbox@gmail.com | `cb73cc99fb373aef7e10c492a13139ca` |
| Worker | framecave-api | https://framecave-api.amdofficialmailbox.workers.dev |
| D1 | framecave-db | `7c3632f8-5893-43e5-9e5a-90bf751df0f0` |
| KV | FRAMECAVE_KV | `53e362f2b1454c8dadcd4c7e5dd7c533` |
| R2 | framecave-uploads | **Pending — enable R2 in dashboard** |

## Local development

```bash
cp .dev.vars.example .dev.vars   # add Razorpay keys
yarn dev
```

## Deploy

```bash
yarn deploy
```

## D1 database

### Fresh database (new install)

Creates all tables including `frames`. No frame rows are inserted — add your product in **Admin → Frames** after migration.

```bash
cd packages/backend

# Local
npx wrangler d1 execute framecave-db --local --file=src/db/schema.sql

# Production
npx wrangler d1 execute framecave-db --remote --file=src/db/schema.sql
```

### Existing database (already running orders)

Use the frames migration once. File: **`src/db/migrate-add-frames.sql`**

```bash
cd packages/backend

# Local
npx wrangler d1 execute framecave-db --local --file=src/db/migrate-add-frames.sql

# Production
npx wrangler d1 execute framecave-db --remote --file=src/db/migrate-add-frames.sql
```

If `ALTER TABLE orders ADD COLUMN frame_id` fails with “duplicate column”, the migration already ran — you can ignore that step.

### Add your one frame (required)

The customer portal and mobile load frames from **`GET /frames`**. With no rows, the builder shows “No frames available”.

**Option A — Admin UI (recommended)**

1. Deploy or run the backend with the migration applied.
2. Log in to the admin panel → **Frames** → **Add frame**.
3. Fill in name, image URL, price, optional offer price, keep **Active** on.

**Option B — SQL (one-off)**

```bash
npx wrangler d1 execute framecave-db --local --command "
INSERT INTO frames (id, name, image, price, offer_price, is_active)
VALUES (
  '$(uuidgen | tr '[:upper:]' '[:lower:]')',
  'Premium Frame',
  'https://your-image-url.example/frame.jpg',
  999,
  NULL,
  1
);"
```

Replace name, image URL, and price with your values. Use `--remote` for production.

Verify:

```bash
npx wrangler d1 execute framecave-db --local --command "SELECT id, name, price FROM frames;"
curl http://localhost:8787/frames
```

## Enable R2 (one-time, manual)

1. Open [Cloudflare Dashboard → R2](https://dash.cloudflare.com/?to=/:account/r2/overview)
2. Click **Enable R2**
3. Uncomment the `[[r2_buckets]]` block in `wrangler.toml`
4. Run:
   ```bash
   npx wrangler r2 bucket create framecave-uploads
   npx wrangler deploy
   ```

## Secrets (production)

```bash
npx wrangler secret put RAZORPAY_SECRET
npx wrangler secret put RAZORPAY_KEY
```

## Health check

```bash
curl https://framecave-api.amdofficialmailbox.workers.dev/health
```
