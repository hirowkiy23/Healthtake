import SwiftUI
import MapKit

struct OrdersView: View {
    @StateObject private var viewModel = OrderTrackingViewModel()

    var body: some View {
        List {
            if viewModel.activeOrders.isEmpty {
                Section("Active") {
                    Text("No active orders")
                        .foregroundStyle(.secondary)
                }
            } else {
                Section("Active") {
                    ForEach(viewModel.activeOrders) { order in
                        orderRow(order)
                    }
                }
            }

            if !viewModel.completedOrders.isEmpty {
                Section("Past") {
                    ForEach(viewModel.completedOrders) { order in
                        orderRow(order)
                    }
                }
            }
        }
        .navigationTitle("Orders")
        .overlay {
            if viewModel.isLoading {
                ProgressView()
            } else if viewModel.orders.isEmpty {
                EmptyStateView(
                    title: "No orders yet",
                    systemImage: "bag",
                    message: "Your order history will appear here."
                )
            }
        }
        .refreshable { await viewModel.loadOrders() }
        .task { await viewModel.loadOrders() }
    }

    private func orderRow(_ order: Order) -> some View {
        NavigationLink {
            OrderTrackingView(orderId: order.id)
        } label: {
            VStack(alignment: .leading, spacing: 6) {
                HStack {
                    Text(order.id.uuidString.prefix(8).uppercased())
                        .font(.caption.bold())
                        .foregroundStyle(.secondary)
                    Spacer()
                    StatusPill(text: order.status.displayName, color: statusColor(order.status))
                }
                Text(order.deliveryAddress)
                    .font(.subheadline)
                    .lineLimit(1)
                    .foregroundStyle(.secondary)
                HStack {
                    Text(order.createdAt.shortFormatted)
                        .font(.caption)
                        .foregroundStyle(.tertiary)
                    Spacer()
                    Text(order.totalAmount.idrFormatted)
                        .font(.subheadline.bold())
                }
            }
            .padding(.vertical, 4)
        }
    }

    private func statusColor(_ status: OrderStatus) -> Color {
        switch status {
        case .delivered:
            return Color(red: 0.18, green: 0.49, blue: 0.20)
        case .rejected, .cancelled:
            return .red
        default:
            return .blue
        }
    }
}

struct OrderTrackingView: View {
    let orderId: UUID
    @StateObject private var viewModel = OrderTrackingViewModel()
    @State private var showReview = false

    var body: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: 18) {
                if let order = viewModel.selectedOrder {
                    orderSummary(order)
                    if isTrackingDriver(order.status) {
                        driverTrackingSection(order)
                    }
                    timeline(order.status)
                    if order.status == .delivered {
                        reviewButton(order)
                    }
                } else {
                    ProgressView("Loading order…")
                }

                if let error = viewModel.errorMessage {
                    ErrorBanner(message: error)
                }
            }
            .padding(16)
        }
        .navigationTitle("Track Order")
        .navigationBarTitleDisplayMode(.inline)
        .task {
            await viewModel.loadOrder(id: orderId)
            viewModel.observeOrder(id: orderId)
        }
        .onDisappear { viewModel.stopObserving() }
        .sheet(isPresented: $showReview) {
            if let order = viewModel.selectedOrder {
                ReviewView(orderId: order.id, hasDriver: order.driverId != nil)
            }
        }
    }

    @ViewBuilder
    private func reviewButton(_ order: Order) -> some View {
        Button {
            showReview = true
        } label: {
            Label("Rate your order", systemImage: "star")
                .frame(maxWidth: .infinity)
                .padding(.vertical, 4)
        }
        .buttonStyle(.borderedProminent)
        .tint(Color(red: 0.18, green: 0.49, blue: 0.20))
    }

    private func orderSummary(_ order: Order) -> some View {
        VStack(alignment: .leading, spacing: 8) {
            Text("Order #\(order.id.uuidString.prefix(8).uppercased())")
                .font(.headline)
            Text(order.deliveryAddress)
                .font(.subheadline)
                .foregroundStyle(.secondary)
            HStack {
                Text(order.createdAt.mediumFormatted)
                    .font(.caption)
                    .foregroundStyle(.tertiary)
                Spacer()
                Text(order.totalAmount.idrFormatted)
                    .font(.headline)
                    .foregroundStyle(Color(red: 0.18, green: 0.49, blue: 0.20))
            }
            Text("Live status: \(order.status.displayName)")
                .font(.subheadline.bold())
                .foregroundStyle(statusColor(order.status))
        }
        .padding(14)
        .background(.white, in: RoundedRectangle(cornerRadius: 14, style: .continuous))
    }

    private func isTrackingDriver(_ status: OrderStatus) -> Bool {
        status == .driverAssigned
            || status == .arrivedAtRestaurant
            || status == .pickedUp
            || status == .onTheWay
            || status == .arrived
    }

    /// Live map + ETA shown once a driver is assigned.
    private func driverTrackingSection(_ order: Order) -> some View {
        VStack(alignment: .leading, spacing: 10) {
            if let location = viewModel.driverLocation {
                Map(
                    coordinateRegion: .constant(
                        MKCoordinateRegion(
                            center: CLLocationCoordinate2D(latitude: location.latitude, longitude: location.longitude),
                            span: MKCoordinateSpan(latitudeDelta: 0.01, longitudeDelta: 0.01)
                        )
                    ),
                    annotationItems: [DriverMapPin(location: location)]
                ) { pin in
                    MapAnnotation(coordinate: pin.coordinate) {
                        Image(systemName: "bicycle.circle.fill")
                            .font(.title)
                            .foregroundStyle(Color(red: 0.18, green: 0.49, blue: 0.20))
                    }
                }
                .frame(height: 180)
                .clipShape(RoundedRectangle(cornerRadius: 14, style: .continuous))
            } else {
                HStack {
                    ProgressView()
                    Text("Waiting for driver location…")
                        .font(.caption)
                        .foregroundStyle(.secondary)
                }
            }

            if let eta = order.etaMinutes, eta > 0 {
                Label("Estimated arrival: ~\(eta) min", systemImage: "clock")
                    .font(.subheadline.bold())
                    .foregroundStyle(Color(red: 0.18, green: 0.49, blue: 0.20))
            }
        }
        .padding(14)
        .background(.white, in: RoundedRectangle(cornerRadius: 14, style: .continuous))
    }

    private func timeline(_ currentStatus: OrderStatus) -> some View {
        VStack(alignment: .leading, spacing: 0) {
            ForEach(OrderStatus.trackingFlow, id: \.self) { step in
                timelineRow(step: step, isReached: Self.reached(step, current: currentStatus))
            }

            if currentStatus == .rejected || currentStatus == .cancelled {
                timelineRow(step: currentStatus, isReached: true)
            }
        }
        .padding(14)
        .background(.white, in: RoundedRectangle(cornerRadius: 14, style: .continuous))
    }

    private func timelineRow(step: OrderStatus, isReached: Bool) -> some View {
        HStack(spacing: 12) {
            VStack(spacing: 0) {
                Image(systemName: isReached ? "checkmark.circle.fill" : "circle")
                    .font(.title3)
                    .foregroundStyle(isReached ? Color(red: 0.18, green: 0.49, blue: 0.20) : .secondary)
                if step != OrderStatus.trackingFlow.last && step != .rejected && step != .cancelled {
                    Rectangle()
                        .fill(isReached ? Color(red: 0.18, green: 0.49, blue: 0.20) : Color.gray.opacity(0.3))
                        .frame(width: 2, height: 26)
                }
            }
            Text(step.displayName)
                .font(.subheadline)
                .foregroundStyle(isReached ? .primary : .secondary)
            Spacer()
        }
    }

    private static func reached(_ step: OrderStatus, current: OrderStatus) -> Bool {
        guard let currentIndex = OrderStatus.trackingFlow.firstIndex(of: current) else { return false }
        guard let stepIndex = OrderStatus.trackingFlow.firstIndex(of: step) else { return false }
        return stepIndex <= currentIndex
    }

    private func statusColor(_ status: OrderStatus) -> Color {
        switch status {
        case .delivered:
            return Color(red: 0.18, green: 0.49, blue: 0.20)
        case .rejected, .cancelled:
            return .red
        default:
            return .blue
        }
    }
}

/// Identifiable wrapper for a driver location so it can drive a `Map`'s
/// annotation items on iOS 16.
private struct DriverMapPin: Identifiable {
    let id = UUID()
    let coordinate: CLLocationCoordinate2D

    init(location: DriverLocation) {
        coordinate = CLLocationCoordinate2D(latitude: location.latitude, longitude: location.longitude)
    }
}
