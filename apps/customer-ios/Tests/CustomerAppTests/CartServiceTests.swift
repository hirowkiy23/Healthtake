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

    func testCustomBowlPreservesOptionIdsAndMergesIdenticalBowls() {
        let cart = CartService()
        let restaurantId = UUID()
        let firstBowl = makeItem(id: UUID(), restaurantId: restaurantId, price: 28000)
        let identicalBowl = makeItem(id: UUID(), restaurantId: restaurantId, price: 28000)
        let differentBowl = makeItem(id: UUID(), restaurantId: restaurantId, price: 32000)

        let optsA = ["carbs_nasi_merah", "protein_ayam_suwir"]
        let optsB = ["carbs_nasi_putih", "protein_ikan_dori"]

        XCTAssertEqual(cart.add(firstBowl, quantity: 1, customOptionIds: optsA), .added)
        XCTAssertEqual(cart.add(identicalBowl, quantity: 2, customOptionIds: optsA.reversed()), .added)
        XCTAssertEqual(cart.items.count, 1)
        XCTAssertEqual(cart.items.first?.quantity, 3)
        XCTAssertEqual(cart.items.first?.customOptionIds, optsA)

        XCTAssertEqual(cart.add(differentBowl, quantity: 1, customOptionIds: optsB), .added)
        XCTAssertEqual(cart.items.count, 2)
        XCTAssertEqual(cart.count, 4)
    }

    func testReplaceCartPreservesCustomOptionIds() {
        let cart = CartService()
        let regular = makeItem(restaurantId: UUID())
        let bowl = makeItem(restaurantId: UUID(), price: 28000)
        let opts = ["carbs_nasi_merah", "protein_ayam_suwir"]

        _ = cart.add(regular)
        cart.replaceCart(with: bowl, quantity: 2, customOptionIds: opts)

        XCTAssertEqual(cart.items.count, 1)
        XCTAssertEqual(cart.items.first?.quantity, 2)
        XCTAssertEqual(cart.items.first?.customOptionIds, opts)
    }

    func testOrderPayloadItemEncodesStandardAndCustomItems() throws {
        let restaurantId = UUID()
        let regularId = UUID()
        let regular = CartItem(menuItem: makeItem(id: regularId, restaurantId: restaurantId), quantity: 2)
        let custom = CartItem(
            menuItem: makeItem(restaurantId: restaurantId, price: 28000),
            quantity: 1,
            customOptionIds: ["carbs_nasi_merah", "protein_ayam_suwir"]
        )

        let payloadItems = [regular, custom].map(APIClient.OrderItemPayload.init(cartItem:))
        let data = try SupabaseJSON.encoder.encode(payloadItems)
        let json = try XCTUnwrap(JSONSerialization.jsonObject(with: data) as? [[String: Any]])

        XCTAssertEqual(json.count, 2)
        XCTAssertEqual(json[0]["menu_item_id"] as? String, regularId.uuidString)
        XCTAssertNil(json[0]["custom_option_ids"])
        XCTAssertEqual(json[0]["quantity"] as? Int, 2)

        XCTAssertNil(json[1]["menu_item_id"])
        XCTAssertEqual(json[1]["custom_option_ids"] as? [String], ["carbs_nasi_merah", "protein_ayam_suwir"])
        XCTAssertEqual(json[1]["quantity"] as? Int, 1)
    }
}
