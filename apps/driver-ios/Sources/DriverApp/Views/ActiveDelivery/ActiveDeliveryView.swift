import SwiftUI
import MapKit

struct ActiveDeliveryView: View {
    let order: DeliveryOrder
    @StateObject private var delivery = DeliveryViewModel()
    @State private var region = MKCoordinateRegion(
        center: CLLocationCoordinate2D(latitude: -6.2564, longitude: 106.6184),
        span: MKCoordinateSpan(latitudeDelta: 0.02, longitudeDelta: 0.02)
    )

    var body: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: 18) {
                orderHeader
                progressStages
                mapSection
                actionButton

                if let error = delivery.errorMessage {
                    ErrorBanner(message: error)
                }
            }
            .padding(16)
        }
        .navigationTitle("Active Delivery")
        .navigationBarTitleDisplayMode(.inline)
        .task {
            centerMap()
            await LocationManager.shared.requestPermission()
            LocationManager.shared.start()
        }
        .onDisappear { LocationManager.shared.stop() }
        .onChange(of: delivery.didCompleteDelivery) { completed in
            showCompletion = completed
        }
        .fullScreenCover(isPresented: $showCompletion) {
            DeliveryCompleteView()
        }
    }

    @State private var showCompletion = false

    private var orderHeader: some View {
        VStack(alignment: .leading, spacing: 8) {
            Text(order.restaurants?.name ?? "Restaurant")
                .font(.title3.bold())
            if let address = order.restaurants?.address {
                Label(address, systemImage: "mappin.and.ellipse")
                    .font(.subheadline)
                    .foregroundStyle(.secondary)
            }
            Label(order.deliveryAddress, systemImage: "house")
                .font(.subheadline)
                .foregroundStyle(.secondary)
            StatusPill(text: order.status.displayName, color: .blue)
        }
        .padding(14)
        .background(.white, in: RoundedRectangle(cornerRadius: 14, style: .continuous))
    }

    /// GoFood-style stage tracker: Pickup (assigned → at restaurant → picked up)
    /// then Delivery (on the way → arrived → delivered).
    private var progressStages: some View {
        let pickupSteps: [OrderStatus] = [.driverAssigned, .arrivedAtRestaurant, .pickedUp]
        let deliverySteps: [OrderStatus] = [.onTheWay, .arrived, .delivered]

        return VStack(alignment: .leading, spacing: 12) {
            stageHeader("Stage 1 · Pickup", reached: reachedAny(of: pickupSteps))
            stageRows(pickupSteps)

            Divider()

            stageHeader("Stage 2 · Delivery", reached: reachedAny(of: deliverySteps))
            stageRows(deliverySteps)
        }
        .padding(14)
        .background(Color.blue.opacity(0.06), in: RoundedRectangle(cornerRadius: 14, style: .continuous))
    }

    private func stageHeader(_ title: String, reached: Bool) -> some View {
        HStack {
            Text(title).font(.headline)
            Spacer()
            if reached {
                Image(systemName: "checkmark.circle.fill")
                    .foregroundStyle(Color(red: 0.18, green: 0.49, blue: 0.20))
            }
        }
    }

    private func stageRows(_ steps: [OrderStatus]) -> some View {
        ForEach(steps, id: \.self) { step in
            HStack(spacing: 10) {
                Image(systemName: isReached(step) ? "checkmark.circle.fill" : "circle")
                    .foregroundStyle(isReached(step) ? Color(red: 0.18, green: 0.49, blue: 0.20) : .secondary)
                Text(step.displayName)
                    .font(.subheadline)
                    .foregroundStyle(isReached(step) ? .primary : .secondary)
                Spacer()
            }
        }
    }

    private func isReached(_ step: OrderStatus) -> Bool {
        // A step is reached if the current status is at or beyond it in the flow.
        let flow: [OrderStatus] = [.driverAssigned, .arrivedAtRestaurant, .pickedUp, .onTheWay, .arrived, .delivered]
        guard let cur = flow.firstIndex(of: order.status), let idx = flow.firstIndex(of: step) else {
            return false
        }
        return idx <= cur
    }

    private func reachedAny(of steps: [OrderStatus]) -> Bool {
        steps.contains { isReached($0) }
    }

    private var mapSection: some View {
        Map(coordinateRegion: $region, showsUserLocation: true)
            .frame(height: 200)
            .clipShape(RoundedRectangle(cornerRadius: 14, style: .continuous))
    }

    @ViewBuilder
    private var actionButton: some View {
        Group {
            switch order.status {
            case .driverAssigned:
                action("Arrive at Restaurant") { _ = await delivery.arriveAtRestaurant(order.id) }
            case .arrivedAtRestaurant, .readyForPickup:
                action("Confirm Order Pickup") { _ = await delivery.confirmPickup(order.id) }
            case .pickedUp:
                action("Start Delivery") { _ = await delivery.startDelivery(order.id) }
            case .onTheWay:
                action("Arrived at Customer") { _ = await delivery.arriveAtCustomer(order.id) }
            case .arrived:
                action("Confirm Delivery") { await delivery.complete(order.id) }
            default:
                EmptyView()
            }
        }
    }

    private func action(_ title: String, _ perform: @escaping () async -> Void) -> some View {
        Button {
            Task { await perform() }
        } label: {
            Text(delivery.isWorking ? "Working…" : title)
        }
        .buttonStyle(PrimaryButtonStyle(enabled: !delivery.isWorking))
        .disabled(delivery.isWorking)
    }

    private func centerMap() {
        if let lat = order.restaurants?.latitude, let lng = order.restaurants?.longitude {
            region.center = CLLocationCoordinate2D(latitude: lat, longitude: lng)
        }
    }
}

struct DeliveryCompleteView: View {
    @Environment(\.dismiss) private var dismiss

    var body: some View {
        VStack(spacing: 18) {
            Image(systemName: "checkmark.circle.fill")
                .font(.system(size: 64))
                .foregroundStyle(Color(red: 0.18, green: 0.49, blue: 0.20))
            Text("Delivery Complete")
                .font(.title.bold())
            Text("The customer has received their order.")
                .foregroundStyle(.secondary)
            Button("Done") { dismiss() }
                .buttonStyle(PrimaryButtonStyle())
        }
        .padding(30)
    }
}
