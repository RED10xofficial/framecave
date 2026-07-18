# Frontend (Admin Portal)

React + Vite admin portal and user dashboard for FrameCave.

## Features

- Admin order management with status updates
- Photo upload with crop tool
- Razorpay payment integration
- Order history for users

## Scripts

- `yarn dev` — Start Vite dev server
- `yarn build` — Production build to `dist/`
- `yarn preview` — Preview production build
- `yarn deploy` — Build and deploy to Cloudflare Workers (static assets + SPA routing)

## Deployment

The admin portal is a React SPA deployed as **Cloudflare Workers static assets**. `wrangler.jsonc` sets `not_found_handling: "single-page-application"` so deep links like `/admin/orders` serve `index.html` on refresh.

## Environment

Create `.env.local`:

```
VITE_RAZORPAY_KEY=your_razorpay_key
VITE_API_URL=https://api.framecave.com
```
