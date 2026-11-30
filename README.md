# Healthtake

Healthy and nutritious food delivery platform built for university students and residents within **1–2 km of Universitas Multimedia Nusantara (UMN), Gading Serpong, Indonesia**.

Inspired by GrabFood and GoFood, **Healthtake** exclusively connects customers with wholesome, balanced, and affordable meals—never fast-food chains or ultra-processed junk food.

---

## Overview

- **Service Area:** ~1–2 km radius centered on UMN, Gading Serpong.
- **Mission:** Make healthy, protein-rich, natural-ingredient meals accessible, affordable, and convenient for campus life.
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

## User Roles

1. **Customer** — Browse nearby healthy restaurants, filter by category, inspect nutrition info, manage cart, place orders, track real-time delivery status, and leave reviews.
2. **Restaurant Partner** — Manage incoming/active orders, update preparation status, maintain food menus, toggle availability, and review sales summaries.
3. **Driver** — Toggle online/offline status, accept delivery requests, view pickup and drop-off locations, update delivery milestones, and track earnings.

## Order Workflow (10 Statuses)

1. `pending` — Customer places order at checkout
2. `accepted` — Restaurant partner accepts order
3. `preparing` — Kitchen starts cooking
4. `ready_for_pickup` — Food packed and ready
5. `finding_driver` — System broadcasts delivery request
6. `driver_assigned` — Driver accepts request
7. `picked_up` — Driver collects order from restaurant
8. `on_the_way` — Driver en route to customer
9. `delivered` — Order completed (customer can rate & review)
10. `cancelled` — Cancelled before fulfillment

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
- **Backend / Realtime / Auth:** Supabase (`@supabase/supabase-js` + Postgres schema & RLS in [`supabase/schema.sql`](supabase/schema.sql))

## Project Structure

```text
Healthtake/
├── docs/
│   └── SPEC.md                  # Full product specification
├── supabase/
│   └── schema.sql               # Postgres tables, enums, RLS policies & realtime
├── src/
│   ├── constants/
│   │   └── serviceArea.ts       # UMN coordinates, 2 km radius, categories, status labels
│   ├── data/
│   │   └── sampleData.ts        # Sample restaurants & menu items (non-commercial demo data)
│   ├── lib/
│   │   └── supabase.ts          # Safe Supabase client initialization
│   ├── types/
│   │   └── domain.ts            # Shared TypeScript domain types
│   ├── App.tsx                  # Starter shell with Customer, Partner & Driver views
│   ├── index.css                # Tailwind v4 + Healthtake theme tokens
│   └── main.tsx                 # React entry point
├── .env.example
├── index.html
├── package.json
└── vite.config.ts
```

## Getting Started

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Configure Supabase (optional for local UI preview)**
   ```bash
   cp .env.example .env
   ```
   Fill in `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`, then execute [`supabase/schema.sql`](supabase/schema.sql) in your Supabase SQL Editor. Without `.env`, the starter runs in local sample-data mode.

3. **Run the development server**
   ```bash
   npm run dev
   ```

4. **Typecheck and build**
   ```bash
   npm run typecheck
   npm run build
   ```
