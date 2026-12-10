import SwiftUI
import MapKit

/// Snap positions for the draggable Browse bottom sheet.
enum BrowseSheetDetent: CaseIterable, Equatable, Sendable {
    case collapsed
    case medium
    case expanded

    func height(in containerHeight: CGFloat) -> CGFloat {
        let safeHeight = max(containerHeight, 360)
        switch self {
        case .collapsed:
            return 96
        case .medium:
            return min(max(240, round(safeHeight * 0.47)), safeHeight - 140)
        case .expanded:
            return max(320, round(safeHeight * 0.86))
        }
    }

    static func clampedHeight(_ proposedHeight: CGFloat, in containerHeight: CGFloat) -> CGFloat {
        let low = BrowseSheetDetent.collapsed.height(in: containerHeight)
        let high = BrowseSheetDetent.expanded.height(in: containerHeight)
        return min(max(proposedHeight, low), high)
    }

    static func nearest(for projectedHeight: CGFloat, in containerHeight: CGFloat) -> BrowseSheetDetent {
        let clamped = clampedHeight(projectedHeight, in: containerHeight)
        return allCases.min {
            abs($0.height(in: containerHeight) - clamped) < abs($1.height(in: containerHeight) - clamped)
        } ?? .medium
    }
}

/// Browse — interactive UMN map with a pulldown-able restaurant bottom sheet.
struct BrowseView: View {
    @StateObject private var viewModel = HomeViewModel()
    @State private var mapRegion = Self.defaultRegion
    @State private var detent: BrowseSheetDetent = .medium
    @State private var dragTranslation: CGFloat = 0
    @State private var isSearching = false

    /// Kampung UMN area — offset slightly south so the pins sit centered in
    /// the visible map viewport above the medium bottom sheet.
    private static let defaultRegion = MKCoordinateRegion(
        center: CLLocationCoordinate2D(latitude: -6.2586, longitude: 106.6185),
        span: MKCoordinateSpan(latitudeDelta: 0.012, longitudeDelta: 0.012)
    )

    private static let defaultPins = [
        BrowsePin(id: "warteg", name: "Warteg Sehat UMN", latitude: -6.2564, longitude: 106.6184),
        BrowsePin(id: "grillfit", name: "GrillFit Ayam Bakar", latitude: -6.2558, longitude: 106.6180),
        BrowsePin(id: "greenspoon", name: "Green Spoon Salad Bar", latitude: -6.2569, longitude: 106.6190),
    ]

    private var activePins: [BrowsePin] {
        let fromRestaurants = viewModel.filteredRestaurants.compactMap { restaurant -> BrowsePin? in
            guard let lat = restaurant.latitude, let lng = restaurant.longitude else { return nil }
            return BrowsePin(
                id: restaurant.id.uuidString,
                name: restaurant.name,
                latitude: lat,
                longitude: lng
            )
        }
        return fromRestaurants.isEmpty ? Self.defaultPins : fromRestaurants
    }

    var body: some View {
        GeometryReader { proxy in
            let containerHeight = proxy.size.height
            let currentSheetHeight = BrowseSheetDetent.clampedHeight(
                detent.height(in: containerHeight) - dragTranslation,
                in: containerHeight
            )

            ZStack(alignment: .bottom) {
                Map(
                    coordinateRegion: $mapRegion,
                    annotationItems: activePins
                ) { pin in
                    MapAnnotation(coordinate: pin.coordinate) {
                        VStack(spacing: 3) {
                            ZStack {
                                Circle()
                                    .fill(Brand.green)
                                    .frame(width: 32, height: 32)
                                Image(systemName: "fork.knife")
                                    .font(.system(size: 13, weight: .semibold))
                                    .foregroundStyle(.white)
                            }
                            .overlay(Circle().stroke(.white, lineWidth: 2))
                            .shadow(color: .black.opacity(0.22), radius: 5, y: 2)

                            Text(pin.name)
                                .font(.system(size: 10, weight: .semibold))
                                .foregroundStyle(Brand.ink)
                                .padding(.horizontal, 7)
                                .padding(.vertical, 3)
                                .background(Brand.surface.opacity(0.94), in: Capsule())
                                .shadow(color: .black.opacity(0.12), radius: 3, y: 1)
                        }
                    }
                }
                .ignoresSafeArea(edges: .top)
                .frame(maxWidth: .infinity, maxHeight: .infinity)
                .overlay(alignment: .top) {
                    topControls
                        .padding(.horizontal, 18)
                        .padding(.top, 12)
                }

                sheet(containerHeight: containerHeight, sheetHeight: currentSheetHeight)
            }
            .frame(maxWidth: .infinity, maxHeight: .infinity)
        }
        .background(Brand.surface)
        .toolbar(.hidden, for: .navigationBar)
        .task { await viewModel.load() }
    }

    // MARK: - Top Map Controls

    private var topControls: some View {
        HStack(spacing: 10) {
            if isSearching {
                HStack(spacing: 8) {
                    Image(systemName: "magnifyingglass")
                        .font(.system(size: 15, weight: .semibold))
                        .foregroundStyle(Brand.inkMuted)
                    TextField("Search restaurants on map", text: $viewModel.searchQuery)
                        .font(.brandBody)
                        .autocorrectionDisabled()
                    Button {
                        withAnimation(.spring(response: 0.28, dampingFraction: 0.85)) {
                            viewModel.searchQuery = ""
                            isSearching = false
                        }
                    } label: {
                        Image(systemName: "xmark.circle.fill")
                            .foregroundStyle(Brand.inkMuted)
                    }
                    .buttonStyle(.plain)
                }
                .padding(.horizontal, 14)
                .frame(height: 46)
                .background(Brand.surface, in: Capsule())
                .shadow(color: .black.opacity(0.14), radius: 8, y: 3)
            } else {
                Button {
                    withAnimation(.spring(response: 0.28, dampingFraction: 0.85)) {
                        isSearching = true
                    }
                } label: {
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
                .buttonStyle(.plain)
            }

            Spacer()

            Button {
                withAnimation(.easeInOut(duration: 0.3)) {
                    mapRegion = Self.defaultRegion
                }
            } label: {
                ZStack {
                    Circle()
                        .fill(Brand.surface)
                        .frame(width: 42, height: 42)
                        .shadow(color: .black.opacity(0.14), radius: 8, y: 3)
                    Image(systemName: "location.fill")
                        .font(.system(size: 15, weight: .semibold))
                        .foregroundStyle(Brand.green)
                }
            }
            .buttonStyle(.plain)
        }
    }

    // MARK: - Pulldown-able Sheet

    private func sheet(containerHeight: CGFloat, sheetHeight: CGFloat) -> some View {
        let isCollapsed = detent == .collapsed && dragTranslation >= 0
        let shape = UnevenRoundedRectangle(
            topLeadingRadius: 26,
            bottomLeadingRadius: 0,
            bottomTrailingRadius: 0,
            topTrailingRadius: 26,
            style: .continuous
        )

        return VStack(alignment: .leading, spacing: 0) {
            sheetHeader(containerHeight: containerHeight)

            if !isCollapsed {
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
                                    BrowseRestaurantRow(
                                        restaurant: restaurant,
                                        galleryURLs: StockFoodImages.galleryURLs(
                                            for: restaurant,
                                            menuItems: viewModel.menuItems(for: restaurant.id)
                                        )
                                    )
                                }
                                .buttonStyle(.plain)
                                Divider().padding(.leading, Brand.screenPadding)
                            }
                        }
                    }
                    .padding(.bottom, 16)
                }
            }
        }
        .frame(maxWidth: .infinity)
        .frame(height: sheetHeight, alignment: .top)
        .background(Brand.surface)
        .clipShape(shape)
        .shadow(color: .black.opacity(0.12), radius: 16, y: -4)
    }

    private func sheetHeader(containerHeight: CGFloat) -> some View {
        VStack(alignment: .leading, spacing: 0) {
            Capsule()
                .fill(Color(hex: 0xCACACA))
                .frame(width: 42, height: 5)
                .frame(maxWidth: .infinity)
                .padding(.top, 10)
                .padding(.bottom, 12)

            HStack(alignment: .center) {
                VStack(alignment: .leading, spacing: 2) {
                    Text("Restaurants")
                        .font(.system(size: 22, weight: .bold))
                        .foregroundStyle(Brand.ink)

                    if detent == .collapsed {
                        Text("Pull up to browse \(viewModel.filteredRestaurants.count) nearby spots")
                            .font(.system(size: 12, weight: .medium))
                            .foregroundStyle(Brand.inkMuted)
                    }
                }

                Spacer()

                Button {
                    withAnimation(.spring(response: 0.34, dampingFraction: 0.84)) {
                        detent = (detent == .collapsed) ? .medium : .collapsed
                    }
                } label: {
                    HStack(spacing: 5) {
                        Image(systemName: detent == .collapsed ? "chevron.up" : "map")
                            .font(.system(size: 12, weight: .semibold))
                        Text(detent == .collapsed ? "Show List" : "View Map")
                            .font(.system(size: 12, weight: .semibold))
                    }
                    .foregroundStyle(Brand.greenDeep)
                    .padding(.horizontal, 12)
                    .padding(.vertical, 7)
                    .background(Brand.greenTint, in: Capsule())
                }
                .buttonStyle(.plain)
            }
            .padding(.horizontal, Brand.screenPadding)
            .padding(.bottom, 12)
        }
        .contentShape(Rectangle())
        .onTapGesture {
            if detent == .collapsed {
                withAnimation(.spring(response: 0.34, dampingFraction: 0.84)) {
                    detent = .medium
                }
            }
        }
        .gesture(
            DragGesture(minimumDistance: 4, coordinateSpace: .global)
                .onChanged { value in
                    dragTranslation = value.translation.height
                }
                .onEnded { value in
                    let baseHeight = detent.height(in: containerHeight)
                    let projected = baseHeight - value.predictedEndTranslation.height
                    let target = BrowseSheetDetent.nearest(for: projected, in: containerHeight)
                    withAnimation(.spring(response: 0.34, dampingFraction: 0.84)) {
                        detent = target
                        dragTranslation = 0
                    }
                }
        )
    }
}

/// A restaurant row in the Browse sheet.
private struct BrowseRestaurantRow: View {
    let restaurant: Restaurant
    let galleryURLs: [URL]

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
                    ForEach(Array(galleryURLs.enumerated()), id: \.offset) { _, imageURL in
                        RemoteFoodImage(
                            url: imageURL,
                            fallbackTitle: restaurant.name,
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
    let id: String
    let name: String
    let latitude: Double
    let longitude: Double

    var coordinate: CLLocationCoordinate2D {
        CLLocationCoordinate2D(latitude: latitude, longitude: longitude)
    }
}
