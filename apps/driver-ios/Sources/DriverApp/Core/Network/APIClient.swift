import Foundation

/// Backend REST transport for the driver app. Authenticated requests attach
/// the current Supabase access token as a Bearer header.
@MainActor
final class APIClient {
    static let shared = APIClient()

    private let session: URLSession

    init(session: URLSession = .shared) {
        self.session = session
    }

    private func currentAccessToken() async throws -> String? {
        try await SupabaseManager.shared.client.auth.session.accessToken
    }

    private func makeRequest(
        path: String,
        method: String = "GET",
        body: Data? = nil,
        authenticated: Bool = true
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
            guard let token = try await currentAccessToken() else {
                throw APIError.unauthorized
            }
            request.setValue("Bearer \(token)", forHTTPHeaderField: "Authorization")
        }

        request.httpBody = body
        return request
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

    // MARK: - Driver API

    func me() async throws -> DriverMeResponse {
        let request = try await makeRequest(path: "/api/drivers/me")
        return try await perform(request, as: DriverMeResponse.self)
    }

    func updateAvailability(isAvailable: Bool, latitude: Double?, longitude: Double?) async throws -> DriverProfile {
        struct Payload: Encodable {
            let isAvailable: Bool
            let latitude: Double?
            let longitude: Double?

            enum CodingKeys: String, CodingKey {
                case isAvailable = "is_available"
                case latitude
                case longitude
            }
        }
        let payload = Payload(isAvailable: isAvailable, latitude: latitude, longitude: longitude)
        let body = try SupabaseJSON.encoder.encode(payload)
        let request = try await makeRequest(path: "/api/drivers/me/availability", method: "PATCH", body: body)
        return try await perform(request, as: DriverProfile.self)
    }

    func updateLocation(latitude: Double, longitude: Double) async throws -> DriverProfile {
        struct Payload: Encodable {
            let latitude: Double
            let longitude: Double
        }
        let body = try SupabaseJSON.encoder.encode(Payload(latitude: latitude, longitude: longitude))
        let request = try await makeRequest(path: "/api/drivers/location", method: "POST", body: body)
        return try await perform(request, as: DriverProfile.self)
    }

    func availableDeliveries() async throws -> [DeliveryOrder] {
        let request = try await makeRequest(path: "/api/drivers/deliveries/available")
        return try await perform(request, as: [DeliveryOrder].self)
    }

    func activeDeliveries() async throws -> [DeliveryOrder] {
        let request = try await makeRequest(path: "/api/drivers/deliveries/active")
        return try await perform(request, as: [DeliveryOrder].self)
    }

    func acceptDelivery(orderId: UUID) async throws -> DeliveryOrder {
        let request = try await makeRequest(path: "/api/drivers/deliveries/\(orderId.uuidString)/accept", method: "POST")
        return try await perform(request, as: DeliveryOrder.self)
    }

    func confirmPickup(orderId: UUID) async throws -> DeliveryOrder {
        let request = try await makeRequest(path: "/api/drivers/deliveries/\(orderId.uuidString)/pickup", method: "POST")
        return try await perform(request, as: DeliveryOrder.self)
    }

    func completeDelivery(orderId: UUID) async throws -> DeliveryOrder {
        let request = try await makeRequest(path: "/api/drivers/deliveries/\(orderId.uuidString)/complete", method: "POST")
        return try await perform(request, as: DeliveryOrder.self)
    }

    /// PATCH /api/orders/:id/status — granular delivery milestone updates
    /// (arrived_at_restaurant, on_the_way, arrived). The backend validates the
    /// transition against the order-status guard.
    func updateOrderStatus(orderId: UUID, status: String) async throws -> DeliveryOrder {
        struct Payload: Encodable {
            let status: String
        }
        let body = try SupabaseJSON.encoder.encode(Payload(status: status))
        let request = try await makeRequest(path: "/api/orders/\(orderId.uuidString)/status", method: "PATCH", body: body)
        return try await perform(request, as: DeliveryOrder.self)
    }

    func deliveryHistory() async throws -> [DeliveryOrder] {
        let request = try await makeRequest(path: "/api/drivers/deliveries/history")
        return try await perform(request, as: [DeliveryOrder].self)
    }

    /// GET /api/drivers/requests — pending delivery requests for this driver.
    func deliveryRequests() async throws -> [DeliveryRequest] {
        let request = try await makeRequest(path: "/api/drivers/requests")
        return try await perform(request, as: [DeliveryRequest].self)
    }

    /// POST /api/drivers/requests/:id/accept — accept and get the order assigned.
    func acceptRequest(requestId: UUID) async throws -> DeliveryOrder {
        let request = try await makeRequest(path: "/api/drivers/requests/\(requestId.uuidString)/accept", method: "POST")
        return try await perform(request, as: DeliveryOrder.self)
    }

    /// POST /api/drivers/requests/:id/reject — decline the request.
    func rejectRequest(requestId: UUID) async throws -> DeliveryRequest {
        let request = try await makeRequest(path: "/api/drivers/requests/\(requestId.uuidString)/reject", method: "POST")
        return try await perform(request, as: DeliveryRequest.self)
    }

    /// POST /api/orders/:id/simulate-next — MVP helper that advances the order
    /// by one lifecycle step via REST so all apps update concurrently.
    func simulateNextOrderStep(orderId: UUID) async throws -> DeliveryOrder {
        let request = try await makeRequest(
            path: "/api/orders/\(orderId.uuidString)/simulate-next",
            method: "POST"
        )
        return try await perform(request, as: DeliveryOrder.self)
    }
}
