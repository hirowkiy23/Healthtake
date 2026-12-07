import SwiftUI
import MapKit

/// Browse — Figma `Browse Screen` (node 183:3036 / 197:4465).
///
/// The board is a map filling the top ~55% with a floating circular search
/// button, and a white sheet below carrying a "Restaurants" heading over
/// restaurant rows (thumbnail gallery, name, rating, category, open state).
struct BrowseView: View {
    @StateObject private var viewModel = HomeViewModel()

    /// Kampung UMN area — matches the board's map region.
    private static let region = MKCoordinateRegion(
        center: CLLocationCoordinate2D(latitude: -6.2563, longitude: 106.6185),
        span: MKCoordinateSpan(latitudeDelta: 0.022, longitudeDelta: 0.022)
    )

    private static let mapPins = [
        BrowsePin(name: "Warteg Oren Bahari", latitude: -6.2548, longitude: 106.6169),
        BrowsePin(name: "GrillFit Ayam Bakar", latitude: -6.2581, longitude: 106.6202),
        BrowsePin(name: "Dapur Sehat UMN", latitude: -6.2539, longitude: 106.6213),
    ]

    var body: some View {
        ZStack(alignment: .top) {
            Map(
                coordinateRegion: .constant(Self.region),
                annotationItems: Self.mapPins
            ) { pin in
                MapAnnotation(coordinate: pin.coordinate) {
                    ZStack {
                        Circle()
                            .fill(Brand.green)
                            .frame(width: 30, height: 30)
                        Image(systemName: "fork.knife")
                            .font(.system(size: 12, weight: .semibold))
                            .foregroundStyle(.white)
                    }
                    .shadow(color: .black.opacity(0.2), radius: 4, y: 2)
                }
            }
            .ignoresSafeArea(edges: .top)
            .frame(height: 400)
            .overlay(alignment: .topLeading) {
                searchButton
                    .padding(.leading, 18)
                    .padding(.top, 54)
            }

            VStack(spacing: 0) {
                Spacer(minLength: 0)
                sheet
            }
        }
        .background(Brand.surface)
        .task { await viewModel.load() }
    }

    private var searchButton: some View {
        ZStack {
            Circle()
                .fill(Brand.surface)
                .frame(width: 46, height: 46)
                .shadow(color: .black.opacity(0.14), radius: 8, y: 3)
            Image(systemName: "magnifyingglass")
                .font(.system(size: 17, weight: .semibold))
                .foregroundStyle(Brand.ink)
        }
    }

    // MARK: - Sheet

    private var sheet: some View {
        VStack(alignment: .leading, spacing: 0) {
            Capsule()
                .fill(Color(hex: 0xCACACA))
                .frame(width: 40, height: 4)
                .frame(maxWidth: .infinity)
                .padding(.top, 10)
                .padding(.bottom, 16)

            Text("Restaurants")
                .font(.system(size: 22, weight: .bold))
                .foregroundStyle(Brand.ink)
                .padding(.horizontal, Brand.screenPadding)
                .padding(.bottom, 14)

            ScrollView(showsIndicators: false) {
                LazyVStack(spacing: 0) {
                    if viewModel.isLoading && viewModel.restaurants.isEmpty {
                        ProgressView().padding(.top, 30)
                    } else if viewModel.filteredRestaurants.isEmpty {
                        Text("Belum ada restoran di sekitar Anda.")
                            .font(.brandBody)
                            .foregroundStyle(Brand.inkMuted)
                            .padding(.top, 24)
                    } else {
                        ForEach(viewModel.filteredRestaurants) { restaurant in
                            NavigationLink {
                                RestaurantDetailView(restaurantId: restaurant.id)
                            } label: {
                                BrowseRestaurantRow(restaurant: restaurant)
                            }
                            .buttonStyle(.plain)
                            Divider().padding(.leading, Brand.screenPadding)
                        }
                    }
                }
                .padding(.bottom, 12)
            }
        }
        .frame(maxWidth: .infinity)
        .background(
            UnevenRoundedRectangle(
                topLeadingRadius: 26,
                bottomLeadingRadius: 0,
                bottomTrailingRadius: 0,
                topTrailingRadius: 26,
                style: .continuous
            )
            .fill(Brand.surface)
            .shadow(color: .black.opacity(0.10), radius: 16, y: -4)
        )
    }
}

/// A restaurant row in the Browse sheet.
private struct BrowseRestaurantRow: View {
    let restaurant: Restaurant

    var body: some View {
        VStack(alignment: .leading, spacing: 10) {
            HStack(alignment: .top) {
                VStack(alignment: .leading, spacing: 4) {
                    Text(restaurant.name)
                        .font(.system(size: 17, weight: .bold))
                        .foregroundStyle(Brand.ink)
                        .lineLimit(1)

                    HStack(spacing: 5) {
                        Text("4.9")
                            .font(.system(size: 12, weight: .bold))
                            .foregroundStyle(Brand.ink)
                        Image(systemName: "star.fill")
                            .font(.system(size: 9))
                            .foregroundStyle(Brand.rating)

                        Circle()
                            .fill(Color(hex: 0x4E4E4E))
                            .frame(width: 3, height: 3)

                        Text(restaurant.description)
                            .font(.system(size: 12))
                            .foregroundStyle(Brand.inkMuted)
                            .lineLimit(1)
                    }
                }
                Spacer()
            }

            ScrollView(.horizontal, showsIndicators: false) {
                HStack(spacing: 8) {
                    ForEach(0 ..< 3, id: \.self) { _ in
                        RemoteFoodImage(
                            url: restaurant.imageUrl.flatMap(URL.init(string:)),
                            cornerRadius: 12
                        )
                        .frame(width: 104, height: 84)
                    }
                }
            }

            HStack(spacing: 6) {
                Text(restaurant.isOpen ? "Buka" : "Tutup")
                    .font(.system(size: 11, weight: .semibold))
                    .foregroundStyle(restaurant.isOpen ? Brand.greenBright : Brand.danger)

                Circle()
                    .fill(Color(hex: 0x4E4E4E))
                    .frame(width: 3, height: 3)

                Text("Delivery · 20-30 min")
                    .font(.system(size: 11))
                    .foregroundStyle(Brand.inkMuted)
            }
        }
        .padding(.horizontal, Brand.screenPadding)
        .padding(.vertical, 14)
    }
}

/// Map pin wrapper for iOS 16 `Map(annotationItems:)`.
private struct BrowsePin: Identifiable {
    let id = UUID()
    let name: String
    let latitude: Double
    let longitude: Double

    var coordinate: CLLocationCoordinate2D {
        CLLocationCoordinate2D(latitude: latitude, longitude: longitude)
    }
}
