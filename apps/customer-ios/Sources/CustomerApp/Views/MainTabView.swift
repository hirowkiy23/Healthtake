import SwiftUI

/// Root navigation for signed-in users. Uses the board's five-tab rail
/// (Home · Browse · Carts · Orders · Accounts) rendered by `BrandTabBar`.
///
/// The rail is attached with `safeAreaInset`, so every tab's scroll view gets
/// its content inset above the bar instead of being covered by it.
struct MainTabView: View {
    @EnvironmentObject private var cart: CartService
    @State private var selection: AppTab = {
        #if DEBUG
        let args = ProcessInfo.processInfo.arguments
        if let i = args.firstIndex(of: "-startTab"), i + 1 < args.count {
            switch args[i + 1].lowercased() {
            case "browse": return .browse
            case "cart": return .cart
            case "orders": return .orders
            case "account": return .account
            default: return .home
            }
        }
        #endif
        return .home
    }()

    var body: some View {
        content
            .safeAreaInset(edge: .bottom, spacing: 0) {
                VStack(spacing: 8) {
                    if cart.count > 0, selection != .cart {
                        cartBar
                            .transition(.move(edge: .bottom).combined(with: .opacity))
                    }
                    BrandTabBar(selection: $selection, cartCount: cart.count)
                }
                .padding(.top, 6)
                .background(.clear)
                .animation(.spring(response: 0.34, dampingFraction: 0.85), value: cart.count)
            }
    }

    @ViewBuilder
    private var content: some View {
        switch selection {
        case .home:
            NavigationStack { HomeView() }
        case .browse:
            NavigationStack { BrowseView() }
        case .cart:
            NavigationStack { CartView() }
        case .orders:
            NavigationStack { OrdersListView() }
        case .account:
            NavigationStack { AccountView() }
        }
    }

    private var cartBar: some View {
        Button {
            selection = .cart
        } label: {
            HStack(spacing: 10) {
                Image(systemName: "cart.fill")
                    .font(.system(size: 14))
                Text("\(cart.count) item\(cart.count == 1 ? "" : "s")")
                    .font(.system(size: 13, weight: .medium))
                Spacer()
                Text(cart.estimatedTotal.idrFormatted)
                    .font(.system(size: 13, weight: .bold))
                Image(systemName: "arrow.right")
                    .font(.system(size: 12, weight: .semibold))
            }
            .foregroundStyle(.white)
            .padding(.horizontal, 18)
            .frame(height: 50)
            .background(Brand.green, in: RoundedRectangle(cornerRadius: Brand.radiusControl, style: .continuous))
            .shadow(color: Brand.greenDeep.opacity(0.28), radius: 12, y: 5)
            .padding(.horizontal, 16)
        }
        .buttonStyle(PressableStyle())
    }
}
