import Foundation

/// Domain model matching the `public.profiles` table.
struct Driver: Codable, Identifiable, Hashable, Sendable {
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

/// Domain model matching the `public.driver_profiles` table.
struct DriverProfile: Codable, Identifiable, Hashable, Sendable {
    let id: UUID
    let userId: UUID
    let isAvailable: Bool
    let latitude: Double?
    let longitude: Double?
    let createdAt: Date
    let updatedAt: Date

    enum CodingKeys: String, CodingKey {
        case id
        case userId = "user_id"
        case isAvailable = "is_available"
        case latitude
        case longitude
        case createdAt = "created_at"
        case updatedAt = "updated_at"
    }
}

/// The combined profile payload returned by `GET /api/drivers/me`.
struct DriverMeResponse: Codable, Sendable {
    let profile: Driver
    let driverProfile: DriverProfile
    let completedDeliveries: Int

    enum CodingKeys: String, CodingKey {
        case profile
        case driverProfile = "driver_profile"
        case completedDeliveries = "completed_deliveries"
    }
}

/// Domain model matching the `public.restaurants` table (subset used by the
/// driver app).
struct Restaurant: Codable, Identifiable, Hashable, Sendable {
    let id: UUID
    let name: String
    let address: String
    let latitude: Double?
    let longitude: Double?
}

/// A delivery order from the driver's perspective. The backend joins the
/// restaurant so cards can show pickup information.
struct DeliveryOrder: Codable, Identifiable, Hashable, Sendable {
    let id: UUID
    let status: OrderStatus
    let subtotal: Decimal
    let deliveryFee: Decimal
    let totalAmount: Decimal
    let deliveryAddress: String
    let deliveryLatitude: Double?
    let deliveryLongitude: Double?
    let createdAt: Date
    let restaurantId: UUID?
    let restaurants: Restaurant?

    enum CodingKeys: String, CodingKey {
        case id
        case status
        case subtotal
        case deliveryFee = "delivery_fee"
        case totalAmount = "total_amount"
        case deliveryAddress = "delivery_address"
        case deliveryLatitude = "delivery_latitude"
        case deliveryLongitude = "delivery_longitude"
        case createdAt = "created_at"
        case restaurantId = "restaurant_id"
        case restaurants
    }
}

/// A delivery request broadcast to a driver by the automatic matcher.
struct DeliveryRequest: Codable, Identifiable, Hashable, Sendable {
    let id: UUID
    let status: String
    let createdAt: Date
    let expiresAt: Date
    let orderId: UUID
    let orders: DeliveryOrder?

    enum CodingKeys: String, CodingKey {
        case id
        case status
        case createdAt = "created_at"
        case expiresAt = "expires_at"
        case orderId = "order_id"
        case orders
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
        case .pending: return "Pending"
        case .accepted: return "Confirmed"
        case .preparing: return "Preparing"
        case .readyForPickup: return "Ready for Pickup"
        case .findingDriver: return "Finding Driver"
        case .driverAssigned: return "Driver Assigned"
        case .arrivedAtRestaurant: return "At Restaurant"
        case .pickedUp: return "Picked Up"
        case .onTheWay: return "On the Way"
        case .arrived: return "Arrived at Customer"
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
}
