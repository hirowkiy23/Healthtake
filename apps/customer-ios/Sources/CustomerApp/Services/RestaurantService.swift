import Foundation

/// Read models for the Home screen (browse + search).
@MainActor
final class RestaurantService {
    static let shared = RestaurantService()

    func fetchRestaurants() async throws -> [Restaurant] {
        try await APIClient.shared.restaurants()
    }

    func fetchMenu(restaurantId: UUID) async throws -> [MenuItem] {
        try await APIClient.shared.menuItems(restaurantId: restaurantId)
    }

    func fetchAllMenuItems() async throws -> [MenuItem] {
        try await APIClient.shared.menuItems()
    }

    func fetchRestaurant(id: UUID) async throws -> Restaurant {
        try await APIClient.shared.restaurant(id: id)
    }

    /// Applies the home-screen search/filter on an already fetched list.
    func filter(_ restaurants: [Restaurant], query: String) -> [Restaurant] {
        let trimmed = query.trimmingCharacters(in: .whitespacesAndNewlines)
        guard !trimmed.isEmpty else {
            return restaurants.filter(\.isOpen)
        }
        return restaurants.filter {
            $0.isOpen && (
                $0.name.localizedCaseInsensitiveContains(trimmed)
                || $0.description.localizedCaseInsensitiveContains(trimmed)
                || $0.address.localizedCaseInsensitiveContains(trimmed)
            )
        }
    }
}
