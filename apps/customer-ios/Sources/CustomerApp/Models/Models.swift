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
    let createdAt: Date
    let updatedAt: Date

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
        case createdAt = "created_at"
        case updatedAt = "updated_at"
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

/// The 8-status order lifecycle used by the backend (Sprint 1 schema).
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
        case .pending: return "Order Placed"
        case .accepted: return "Restaurant Accepted"
        case .preparing: return "Preparing Your Food"
        case .readyForPickup: return "Ready for Pickup"
        case .pickedUp: return "Driver Picked Up"
        case .delivered: return "Delivered"
        case .rejected: return "Rejected"
        case .cancelled: return "Cancelled"
        }
    }

    var isTerminal: Bool {
        self == .delivered || self == .rejected || self == .cancelled
    }

    /// The ordered progression for the tracking timeline.
    static var trackingFlow: [OrderStatus] {
        [.pending, .accepted, .preparing, .readyForPickup, .pickedUp, .delivered]
    }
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
