import Foundation

/// Order reads are performed through the Node backend, which uses the anon
/// Supabase client so RLS scopes results to the authenticated customer.
@MainActor
final class OrderService {
    static let shared = OrderService()

    func myOrders() async throws -> [Order] {
        try await APIClient.shared.myOrders()
    }

    func order(id: UUID) async throws -> Order {
        try await APIClient.shared.order(id: id)
    }

    func simulateNextStep(orderId: UUID) async throws -> Order {
        try await APIClient.shared.simulateNextOrderStep(orderId: orderId)
    }

    func placeOrder(
        restaurantId: UUID,
        items: [CartItem],
        deliveryAddress: String,
        deliveryLatitude: Double? = nil,
        deliveryLongitude: Double? = nil,
        paymentMethod: PaymentMethod = .cashOnDelivery
    ) async throws -> UUID {
        try await APIClient.shared.placeOrder(
            restaurantId: restaurantId,
            items: items.map(APIClient.OrderItemPayload.init(cartItem:)),
            deliveryAddress: deliveryAddress,
            deliveryLatitude: deliveryLatitude,
            deliveryLongitude: deliveryLongitude,
            paymentMethod: paymentMethod
        )
    }
}
