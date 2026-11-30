import SwiftUI

struct CartView: View {
    @EnvironmentObject private var cart: CartService
    @Environment(\.dismiss) private var dismiss

    var body: some View {
        NavigationStack {
            Group {
                if cart.isEmpty {
                    EmptyStateView(
                        title: "Your cart is empty",
                        systemImage: "cart",
                        message: "Add items from a restaurant to get started."
                    )
                } else {
                    cartContent
                }
            }
            .navigationTitle("Cart")
            .toolbar {
                ToolbarItem(placement: .topBarLeading) {
                    Button("Close") { dismiss() }
                }
            }
        }
    }

    private var cartContent: some View {
        ScrollView {
            VStack(spacing: 16) {
                ForEach(cart.items) { item in
                    CartRow(item: item)
                }

                summary
            }
            .padding(16)
        }
        .safeAreaInset(edge: .bottom) { checkoutButton }
    }

    private var summary: some View {
        VStack(spacing: 8) {
            HStack {
                Text("Subtotal")
                Spacer()
                Text(cart.subtotal.idrFormatted)
            }
            HStack {
                Text("Delivery fee")
                Spacer()
                Text(cart.deliveryFee.idrFormatted)
            }
            Divider()
            HStack {
                Text("Estimated total")
                    .font(.headline)
                Spacer()
                Text(cart.estimatedTotal.idrFormatted)
                    .font(.headline)
                    .foregroundStyle(Color(red: 0.18, green: 0.49, blue: 0.20))
            }
            Text("Final total is calculated by the restaurant at checkout.")
                .font(.caption)
                .foregroundStyle(.secondary)
                .frame(maxWidth: .infinity, alignment: .leading)
        }
        .padding(14)
        .background(Color(red: 0.96, green: 0.96, blue: 0.94), in: RoundedRectangle(cornerRadius: 14, style: .continuous))
    }

    private var checkoutButton: some View {
        NavigationLink {
            if let restaurantId = cart.restaurantId {
                CheckoutView(
                    checkout: CheckoutViewModel(
                        cartService: cart,
                        restaurant: Restaurant(
                            id: restaurantId,
                            ownerId: nil,
                            name: "Restaurant",
                            description: "",
                            address: "",
                            latitude: nil,
                            longitude: nil,
                            imageUrl: nil,
                            isOpen: true,
                            createdAt: Date(),
                            updatedAt: Date()
                        )
                    )
                )
            }
        } label: {
            Text("Proceed to Checkout")
        }
        .buttonStyle(PrimaryButtonStyle())
        .padding(16)
        .background(.thinMaterial)
    }
}

private struct CartRow: View {
    @EnvironmentObject private var cart: CartService
    let item: CartItem

    var body: some View {
        HStack(spacing: 12) {
            RemoteFoodImage(
                url: item.menuItem.imageUrl.flatMap(URL.init(string:)),
                cornerRadius: 10
            )
            .frame(width: 60, height: 60)

            VStack(alignment: .leading, spacing: 4) {
                Text(item.menuItem.name)
                    .font(.subheadline.bold())
                Text(item.menuItem.price.idrFormatted)
                    .font(.caption)
                    .foregroundStyle(.secondary)
            }

            Spacer()

            HStack(spacing: 10) {
                Button { cart.decrement(item.id) } label: {
                    Image(systemName: "minus")
                        .frame(width: 28, height: 28)
                        .background(Color(red: 0.96, green: 0.96, blue: 0.94), in: Circle())
                }
                Text("\(item.quantity)")
                    .font(.subheadline.bold())
                Button { cart.increment(item.id) } label: {
                    Image(systemName: "plus")
                        .frame(width: 28, height: 28)
                        .background(Color(red: 0.96, green: 0.96, blue: 0.94), in: Circle())
                }
                Button { cart.remove(item.id) } label: {
                    Image(systemName: "trash")
                        .foregroundStyle(.red)
                        .frame(width: 28, height: 28)
                }
            }
            .buttonStyle(.plain)
        }
        .padding(12)
        .background(.white, in: RoundedRectangle(cornerRadius: 14, style: .continuous))
    }
}
