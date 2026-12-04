import XCTest
@testable import DriverApp

final class OrderStatusTests: XCTestCase {
    func testDisplayNames() {
        XCTAssertEqual(OrderStatus.pending.displayName, "Pending")
        XCTAssertEqual(OrderStatus.readyForPickup.displayName, "Ready for Pickup")
        XCTAssertEqual(OrderStatus.delivered.displayName, "Delivered")
    }

    func testAllCasesPresent() {
        XCTAssertEqual(
            Set(OrderStatus.allCases.map(\.rawValue)),
            Set(["pending", "accepted", "preparing", "ready_for_pickup",
                 "picked_up", "delivered", "rejected", "cancelled"])
        )
    }
}

final class FormattingTests: XCTestCase {
    func testIDRFormatting() {
        let value: Decimal = 78000
        XCTAssertEqual(value.idrFormatted, "Rp 78.000")
    }

    func testIDRZero() {
        let value: Decimal = 0
        XCTAssertEqual(value.idrFormatted, "Rp 0")
    }
}

final class APIErrorTests: XCTestCase {
    func testForbiddenEquality() {
        XCTAssertEqual(APIError.forbidden, APIError.forbidden)
        XCTAssertNotEqual(APIError.forbidden, APIError.unauthorized)
    }

    func testNotDriverMessage() {
        XCTAssertNotNil(APIError.notDriver.errorDescription)
    }
}
