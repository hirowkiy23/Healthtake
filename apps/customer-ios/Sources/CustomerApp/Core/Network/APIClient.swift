import Foundation
import Supabase

/// Network access layer.
///
/// Two transports are used deliberately:
/// 1. **Backend REST** (`/api/...` on the Node/Express server) for trusted
///    operations — authentication helpers and order creation/listing. Orders
///    are created by the backend's service-role RPC, never by direct client
///    inserts.
/// 2. **Supabase PostgREST** for RLS-filtered reads — browsing open
///    restaurants and available menu items, reading the caller's own profile,
///    and subscribing to Realtime order changes.
@MainActor
final class APIClient {
    static let shared = APIClient()

    private let session: URLSession

    init(session: URLSession = .shared) {
        self.session = session
    }

    // MARK: - Generic helpers

    private func makeRequest(
        path: String,
        method: String = "GET",
        body: Data? = nil,
        accessToken: String? = nil,
        authenticated: Bool = false
    ) async throws -> URLRequest {
        guard
            let url = URL(string: AppEnvironment.backendBaseURL.absoluteString.trimmingCharacters(in: CharacterSet(charactersIn: "/")) + path)
        else {
            throw APIError.invalidURL
        }

        var request = URLRequest(url: url)
        request.httpMethod = method
        request.timeoutInterval = 30
        request.setValue("application/json", forHTTPHeaderField: "Accept")
        request.setValue("application/json", forHTTPHeaderField: "Content-Type")

        if authenticated {
            let token: String?
            if let accessToken {
                token = accessToken
            } else {
                token = try await currentAccessToken()
            }
            guard let token else {
                throw APIError.unauthorized
            }
            request.setValue("Bearer \(token)", forHTTPHeaderField: "Authorization")
        }

        request.httpBody = body
        return request
    }

    func currentAccessToken() async throws -> String? {
        try await SupabaseManager.shared.client.auth.session.accessToken
    }

    private func perform<T: Decodable>(_ request: URLRequest, as type: T.Type) async throws -> T {
        let data: Data
        let response: URLResponse
        do {
            (data, response) = try await session.data(for: request)
        } catch {
            throw APIError.network(error)
        }

        guard let http = response as? HTTPURLResponse else {
            throw APIError.invalidResponse
        }

        if !(200 ... 299).contains(http.statusCode) {
            throw try Self.decodeError(data: data, status: http.statusCode)
        }

        do {
            return try SupabaseJSON.decoder.decode(T.self, from: data)
        } catch {
            throw APIError.decoding(error.localizedDescription)
        }
    }

    /// Decodes the backend's structured error envelope
    /// `{ "error": { "code": "...", "message": "..." } }`.
    nonisolated static func decodeError(data: Data, status: Int) throws -> APIError {
        struct Envelope: Decodable {
            struct Body: Decodable {
                let code: String?
                let message: String?
            }
            let error: Body?
        }

        if let envelope = try? JSONDecoder().decode(Envelope.self, from: data) {
            let message = envelope.error?.message ?? "Request failed"
            let code = envelope.error?.code ?? "HTTP_ERROR"
            if status == 401 { return .unauthorized }
            if status == 403 { return .forbidden }
            return .http(status: status, code: code, message: message)
        }

        return .http(status: status, code: "HTTP_ERROR", message: "Request failed with status \(status)")
    }

    // MARK: - Backend REST endpoints

    /// GET /api/health — verifies the backend + Supabase are reachable.
    func health() async throws -> Bool {
        let request = try await makeRequest(path: "/api/health")
        struct HealthResponse: Decodable { let status: String }
        let health: HealthResponse = try await perform(request, as: HealthResponse.self)
        return health.status == "ok"
    }

    /// GET /api/auth/me — returns `{ id, email, profile }` for the signed-in user.
    func me() async throws -> AuthMeResponse {
        let request = try await makeRequest(path: "/api/auth/me", authenticated: true)
        return try await perform(request, as: AuthMeResponse.self)
    }

    /// GET /api/restaurants — public browse of open restaurants.
    func restaurants() async throws -> [Restaurant] {
        let request = try await makeRequest(path: "/api/restaurants")
        return try await perform(request, as: [Restaurant].self)
    }

    /// GET /api/restaurants/:id
    func restaurant(id: UUID) async throws -> Restaurant {
        let request = try await makeRequest(path: "/api/restaurants/\(id.uuidString)")
        return try await perform(request, as: Restaurant.self)
    }

    /// GET /api/menu (optionally filtered by `restaurant_id`).
    func menuItems(restaurantId: UUID? = nil) async throws -> [MenuItem] {
        let path: String
        if let restaurantId {
            path = "/api/menu?restaurant_id=\(restaurantId.uuidString)"
        } else {
            path = "/api/menu"
        }
        let request = try await makeRequest(path: path)
        return try await perform(request, as: [MenuItem].self)
    }

    /// GET /api/orders — the caller's orders (backend uses the anon client, so
    /// RLS restricts results to the authenticated customer).
    func myOrders(accessToken: String? = nil) async throws -> [Order] {
        let request = try await makeRequest(path: "/api/orders", accessToken: accessToken, authenticated: true)
        return try await perform(request, as: [Order].self)
    }

    /// GET /api/orders/:id
    func order(id: UUID) async throws -> Order {
        let request = try await makeRequest(path: "/api/orders/\(id.uuidString)", authenticated: true)
        return try await perform(request, as: Order.self)
    }

    /// POST /api/orders/:id/simulate-next — MVP helper that advances the order
    /// by one lifecycle step on the backend so all apps update concurrently.
    func simulateNextOrderStep(orderId: UUID) async throws -> Order {
        let request = try await makeRequest(
            path: "/api/orders/\(orderId.uuidString)/simulate-next",
            method: "POST",
            authenticated: true
        )
        return try await perform(request, as: Order.self)
    }

    /// GET /api/orders/:id/driver-location — the assigned driver's live
    /// location, or nil when no driver is assigned yet.
    func driverLocation(orderId: UUID) async throws -> DriverLocation? {
        let request = try await makeRequest(path: "/api/orders/\(orderId.uuidString)/driver-location", authenticated: true)
        let data: Data
        let response: URLResponse
        do {
            (data, response) = try await session.data(for: request)
        } catch {
            throw APIError.network(error)
        }
        guard let http = response as? HTTPURLResponse, (200 ... 299).contains(http.statusCode) else {
            throw APIError.invalidResponse
        }
        // The backend returns JSON `null` when no driver is assigned.
        if data.isEmpty || String(data: data, encoding: .utf8) == "null" {
            return nil
        }
        return try SupabaseJSON.decoder.decode(DriverLocation.self, from: data)
    }

    /// POST /api/orders/:id/review — rate the restaurant (and driver) after
    /// a delivered order.
    func submitReview(orderId: UUID, restaurantRating: Int, driverRating: Int?, comment: String?) async throws -> Review {
        struct Payload: Encodable {
            let restaurantRating: Int
            let driverRating: Int?
            let comment: String?

            enum CodingKeys: String, CodingKey {
                case restaurantRating = "restaurant_rating"
                case driverRating = "driver_rating"
                case comment
            }
        }
        let body = try SupabaseJSON.encoder.encode(Payload(restaurantRating: restaurantRating, driverRating: driverRating, comment: comment))
        let request = try await makeRequest(path: "/api/orders/\(orderId.uuidString)/review", method: "POST", body: body, authenticated: true)
        return try await perform(request, as: Review.self)
    }

    /// Line-item payload for `POST /api/orders`. Regular dishes send
    /// `menu_item_id`; Build Your Own Meal bowls send `custom_option_ids`.
    struct OrderItemPayload: Encodable, Sendable {
        let menuItemId: UUID?
        let customOptionIds: [String]?
        let quantity: Int

        init(cartItem: CartItem) {
            if let optionIds = cartItem.customOptionIds, !optionIds.isEmpty {
                self.menuItemId = nil
                self.customOptionIds = optionIds
            } else {
                self.menuItemId = cartItem.menuItem.id
                self.customOptionIds = nil
            }
            self.quantity = cartItem.quantity
        }

        enum CodingKeys: String, CodingKey {
            case menuItemId = "menu_item_id"
            case customOptionIds = "custom_option_ids"
            case quantity
        }
    }

    /// POST /api/orders — trusted order creation. Sends only IDs + quantities +
    /// address; the backend computes authoritative pricing and returns `{ order_id }`.
    func placeOrder(
        restaurantId: UUID,
        items: [OrderItemPayload],
        deliveryAddress: String,
        deliveryLatitude: Double?,
        deliveryLongitude: Double?,
        paymentMethod: PaymentMethod,
        accessToken: String? = nil
    ) async throws -> UUID {
        struct Payload: Encodable {
            let restaurantId: UUID
            let items: [OrderItemPayload]
            let deliveryAddress: String
            let deliveryLatitude: Double?
            let deliveryLongitude: Double?
            let paymentMethod: String

            enum CodingKeys: String, CodingKey {
                case restaurantId = "restaurant_id"
                case items
                case deliveryAddress = "delivery_address"
                case deliveryLatitude = "delivery_latitude"
                case deliveryLongitude = "delivery_longitude"
                case paymentMethod = "payment_method"
            }
        }

        let payload = Payload(
            restaurantId: restaurantId,
            items: items,
            deliveryAddress: deliveryAddress,
            deliveryLatitude: deliveryLatitude,
            deliveryLongitude: deliveryLongitude,
            paymentMethod: paymentMethod.rawValue
        )

        let body = try SupabaseJSON.encoder.encode(payload)
        let request = try await makeRequest(path: "/api/orders", method: "POST", body: body, accessToken: accessToken, authenticated: true)

        struct PlaceOrderResponse: Decodable {
            let orderId: UUID

            enum CodingKeys: String, CodingKey {
                case orderId = "order_id"
            }
        }

        let response: PlaceOrderResponse = try await perform(request, as: PlaceOrderResponse.self)
        return response.orderId
    }
}

/// Response shape of `GET /api/auth/me`.
struct AuthMeResponse: Codable, Sendable {
    let id: UUID
    let email: String?
    let profile: User
}
