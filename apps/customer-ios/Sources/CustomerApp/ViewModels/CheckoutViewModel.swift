import Foundation
import SwiftUI

/// Checkout flow: validates the cart and places a trusted order via the
/// Node backend. Only item IDs, quantities, address, and payment method are
/// sent — never client-computed prices or totals.
@MainActor
final class CheckoutViewModel: ObservableObject {
    @Published var deliveryAddress = ""
    @Published var deliveryNote = ""
    @Published var paymentMethod: PaymentMethod = .cashOnDelivery
    @Published var isPlacingOrder = false
    @Published var errorMessage: String?

    let cartService: CartService
    let restaurant: Restaurant

    init(cartService: CartService, restaurant: Restaurant) {
        self.cartService = cartService
        self.restaurant = restaurant
    }

    var items: [CartItem] { cartService.items }
    var subtotal: Decimal { cartService.subtotal }
    var deliveryFee: Decimal { cartService.deliveryFee }
    var estimatedTotal: Decimal { cartService.estimatedTotal }

    var canPlaceOrder: Bool {
        !deliveryAddress.trimmingCharacters(in: .whitespaces).isEmpty && !cartService.isEmpty
    }

    /// Returns the new order id on success.
    func placeOrder() async throws -> UUID {
        do {
            try cartService.validateCheckout()
        } catch {
            throw error
        }

        guard restaurant.isOpen else {
            throw APIError.validation("This restaurant is currently closed.")
        }

        let address = deliveryAddress.trimmingCharacters(in: .whitespaces)
        guard !address.isEmpty else {
            throw APIError.validation("Please enter a delivery address.")
        }

        isPlacingOrder = true
        defer { isPlacingOrder = false }

        let orderId = try await OrderService.shared.placeOrder(
            restaurantId: restaurant.id,
            items: cartService.items,
            deliveryAddress: address,
            paymentMethod: paymentMethod
        )
        cartService.clear()
        return orderId
    }
}
