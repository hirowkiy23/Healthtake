import SwiftUI

struct CheckoutView: View {
    @StateObject var checkout: CheckoutViewModel
    @EnvironmentObject private var cart: CartService
    @State private var orderId: UUID?

    var body: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: 18) {
                restaurantHeader
                itemsSection
                addressSection
                paymentSection
                summarySection
                placeOrderButton
            }
            .padding(16)
        }
        .navigationTitle("Checkout")
        .navigationDestination(isPresented: $showTracking) {
            if let orderId {
                OrderTrackingView(orderId: orderId)
            }
        }
        .alert("Checkout failed", isPresented: $showError) {
            Button("OK", role: .cancel) {}
        } message: {
            Text(checkout.errorMessage ?? "Something went wrong.")
        }
    }

    @State private var showTracking = false
    @State private var showError = false

    private var restaurantHeader: some View {
        VStack(alignment: .leading, spacing: 6) {
            Text(checkout.restaurant.name)
                .font(.headline)
            Text(checkout.restaurant.address)
                .font(.caption)
                .foregroundStyle(.secondary)
            StatusPill(
                text: checkout.restaurant.isOpen ? "Open" : "Closed",
                color: checkout.restaurant.isOpen ? Color(red: 0.18, green: 0.49, blue: 0.20) : .red
            )
        }
        .frame(maxWidth: .infinity, alignment: .leading)
        .padding(14)
        .background(.white, in: RoundedRectangle(cornerRadius: 14, style: .continuous))
    }

    private var itemsSection: some View {
        VStack(alignment: .leading, spacing: 10) {
            Text("Items")
                .font(.headline)
            ForEach(checkout.items) { item in
                HStack {
                    Text("\(item.quantity)× \(item.menuItem.name)")
                        .font(.subheadline)
                    Spacer()
                    Text(item.subtotal.idrFormatted)
                        .font(.subheadline.bold())
                }
            }
        }
        .padding(14)
        .background(.white, in: RoundedRectangle(cornerRadius: 14, style: .continuous))
    }

    private var addressSection: some View {
        VStack(alignment: .leading, spacing: 10) {
            Text("Delivery Address")
                .font(.headline)
            TextField("Street, building, notes…", text: $checkout.deliveryAddress, axis: .vertical)
                .lineLimit(2 ... 4)
                .padding(12)
                .background(Color(red: 0.96, green: 0.96, blue: 0.94), in: RoundedRectangle(cornerRadius: 12, style: .continuous))
        }
        .padding(14)
        .background(.white, in: RoundedRectangle(cornerRadius: 14, style: .continuous))
    }

    private var paymentSection: some View {
        VStack(alignment: .leading, spacing: 10) {
            Text("Payment Method")
                .font(.headline)
            Picker("Payment Method", selection: $checkout.paymentMethod) {
                Text(PaymentMethod.cashOnDelivery.displayName).tag(PaymentMethod.cashOnDelivery)
                Text(PaymentMethod.online.displayName).tag(PaymentMethod.online)
            }
            .pickerStyle(.segmented)
        }
        .padding(14)
        .background(.white, in: RoundedRectangle(cornerRadius: 14, style: .continuous))
    }

    private var summarySection: some View {
        VStack(spacing: 8) {
            HStack {
                Text("Subtotal")
                Spacer()
                Text(checkout.subtotal.idrFormatted)
            }
            HStack {
                Text("Delivery fee")
                Spacer()
                Text(checkout.deliveryFee.idrFormatted)
            }
            Divider()
            HStack {
                Text("Estimated total")
                    .font(.headline)
                Spacer()
                Text(checkout.estimatedTotal.idrFormatted)
                    .font(.headline)
                    .foregroundStyle(Color(red: 0.18, green: 0.49, blue: 0.20))
            }
        }
        .padding(14)
        .background(Color(red: 0.96, green: 0.96, blue: 0.94), in: RoundedRectangle(cornerRadius: 14, style: .continuous))
    }

    private var placeOrderButton: some View {
        Button {
            Task {
                do {
                    let id = try await checkout.placeOrder()
                    orderId = id
                    showTracking = true
                } catch {
                    checkout.errorMessage = (error as? APIError)?.errorDescription ?? error.localizedDescription
                    showError = true
                }
            }
        } label: {
            if checkout.isPlacingOrder {
                ProgressView().tint(.white)
            } else {
                Text("Place Order")
            }
        }
        .buttonStyle(PrimaryButtonStyle(enabled: checkout.canPlaceOrder))
        .disabled(!checkout.canPlaceOrder || checkout.isPlacingOrder)
    }
}
