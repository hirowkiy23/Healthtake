import SwiftUI

struct MainTabView: View {
    @EnvironmentObject private var cart: CartService

    var body: some View {
        TabView {
            NavigationStack {
                HomeView()
            }
            .tabItem { Label("Home", systemImage: "house.fill") }

            NavigationStack {
                OrdersView()
            }
            .tabItem { Label("Orders", systemImage: "list.bullet.rectangle") }

            NavigationStack {
                ProfileView()
            }
            .tabItem { Label("Profile", systemImage: "person.crop.circle") }
        }
        .overlay(alignment: .bottom) {
            if cart.count > 0 {
                CartBar(count: cart.count, total: cart.estimatedTotal)
            }
        }
    }
}

/// Persistent cart shortcut shown above the tab bar when the cart has items.
private struct CartBar: View {
    let count: Int
    let total: Decimal

    @State private var showingCart = false

    var body: some View {
        Button {
            showingCart = true
        } label: {
            HStack {
                Image(systemName: "cart.fill")
                Text("\(count) item\(count == 1 ? "" : "s")")
                Spacer()
                Text(total.idrFormatted)
                    .fontWeight(.bold)
            }
            .font(.subheadline)
            .foregroundStyle(.white)
            .padding(.horizontal, 18)
            .padding(.vertical, 13)
            .background(
                Color(red: 0.18, green: 0.49, blue: 0.20),
                in: RoundedRectangle(cornerRadius: 16, style: .continuous)
            )
            .shadow(color: .black.opacity(0.2), radius: 10, y: 4)
            .padding(.horizontal, 16)
            .padding(.bottom, 4)
        }
        .sheet(isPresented: $showingCart) {
            CartView()
        }
    }
}
