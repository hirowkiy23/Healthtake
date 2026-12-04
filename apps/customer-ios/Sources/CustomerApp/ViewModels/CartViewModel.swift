import Foundation
import SwiftUI

/// Cart screen + checkout state.
@MainActor
final class CartViewModel: ObservableObject {
    @Published private(set) var cart: CartService
    @Published var pendingConflictItem: MenuItem?
    @Published var isPlacingOrder = false
    @Published var errorMessage: String?

    init(cart: CartService = CartService()) {
        self.cart = cart
    }

    var count: Int { cart.count }
    var items: [CartItem] { cart.items }
    var subtotal: Decimal { cart.subtotal }
    var deliveryFee: Decimal { cart.deliveryFee }
    var total: Decimal { cart.estimatedTotal }

    /// Adds an item; when the cart already holds items from another
    /// restaurant, the conflicting item is parked for user confirmation.
    func add(_ item: MenuItem, quantity: Int = 1) {
        let result = cart.add(item, quantity: quantity)
        if case .requiresConfirmation = result {
            pendingConflictItem = item
        }
    }

    func confirmReplaceCart(quantity: Int = 1) {
        guard let item = pendingConflictItem else { return }
        cart.replaceCart(with: item, quantity: quantity)
        pendingConflictItem = nil
    }

    func cancelReplaceCart() {
        pendingConflictItem = nil
    }

    func increment(_ id: UUID) { cart.increment(id) }
    func decrement(_ id: UUID) { cart.decrement(id) }
    func remove(_ id: UUID) { cart.remove(id) }
    func clear() { cart.clear() }
}
