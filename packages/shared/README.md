# @shared

Shared TypeScript types, utilities, API client, and constants used across all FrameCave packages.

## Contents

- **types/** — User, Order, Frame, CropData interfaces
- **utils/** — Date and currency formatting helpers
- **api/** — REST API client for backend communication
- **constants/** — Frame types, pricing, and order statuses

## Usage

```typescript
import { Order, formatCurrency, FRAME_PRICING } from '@shared'
import { uploadPhoto } from '@shared/api/client'
```

## Scripts

- `yarn build` — Compile TypeScript to `dist/`
- `yarn dev` — Watch mode compilation
