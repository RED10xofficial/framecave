# FrameCave

Custom frame company monorepo — upload photos, choose frames, and order online.

## Packages

| Package | Description | Tech Stack |
|---------|-------------|------------|
| `@shared` | Shared types, utils, API client | TypeScript |
| `backend` | REST API | Hono.js + Cloudflare Workers |
| `frontend` | Admin portal & dashboard | React + Vite |
| `customer-portal` | Public website (SEO) | Next.js 14 |
| `mobile` | Mobile app (future) | React Native + Expo |

## Getting Started

```bash
# Install dependencies
yarn install

# Build all packages
yarn build

# Start all dev servers
yarn dev
```

## Scripts

- `yarn dev` — Start all packages in development mode
- `yarn build` — Build all packages
- `yarn lint` — Lint all packages
- `yarn format` — Format code with Prettier
- `yarn deploy:backend` — Deploy API to Cloudflare Workers
- `yarn deploy:frontend` — Deploy admin portal to Cloudflare Pages
- `yarn deploy:customer` — Deploy customer portal to Vercel

## Requirements

- Node.js >= 20.0.0
- Yarn (classic or berry)

## Environment

Copy `.env.example` to `.env` and fill in your credentials.


## Accounts
Cloudflare - official
google auth - personal
pingram - personal

