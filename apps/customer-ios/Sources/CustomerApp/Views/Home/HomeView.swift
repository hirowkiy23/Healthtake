import SwiftUI

/// Home — designed from the board's home/browse language: a greeting header,
/// a warm search control, a large promo banner, horizontally scrolling
/// category chips, and a list of restaurant cards with a floating rating
/// badge, thumbnail, delivery meta and dashed separator.
struct HomeView: View {
    @StateObject private var viewModel = HomeViewModel()
    @EnvironmentObject private var cart: CartService

    private let categories = ["All", "Ayam", "Nasi", "Minuman", "Sehat", "Dessert"]

    var body: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: 20) {
                header
                searchField
                promoBanner
                categoryRow
                restaurantSection
            }
            .padding(.bottom, 24)
        }
        .background(Brand.surface)
        .refreshable { await viewModel.load() }
        .task { await viewModel.load() }
    }

    // MARK: - Header

    private var header: some View {
        HStack(alignment: .center) {
            VStack(alignment: .leading, spacing: 3) {
                Text("Halo, selamat datang")
                    .font(.brandMeta)
                    .foregroundStyle(Brand.inkMuted)
                HStack(spacing: 4) {
                    Image(systemName: "mappin.circle.fill")
                        .font(.system(size: 13))
                        .foregroundStyle(Brand.green)
                    Text(AppEnvironment.serviceAreaName)
                        .font(.brandHeading)
                        .foregroundStyle(Brand.ink)
                }
            }

            Spacer()

            Button {} label: {
                ZStack {
                    Circle()
                        .fill(Brand.cream)
                        .frame(width: 40, height: 40)
                    Image(systemName: "bell")
                        .font(.system(size: 16))
                        .foregroundStyle(Brand.ink)
                }
                .overlay(alignment: .topTrailing) {
                    Circle()
                        .fill(Brand.orange)
                        .frame(width: 8, height: 8)
                        .offset(x: -2, y: 2)
                }
            }
            .buttonStyle(.plain)
        }
        .padding(.horizontal, Brand.screenPadding)
        .padding(.top, 8)
    }

    // MARK: - Search

    private var searchField: some View {
        HStack(spacing: 9) {
            Image(systemName: "magnifyingglass")
                .font(.system(size: 15))
                .foregroundStyle(Brand.inkMuted)
            TextField("Cari restoran atau makanan", text: $viewModel.searchQuery)
                .font(.brandBody)
                .autocorrectionDisabled()
        }
        .padding(.horizontal, 14)
        .frame(height: 46)
        .background(Brand.cream, in: RoundedRectangle(cornerRadius: Brand.radiusControl, style: .continuous))
        .padding(.horizontal, Brand.screenPadding)
    }

    // MARK: - Banner

    private var promoBanner: some View {
        NavigationLink {
            BuildOwnMealView(restaurants: viewModel.restaurants)
        } label: {
            ZStack(alignment: .leading) {
                RoundedRectangle(cornerRadius: 18, style: .continuous)
                    .fill(
                        LinearGradient(
                            colors: [Brand.greenDeep, Brand.green],
                            startPoint: .leading,
                            endPoint: .trailing
                        )
                    )

                VStack(alignment: .leading, spacing: 6) {
                    Text("Custom Plate")
                        .font(.system(size: 11, weight: .semibold))
                        .foregroundStyle(.white.opacity(0.9))
                        .padding(.horizontal, 8)
                        .padding(.vertical, 3)
                        .background(.white.opacity(0.18), in: Capsule())

                    Text("Build Your Own\nHealthy Meal")
                        .font(.system(size: 19, weight: .bold))
                        .foregroundStyle(.white)
                        .multilineTextAlignment(.leading)
                        .lineSpacing(1)

                    HStack(spacing: 4) {
                        Text("Start building")
                            .font(.system(size: 12, weight: .semibold))
                        Image(systemName: "arrow.right")
                            .font(.system(size: 11, weight: .bold))
                    }
                    .foregroundStyle(.white.opacity(0.95))
                    .padding(.top, 2)
                }
                .padding(.leading, 20)
                .padding(.vertical, 18)

                Image("plate-main")
                    .resizable()
                    .scaledToFit()
                    .frame(width: 112, height: 112)
                    .overlay {
                        Image("base-nasi-merah")
                            .resizable()
                            .scaledToFit()
                            .frame(width: 44, height: 44)
                        Image("prot-ayam-bakar")
                            .resizable()
                            .scaledToFit()
                            .frame(width: 42, height: 42)
                            .offset(x: 24)
                        Image("veg-buncis")
                            .resizable()
                            .scaledToFit()
                            .frame(width: 38, height: 38)
                            .offset(x: -24)
                    }
                    .shadow(color: .black.opacity(0.18), radius: 8, y: 4)
                    .frame(maxWidth: .infinity, alignment: .trailing)
                    .padding(.trailing, 16)
            }
            .frame(height: 148)
            .clipShape(RoundedRectangle(cornerRadius: 18, style: .continuous))
            .padding(.horizontal, Brand.screenPadding)
        }
        .buttonStyle(PressableStyle())
    }

    // MARK: - Categories

    private var categoryRow: some View {
        ScrollView(.horizontal, showsIndicators: false) {
            HStack(spacing: 9) {
                ForEach(categories, id: \.self) { name in
                    Text(name)
                        .font(.system(size: 12, weight: .medium))
                        .foregroundStyle(name == "All" ? .white : Brand.ink)
                        .padding(.horizontal, 15)
                        .padding(.vertical, 9)
                        .background(
                            Capsule().fill(name == "All" ? Brand.green : Brand.cream)
                        )
                }
            }
            .padding(.horizontal, Brand.screenPadding)
        }
    }

    // MARK: - Restaurants

    private var restaurantSection: some View {
        VStack(alignment: .leading, spacing: 14) {
            Text("Restoran di sekitar")
                .font(.brandHeading)
                .foregroundStyle(Brand.ink)
                .padding(.horizontal, Brand.screenPadding)

            if viewModel.isLoading && viewModel.restaurants.isEmpty {
                loadingCards
            } else if let error = viewModel.errorMessage {
                ErrorBanner(message: error)
                    .padding(.horizontal, Brand.screenPadding)
            } else if viewModel.filteredRestaurants.isEmpty {
                EmptyStateView(
                    title: "Tidak ada restoran",
                    systemImage: "fork.knife.circle",
                    message: viewModel.searchQuery.isEmpty
                        ? "Coba muat ulang atau kembali lagi nanti."
                        : "Tidak ada hasil untuk “\(viewModel.searchQuery)”."
                )
            } else {
                LazyVStack(spacing: 14) {
                    ForEach(viewModel.filteredRestaurants) { restaurant in
                        NavigationLink {
                            RestaurantDetailView(restaurantId: restaurant.id)
                        } label: {
                            BoardRestaurantCard(restaurant: restaurant)
                        }
                        .buttonStyle(.plain)
                    }
                }
                .padding(.horizontal, Brand.screenPadding)
            }
        }
    }

    private var loadingCards: some View {
        VStack(spacing: 14) {
            ForEach(0 ..< 3, id: \.self) { _ in
                RoundedRectangle(cornerRadius: Brand.radiusCard, style: .continuous)
                    .fill(Brand.cream)
                    .frame(height: 96)
            }
        }
        .padding(.horizontal, Brand.screenPadding)
        .redacted(reason: .placeholder)
    }
}

/// Restaurant card matching the board: 88×72 thumbnail, name, delivery meta,
/// floating white rating badge, and a closed/open state.
private struct BoardRestaurantCard: View {
    let restaurant: Restaurant

    var body: some View {
        HStack(spacing: 12) {
            ZStack(alignment: .topLeading) {
                RemoteFoodImage(
                    url: restaurant.resolvedImageURL,
                    fallbackTitle: restaurant.name,
                    cornerRadius: 12
                )
                .frame(width: 88, height: 76)
            }

            VStack(alignment: .leading, spacing: 5) {
                Text(restaurant.name)
                    .font(.brandCardTitle)
                    .foregroundStyle(Brand.ink)
                    .lineLimit(1)

                Text(restaurant.description)
                    .font(.brandMeta)
                    .foregroundStyle(Brand.inkMuted)
                    .lineLimit(1)

                HStack(spacing: 6) {
                    Image(systemName: "bicycle")
                        .font(.system(size: 10))
                        .foregroundStyle(Brand.inkMuted)
                    Text("20-30 min")
                        .font(.system(size: 11, weight: .medium))
                        .foregroundStyle(Brand.inkMuted)

                    Circle()
                        .fill(Color(hex: 0x4E4E4E))
                        .frame(width: 3, height: 3)

                    Text(restaurant.isOpen ? "Buka" : "Tutup")
                        .font(.system(size: 11, weight: .medium))
                        .foregroundStyle(restaurant.isOpen ? Brand.greenBright : Brand.danger)
                }
            }

            Spacer(minLength: 4)

            VStack(alignment: .trailing, spacing: 8) {
                HStack(spacing: 3) {
                    Text("4.9")
                        .font(.system(size: 12, weight: .bold))
                        .foregroundStyle(Brand.ink)
                    Image(systemName: "star.fill")
                        .font(.system(size: 10))
                        .foregroundStyle(Brand.rating)
                }
                .padding(.horizontal, 8)
                .padding(.vertical, 5)
                .background(Capsule().fill(Brand.surface))
                .overlay(Capsule().stroke(Brand.line, lineWidth: 1))

                Image(systemName: "chevron.right")
                    .font(.system(size: 11, weight: .semibold))
                    .foregroundStyle(Brand.inkSubtle)
            }
        }
        .padding(12)
        .background(Brand.surface, in: RoundedRectangle(cornerRadius: Brand.radiusCard, style: .continuous))
        .overlay(
            RoundedRectangle(cornerRadius: Brand.radiusCard, style: .continuous)
                .stroke(Brand.line, lineWidth: 1)
        )
    }
}
