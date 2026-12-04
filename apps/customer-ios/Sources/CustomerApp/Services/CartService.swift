import Foundation

/// Business rules for the shopping cart.
///
/// Enforced client-side for UX only; final pricing is always recomputed by the
/// backend `create_order` RPC during checkout.
@MainActor
final class CartService: ObservableObject {
    @Published private(set) var items: [CartItem] = []

    var count: Int { items.reduce(0) { $0 + $1.quantity } }
    var isEmpty: Bool { items.isEmpty }

    var subtotal: Decimal {
        items.reduce(Decimal.zero) { $0 + $1.subtotal }
    }

    var deliveryFee: Decimal {
        isEmpty ? 0 : AppEnvironment.deliveryFee
    }

    var estimatedTotal: Decimal {
        subtotal + deliveryFee
    }

    /// Returns nil when the cart is empty; otherwise the restaurant id of the
    /// first line item.
    var restaurantId: UUID? {
        items.first?.menuItem.restaurantId
    }

    enum AddResult {
        case added
        case requiresConfirmation
    }

    /// Adds a menu item. If the cart already contains items from a different
    /// restaurant, `.requiresConfirmation` is returned and nothing changes.
    func add(_ menuItem: MenuItem, quantity: Int = 1) -> AddResult {
        guard quantity > 0 else { return .added }

        if let existing = items.first,
           existing.menuItem.restaurantId != menuItem.restaurantId {
            return .requiresConfirmation
        }

        if let index = items.firstIndex(where: { $0.menuItem.id == menuItem.id }) {
            items[index].quantity += quantity
        } else {
            items.append(CartItem(menuItem: menuItem, quantity: quantity))
        }
        return .added
    }

    func replaceCart(with menuItem: MenuItem, quantity: Int = 1) {
        items = [CartItem(menuItem: menuItem, quantity: max(quantity, 1))]
    }

    func increment(_ id: UUID) {
        guard let index = items.firstIndex(where: { $0.id == id }) else { return }
        items[index].quantity += 1
    }

    func decrement(_ id: UUID) {
        guard let index = items.firstIndex(where: { $0.id == id }) else { return }
        if items[index].quantity > 1 {
            items[index].quantity -= 1
        } else {
            items.remove(at: index)
        }
    }

    func remove(_ id: UUID) {
        items.removeAll { $0.id == id }
    }

    func clear() {
        items = []
    }

    /// Revalidation gate used by checkout: every line item must still be
    /// available and belong to the order's restaurant.
    func validateCheckout() throws {
        if isEmpty { throw APIError.emptyCart }
        guard items.allSatisfy({ $0.menuItem.isAvailable }) else {
            throw APIError.validation("One or more items are no longer available.")
        }
        guard items.allSatisfy({ $0.menuItem.restaurantId == restaurantId }) else {
            throw APIError.cartRestaurantMismatch
        }
    }
}
