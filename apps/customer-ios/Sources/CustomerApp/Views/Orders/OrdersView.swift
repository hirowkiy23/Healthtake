import SwiftUI
import MapKit

/// Order tracking — the detailed view reached from the Orders tab.
///
/// This screen has no board design, so it keeps its existing structure and
/// behavior (live driver map, ETA, status timeline, review entry) while using
/// the shared brand tokens for color and type so it sits coherently beside
/// the redesigned screens.
struct OrderTrackingView: View {
    let orderId: UUID
    @StateObject private var viewModel = OrderTrackingViewModel()
    @State private var showReview = false

    var body: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: 16) {
                if let order = viewModel.selectedOrder {
                    orderSummary(order)
                    if isTrackingDriver(order.status) {
                        driverTrackingSection(order)
                    }
                    timeline(order.status)
                    if let next = order.status.nextSimulatedStatus {
                        simulateNextStepButton(orderId: order.id, nextStatus: next)
                    }
                    if order.status == .delivered {
                        reviewButton(order)
                    }
                } else {
                    ProgressView("Loading order…")
                        .frame(maxWidth: .infinity)
                        .padding(.top, 60)
                }

                if let error = viewModel.errorMessage {
                    ErrorBanner(message: error)
                }
            }
            .padding(Brand.screenPadding)
        }
        .background(Brand.canvas)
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
    private func simulateNextStepButton(orderId: UUID, nextStatus: OrderStatus) -> some View {
        Button {
            Task { await viewModel.simulateNextStep(orderId: orderId) }
        } label: {
            HStack(spacing: 8) {
                if viewModel.isSimulating {
                    ProgressView()
                        .tint(.white)
                } else {
                    Image(systemName: "forward.fill")
                }
                Text(viewModel.isSimulating ? "Updating…" : "Simulate Next Step · \(nextStatus.displayName)")
                    .font(.system(size: 14, weight: .semibold))
                    .lineLimit(1)
            }
            .frame(maxWidth: .infinity)
            .frame(height: 50)
            .foregroundStyle(.white)
            .background(Brand.greenDeep, in: RoundedRectangle(cornerRadius: Brand.radiusControl, style: .continuous))
        }
        .buttonStyle(PressableStyle())
        .disabled(viewModel.isSimulating)
    }

    @ViewBuilder
    private func reviewButton(_ order: Order) -> some View {
        Button {
            showReview = true
        } label: {
            Label("Rate your order", systemImage: "star")
                .font(.system(size: 14, weight: .semibold))
                .frame(maxWidth: .infinity)
                .frame(height: 50)
                .foregroundStyle(.white)
                .background(Brand.green, in: RoundedRectangle(cornerRadius: Brand.radiusControl, style: .continuous))
        }
        .buttonStyle(PressableStyle())
    }

    private func orderSummary(_ order: Order) -> some View {
        VStack(alignment: .leading, spacing: 8) {
            Text("Order #\(order.id.uuidString.prefix(8).uppercased())")
                .font(.brandHeading)
                .foregroundStyle(Brand.ink)
            Text(order.deliveryAddress)
                .font(.brandBody)
                .foregroundStyle(Brand.inkMuted)
            HStack {
                Text(order.createdAt.mediumFormatted)
                    .font(.brandMeta)
                    .foregroundStyle(Brand.inkSubtle)
                Spacer()
                Text(order.totalAmount.idrFormatted)
                    .font(.brandHeading)
                    .foregroundStyle(Brand.greenDeep)
            }
            Text(order.status.displayName)
                .font(.system(size: 13, weight: .bold))
                .foregroundStyle(statusColor(order.status))
        }
        .padding(14)
        .frame(maxWidth: .infinity, alignment: .leading)
        .background(Brand.surface, in: RoundedRectangle(cornerRadius: Brand.radiusCard, style: .continuous))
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
                            .foregroundStyle(Brand.green)
                    }
                }
                .frame(height: 180)
                .clipShape(RoundedRectangle(cornerRadius: Brand.radiusControl, style: .continuous))
            } else {
                HStack {
                    ProgressView()
                    Text("Waiting for driver location…")
                        .font(.brandMeta)
                        .foregroundStyle(Brand.inkMuted)
                }
            }

            if let eta = order.etaMinutes, eta > 0 {
                Label("Estimated arrival: ~\(eta) min", systemImage: "clock")
                    .font(.system(size: 13, weight: .bold))
                    .foregroundStyle(Brand.greenDeep)
            }
        }
        .padding(14)
        .frame(maxWidth: .infinity, alignment: .leading)
        .background(Brand.surface, in: RoundedRectangle(cornerRadius: Brand.radiusCard, style: .continuous))
    }

    private func timeline(_ currentStatus: OrderStatus) -> some View {
        let steps = OrderStatus.timelineSteps(for: currentStatus)
        return VStack(alignment: .leading, spacing: 0) {
            ForEach(steps) { item in
                timelineRow(item)
            }
        }
        .padding(.horizontal, 16)
        .padding(.vertical, 16)
        .frame(maxWidth: .infinity, alignment: .leading)
        .background(Brand.surface, in: RoundedRectangle(cornerRadius: Brand.radiusCard, style: .continuous))
    }

    private func timelineRow(_ item: OrderTimelineStep) -> some View {
        let indicatorSize: CGFloat = 24
        return HStack(alignment: .top, spacing: 14) {
            VStack(spacing: 0) {
                Image(systemName: timelineIconName(for: item))
                    .font(.system(size: 20, weight: .medium))
                    .foregroundStyle(timelineIconColor(for: item))
                    .frame(width: indicatorSize, height: indicatorSize)

                if item.hasConnectorBelow {
                    Rectangle()
                        .fill(item.isConnectorActive ? Brand.green : Brand.line)
                        .frame(width: 2, height: 22)
                }
            }
            .frame(width: indicatorSize)

            Text(item.status.displayName)
                .font(.system(size: 14, weight: item.isCurrent ? .semibold : .regular))
                .foregroundStyle(timelineLabelColor(for: item))
                .frame(minHeight: indicatorSize, alignment: .center)

            Spacer(minLength: 0)
        }
    }

    private func timelineIconName(for item: OrderTimelineStep) -> String {
        if item.isFailure {
            return "xmark.circle.fill"
        }
        return item.isReached ? "checkmark.circle.fill" : "circle"
    }

    private func timelineIconColor(for item: OrderTimelineStep) -> Color {
        if item.isFailure {
            return Brand.danger
        }
        return item.isReached ? Brand.green : Brand.inkSubtle
    }

    private func timelineLabelColor(for item: OrderTimelineStep) -> Color {
        if item.isFailure {
            return Brand.danger
        }
        return item.isReached ? Brand.ink : Brand.inkMuted
    }

    private func statusColor(_ status: OrderStatus) -> Color {
        switch status {
        case .delivered:
            return Brand.green
        case .rejected, .cancelled:
            return Brand.danger
        default:
            return Brand.ink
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
