import SwiftUI

/// Root navigation for signed-in users using SwiftUI's native `TabView`.
///
/// On iOS 26+, SwiftUI automatically renders Apple's native Liquid Glass
/// floating tab bar with scroll-under refraction and fluid lens physics; on
/// iOS 16–25 it renders the native translucent system tab bar.
struct MainTabView: View {
    @EnvironmentObject private var cart: CartService
    @State private var selection: AppTab = {
        #if DEBUG
        return AppTab.initial()
        #else
        return .home
        #endif
    }()

    var body: some View {
        TabView(selection: $selection) {
            tabContent(for: .home) {
                HomeView()
            }

            tabContent(for: .browse) {
                BrowseView()
            }

            tabContent(for: .cart) {
                CartView()
            }

            tabContent(for: .orders) {
                OrdersListView()
            }

            tabContent(for: .account) {
                AccountView()
            }
        }
        .tint(Brand.green)
    }

    @ViewBuilder
    private func tabContent<Content: View>(
        for tab: AppTab,
        @ViewBuilder content: () -> Content
    ) -> some View {
        NavigationStack {
            content()
                .safeAreaInset(edge: .bottom, spacing: 0) {
                    if AppTab.shouldShowCartAccessory(selection: tab, cartCount: cart.count) {
                        CartAccessoryBar(
                            itemCount: cart.count,
                            formattedTotal: cart.estimatedTotal.idrFormatted
                        ) {
                            selection = .cart
                        }
                        .padding(.horizontal, 16)
                        .padding(.bottom, 8)
                        .transition(.move(edge: .bottom).combined(with: .opacity))
                    }
                }
                .animation(.spring(response: 0.34, dampingFraction: 0.85), value: cart.count)
        }
        .tabItem {
            Label(tab.title, systemImage: tab.icon)
        }
        .tag(tab)
        .badge(tab.badgeCount(cartCount: cart.count))
    }
}
