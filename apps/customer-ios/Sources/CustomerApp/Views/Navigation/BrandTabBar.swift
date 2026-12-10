import SwiftUI

/// The five root destinations in the Customer iOS tab bar.
enum AppTab: Int, CaseIterable, Identifiable, Hashable {
    case home, browse, cart, orders, account

    var id: Int { rawValue }

    var title: String {
        switch self {
        case .home: return "Home"
        case .browse: return "Browse"
        case .cart: return "Carts"
        case .orders: return "Orders"
        case .account: return "Accounts"
        }
    }

    var icon: String {
        switch self {
        case .home: return "house"
        case .browse: return "magnifyingglass"
        case .cart: return "cart"
        case .orders: return "list.bullet.rectangle"
        case .account: return "person"
        }
    }

    var selectedIcon: String {
        switch self {
        case .home: return "house.fill"
        case .browse: return "magnifyingglass"
        case .cart: return "cart.fill"
        case .orders: return "list.bullet.rectangle.fill"
        case .account: return "person.fill"
        }
    }

    /// Resolves the initial tab from process launch arguments (`-startTab <name>`).
    static func initial(arguments: [String] = ProcessInfo.processInfo.arguments) -> AppTab {
        guard let index = arguments.firstIndex(of: "-startTab"),
              index + 1 < arguments.count
        else {
            return .home
        }
        switch arguments[index + 1].lowercased() {
        case "home": return .home
        case "browse": return .browse
        case "cart", "carts": return .cart
        case "orders", "order": return .orders
        case "account", "accounts": return .account
        default: return .home
        }
    }

    /// Whether the floating cart summary pill should appear above the tab bar.
    static func shouldShowCartAccessory(selection: AppTab, cartCount: Int) -> Bool {
        cartCount > 0 && selection != .cart
    }

    /// Badge count for a tab item (`0` hides the native iOS tab badge).
    func badgeCount(cartCount: Int) -> Int {
        self == .cart && cartCount > 0 ? cartCount : 0
    }
}

/// Floating cart summary accessory displayed directly above the native tab bar
/// when the customer has items in their cart outside the Carts tab.
///
/// Uses native iOS 26 Liquid Glass (`.glassEffect`) when available and falls
/// back to `.ultraThinMaterial` on earlier iOS releases.
struct CartAccessoryBar: View {
    let itemCount: Int
    let formattedTotal: String
    let action: () -> Void

    var body: some View {
        Button(action: action) {
            content
        }
        .buttonStyle(PressableStyle())
    }

    @ViewBuilder
    private var content: some View {
        let label = HStack(spacing: 10) {
            ZStack {
                Circle()
                    .fill(Brand.green)
                    .frame(width: 30, height: 30)
                Image(systemName: "cart.fill")
                    .font(.system(size: 13, weight: .semibold))
                    .foregroundStyle(.white)
            }

            VStack(alignment: .leading, spacing: 1) {
                Text("\(itemCount) item\(itemCount == 1 ? "" : "s") in cart")
                    .font(.system(size: 13, weight: .semibold))
                    .foregroundStyle(Brand.ink)
                Text("Tap to review & checkout")
                    .font(.system(size: 11, weight: .regular))
                    .foregroundStyle(Brand.inkMuted)
            }

            Spacer(minLength: 8)

            HStack(spacing: 6) {
                Text(formattedTotal)
                    .font(.system(size: 13, weight: .bold))
                Image(systemName: "chevron.right")
                    .font(.system(size: 11, weight: .bold))
            }
            .foregroundStyle(.white)
            .padding(.horizontal, 12)
            .padding(.vertical, 7)
            .background(Brand.green, in: Capsule())
        }
        .padding(.leading, 10)
        .padding(.trailing, 10)
        .frame(height: 50)

        if #available(iOS 26.0, *) {
            label
                .glassEffect(.regular.interactive(), in: Capsule())
        } else {
            label
                .background(.ultraThinMaterial, in: Capsule())
                .overlay(
                    Capsule()
                        .strokeBorder(Color.white.opacity(0.55), lineWidth: 0.75)
                )
                .shadow(color: Color.black.opacity(0.12), radius: 12, y: 4)
        }
    }
}
