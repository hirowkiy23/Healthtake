import SwiftUI
import MapKit

struct ActiveDeliveryView: View {
    let order: DeliveryOrder
    @State private var currentOrder: DeliveryOrder
    @StateObject private var delivery = DeliveryViewModel()
    @State private var region = MKCoordinateRegion(
        center: CLLocationCoordinate2D(latitude: -6.2564, longitude: 106.6184),
        span: MKCoordinateSpan(latitudeDelta: 0.02, longitudeDelta: 0.02)
    )

    init(order: DeliveryOrder) {
        self.order = order
        self._currentOrder = State(initialValue: order)
    }

    var body: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: 18) {
                orderHeader
                progressStages
                mapSection
                actionButton
                simulateButton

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
            while !Task.isCancelled {
                try? await Task.sleep(for: .seconds(3))
                guard !Task.isCancelled else { break }
                if let active = try? await APIClient.shared.activeDeliveries(),
                   let updated = active.first(where: { $0.id == currentOrder.id }) {
                    currentOrder = updated
                }
            }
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
            Text(currentOrder.restaurants?.name ?? "Restaurant")
                .font(.title3.bold())
            if let address = currentOrder.restaurants?.address {
                Label(address, systemImage: "mappin.and.ellipse")
                    .font(.subheadline)
                    .foregroundStyle(.secondary)
            }
            Label(currentOrder.deliveryAddress, systemImage: "house")
                .font(.subheadline)
                .foregroundStyle(.secondary)
            StatusPill(text: currentOrder.status.displayName, color: .blue)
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
        guard let cur = flow.firstIndex(of: currentOrder.status), let idx = flow.firstIndex(of: step) else {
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
            switch currentOrder.status {
            case .pending, .accepted, .preparing:
                Text("Waiting for restaurant to finish preparing…")
                    .font(.subheadline)
                    .foregroundStyle(.secondary)
                    .frame(maxWidth: .infinity, alignment: .center)
                    .padding(.vertical, 8)
            case .driverAssigned:
                action("Arrive at Restaurant") {
                    if let updated = await delivery.arriveAtRestaurant(currentOrder.id) { currentOrder = updated }
                }
            case .arrivedAtRestaurant, .readyForPickup:
                action("Confirm Order Pickup") {
                    if let updated = await delivery.confirmPickup(currentOrder.id) { currentOrder = updated }
                }
            case .pickedUp:
                action("Start Delivery") {
                    if let updated = await delivery.startDelivery(currentOrder.id) { currentOrder = updated }
                }
            case .onTheWay:
                action("Arrived at Customer") {
                    if let updated = await delivery.arriveAtCustomer(currentOrder.id) { currentOrder = updated }
                }
            case .arrived:
                action("Confirm Delivery") {
                    if let updated = await delivery.complete(currentOrder.id) { currentOrder = updated }
                }
            default:
                EmptyView()
            }
        }
    }

    @ViewBuilder
    private var simulateButton: some View {
        if let next = currentOrder.status.nextSimulatedStatus {
            Button {
                Task {
                    if let updated = await delivery.simulateNextStep(currentOrder.id) {
                        currentOrder = updated
                    }
                }
            } label: {
                Label(
                    delivery.isWorking ? "Updating…" : "Simulate Next Step · \(next.displayName)",
                    systemImage: "forward.fill"
                )
                .font(.subheadline.bold())
                .frame(maxWidth: .infinity)
                .padding(.vertical, 12)
            }
            .buttonStyle(.bordered)
            .tint(Color(red: 0.18, green: 0.49, blue: 0.20))
            .disabled(delivery.isWorking)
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
