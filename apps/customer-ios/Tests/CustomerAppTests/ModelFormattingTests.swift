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

final class BrowseSheetDetentTests: XCTestCase {
    func testHeightsAreStrictlyOrderedInStandardContainer() {
        let container: CGFloat = 760
        let collapsed = BrowseSheetDetent.collapsed.height(in: container)
        let medium = BrowseSheetDetent.medium.height(in: container)
        let expanded = BrowseSheetDetent.expanded.height(in: container)

        XCTAssertLessThan(collapsed, medium)
        XCTAssertLessThan(medium, expanded)
        XCTAssertLessThanOrEqual(collapsed, 120)
    }

    func testClampedHeightStaysBetweenCollapsedAndExpanded() {
        let container: CGFloat = 760
        let minH = BrowseSheetDetent.collapsed.height(in: container)
        let maxH = BrowseSheetDetent.expanded.height(in: container)

        XCTAssertEqual(BrowseSheetDetent.clampedHeight(10, in: container), minH)
        XCTAssertEqual(BrowseSheetDetent.clampedHeight(9999, in: container), maxH)
        XCTAssertEqual(BrowseSheetDetent.clampedHeight(350, in: container), 350)
    }

    func testNearestSnapsToCollapsedWhenPulledDownAndExpandedWhenPulledUp() {
        let container: CGFloat = 760
        XCTAssertEqual(BrowseSheetDetent.nearest(for: 110, in: container), .collapsed)
        XCTAssertEqual(BrowseSheetDetent.nearest(for: 350, in: container), .medium)
        XCTAssertEqual(BrowseSheetDetent.nearest(for: 640, in: container), .expanded)
    }
}

final class StockFoodImagesTests: XCTestCase {
    func testPreservesValidHTTPSImageURL() {
        let explicit = "https://example.com/custom-dish.jpg"
        let resolved = StockFoodImages.url(explicit: explicit, title: "Ayam Bakar Madu Rice Bowl")
        XCTAssertEqual(resolved.absoluteString, explicit)
    }

    func testFillsNilEmptyAndRelativePathsWithHTTPSStockPhotos() {
        let fromNil = StockFoodImages.url(explicit: nil, title: "Grilled Chicken Caesar Salad")
        let fromEmpty = StockFoodImages.url(explicit: "   ", title: "Fresh Fruit Cup")
        let fromRelative = StockFoodImages.url(explicit: "/images/warteg-sehat.jpg", title: "Warteg Sehat UMN")

        XCTAssertEqual(fromNil.scheme, "https")
        XCTAssertEqual(fromEmpty.scheme, "https")
        XCTAssertEqual(fromRelative.scheme, "https")
        XCTAssertNotEqual(fromNil, fromEmpty)
    }

    func testGalleryURLsPrefersRestaurantMenuItemsAndPadsToThree() {
        let restaurantId = UUID()
        let restaurant = Restaurant(
            id: restaurantId,
            ownerId: nil,
            name: "Green Spoon Salad Bar",
            description: "Fresh salads and fruit drinks",
            address: "UMN",
            latitude: nil,
            longitude: nil,
            imageUrl: nil,
            isOpen: true,
            createdAt: Date(),
            updatedAt: Date()
        )
        let item = MenuItem(
            id: UUID(),
            restaurantId: restaurantId,
            name: "Grilled Chicken Caesar Salad",
            description: "Romaine and grilled chicken",
            price: 30000,
            imageUrl: nil,
            isAvailable: true,
            createdAt: Date(),
            updatedAt: Date()
        )

        let gallery = StockFoodImages.galleryURLs(for: restaurant, menuItems: [item], count: 3)
        XCTAssertEqual(gallery.count, 3)
        XCTAssertEqual(gallery.first, item.resolvedImageURL)
        XCTAssertEqual(Set(gallery).count, 3)
    }
}

@MainActor
final class MealBuilderTests: XCTestCase {
    func testInitialStateStartsWithRedRicePlated() {
        let vm = MealBuilderViewModel()
        XCTAssertEqual(vm.activeSlot, .base)
        XCTAssertEqual(vm.selectedOptions.map(\.id), ["base-nasi-merah"])
        XCTAssertEqual(vm.quantity, 1)
        XCTAssertTrue(vm.canContinue)
    }

    func testBaseReplacesPreviousBaseWhileProteinAllowsUpToTwo() {
        let vm = MealBuilderViewModel()
        let brownRice = MealBuilderCatalog.options.first { $0.id == "base-nasi-cokelat" }!
        let ayamSuwir = MealBuilderCatalog.options.first { $0.id == "prot-ayam-suwir" }!
        let ayamBakar = MealBuilderCatalog.options.first { $0.id == "prot-ayam-bakar" }!
        let kembung = MealBuilderCatalog.options.first { $0.id == "prot-kembung" }!

        vm.toggle(brownRice)
        XCTAssertEqual(vm.selectedOptions(in: .base).map(\.id), ["base-nasi-cokelat"])

        vm.toggle(ayamSuwir)
        vm.toggle(ayamBakar)
        XCTAssertEqual(vm.selectedOptions(in: .protein).map(\.id), ["prot-ayam-suwir", "prot-ayam-bakar"])

        // Adding a 3rd protein replaces the oldest protein selection (cap = 2)
        vm.toggle(kembung)
        XCTAssertEqual(vm.selectedOptions(in: .protein).map(\.id), ["prot-ayam-bakar", "prot-kembung"])
    }

    func testMacroTotalsAndPriceMatchSelectedIngredients() {
        let vm = MealBuilderViewModel(initialSelectedIds: [
            "base-nasi-merah",
            "prot-ayam-suwir",
            "veg-buncis",
            "veg-capcay",
            "side-tempe-panggang",
        ])

        XCTAssertEqual(vm.totalNutrition.calories, 545)
        XCTAssertEqual(vm.totalNutrition.proteinGrams, 46.5, accuracy: 0.01)
        XCTAssertEqual(vm.unitPrice, 32500)
        XCTAssertEqual(
            vm.totalNutrition.proteinPercent + vm.totalNutrition.carbsPercent + vm.totalNutrition.fatPercent,
            100
        )

        vm.incrementQuantity()
        XCTAssertEqual(vm.quantity, 2)
        XCTAssertEqual(vm.totalPrice, 65000)
    }

    func testMakeCartMenuItemBuildsItemizedCustomBowl() {
        let vm = MealBuilderViewModel(initialSelectedIds: ["base-nasi-merah", "prot-ayam-bakar"])
        let restaurantId = UUID()
        let item = vm.makeCartMenuItem(restaurantId: restaurantId)

        XCTAssertEqual(item.restaurantId, restaurantId)
        XCTAssertEqual(item.price, 20000)
        XCTAssertTrue(item.description.contains("Nasi Merah Pulen"))
        XCTAssertTrue(item.description.contains("Dada Ayam Bakar Madu Limau"))
    }
}
