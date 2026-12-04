import SwiftUI

struct HomeView: View {
    @StateObject private var viewModel = HomeViewModel()
    @EnvironmentObject private var cart: CartService

    var body: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: 20) {
                welcome
                searchBar

                if viewModel.isLoading {
                    ProgressView("Loading restaurants…")
                        .frame(maxWidth: .infinity)
                        .padding(.top, 40)
                } else if let error = viewModel.errorMessage {
                    ErrorBanner(message: error)
                } else if viewModel.filteredRestaurants.isEmpty {
                    emptyState
                } else {
                    restaurantGrid
                }
            }
            .padding(.horizontal, 16)
            .padding(.top, 8)
        }
        .navigationTitle("Home")
        .refreshable { await viewModel.load() }
        .task { await viewModel.load() }
    }

    private var welcome: some View {
        VStack(alignment: .leading, spacing: 4) {
            Text("Healthy meals, delivered")
                .font(.title2.bold())
            Text("Fresh options near \(AppEnvironment.serviceAreaName)")
                .font(.subheadline)
                .foregroundStyle(.secondary)
        }
    }

    private var searchBar: some View {
        HStack(spacing: 8) {
            Image(systemName: "magnifyingglass")
                .foregroundStyle(.secondary)
            TextField("Search restaurants or categories", text: $viewModel.searchQuery)
                .autocorrectionDisabled()
        }
        .padding(12)
        .background(Color(red: 0.96, green: 0.96, blue: 0.94), in: RoundedRectangle(cornerRadius: 12, style: .continuous))
    }

    private var emptyState: some View {
        EmptyStateView(
            title: "No restaurants found",
            systemImage: "fork.knife.circle",
            message: viewModel.searchQuery.isEmpty
                ? "Try refreshing or check back later."
                : "No results for “\(viewModel.searchQuery)”."
        )
        .padding(.top, 30)
    }

    private var restaurantGrid: some View {
        LazyVStack(spacing: 16) {
            ForEach(viewModel.filteredRestaurants) { restaurant in
                NavigationLink {
                    RestaurantDetailView(restaurantId: restaurant.id)
                } label: {
                    RestaurantCard(restaurant: restaurant)
                }
                .buttonStyle(.plain)
            }
        }
    }
}

private struct RestaurantCard: View {
    let restaurant: Restaurant

    var body: some View {
        VStack(alignment: .leading, spacing: 10) {
            RemoteFoodImage(
                url: restaurant.imageUrl.flatMap(URL.init(string:)),
                cornerRadius: 14
            )
            .frame(height: 140)

            HStack(alignment: .top) {
                VStack(alignment: .leading, spacing: 4) {
                    Text(restaurant.name)
                        .font(.headline)
                    Text(restaurant.description)
                        .font(.subheadline)
                        .foregroundStyle(.secondary)
                        .lineLimit(2)
                    Text(restaurant.address)
                        .font(.caption)
                        .foregroundStyle(.tertiary)
                        .lineLimit(1)
                }
                Spacer()
                StatusPill(
                    text: restaurant.isOpen ? "Open" : "Closed",
                    color: restaurant.isOpen ? Color(red: 0.18, green: 0.49, blue: 0.20) : .red
                )
            }
        }
        .padding(12)
        .background(.white, in: RoundedRectangle(cornerRadius: 16, style: .continuous))
        .shadow(color: .black.opacity(0.05), radius: 8, y: 3)
    }
}
