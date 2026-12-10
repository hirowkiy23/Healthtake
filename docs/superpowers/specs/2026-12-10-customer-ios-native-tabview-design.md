# Customer iOS Native Liquid Glass `TabView` — Short Design

## Intent & Why
Replace the Customer iOS app's custom opaque grey bottom rail (`BrandTabBar`) with a native SwiftUI `TabView` so the app adopts Apple's first-party iOS 26 **Liquid Glass** tab bar (and native blurred system tab bar on iOS 16–25), giving users genuine native iOS feel, scroll-under glass refraction, and system-managed safe-area insets.

## Goals, Non-Goals & Anti-Goals
- **Goals:** Render the five tabs (`Home`, `Browse`, `Carts`, `Orders`, `Accounts`) in a native `TabView` tinted with `Brand.green`; show a native cart count badge on `Carts`; preserve the quick "view cart" summary bar when `cart.count > 0` outside the `Carts` tab (via `.tabViewBottomAccessory` on iOS 26+ and a translucent material pill fallback on iOS 16–25); keep `-startTab` debug support; and remove `CartView`'s redundant nested `NavigationStack` / leftover `"Close"` button.
- **Non-Goals:** Modifying the Customer Web app (`src/`), Driver iOS app (`apps/driver-ios/`), or redesigning individual screen contents beyond tab-bar integration.
- **Anti-Goals:** Hard-clipping scroll views above the tab bar (like the current `.padding(.bottom, 96)`), which defeats translucent glass refraction by preventing content from scrolling behind the bar.

## Constraints
- Deployment target remains **iOS 16.0** (`project.yml` / `Package.swift`) compiled with **Xcode 26 (iOS 26 SDK)** under Swift 6 strict concurrency; iOS 26-only modifiers must use `#available(iOS 26.0, *)`.

## Approaches
1. **Native SwiftUI `TabView` (Selected):** Uses system `TabView(selection:)`, `.badge(...)`, `.tint(Brand.green)`, and iOS 26 `.tabViewBottomAccessory` for the non-empty cart bar. Delivers true iOS 26 Liquid Glass lens physics, refraction, and automatic `ScrollView`/`NavigationStack` safe-area insets, trading away the Figma board's custom grey circle indicator.
2. **Custom Liquid Glass `BrandTabBar`:** Restyles the existing custom overlay with `.glassEffect` (iOS 26) / `.ultraThinMaterial` (iOS 16–25). Retains custom pill geometry but lacks native tab-bar drag physics and requires manual safe-area workarounds across nested `NavigationStack`s.

## Decided By Partner
- Build with native SwiftUI `TabView`.

## Left to Builder
- Compact layout details of the cart summary accessory view so it fits cleanly inside both iOS 26 `.tabViewBottomAccessory` and the iOS 16–25 material pill fallback.
- Keeping `Views/Navigation/BrandTabBar.swift` in the target (housing `AppTab` and the cart accessory component) so `CustomerApp.xcodeproj` source references remain valid without project churn.
