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

    func testTimelineStepsForPendingOrderOnlyActivatesFirstStepWithoutActiveConnector() {
        let steps = OrderStatus.timelineSteps(for: .pending)
        XCTAssertEqual(steps.count, OrderStatus.trackingFlow.count)
        XCTAssertTrue(steps[0].isReached)
        XCTAssertTrue(steps[0].isCurrent)
        XCTAssertTrue(steps[0].hasConnectorBelow)
        XCTAssertFalse(steps[0].isConnectorActive)
        XCTAssertFalse(steps[1].isReached)
        XCTAssertFalse(steps.last?.hasConnectorBelow ?? true)
    }

    func testTimelineStepsConnectsCompletedMilestonesAndMapsIntermediateStatuses() {
        let steps = OrderStatus.timelineSteps(for: .findingDriver)
        let readyIndex = 3 // .readyForPickup
        for index in 0 ... readyIndex {
            XCTAssertTrue(steps[index].isReached)
        }
        XCTAssertTrue(steps[0].isConnectorActive)
        XCTAssertTrue(steps[2].isConnectorActive)
        XCTAssertFalse(steps[readyIndex].isConnectorActive)
        XCTAssertTrue(steps[readyIndex].isCurrent)
        XCTAssertFalse(steps[readyIndex + 1].isReached)
    }

    func testTimelineStepsAppendsCancelledTerminalRowWithConnectorFromPreviousRow() {
        let steps = OrderStatus.timelineSteps(for: .cancelled)
        XCTAssertEqual(steps.count, OrderStatus.trackingFlow.count + 1)
        XCTAssertTrue(steps[steps.count - 2].hasConnectorBelow)
        XCTAssertEqual(steps.last?.status, .cancelled)
        XCTAssertTrue(steps.last?.isFailure ?? false)
        XCTAssertFalse(steps.last?.hasConnectorBelow ?? true)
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

final class NavigationTabTests: XCTestCase {
    func testInitialTabParsesStartTabArgumentCaseInsensitively() {
        XCTAssertEqual(AppTab.initial(arguments: ["App", "-startTab", "browse"]), .browse)
        XCTAssertEqual(AppTab.initial(arguments: ["App", "-startTab", "CART"]), .cart)
        XCTAssertEqual(AppTab.initial(arguments: ["App", "-startTab", "Orders"]), .orders)
        XCTAssertEqual(AppTab.initial(arguments: ["App", "-startTab", "account"]), .account)
    }

    func testInitialTabFallsBackToHomeOnMissingOrUnknownArguments() {
        XCTAssertEqual(AppTab.initial(arguments: ["App"]), .home)
        XCTAssertEqual(AppTab.initial(arguments: ["App", "-startTab"]), .home)
        XCTAssertEqual(AppTab.initial(arguments: ["App", "-startTab", "unknown"]), .home)
    }

    func testCartAccessoryVisibilityDependsOnSelectionAndCount() {
        XCTAssertFalse(AppTab.shouldShowCartAccessory(selection: .home, cartCount: 0))
        XCTAssertTrue(AppTab.shouldShowCartAccessory(selection: .home, cartCount: 2))
        XCTAssertTrue(AppTab.shouldShowCartAccessory(selection: .browse, cartCount: 1))
        XCTAssertFalse(AppTab.shouldShowCartAccessory(selection: .cart, cartCount: 3))
    }

    func testBadgeCountOnlyShowsPositiveCountsOnCartTab() {
        XCTAssertEqual(AppTab.cart.badgeCount(cartCount: 0), 0)
        XCTAssertEqual(AppTab.cart.badgeCount(cartCount: 4), 4)
        XCTAssertEqual(AppTab.home.badgeCount(cartCount: 4), 0)
    }
}
