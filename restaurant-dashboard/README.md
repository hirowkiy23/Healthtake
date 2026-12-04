# Healthtake — Restaurant Partner Dashboard

React + TypeScript web dashboard for restaurant owners. Integrates with the
Healthtake Supabase backend (Sprint 1) and Node/Express API.

## Features

- **Authentication** — Supabase Auth with `restaurant_owner` role guard.
  Non-owner accounts (customers, drivers) are rejected and redirected.
- **Dashboard overview** — restaurant name, open/closed status, and live
  order stats (new / in-kitchen / delivered / revenue).
- **Restaurant profile** — edit name, description, address, and restaurant
  image; toggle open/closed (`restaurants.is_open`).
- **Menu management** — full CRUD with IDR pricing, food image upload, and
  availability toggle (`menu_items.is_available`).
- **Order management** — accept / reject / start-preparing / mark-ready, with
  live Realtime updates when new orders arrive or statuses change.
- **Order history** — completed/rejected/cancelled orders with filtering by
  status and search by order ID / customer.
- **Settings** — account info and logout.

## Prerequisites

- Node.js ≥ 20
- Supabase running locally (`supabase start`) with the Sprint 1 migrations and
  seed applied.
- The Healthtake backend (`backend/`) running on `http://localhost:3000`.

## Setup

```bash
cd restaurant-dashboard
npm install
cp .env.example .env.local   # then fill in real values
npm run dev                  # http://localhost:5174
```

### Environment (`.env.local`)

| Variable | Purpose |
|---|---|
| `VITE_SUPABASE_URL` | Supabase API URL (e.g. `http://127.0.0.1:54321`) |
| `VITE_SUPABASE_ANON_KEY` | Supabase anon/public key (never the service-role key) |
| `VITE_BACKEND_URL` | Healthtake backend base URL (default `http://localhost:3000`) |

## Scripts

```bash
npm run dev        # start Vite dev server
npm run build      # typecheck + production build
npm run typecheck  # TypeScript only
npm test           # vitest unit tests
```

## Demo account

```
Email:    owner.grillfit@example.com
Password: test123456
```

## Architecture

```
src/
├── components/
│   ├── layout/     DashboardLayout (sidebar + header + routing)
│   └── common/     Card, buttons, modal, status badge, empty/error states
├── pages/          Login, Overview, Orders, Menu, History, Profile, Settings
├── services/       supabase client, REST API client, domain service
├── context/        AuthContext (session + role guard)
├── hooks/          useDashboardData (data fetching + Realtime subscription)
├── types/          domain models matching the Supabase schema
└── utils/          IDR/date formatting, order-transition parity helpers
```

## Security

- The Supabase **service-role key is never exposed** to the frontend; only the
  anon key is used client-side.
- All privileged operations (menu CRUD, order status transitions) go through
  the backend, which enforces the `restaurant_owner` role and row-level
  security / ownership checks.
- Owner read endpoints (`/api/restaurants/me`, `/me/menu`, `/me/orders`) are
  scoped server-side to the authenticated owner's own restaurant.
- Order status transitions are validated by a database trigger
  (`is_valid_order_status_transition`); the dashboard UI mirrors that guard.

## Tests

20 unit tests cover IDR/date formatting and order-transition/grouping logic.

```bash
npm test
```
