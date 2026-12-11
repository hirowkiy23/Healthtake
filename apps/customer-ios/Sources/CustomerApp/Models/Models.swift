import Foundation

/// Domain model matching the `public.profiles` table.
struct User: Codable, Identifiable, Hashable, Sendable {
    let id: UUID
    let fullName: String
    let phone: String?
    let role: String
    let createdAt: Date
    let updatedAt: Date

    enum CodingKeys: String, CodingKey {
        case id
        case fullName = "full_name"
        case phone
        case role
        case createdAt = "created_at"
        case updatedAt = "updated_at"
    }
}

/// Domain model matching the `public.restaurants` table.
struct Restaurant: Codable, Identifiable, Hashable, Sendable {
    let id: UUID
    let ownerId: UUID?
    let name: String
    let description: String
    let address: String
    let latitude: Double?
    let longitude: Double?
    let imageUrl: String?
    let isOpen: Bool
    let createdAt: Date
    let updatedAt: Date

    var resolvedImageURL: URL {
        StockFoodImages.url(explicit: imageUrl, title: name, subtitle: description)
    }

    enum CodingKeys: String, CodingKey {
        case id
        case ownerId = "owner_id"
        case name
        case description
        case address
        case latitude
        case longitude
        case imageUrl = "image_url"
        case isOpen = "is_open"
        case createdAt = "created_at"
        case updatedAt = "updated_at"
    }
}

/// Domain model matching the `public.menu_items` table.
struct MenuItem: Codable, Identifiable, Hashable, Sendable {
    let id: UUID
    let restaurantId: UUID
    let name: String
    let description: String
    let price: Decimal
    let imageUrl: String?
    let isAvailable: Bool
    let createdAt: Date
    let updatedAt: Date

    var resolvedImageURL: URL {
        StockFoodImages.url(explicit: imageUrl, title: name, subtitle: description)
    }

    enum CodingKeys: String, CodingKey {
        case id
        case restaurantId = "restaurant_id"
        case name
        case description
        case price
        case imageUrl = "image_url"
        case isAvailable = "is_available"
        case createdAt = "created_at"
        case updatedAt = "updated_at"
    }
}

/// Cart line item (client-side only; never trusted as the final amount).
struct CartItem: Identifiable, Equatable, Sendable {
    var id: UUID { menuItem.id }
    let menuItem: MenuItem
    var quantity: Int
    /// Non-nil for "Build Your Own Meal" bowls; sent as `custom_option_ids` to
    /// `POST /api/orders` so the backend prices ingredients authoritatively.
    let customOptionIds: [String]?

    init(menuItem: MenuItem, quantity: Int, customOptionIds: [String]? = nil) {
        self.menuItem = menuItem
        self.quantity = quantity
        self.customOptionIds = customOptionIds
    }

    var subtotal: Decimal {
        menuItem.price * Decimal(quantity)
    }
}

/// Domain model matching the `public.orders` table.
struct Order: Codable, Identifiable, Hashable, Sendable {
    let id: UUID
    let customerId: UUID
    let restaurantId: UUID
    let driverId: UUID?
    let status: OrderStatus
    let subtotal: Decimal
    let deliveryFee: Decimal
    let totalAmount: Decimal
    let deliveryAddress: String
    let deliveryLatitude: Double?
    let deliveryLongitude: Double?
    let etaMinutes: Int?
    let createdAt: Date
    let updatedAt: Date

    /// Optional nested joins — present when the API embeds the restaurant or
    /// the order line items, absent otherwise.
    let restaurants: OrderRestaurantRef?
    let orderItems: [OrderItemRef]?

    /// Display name for the restaurant, falling back gracefully when the API
    /// does not embed the relation.
    var restaurantName: String? { restaurants?.name }

    /// Number of line items, used by the order-history summary line.
    var itemCount: Int { orderItems?.count ?? 0 }

    /// Joined summary of item names when embedded by `/api/orders`.
    var itemNamesSummary: String? {
        let names = (orderItems ?? []).compactMap { ref -> String? in
            guard let name = ref.itemName?.trimmingCharacters(in: .whitespacesAndNewlines),
                  !name.isEmpty
            else { return nil }
            return name
        }
        return names.isEmpty ? nil : names.joined(separator: ", ")
    }

    /// Best-fit thumbnail URL for this order row (restaurant image or dish fallback).
    var resolvedImageURL: URL {
        StockFoodImages.url(
            explicit: restaurants?.imageUrl,
            title: restaurantName ?? itemNamesSummary ?? "",
            subtitle: itemNamesSummary ?? ""
        )
    }

    enum CodingKeys: String, CodingKey {
        case id
        case customerId = "customer_id"
        case restaurantId = "restaurant_id"
        case driverId = "driver_id"
        case status
        case subtotal
        case deliveryFee = "delivery_fee"
        case totalAmount = "total_amount"
        case deliveryAddress = "delivery_address"
        case deliveryLatitude = "delivery_latitude"
        case deliveryLongitude = "delivery_longitude"
        case etaMinutes = "eta_minutes"
        case createdAt = "created_at"
        case updatedAt = "updated_at"
        case restaurants
        case orderItems = "order_items"
    }
}

/// Minimal restaurant projection embedded in an order payload.
struct OrderRestaurantRef: Codable, Hashable, Sendable {
    let name: String
    let imageUrl: String?

    enum CodingKeys: String, CodingKey {
        case name
        case imageUrl = "image_url"
    }
}

/// Minimal order-item projection used to count and summarize lines.
struct OrderItemRef: Codable, Hashable, Sendable {
    let id: UUID
    let quantity: Int
    let itemName: String?

    enum CodingKeys: String, CodingKey {
        case id
        case quantity
        case itemName = "item_name"
    }
}

/// The assigned driver's live location, returned by
/// `GET /api/orders/:id/driver-location`.
struct DriverLocation: Codable, Sendable {
    let latitude: Double
    let longitude: Double
    let updatedAt: Date

    enum CodingKeys: String, CodingKey {
        case latitude
        case longitude
        case updatedAt = "updated_at"
    }
}

/// A customer's post-delivery review.
struct Review: Codable, Identifiable, Sendable {
    let id: UUID
    let orderId: UUID
    let restaurantRating: Int
    let driverRating: Int?
    let comment: String?
    let createdAt: Date

    enum CodingKeys: String, CodingKey {
        case id
        case orderId = "order_id"
        case restaurantRating = "restaurant_rating"
        case driverRating = "driver_rating"
        case comment
        case createdAt = "created_at"
    }
}

/// Domain model matching the `public.order_status_history` table.
struct OrderStatusHistory: Codable, Identifiable, Hashable, Sendable {
    let id: UUID
    let orderId: UUID
    let status: OrderStatus
    let changedBy: UUID?
    let createdAt: Date

    enum CodingKeys: String, CodingKey {
        case id
        case orderId = "order_id"
        case status
        case changedBy = "changed_by"
        case createdAt = "created_at"
    }
}

/// The full order lifecycle used by the backend.
enum OrderStatus: String, Codable, CaseIterable, Sendable {
    case pendingPayment = "pending_payment"
    case pending
    case accepted
    case preparing
    case readyForPickup = "ready_for_pickup"
    case findingDriver = "finding_driver"
    case driverAssigned = "driver_assigned"
    case arrivedAtRestaurant = "arrived_at_restaurant"
    case pickedUp = "picked_up"
    case onTheWay = "on_the_way"
    case arrived
    case deliveryFailed = "delivery_failed"
    case refundPending = "refund_pending"
    case refunded
    case delivered
    case rejected
    case cancelled

    var displayName: String {
        switch self {
        case .pendingPayment: return "Pending Payment"
        case .pending: return "Order Placed"
        case .accepted: return "Restaurant Confirmed"
        case .preparing: return "Preparing Your Food"
        case .readyForPickup: return "Ready for Pickup"
        case .findingDriver: return "Finding a Driver"
        case .driverAssigned: return "Driver Assigned"
        case .arrivedAtRestaurant: return "Driver at Restaurant"
        case .pickedUp: return "Driver Picked Up"
        case .onTheWay: return "On the Way"
        case .arrived: return "Driver Arrived"
        case .deliveryFailed: return "Delivery Failed"
        case .refundPending: return "Refund Pending"
        case .refunded: return "Refunded"
        case .delivered: return "Delivered"
        case .rejected: return "Rejected"
        case .cancelled: return "Cancelled"
        }
    }

    var isTerminal: Bool {
        [.delivered, .rejected, .cancelled, .deliveryFailed, .refunded].contains(self)
    }

    /// Next happy-path milestone for the MVP "Simulate Next Step" control.
    var nextSimulatedStatus: OrderStatus? {
        switch self {
        case .pending: return .accepted
        case .accepted: return .preparing
        case .preparing: return .readyForPickup
        case .readyForPickup, .findingDriver: return .driverAssigned
        case .driverAssigned: return .arrivedAtRestaurant
        case .arrivedAtRestaurant: return .pickedUp
        case .pickedUp: return .onTheWay
        case .onTheWay: return .arrived
        case .arrived: return .delivered
        default: return nil
        }
    }

    /// The ordered progression for the tracking timeline.
    static var trackingFlow: [OrderStatus] {
        [.pending, .accepted, .preparing, .readyForPickup, .driverAssigned, .pickedUp, .onTheWay, .arrived, .delivered]
    }

    /// Builds the display timeline for `currentStatus`, mapping intermediate
    /// sub-states onto their enclosing milestone and appending failure states.
    static func timelineSteps(for currentStatus: OrderStatus) -> [OrderTimelineStep] {
        let failureStatuses: Set<OrderStatus> = [.rejected, .cancelled, .deliveryFailed, .refundPending, .refunded]
        let isFailureOrder = failureStatuses.contains(currentStatus)

        let effectiveMilestone: OrderStatus? = {
            switch currentStatus {
            case .pendingPayment:
                return nil
            case .findingDriver:
                return .readyForPickup
            case .arrivedAtRestaurant:
                return .driverAssigned
            default:
                return trackingFlow.contains(currentStatus) ? currentStatus : nil
            }
        }()

        let reachedIndex = effectiveMilestone.flatMap { trackingFlow.firstIndex(of: $0) }

        var statuses = trackingFlow
        if isFailureOrder {
            statuses.append(currentStatus)
        }

        return statuses.enumerated().map { index, step in
            let stepIsFailure = failureStatuses.contains(step)
            let isReached: Bool
            let isCurrent: Bool

            if stepIsFailure {
                isReached = true
                isCurrent = true
            } else if let reachedIndex {
                isReached = index <= reachedIndex
                isCurrent = index == reachedIndex && !isFailureOrder
            } else {
                isReached = false
                isCurrent = false
            }

            let hasConnectorBelow = index < statuses.count - 1
            let nextIsReached: Bool = {
                guard hasConnectorBelow else { return false }
                let nextStep = statuses[index + 1]
                if failureStatuses.contains(nextStep) { return false }
                guard let reachedIndex else { return false }
                return (index + 1) <= reachedIndex
            }()

            return OrderTimelineStep(
                status: step,
                isReached: isReached,
                isCurrent: isCurrent,
                isFailure: stepIsFailure,
                hasConnectorBelow: hasConnectorBelow,
                isConnectorActive: isReached && nextIsReached
            )
        }
    }
}

/// One rendered row in the order-tracking status timeline.
struct OrderTimelineStep: Equatable, Identifiable, Sendable {
    var id: OrderStatus { status }
    let status: OrderStatus
    let isReached: Bool
    let isCurrent: Bool
    let isFailure: Bool
    let hasConnectorBelow: Bool
    let isConnectorActive: Bool
}

/// Payment method currently supported by the checkout flow.
enum PaymentMethod: String, Codable, Sendable {
    case cashOnDelivery = "cash_on_delivery"
    case online

    var displayName: String {
        switch self {
        case .cashOnDelivery: return "Cash on Delivery"
        case .online: return "Online"
        }
    }
}
