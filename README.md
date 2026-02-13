# Task Front

Task Front is a Next.js dashboard app with locale-prefixed routes, cookie auth, and data modules for users, products, and games.

## Tech Stack
- Next.js 16 + React 19 + TypeScript
- `next-intl` (`en`, `fa`)
- TanStack Query
- Tailwind CSS + Radix UI
- Storybook 10

## UI Inspiration
- The dashboard visual direction is inspired by Chakra UI showcase patterns.
- Implementation remains custom and built with this project's Tailwind + Radix component system.

## Requirements
- Node.js 20+ (Node.js 24 matches the Docker image)
- pnpm 10+
- Docker (optional)

## Setup
1. Install dependencies:
   `pnpm install`
2. Create `.env.local` (or `.env`) with at least:

```env
NEXT_PUBLIC_BASE_URL=https://dummyjson.com
RAWG_API_KEY=your_rawg_api_key
NEXT_PUBLIC_RAWG_BASE_URL=https://api.rawg.io/api
NEXT_PUBLIC_API_BASE_URL=
NEXT_PUBLIC_API_WITH_CREDENTIALS=true
# Optional, only needed for server-side axios client usage:
# API_BASE_URL=http://localhost:3000
```

3. Start the dev server:
   `pnpm dev`
4. Open:
   `http://localhost:3000`

## Environment Variables
- `NEXT_PUBLIC_BASE_URL`: DummyJSON base URL for auth/users/products.
- `RAWG_API_KEY`: RAWG key (required, server-side only).
- `RAWG_BASE_URL` or `NEXT_PUBLIC_RAWG_BASE_URL`: optional RAWG base URL override.
- `NEXT_PUBLIC_API_BASE_URL`: optional client axios base URL.
- `NEXT_PUBLIC_API_WITH_CREDENTIALS`: client axios credentials mode (`true`/`false`).
- `API_BASE_URL`: server axios base URL (required only when server axios client is used).

## Routes
Public:
- `/{locale}/login`
- `/{locale}/games`
- `/{locale}/games/{id}`
- `/{locale}/demo/select`

Dashboard (requires `accessToken` cookie):
- `/{locale}/dashboard`
- `/{locale}/dashboard/users`
- `/{locale}/dashboard/products`
- `/{locale}/dashboard/games`
- `/{locale}/dashboard/settings`

If `accessToken` is missing, dashboard routes redirect to `/{locale}/login`.

## Scripts
- `pnpm dev`: run local dev server
- `pnpm build`: production build
- `pnpm start`: run production server
- `pnpm lint`: ESLint with zero warnings
- `pnpm lint:fix`: auto-fix lint issues
- `pnpm typecheck`: TypeScript check
- `pnpm format`: Prettier write
- `pnpm format:check`: Prettier check
- `pnpm validate`: lint + typecheck
- `pnpm check-all`: format:check + lint + typecheck
- `pnpm fix-all`: lint:fix + format
- `pnpm storybook`: run Storybook
- `pnpm build-storybook`: build static Storybook

`Makefile` mirrors the same workflows (`make dev`, `make validate`, `make storybook`, and others).

## Architecture Overview
- i18n routes live under `app/[locale]` with messages in `src/messages`.
- Auth endpoints live under `app/api/auth/{login,refresh,me,logout}` and manage HTTP-only cookies.
- RAWG proxy endpoints live under `app/api/rawg/*` and keep the API key server-side.
- Data services live in:
  - `src/services/users-api.ts`
  - `src/services/products-api.ts`
  - `src/services/rawg-api.ts`
- Reusable UI primitives live under `src/components/ui/*`.

## Provider Notes
DummyJSON cannot combine these server-side in one request:
- `/users/search` + `/users/filter`
- `/products/search` + `/products/category`

For these cases, the app fetches the best server-side result first, then applies remaining filters/pagination client-side.

## Storybook
- Start: `pnpm storybook`
- Build: `pnpm build-storybook`
- Stories are colocated under `src/components/**/*.stories.tsx`

## Docker
Build image:
`docker build -t task-front .`

Run container:
`docker run --env-file .env.production -p 3000:3000 task-front`

The Docker build uses Next.js standalone output (`server.js`).

## Assignment File
- Original source: `FrontEndTast.pdf`
- Expected local path: `./FrontEndTast.pdf`
