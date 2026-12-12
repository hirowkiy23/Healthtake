# Healthtake

Healthy and nutritious food delivery platform built for university students and residents within **1–2 km of Universitas Multimedia Nusantara (UMN), Gading Serpong, Indonesia**.

Inspired by GrabFood and GoFood, **Healthtake** exclusively connects customers with wholesome, balanced, and affordable meals—never fast-food chains or ultra-processed junk food.

---

## Overview

- **Service Area:** ~1–2 km radius centered on UMN, Gading Serpong.
- **Mission:** Make healthy, protein-rich, natural-ingredient meals accessible, affordable, and convenient for campus life.
- **Architecture:** Four-app ecosystem (**Customer iOS**, **Driver iOS**, **Restaurant Partner Dashboard**, **Admin Dashboard**) synchronized concurrently via a central **Node.js/Express REST API** backed by **Supabase (PostgreSQL, Auth, RLS, Realtime, Storage)**.
- **Full Product Specification:** See [`docs/SPEC.md`](docs/SPEC.md).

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

## User Roles & Apps

1. **Customer (`apps/customer-ios`)** — Native SwiftUI iOS app with iOS 26 Liquid Glass `TabView`, pulldown-able interactive Browse map sheet, **Build Your Own Meal** live-tray bowl builder with real-time macro/calorie breakdown and server-authoritative pricing, cart & checkout, live order tracking timeline with driver map & ETA, post-delivery reviews, and an MVP **Simulate Next Step** button.
2. **Driver (`apps/driver-ios`)** — Native SwiftUI iOS app with online/offline availability toggle, live **New Job Notification** banners dispatched immediately upon customer checkout, early job acceptance during kitchen preparation, active delivery stage tracker, delivery history, and an MVP **Simulate Next Step** button.
3. **Restaurant Partner (`restaurant-dashboard`)** — React web dashboard with live **New Order Notification** alerts, kitchen & delivery queue showing live driver progress, menu & store availability management, order history, and an MVP **Simulate Next Step** button.
4. **Admin (`admin-dashboard`)** — React web dashboard with live platform overview, user & driver approval/availability management, live order monitor with **New Order Notification** alerts, driver assignment across active statuses, status history inspection, and an MVP **Simulate Next Step** button.

## Order Lifecycle & Concurrent REST Sync

Orders are created via `POST /api/orders` (supporting both standard menu items and **Build Your Own Meal** `custom_option_ids`, always priced server-side). Immediately after checkout:
- The **Restaurant Partner** and **Admin** dashboards receive a **New Order Notification**.
- The backend dispatches a **New Job Notification** (`delivery_requests`) to the nearest approved online **Driver**.
- All four apps poll REST endpoints concurrently (every 3s, alongside Supabase Realtime) so status, driver assignment, location, and ETA stay in sync.
- Any participant can click **Simulate Next Step** (`POST /api/orders/:id/simulate-next`) to advance the order one milestone at a time during MVP demos.

### Happy-Path Progression
1. `pending` — Customer places order at checkout
2. `accepted` — Restaurant partner confirms order
3. `preparing` — Kitchen starts cooking
4. `ready_for_pickup` / `finding_driver` — Food packed and ready for pickup
5. `driver_assigned` — Driver assigned to order (auto-promoted if driver accepted early)
6. `arrived_at_restaurant` — Driver arrives at restaurant
7. `picked_up` — Driver collects order
8. `on_the_way` — Driver en route to customer
9. `arrived` — Driver arrives at customer location
10. `delivered` — Order completed (customer can rate & review)

Additional exception/payment states supported by the database guard: `pending_payment`, `rejected`, `cancelled`, `delivery_failed`, `refund_pending`, `refunded`.

## Design Identity

| Token | Hex | Usage |
|---|---|---|
| Primary (Natural Green) | `#2E7D32` | Primary CTAs, active tabs, highlights |
| Accent (Dark Green) | `#1B4332` | Badges, headers, strong emphasis |
| Secondary (Cream) | `#F6F4EE` | Cards, category pills, warm surfaces |
| Background (Soft White) | `#FAFAF8` | Page canvas |
| Text (Dark Charcoal) | `#1F2933` | Primary typography |

## Tech Stack

- **Mobile Apps (Customer & Driver):** Swift 6, SwiftUI (iOS 16+ / iOS 26 Liquid Glass), MapKit, `supabase-swift`
- **Web Dashboards (Restaurant & Admin):** React 19, TypeScript, Vite, Tailwind CSS v4, Lucide React
- **Backend API:** Node.js, Express, TypeScript, Zod
- **Database / Realtime / Auth / Storage:** Supabase (PostgreSQL, Row Level Security, Realtime, Storage)

## Project Structure

```text
Healthtake/
├── apps/
│   ├── customer-ios/            # Native SwiftUI Customer iOS app (Liquid Glass + Build Your Own Meal)
│   └── driver-ios/              # Native SwiftUI Driver iOS app
├── backend/                     # Node.js + Express REST API, meal builder catalog & workflow/matcher
├── restaurant-dashboard/        # React web dashboard for restaurant partners (:5174)
├── admin-dashboard/             # React web dashboard for platform admins (:5175)
├── supabase/                    # PostgreSQL migrations, RLS policies, RPCs & seed data
└── docs/                        # Product & design specifications
```

## Getting Started

1. **Local Supabase (`http://127.0.0.1:54321`, Studio `http://127.0.0.1:54323`)**
   ```bash
   supabase start
   ```

2. **Backend REST API (`http://localhost:3000`)**
   ```bash
   cd backend
   cp .env.example .env
   npm install
   npm run dev
   ```

3. **Restaurant Partner Dashboard (`http://localhost:5174`) & Admin Dashboard (`http://localhost:5175`)**
   ```bash
   npm --prefix restaurant-dashboard install && npm --prefix restaurant-dashboard run dev
   npm --prefix admin-dashboard install && npm --prefix admin-dashboard run dev
   ```

4. **iOS Apps (Customer & Driver)**
   Open `apps/customer-ios/CustomerApp.xcodeproj` and `apps/driver-ios/DriverApp.xcodeproj` in Xcode and run them on iOS Simulators (pass `-demoLogin` to `CustomerApp` to auto-sign in as `customer1@example.com`).

## Demo Accounts (Local Seed)

| Role | Email | Password |
|---|---|---|
| Customer | `customer1@example.com` | `test123456` |
| Driver | `driver.budi@example.com` / `driver.siti@example.com` | `test123456` |
| Restaurant Owner | `owner.wartegsehat@example.com` / `owner.grillfit@example.com` / `owner.greenspoon@example.com` | `test123456` |
| Admin | `admin@healthtake.demo` | *(seeded via Supabase Auth admin API)* |

## Testing

```bash
# Backend typecheck & unit tests
npm --prefix backend run typecheck && npm --prefix backend test

# Restaurant & Admin dashboard typechecks / tests
npm --prefix restaurant-dashboard run typecheck && npm --prefix restaurant-dashboard test
npm --prefix admin-dashboard run typecheck && npm --prefix admin-dashboard run build

# Customer iOS unit tests (Xcode)
xcodebuild -project apps/customer-ios/CustomerApp.xcodeproj -scheme CustomerApp -sdk iphonesimulator test
```
