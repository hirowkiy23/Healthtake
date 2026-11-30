# Healthtake

Healthy and nutritious food delivery platform built for university students and residents within **1–2 km of Universitas Multimedia Nusantara (UMN), Gading Serpong, Indonesia**.

Inspired by GrabFood and GoFood, **Healthtake** exclusively connects customers with wholesome, balanced, and affordable meals—never fast-food chains or ultra-processed junk food.

---

## Overview

- **Service Area:** ~1–2 km radius centered on UMN, Gading Serpong.
- **Mission:** Make healthy, protein-rich, natural-ingredient meals accessible, affordable, and convenient for campus life.
- **Full Product Specification:** See [`docs/SPEC.md`](docs/SPEC.md).

## Sprint 1 — Database & Backend Foundation

This repository currently contains:

1. **The React prototype UI** (root `src/`, run with Vite).
2. **Supabase database foundation** — versioned migrations, seed data, storage buckets, Realtime publication, and SQL test scripts in `supabase/`.
3. **Node.js + TypeScript backend foundation** — Express API skeleton with auth, RBAC, validation, and centralized error handling in `backend/`.
4. **Shared domain types** — canonical TypeScript types in `packages/shared-types/`.

The eight production tables are `profiles`, `restaurants`, `menu_items`, `driver_profiles`, `orders`, `order_items`, `payments`, and `order_status_history`.

> Note: the legacy prototype schema at `supabase/schema.sql` predates Sprint 1 and is retained for reference only. Production schema lives in `supabase/migrations/` (see below).

---

## Food Selection Policy

### Allowed
- Healthy Indonesian home-cooked meals
- Warteg with balanced meal options
- Grilled chicken and fish
- Rice bowls with vegetables and protein
- Fresh salads
- Traditional Indonesian dishes prepared with natural ingredients and spices
- Healthy soups
- Fresh fruit and low-sugar beverages
- Whole-food-based meals

### Not Allowed
- Fast-food chains (McDonald's, KFC, Burger King, etc.)
- Highly processed food
- Meals primarily consisting of unhealthy fried food
- Restaurants mainly selling junk food
- Food and beverages with excessive added sugar

## User Roles

1. **Customer** — Browse nearby healthy restaurants, filter by category, inspect nutrition info, manage cart, place orders, track real-time delivery status, and leave reviews.
2. **Restaurant Owner** — Manage incoming/active orders, update preparation status, maintain food menus, toggle availability, and review sales summaries.
3. **Driver** — Toggle online/offline status, accept delivery requests, view pickup and drop-off locations, update delivery milestones, and track earnings.
4. **Admin** — Trusted administrative access across the platform.

## Order Statuses

`pending` → `accepted` → `preparing` → `ready_for_pickup` → `picked_up` → `delivered`
(`rejected` and `cancelled` are terminal for their respective branches.)

## Design Identity

| Token | Hex | Usage |
|---|---|---|
| Primary (Natural Green) | `#2E7D32` | Primary CTAs, active tabs, highlights |
| Accent (Dark Green) | `#1B4332` | Badges, headers, strong emphasis |
| Secondary (Cream) | `#F6F4EE` | Cards, category pills, warm surfaces |
| Background (Soft White) | `#FAFAF8` | Page canvas |
| Text (Dark Charcoal) | `#1F2933` | Primary typography |

## Tech Stack

- **Frontend:** React 19, TypeScript, Vite, React Router
- **Styling:** Tailwind CSS v4 (`@tailwindcss/vite`)
- **Icons:** Lucide React
- **Backend:** Node.js 20+, TypeScript strict mode, Express 4, Zod validation
- **Database / Auth / Storage / Realtime:** Supabase (PostgreSQL 15+)

---

## Project Structure

```text
Healthtake/
├── backend/
│   ├── src/
│   │   ├── config/          # env + Supabase client initialization
│   │   ├── routes/          # /api/auth, /api/restaurants, /api/menu, /api/orders, /api/drivers, /api/payments, /api/health
│   │   ├── controllers/     # (reserved for Sprint 2+)
│   │   ├── services/        # business logic (listRestaurants, ...)
│   │   ├── middleware/      # auth, authorize (RBAC), validate, error, supabase context
│   │   ├── types/           # backend domain types
│   │   └── server.ts        # Express entry point
│   ├── .env.example
│   ├── package.json
│   └── tsconfig.json
├── packages/
│   └── shared-types/        # canonical TS types shared across apps
├── supabase/
│   ├── migrations/          # versioned SQL migrations (00000...00008)
│   ├── tests/               # harness + migration/RlS test scripts
│   ├── seed.sql             # idempotent dev seed data (IDR prices)
│   └── config.toml          # Supabase local dev configuration
├── docs/
│   └── SPEC.md              # Full product specification
├── src/                     # React prototype UI (Vite)
│   ├── constants/
│   │   └── serviceArea.ts
│   ├── data/
│   │   └── sampleData.ts
│   ├── lib/
│   │   └── supabase.ts
│   ├── types/
│   │   └── domain.ts
│   └── ...
├── .env.example
├── package.json
└── vite.config.ts
```

---

## Supabase Setup

### Option A — Hosted Supabase (recommended for quick start)

1. Create a project at https://supabase.com.
2. Copy `backend/.env.example` → `backend/.env` and fill in:
   - `SUPABASE_URL` (Project Settings → API)
   - `SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY` (server-side only, never expose to frontends)
3. Apply migrations in the SQL Editor in filename order (`00000` → `00008`).
4. (Optional) Run `supabase/seed.sql` against a development project.

### Option B — Local Supabase CLI

1. Install the Supabase CLI: `brew install supabase/tap/supabase`.
2. From the repo root:
   ```bash
   supabase start
   supabase db reset     # applies migrations + seed
   ```
3. Local credentials are printed by `supabase start`.

> **Local validation without the CLI** (plain PostgreSQL 16):
> The Sprint 1 migrations were validated against a real Postgres 16 instance
> using the Supabase-emulation harness in `supabase/tests/00_harness.sql`.
> See “Testing” below.

---

## Environment Configuration

| Variable | Used by | Notes |
|---|---|---|
| `SUPABASE_URL` | backend | Project URL |
| `SUPABASE_ANON_KEY` | backend, frontend | Publishable key; respects RLS |
| `SUPABASE_SERVICE_ROLE_KEY` | backend only | Bypasses RLS — never ship to clients |
| `PORT` | backend | Default `3000` |
| `NODE_ENV` | backend | `development` / `production` / `test` |
| `CORS_ORIGIN` | backend | Frontend origin (default `http://localhost:5173`) |
| `VITE_SUPABASE_URL` | Vite frontend | Root `.env` |
| `VITE_SUPABASE_ANON_KEY` | Vite frontend | Root `.env` |

- Root `.env.example` documents both backend and Vite variables.
- `backend/.env.example` documents backend-specific variables.
- `.env` files are gitignored — never commit real credentials.

---

## Database Schema Overview

| Table | Purpose | Key relationships |
|---|---|---|
| `profiles` | 1:1 with `auth.users` | `id` → `auth.users(id)` |
| `restaurants` | Restaurant records | `owner_id` → `profiles(id)` |
| `menu_items` | Menu items with live pricing | `restaurant_id` → `restaurants(id)` |
| `driver_profiles` | Driver availability & location | `user_id` → `profiles(id)` |
| `orders` | Customer orders | `customer_id`, `restaurant_id`, `driver_id` |
| `order_items` | Historical line items | `order_id`, `menu_item_id` (nullable snapshot) |
| `payments` | Payment records | `order_id` (unique) |
| `order_status_history` | Append-only status audit | `order_id`, `changed_by` |

- Money is `NUMERIC(12,2)`; prices/totals are computed server-side, never trusted from clients.
- `order_items.subtotal` is `GENERATED ALWAYS AS (unit_price * quantity) STORED`.
- `order_items` snapshot `item_name` and `unit_price` so historical orders survive menu changes.
- `updated_at` is maintained by trigger on all mutable tables.
- Enums: `user_role`, `order_status`, `payment_method`, `payment_status`.

## RLS Security Overview

- RLS is enabled on all eight tables and all storage objects.
- **Customers** read their own profile/orders/payments/history; browse open restaurants & menus; cannot create orders directly, assign drivers, or modify payment status.
- **Restaurant owners** read/update their own restaurant; CRUD their own menu items; read their restaurant's orders. They cannot touch other restaurants or assign themselves as drivers.
- **Drivers** read/update their own driver profile; read orders assigned to them and the delivery information they need.
- **Admins** have authorized cross-platform access via a `profiles.role = 'admin'` check.
- **Role escalation is blocked**: public registration always creates a `customer` profile (trigger ignores registration metadata for roles), and a trigger rejects role changes by non-admins.
- **Order creation** is a `SECURITY DEFINER` RPC (`create_order`) executable only with the service-role key; it computes prices/totals from live menu data inside one transaction and writes `orders`, `order_items`, and `payments`.
- **Status transitions** are guarded: client sessions may only perform legal workflow transitions (validated by a trigger); sensitive order columns and payments cannot be changed by client sessions.
- Supabase Storage buckets: `restaurant-images` and `food-images` are public-read but write-restricted to the owning restaurant (path `{restaurant_id}/...`); `delivery-proofs` is private and accessible only to participants (`{order_id}/...`).
- Supabase Realtime publication includes `orders`, `order_status_history`, and `driver_profiles` (RLS still filters subscription payloads).

---

## Backend Setup

```bash
cd backend
npm install
cp .env.example .env   # fill in real Supabase credentials
npm run dev            # tsx watch mode
```

Production build:

```bash
npm run build
npm start
```

### API routes

| Method | Path | Access |
|---|---|---|
| `GET` | `/api/health` | Public |
| `GET` | `/api/auth/me` | Authenticated |
| `POST` | `/api/auth/create-customer` | Local bootstrap (restrict in prod) |
| `GET` | `/api/restaurants` | Public |
| `GET` | `/api/restaurants/:id` | Public (RLS-filtered) |
| `POST` | `/api/restaurants` | `restaurant_owner`, `admin` |
| `PATCH` | `/api/restaurants/:id` | `restaurant_owner`, `admin` |
| `GET` | `/api/menu?restaurant_id=...` | Public |
| `POST` / `PATCH` / `DELETE` | `/api/menu` | `restaurant_owner`, `admin` |
| `GET` | `/api/orders` | Authenticated (RLS-filtered) |
| `GET` | `/api/orders/:id` | Authenticated (participant) |
| `POST` | `/api/orders` | `customer` (trusted RPC) |
| `PATCH` | `/api/orders/:id/status` | participant (`customer`, `restaurant_owner`, `driver`) |
| `GET` / `PATCH` | `/api/drivers/me` | `driver` |
| `GET` | `/api/payments` | Authenticated (RLS-filtered) |

Backend foundations included: Supabase client configuration, environment management, authentication middleware (`requireAuth`), role-based authorization (`requireRole`), centralized error handling, zod request validation, and health checks. Sprint 2 will fill in the remaining controllers/services.

---

## Testing

### SQL migrations + RLS (real PostgreSQL)

A local PostgreSQL 16 (Homebrew) instance was used for the Sprint 1 test pass.

```bash
# 1. Start Postgres
brew services start postgresql@16

# 2. Create a scratch database with the Supabase-emulation harness
createdb healthtake_test
psql -d healthtake_test -v ON_ERROR_STOP=1 -f supabase/tests/00_harness.sql

# 3. Apply all migrations in order
for f in supabase/migrations/*.sql; do
  psql -d healthtake_test -v ON_ERROR_STOP=1 -f "$f"
done

# 4. Structural validation (tables, FKs, RLS, realtime, storage)
psql -d healthtake_test -v ON_ERROR_STOP=1 -f supabase/tests/migration_test.sql

# 5. Behavioral RLS validation (role isolation, role-change guard, storage, RPC)
psql -d healthtake_test -v ON_ERROR_STOP=1 -f supabase/tests/rls_test.sql
```

**Sprint 1 test results (executed 2026-11-27):**

| # | Test | Result |
|---|---|---|
| 1 | All migrations execute successfully | ✅ PASS |
| 2 | All eight tables created | ✅ PASS |
| 3 | Foreign key relationships exist | ✅ PASS |
| 4 | Automatic profile creation creates `customer` | ✅ PASS |
| 5 | Public registration cannot create elevated roles | ✅ PASS |
| 6 | RLS enabled on all eight tables | ✅ PASS |
| 7 | Customer cannot read other customers' data | ✅ PASS |
| 8 | Restaurant owner cannot modify another restaurant | ✅ PASS |
| 9 | Customer cannot access other customers' orders/items/payments | ✅ PASS |
| 10 | Drivers cannot access unrelated deliveries | ✅ PASS |
| 11 | Customers cannot insert orders directly | ✅ PASS |
| 12 | Customers cannot modify payment status | ✅ PASS |
| 13 | Order history visible only to participants | ✅ PASS |
| 14 | `create_order` RPC is service-role only & computes totals | ✅ PASS |
| 15 | Storage policies enforce ownership/participant access | ✅ PASS |
| 16 | Realtime publication contains required tables | ✅ PASS |
| 17 | Storage buckets exist | ✅ PASS |

### Backend typecheck/build

```bash
cd backend
npm run typecheck
npm run build
```

Both passed for Sprint 1.

### Known limitations / unresolved

- Realtime subscription behavior was validated structurally (publication membership); a live Supabase project is required to exercise end-to-end WebSocket subscriptions.
- The emulation harness (`supabase/tests/00_harness.sql`) is test-only and must never be applied to a production Supabase database.
- Backend routes are foundations only — full business logic lands in Sprint 2.

---

## Customer iOS App (Sprint 3)

The customer iOS application is a SwiftUI + MVVM app in `apps/customer-ios/`.

### Setup

Prerequisites:

- Xcode 26+ (full Xcode, not just CommandLineTools)
- iOS 16.0+ deployment target
- The local Supabase stack and Node backend running (see above)

```bash
# 1. Make sure Supabase + backend are up
supabase start
cd backend && npm run dev

# 2. Generate the Xcode project and build
cd apps/customer-ios
xcodegen generate
xcodebuild -project CustomerApp.xcodeproj \
  -scheme CustomerApp \
  -destination 'platform=iOS Simulator,name=iPhone 17' \
  build

# 3. Run unit tests
xcodebuild -project CustomerApp.xcodeproj \
  -scheme CustomerApp \
  -destination 'platform=iOS Simulator,name=iPhone 17' \
  test
```

If `xcode-select` points at CommandLineTools instead of Xcode, prefix
`DEVELOPER_DIR=/Applications/Xcode.app/Contents/Developer` before `xcodebuild`.

### Configuration

The app reads three values from its generated `Info.plist`:

| Key | Development value | Purpose |
|---|---|---|
| `SupabaseURL` | `http://127.0.0.1:54321` | Local Supabase API |
| `SupabaseAnonKey` | publishable anon key | Supabase SDK client |
| `BackendBaseURL` | `http://127.0.0.1:3000` | Node/Express API |

These are set in `apps/customer-ios/project.yml`. Never put the service-role
key in the iOS app.

### Architecture

```text
apps/customer-ios/Sources/CustomerApp/
├── App/            # CustomerApp entry point, AppState, AppEnvironment
├── Core/
│   ├── Network/    # APIClient (backend REST), APIError
│   ├── Supabase/   # SupabaseManager (anon-key SDK client)
│   └── Extensions/ # IDR formatting, JSON helpers
├── Models/         # User, Restaurant, MenuItem, CartItem, Order, OrderStatus
├── Services/       # Auth, Restaurant, Cart, Order, RealtimeOrder services
├── ViewModels/     # Auth, Home, Restaurant, Cart, Checkout, OrderTracking, Profile
└── Views/          # Auth, Home, Restaurant, Menu, Cart, Checkout, Orders, Profile
```

### Security

- Authentication via the Supabase Swift SDK (session persisted in Keychain).
- Restaurant/menu browsing uses public RLS-filtered reads.
- Orders are created ONLY through the Node backend (`POST /api/orders`), which
  calls the service-role `create_order` RPC. The app sends item IDs +
  quantities + address, never prices or totals.
- The anon key is used for Supabase reads; the service-role key is never in
  the app.
- Customers can only read their own profile/orders/payments via RLS.

### Test results (Sprint 3, executed 2026-11-27)

| # | Test | Result |
|---|---|---|
| 1 | App builds for iPhone 17 simulator | ✅ PASS |
| 2 | Unit tests (13 tests: formatting, status flow, filter, cart rules) | ✅ PASS |
| 3 | Auth login via Supabase (customer1) | ✅ PASS |
| 4 | Restaurant/menu browse via backend | ✅ PASS |
| 5 | Real order placed through backend RPC | ✅ PASS |
| 6 | Backend-computed totals match menu prices | ✅ PASS |
| 7 | Order + line items + payment + status history written transactionally | ✅ PASS |
| 8 | Customer's order list scoped to own orders (RLS) | ✅ PASS |

### Known limitations

- Realtime order tracking is implemented but requires a live Supabase project
  for full end-to-end WebSocket validation on device.
- `online` payment is selectable but the backend currently only records
  `cash_on_delivery` as fully implemented; online payment settlement is out of
  Sprint 3 scope.
- Restaurant/menu images point to placeholder paths; real image upload flow
  via Storage is covered by Sprint 1 storage policies and can be wired in
  Sprint 4.

---

## Driver iOS App (Sprint 4)

The driver iOS application is a SwiftUI + MVVM app in `apps/driver-ios/`.
It completes the order lifecycle: customer places order → restaurant prepares
→ driver picks up → customer receives delivery.

### Setup

Same prerequisites as the Customer App (Xcode 26+, local Supabase + backend
running). Generate and build:

```bash
cd apps/driver-ios
xcodegen generate
xcodebuild -project DriverApp.xcodeproj \
  -scheme DriverApp \
  -destination 'platform=iOS Simulator,name=iPhone 17' \
  build

# Run unit tests
xcodebuild -project DriverApp.xcodeproj \
  -scheme DriverApp \
  -destination 'platform=iOS Simulator,name=iPhone 17' \
  test
```

Configuration keys are set in `apps/driver-ios/project.yml` (same
`SupabaseURL`, `SupabaseAnonKey`, `BackendBaseURL` approach as the Customer
App). A `NSLocationWhenInUseUsageDescription` entry covers CoreLocation.

### Driver App features

- **Authentication** — Supabase Auth; only accounts with the `driver` role
  can enter. Non-driver accounts see an Access Denied screen.
- **Dashboard** — online/offline toggle, active delivery, available requests.
- **Available requests** — ready-for-pickup orders with no assigned driver.
- **Active delivery** — pickup confirmation, MapKit view, delivery completion.
- **History** — completed/rejected/cancelled deliveries.
- **Profile** — driver info, phone, completed-delivery count.

### Backend additions (Sprint 4)

| Method | Path | Access | Purpose |
|---|---|---|---|
| `GET` | `/api/drivers/me` | `driver` | Profile + driver_profile + completed count |
| `PATCH` | `/api/drivers/me/availability` | `driver` | Online/offline + location |
| `POST` | `/api/drivers/location` | `driver` | Location update |
| `GET` | `/api/drivers/deliveries/available` | `driver` | Ready, unassigned orders |
| `GET` | `/api/drivers/deliveries/active` | `driver` | Assigned active orders |
| `POST` | `/api/drivers/deliveries/:id/accept` | `driver` | Atomic assignment |
| `POST` | `/api/drivers/deliveries/:id/pickup` | `driver` | Confirm pickup |
| `POST` | `/api/drivers/deliveries/:id/complete` | `driver` | Confirm delivery |
| `GET` | `/api/drivers/deliveries/history` | `driver` | Delivery history |
| `GET` | `/api/orders/:id/driver-location` | `customer` | Assigned driver location |

Atomicity for assignment: a single `UPDATE ... WHERE driver_id IS NULL AND
status = 'ready_for_pickup'` with Postgres row locking prevents two drivers
from accepting the same order. Pickup and completion use the same guarded
single-update pattern.

### Test results (Sprint 4, executed 2026-11-27)

| # | Test | Result |
|---|---|---|
| 1 | Driver app builds for iPhone 17 simulator | ✅ PASS |
| 2 | Driver unit tests (6 tests) | ✅ PASS |
| 3 | Driver login + role validation (`/api/drivers/me`) | ✅ PASS |
| 4 | Non-driver account blocked (403 FORBIDDEN) | ✅ PASS |
| 5 | Driver toggles availability online | ✅ PASS |
| 6 | Customer → restaurant → ready_for_pickup workflow | ✅ PASS |
| 7 | Driver sees available request | ✅ PASS |
| 8 | Driver accepts atomically | ✅ PASS |
| 9 | Second driver cannot accept same order (409) | ✅ PASS |
| 10 | Driver confirms pickup (`picked_up`) | ✅ PASS |
| 11 | Customer sees pickup status | ✅ PASS |
| 12 | Driver confirms delivery (`delivered`) | ✅ PASS |
| 13 | Customer sees delivered status | ✅ PASS |
| 14 | Driver history updated | ✅ PASS |

### Known limitations

- Location updates are periodic (on request / when the delivery screen is
  active); no continuous background tracking. Full background location needs
  a proper background-mode configuration and is out of MVP scope.
- MapKit shows static pins + user location; turn-by-turn navigation hands off
  to Apple Maps.
- Realtime delivery-request push to the Driver App is structural (publication
  membership) — the dashboard refreshes via pull/periodic reload.

---

## Getting Started (Prototype UI)

The React prototype in the repo root runs independently:

```bash
npm install
cp .env.example .env      # optional; without it the UI uses sample data
npm run dev
```

Then open http://localhost:5173.

---

## License

Private project. See `docs/SPEC.md` for product requirements.
