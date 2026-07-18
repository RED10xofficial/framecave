# Customer Portal

Next.js 14 App Router customer-facing website with SEO-optimized pages.

## Features

- SEO-optimized home, catalog, and blog pages
- Photo upload flow
- User orders dashboard
- Razorpay webhook API route

## Scripts

- `yarn dev` — Start Next.js dev server (port 3000)
- `yarn build` — Production build
- `yarn start` — Start production server

## Environment

```
NEXT_PUBLIC_API_URL=https://framecave-api.amdofficialmailbox.workers.dev
NEXT_PUBLIC_SITE_URL=https://framecave.creativejiz.com
```

The `/api/razorpay` webhook route forwards to the same backend as `NEXT_PUBLIC_API_URL` (via `shared/api/config`'s `getApiBase()`) — no separate `API_URL` variable is needed. Razorpay keys live only on the backend (see `packages/backend/.dev.vars`).
