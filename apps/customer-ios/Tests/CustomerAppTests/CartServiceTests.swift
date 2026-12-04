import XCTest
@testable import CustomerApp

@MainActor
final class CartServiceTests: XCTestCase {
    private func makeItem(
        id: UUID = UUID(),
        restaurantId: UUID,
        price: Decimal = 25000,
        isAvailable: Bool = true
    ) -> MenuItem {
        MenuItem(
            id: id,
            restaurantId: restaurantId,
            name: "Nasi Ayam",
            description: "Grilled chicken rice bowl",
            price: price,
            imageUrl: nil,
            isAvailable: isAvailable,
            createdAt: Date(),
            updatedAt: Date()
        )
    }

    func testAddItemFromSameRestaurant() {
        let cart = CartService()
        let restaurantId = UUID()

        XCTAssertEqual(cart.add(makeItem(restaurantId: restaurantId), quantity: 2), .added)
        XCTAssertEqual(cart.count, 2)
        XCTAssertEqual(cart.subtotal, 50000)
    }

    func testAddingItemFromDifferentRestaurantRequiresConfirmation() {
        let cart = CartService()
        let first = makeItem(restaurantId: UUID())
        let second = makeItem(restaurantId: UUID())

        _ = cart.add(first)
        XCTAssertEqual(cart.add(second), .requiresConfirmation)
        XCTAssertEqual(cart.count, 1) // nothing changed yet

        cart.replaceCart(with: second, quantity: 3)
        XCTAssertEqual(cart.count, 3)
        XCTAssertEqual(cart.restaurantId, second.restaurantId)
    }

    func testQuantityAndRemoval() {
        let cart = CartService()
        let item = makeItem(restaurantId: UUID())

        _ = cart.add(item)
        cart.increment(item.id)
        XCTAssertEqual(cart.count, 2)

        cart.decrement(item.id)
        XCTAssertEqual(cart.count, 1)

        cart.remove(item.id)
        XCTAssertTrue(cart.isEmpty)
    }

    func testDeliveryFeeAndTotal() {
        let cart = CartService()
        let item = makeItem(restaurantId: UUID(), price: 25000)

        _ = cart.add(item, quantity: 2)

        XCTAssertEqual(cart.subtotal, 50000)
        XCTAssertEqual(cart.deliveryFee, AppEnvironment.deliveryFee)
        XCTAssertEqual(cart.estimatedTotal, 50000 + AppEnvironment.deliveryFee)
    }

    func testValidateCheckoutRejectsEmptyCart() {
        let cart = CartService()
        XCTAssertThrowsError(try cart.validateCheckout()) { error in
            XCTAssertEqual(error as? APIError, .emptyCart)
        }
    }

    func testValidateCheckoutRejectsUnavailableItem() {
        let cart = CartService()
        let item = makeItem(restaurantId: UUID(), isAvailable: false)
        _ = cart.add(item)
        XCTAssertThrowsError(try cart.validateCheckout())
    }
}
