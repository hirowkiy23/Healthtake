import XCTest
@testable import CustomerApp

final class IDRFormattingTests: XCTestCase {
    func testWholeNumberFormatsWithGrouping() {
        let value: Decimal = 25000
        XCTAssertEqual(value.idrFormatted, "Rp 25.000")
    }

    func testZeroFormatsCorrectly() {
        let value: Decimal = 0
        XCTAssertEqual(value.idrFormatted, "Rp 0")
    }

    func testLargeNumberUsesDotGrouping() {
        let value: Decimal = 1234567
        XCTAssertEqual(value.idrFormatted, "Rp 1.234.567")
    }
}

final class OrderStatusTests: XCTestCase {
    func testTerminalStatuses() {
        XCTAssertTrue(OrderStatus.delivered.isTerminal)
        XCTAssertTrue(OrderStatus.rejected.isTerminal)
        XCTAssertTrue(OrderStatus.cancelled.isTerminal)
        XCTAssertTrue(OrderStatus.deliveryFailed.isTerminal)
        XCTAssertTrue(OrderStatus.refunded.isTerminal)
        XCTAssertFalse(OrderStatus.pending.isTerminal)
        XCTAssertFalse(OrderStatus.preparing.isTerminal)
        XCTAssertFalse(OrderStatus.onTheWay.isTerminal)
    }

    func testTrackingFlowOrder() {
        XCTAssertEqual(
            OrderStatus.trackingFlow,
            [.pending, .accepted, .preparing, .readyForPickup, .driverAssigned, .pickedUp, .onTheWay, .arrived, .delivered]
        )
    }
}

final class RestaurantFilterTests: XCTestCase {
    private func makeRestaurant(name: String, isOpen: Bool = true) -> Restaurant {
        Restaurant(
            id: UUID(),
            ownerId: nil,
            name: name,
            description: "Healthy food",
            address: "Jl. Scientia Boulevard",
            latitude: nil,
            longitude: nil,
            imageUrl: nil,
            isOpen: isOpen,
            createdAt: Date(),
            updatedAt: Date()
        )
    }

    @MainActor
    func testFilterExcludesClosedRestaurants() {
        let open = makeRestaurant(name: "Open Warteg")
        let closed = makeRestaurant(name: "Closed Warteg", isOpen: false)
        let result = RestaurantService.shared.filter([open, closed], query: "")
        XCTAssertEqual(result.map(\.id), [open.id])
    }

    @MainActor
    func testSearchByName() {
        let matching = makeRestaurant(name: "GrillFit")
        let other = makeRestaurant(name: "Green Spoon")
        let result = RestaurantService.shared.filter([matching, other], query: "grill")
        XCTAssertEqual(result.map(\.id), [matching.id])
    }
}
