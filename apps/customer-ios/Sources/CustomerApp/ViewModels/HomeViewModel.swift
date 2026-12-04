import Foundation
import SwiftUI

/// Loads restaurant data and drives the Home screen's search state.
@MainActor
final class HomeViewModel: ObservableObject {
    @Published private(set) var restaurants: [Restaurant] = []
    @Published private(set) var isLoading = false
    @Published var searchQuery = ""
    @Published var errorMessage: String?

    var filteredRestaurants: [Restaurant] {
        RestaurantService.shared.filter(restaurants, query: searchQuery)
    }

    func load() async {
        isLoading = true
        defer { isLoading = false }
        do {
            restaurants = try await RestaurantService.shared.fetchRestaurants()
            errorMessage = nil
        } catch {
            restaurants = []
            errorMessage = (error as? APIError)?.errorDescription ?? error.localizedDescription
        }
    }
}
