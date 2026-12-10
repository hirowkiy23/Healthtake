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

- **Mobile Apps (Customer & Driver):** Swift 6, SwiftUI (iOS 16+ / iOS 26 Liquid Glass), `supabase-swift`
- **Web Dashboards (Restaurant & Admin):** React 19, TypeScript, Vite, Tailwind CSS v4, Lucide React
- **Backend API:** Node.js, Express, TypeScript, Zod
- **Database / Realtime / Auth / Storage:** Supabase (PostgreSQL, Row Level Security, Realtime, Storage)

## Project Structure

```text
Healthtake/
├── apps/
│   ├── customer-ios/            # Native SwiftUI Customer iOS app
│   └── driver-ios/              # Native SwiftUI Driver iOS app
├── backend/                     # Node.js + Express REST API & driver matcher
├── restaurant-dashboard/        # React web dashboard for restaurant partners
├── admin-dashboard/             # React web dashboard for platform admins
├── supabase/                    # PostgreSQL migrations, RLS policies, RPCs & seeds
└── docs/                        # Product & design specifications
```

## Getting Started

1. **Backend API (`http://localhost:3000`)**
   ```bash
   cd backend
   cp .env.example .env
   npm install
   npm run dev
   ```

2. **Restaurant Dashboard (`http://localhost:5174`) & Admin Dashboard (`http://localhost:5175`)**
   ```bash
   npm --prefix restaurant-dashboard install && npm --prefix restaurant-dashboard run dev
   npm --prefix admin-dashboard install && npm --prefix admin-dashboard run dev
   ```

3. **iOS Apps (Customer & Driver)**
   Open `apps/customer-ios/CustomerApp.xcodeproj` or `apps/driver-ios/DriverApp.xcodeproj` in Xcode and run on an iOS Simulator.
