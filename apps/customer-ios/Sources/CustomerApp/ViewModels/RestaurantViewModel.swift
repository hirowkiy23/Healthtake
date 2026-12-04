import Foundation
import SwiftUI

/// Loads a restaurant and its available menu items.
@MainActor
final class RestaurantViewModel: ObservableObject {
    @Published private(set) var restaurant: Restaurant?
    @Published private(set) var menuItems: [MenuItem] = []
    @Published private(set) var isLoading = false
    @Published var errorMessage: String?

    var availableMenuItems: [MenuItem] {
        menuItems.filter(\.isAvailable)
    }

    func load(restaurantId: UUID) async {
        isLoading = true
        defer { isLoading = false }
        do {
            restaurant = try await RestaurantService.shared.fetchRestaurant(id: restaurantId)
            menuItems = try await RestaurantService.shared.fetchMenu(restaurantId: restaurantId)
            errorMessage = nil
        } catch {
            errorMessage = (error as? APIError)?.errorDescription ?? error.localizedDescription
        }
    }
}
