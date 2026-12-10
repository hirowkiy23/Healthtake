# Customer iOS Native Liquid Glass `TabView` Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the Customer iOS app's custom opaque bottom rail with a native SwiftUI `TabView` (adopting iOS 26 Liquid Glass automatically) and a Liquid Glass floating cart accessory bar.

**Architecture:** `MainTabView` uses SwiftUI's system `TabView(selection:)` tinted with `Brand.green` and native `.badge(...)` on the `Carts` tab so iOS 26 renders the native Liquid Glass tab bar with real scroll-under refraction and safe-area insets. A reusable `CartAccessoryBar` (using `.glassEffect(.regular.tint(Brand.green).interactive(), in: Capsule())` on iOS 26+ and `.ultraThinMaterial` on iOS 16–25) attaches via `safeAreaInset(edge: .bottom)` on non-cart tabs whenever `cart.count > 0`, keeping `TabView` structural identity stable across cart updates.

**Tech Stack:** Swift 6, SwiftUI, Xcode 26 (iOS 26 SDK, iOS 16.0 deployment target), XCTest.

**Spec:** `docs/superpowers/specs/2026-12-10-customer-ios-native-tabview-design.md`

## Global Constraints

- Deployment target remains iOS 16.0 (`project.yml` / `Package.swift`) under Swift 6 strict concurrency.
- iOS 26-only modifiers (`.glassEffect`) must be guarded by `#available(iOS 26.0, *)`.
- Do not modify `src/` (Customer Web) or `apps/driver-ios/` (Driver iOS).

## Review Focus

- Adding the first item to the cart from a pushed screen (`RestaurantDetailView`) must not alter `TabView`'s structural identity or pop the active `NavigationStack`.
- `-startTab` with a trailing flag and no value (e.g. `["CustomerApp", "-startTab"]`) or an unknown tab name must safely default to `.home` without out-of-bounds crashes.
- `Carts` tab badge must return `0` when the cart is empty so iOS hides the badge rather than showing `"0"`.
- Cart accessory bar must hide when `selection == .cart` or `cartCount <= 0`.
- `CartView` inside the `Carts` tab must not nest a second `NavigationStack` or display a non-functional modal `"Close"` button.

---

### Task 1: `AppTab` Navigation Helpers & Native Liquid Glass `TabView`

**Files:**
- Modify: `apps/customer-ios/Tests/CustomerAppTests/ModelFormattingTests.swift`
- Modify: `apps/customer-ios/Sources/CustomerApp/Views/Navigation/BrandTabBar.swift`
- Modify: `apps/customer-ios/Sources/CustomerApp/Views/MainTabView.swift`
- Modify: `apps/customer-ios/Sources/CustomerApp/Views/Cart/CartView.swift`

**Interfaces:**
- Produces:
  - `AppTab.initial(arguments: [String]) -> AppTab`
  - `AppTab.shouldShowCartAccessory(selection: AppTab, cartCount: Int) -> Bool`
  - `AppTab.badgeCount(cartCount: Int) -> Int`
  - `CartAccessoryBar(itemCount: Int, formattedTotal: String, action: () -> Void)`

- [ ] **Step 1: Add failing `NavigationTabTests` to `ModelFormattingTests.swift`**
- [ ] **Step 2: Run `CustomerAppTests` and verify compile/test failure (RED)**
- [ ] **Step 3: Implement `AppTab` helpers + `CartAccessoryBar` in `BrandTabBar.swift`, native `TabView` in `MainTabView.swift`, and remove nested `NavigationStack` / `"Close"` toolbar item in `CartView.swift`**
- [ ] **Step 4: Run `CustomerAppTests` and verify all tests pass (GREEN)**
