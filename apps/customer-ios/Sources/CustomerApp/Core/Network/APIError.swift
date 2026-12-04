import Foundation

/// Error model for the Customer iOS app. Maps transport, server, auth, and
/// domain failures to a single UI-friendly surface.
enum APIError: Error, LocalizedError, Equatable {
    case invalidURL
    case invalidResponse
    case http(status: Int, code: String, message: String)
    case unauthorized
    case forbidden
    case validation(String)
    case network(Error)
    case decoding(String)
    case emptyCart
    case cartRestaurantMismatch
    case server(String)

    static func == (lhs: APIError, rhs: APIError) -> Bool {
        switch (lhs, rhs) {
        case (.invalidURL, .invalidURL): return true
        case (.invalidResponse, .invalidResponse): return true
        case let (.http(lStatus, lCode, lMessage), .http(rStatus, rCode, rMessage)):
            return lStatus == rStatus && lCode == rCode && lMessage == rMessage
        case (.unauthorized, .unauthorized): return true
        case (.forbidden, .forbidden): return true
        case let (.validation(l), .validation(r)): return l == r
        case let (.decoding(l), .decoding(r)): return l == r
        case (.emptyCart, .emptyCart): return true
        case (.cartRestaurantMismatch, .cartRestaurantMismatch): return true
        case let (.server(l), .server(r)): return l == r
        case let (.network(l), .network(r)): return l.localizedDescription == r.localizedDescription
        default: return false
        }
    }

    var errorDescription: String? {
        switch self {
        case .invalidURL:
            return "The request URL is invalid."
        case .invalidResponse:
            return "The server returned an unexpected response."
        case let .http(status, _, message):
            return "Server error (\(status)): \(message)"
        case .unauthorized:
            return "Your session has expired. Please log in again."
        case .forbidden:
            return "You do not have permission to perform this action."
        case let .validation(message):
            return message
        case let .network(error):
            return "Network error: \(error.localizedDescription)"
        case let .decoding(message):
            return "Could not read the server response. \(message)"
        case .emptyCart:
            return "Your cart is empty."
        case .cartRestaurantMismatch:
            return "Your cart contains items from another restaurant."
        case let .server(message):
            return message
        }
    }
}
