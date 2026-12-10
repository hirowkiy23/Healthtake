import Foundation
import SwiftUI

/// Loads restaurant and menu preview data for the Home and Browse screens.
@MainActor
final class HomeViewModel: ObservableObject {
    @Published private(set) var restaurants: [Restaurant] = []
    @Published private(set) var menuItemsByRestaurant: [UUID: [MenuItem]] = [:]
    @Published private(set) var isLoading = false
    @Published var searchQuery = ""
    @Published var errorMessage: String?

    var filteredRestaurants: [Restaurant] {
        RestaurantService.shared.filter(restaurants, query: searchQuery)
    }

    func menuItems(for restaurantId: UUID) -> [MenuItem] {
        menuItemsByRestaurant[restaurantId] ?? []
    }

    func load() async {
        isLoading = true
        defer { isLoading = false }
        do {
            async let fetchedRestaurants = RestaurantService.shared.fetchRestaurants()
            async let fetchedMenuItems = try? RestaurantService.shared.fetchAllMenuItems()

            let loadedRestaurants = try await fetchedRestaurants
            let loadedMenu = await fetchedMenuItems ?? []

            restaurants = loadedRestaurants
            menuItemsByRestaurant = Dictionary(grouping: loadedMenu, by: \.restaurantId)
            errorMessage = nil
        } catch {
            restaurants = []
            menuItemsByRestaurant = [:]
            errorMessage = (error as? APIError)?.errorDescription ?? error.localizedDescription
        }
    }
}
