import SwiftUI

/// The five destinations in the Figma tab bar (`Tab Bar`, node 3:707).
enum AppTab: Int, CaseIterable, Identifiable {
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
}

/// Bottom navigation matching the board: a light rounded rail with five
/// items, where the selected item gets a filled grey circle behind a white
/// icon while the rest sit plain black on the rail.
struct BrandTabBar: View {
    @Binding var selection: AppTab
    /// Number of items in the cart, shown as a badge on the Carts tab.
    var cartCount: Int = 0

    var body: some View {
        HStack(spacing: 0) {
            ForEach(AppTab.allCases) { tab in
                Button {
                    withAnimation(.spring(response: 0.32, dampingFraction: 0.82)) {
                        selection = tab
                    }
                } label: {
                    itemView(tab)
                }
                .buttonStyle(.plain)
                .frame(maxWidth: .infinity)
            }
        }
        .padding(.horizontal, 8)
        .padding(.vertical, 6)
        .background(
            RoundedRectangle(cornerRadius: 22, style: .continuous)
                .fill(Color(hex: 0xE7E7E7))
        )
        .padding(.horizontal, 12)
        .padding(.bottom, 4)
    }

    @ViewBuilder
    private func itemView(_ tab: AppTab) -> some View {
        let isSelected = selection == tab
        VStack(spacing: 4) {
            ZStack {
                if isSelected {
                    Circle()
                        .fill(Color(hex: 0x848484))
                        .frame(width: 40, height: 40)
                }
                Image(systemName: isSelected ? tab.selectedIcon : tab.icon)
                    .font(.system(size: 17, weight: .regular))
                    .foregroundStyle(isSelected ? Brand.surface : Brand.ink)
                    .overlay(alignment: .topTrailing) {
                        if tab == .cart, cartCount > 0 {
                            Text("\(cartCount)")
                                .font(.system(size: 9, weight: .bold))
                                .foregroundStyle(.white)
                                .padding(.horizontal, 4)
                                .frame(minWidth: 15, minHeight: 15)
                                .background(Brand.orange, in: Capsule())
                                .offset(x: 9, y: -6)
                        }
                    }
            }
            .frame(width: 40, height: 40)

            // The label always sits below the icon. Hidden for the selected
            // tab in the board's design, otherwise black on the rail.
            Text(tab.title)
                .font(.system(size: 10, weight: .medium))
                .foregroundStyle(Brand.ink)
                .opacity(isSelected ? 0 : 1)
                .frame(height: 12)
        }
        .padding(.vertical, 2)
        .contentShape(Rectangle())
    }
}
