import SwiftUI

struct FoodDetailView: View {
    let item: MenuItem
    @State private var quantity = 1
    @EnvironmentObject private var cart: CartService
    @Environment(\.dismiss) private var dismiss

    var body: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: 18) {
                RemoteFoodImage(
                    url: item.resolvedImageURL,
                    fallbackTitle: item.name,
                    cornerRadius: 18
                )
                .frame(height: 220)

                VStack(alignment: .leading, spacing: 8) {
                    Text(item.name)
                        .font(.title2.bold())
                    Text(item.description)
                        .foregroundStyle(.secondary)
                    Text(item.price.idrFormatted)
                        .font(.title3.bold())
                        .foregroundStyle(Color(red: 0.18, green: 0.49, blue: 0.20))
                }

                if item.isAvailable {
                    quantitySelector
                } else {
                    StatusPill(text: "Unavailable", color: .red)
                }

                addButton
            }
            .padding(16)
        }
        .navigationBarTitleDisplayMode(.inline)
        .alert(
            "Start a new cart?",
            isPresented: $showConflictAlert
        ) {
            Button("Clear cart & add", role: .destructive) {
                cart.replaceCart(with: item, quantity: quantity)
                dismiss()
            }
            Button("Cancel", role: .cancel) {}
        } message: {
            Text("Your cart contains items from another restaurant. Adding this item will clear the existing cart.")
        }
    }

    @State private var showConflictAlert = false

    private var quantitySelector: some View {
        HStack(spacing: 16) {
            Text("Quantity")
                .font(.headline)
            Spacer()
            Button {
                if quantity > 1 { quantity -= 1 }
            } label: {
                Image(systemName: "minus")
                    .frame(width: 34, height: 34)
                    .background(Color(red: 0.96, green: 0.96, blue: 0.94), in: Circle())
            }
            Text("\(quantity)")
                .font(.title3.bold())
                .frame(minWidth: 32)
            Button {
                quantity += 1
            } label: {
                Image(systemName: "plus")
                    .frame(width: 34, height: 34)
                    .background(Color(red: 0.96, green: 0.96, blue: 0.94), in: Circle())
            }
        }
        .buttonStyle(.plain)
    }

    private var addButton: some View {
        Button {
            guard item.isAvailable else { return }
            if let restaurantId = cart.restaurantId, restaurantId != item.restaurantId {
                showConflictAlert = true
            } else {
                cart.add(item, quantity: quantity)
                dismiss()
            }
        } label: {
            Text(item.isAvailable ? "Add to Cart — \(Decimal(quantity) * item.price, format: .currency(code: "IDR").precision(.fractionLength(0)))" : "Unavailable")
        }
        .buttonStyle(PrimaryButtonStyle(enabled: item.isAvailable))
        .disabled(!item.isAvailable)
    }
}
