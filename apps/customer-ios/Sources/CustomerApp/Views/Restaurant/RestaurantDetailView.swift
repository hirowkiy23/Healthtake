import SwiftUI

struct RestaurantDetailView: View {
    let restaurantId: UUID
    @StateObject private var viewModel = RestaurantViewModel()
    @EnvironmentObject private var cart: CartService
    @State private var conflictItem: MenuItem?

    var body: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: 18) {
                if let restaurant = viewModel.restaurant {
                    header(for: restaurant)
                }

                if viewModel.isLoading {
                    ProgressView()
                        .frame(maxWidth: .infinity)
                        .padding(.top, 30)
                } else if let error = viewModel.errorMessage {
                    ErrorBanner(message: error)
                } else if viewModel.availableMenuItems.isEmpty {
                    EmptyStateView(
                        title: "No menu items",
                        systemImage: "tray",
                        message: "This restaurant has no available items right now."
                    )
                } else {
                    menuList
                }
            }
            .padding(16)
        }
        .navigationBarTitleDisplayMode(.inline)
        .task { await viewModel.load(restaurantId: restaurantId) }
        .alert(
            "Start a new cart?",
            isPresented: Binding(
                get: { conflictItem != nil },
                set: { if !$0 { conflictItem = nil } }
            )
        ) {
            Button("Clear cart & add", role: .destructive) {
                if let item = conflictItem {
                    cart.replaceCart(with: item, quantity: 1)
                    conflictItem = nil
                }
            }
            Button("Cancel", role: .cancel) { conflictItem = nil }
        } message: {
            Text("Your cart contains items from another restaurant. Adding this item will clear the existing cart.")
        }
    }

    private func header(for restaurant: Restaurant) -> some View {
        VStack(alignment: .leading, spacing: 10) {
            RemoteFoodImage(
                url: restaurant.resolvedImageURL,
                fallbackTitle: restaurant.name,
                cornerRadius: 18
            )
            .frame(height: 180)

            HStack {
                Text(restaurant.name)
                    .font(.title2.bold())
                Spacer()
                StatusPill(
                    text: restaurant.isOpen ? "Open" : "Closed",
                    color: restaurant.isOpen ? Color(red: 0.18, green: 0.49, blue: 0.20) : .red
                )
            }

            Text(restaurant.description)
                .foregroundStyle(.secondary)

            Label(restaurant.address, systemImage: "mappin.and.ellipse")
                .font(.subheadline)
                .foregroundStyle(.secondary)
        }
    }

    private var menuList: some View {
        LazyVStack(spacing: 12) {
            ForEach(viewModel.availableMenuItems) { item in
                MenuItemCard(item: item) {
                    add(item)
                }
            }
        }
    }

    /// Adds to the shared cart. If the cart already holds items from another
    /// restaurant, the conflicting item is parked for user confirmation.
    private func add(_ item: MenuItem) {
        let result = cart.add(item)
        if case .requiresConfirmation = result {
            conflictItem = item
        }
    }
}

private struct MenuItemCard: View {
    let item: MenuItem
    let onAdd: () -> Void

    var body: some View {
        HStack(spacing: 12) {
            RemoteFoodImage(
                url: item.resolvedImageURL,
                fallbackTitle: item.name,
                cornerRadius: 12
            )
            .frame(width: 74, height: 74)

            VStack(alignment: .leading, spacing: 4) {
                Text(item.name)
                    .font(.subheadline.bold())
                Text(item.description)
                    .font(.caption)
                    .foregroundStyle(.secondary)
                    .lineLimit(2)
                Text(item.price.idrFormatted)
                    .font(.subheadline.bold())
                    .foregroundStyle(Color(red: 0.18, green: 0.49, blue: 0.20))
            }

            Spacer()

            Button(action: onAdd) {
                Image(systemName: "plus")
                    .font(.system(size: 14, weight: .bold))
                    .foregroundStyle(.white)
                    .frame(width: 30, height: 30)
                    .background(Color(red: 0.18, green: 0.49, blue: 0.20), in: Circle())
            }
            .buttonStyle(.plain)
        }
        .padding(12)
        .background(.white, in: RoundedRectangle(cornerRadius: 16, style: .continuous))
    }
}
