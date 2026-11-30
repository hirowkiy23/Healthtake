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

/// The eight statuses of the order lifecycle.
enum OrderStatus: String, Codable, CaseIterable, Sendable {
    case pending
    case accepted
    case preparing
    case readyForPickup = "ready_for_pickup"
    case pickedUp = "picked_up"
    case delivered
    case rejected
    case cancelled

    var displayName: String {
        switch self {
        case .pending: return "Pending"
        case .accepted: return "Accepted"
        case .preparing: return "Preparing"
        case .readyForPickup: return "Ready for Pickup"
        case .pickedUp: return "Picked Up"
        case .delivered: return "Delivered"
        case .rejected: return "Rejected"
        case .cancelled: return "Cancelled"
        }
    }
}
