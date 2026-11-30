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

                if order.status == .readyForPickup {
                    pickupStage
                } else if order.status == .pickedUp {
                    deliveryStage
                }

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

    private var pickupStage: some View {
        VStack(alignment: .leading, spacing: 8) {
            Text("Stage 1: Pickup")
                .font(.headline)
            Text("Travel to the restaurant and confirm pickup once the food is ready.")
                .foregroundStyle(.secondary)
        }
        .frame(maxWidth: .infinity, alignment: .leading)
        .padding(14)
        .background(Color.blue.opacity(0.08), in: RoundedRectangle(cornerRadius: 14, style: .continuous))
    }

    private var deliveryStage: some View {
        VStack(alignment: .leading, spacing: 8) {
            Text("Stage 2: Delivery")
                .font(.headline)
            Text("Drive to the customer and confirm delivery.")
                .foregroundStyle(.secondary)
        }
        .frame(maxWidth: .infinity, alignment: .leading)
        .padding(14)
        .background(Color.blue.opacity(0.08), in: RoundedRectangle(cornerRadius: 14, style: .continuous))
    }

    private var mapSection: some View {
        Map(coordinateRegion: $region, showsUserLocation: true)
            .frame(height: 200)
            .clipShape(RoundedRectangle(cornerRadius: 14, style: .continuous))
    }

    private var actionButton: some View {
        Group {
            if order.status == .readyForPickup {
                Button {
                    Task {
                        _ = await delivery.confirmPickup(order.id)
                    }
                } label: {
                    Text(delivery.isWorking ? "Working…" : "Confirm Order Pickup")
                }
                .buttonStyle(PrimaryButtonStyle(enabled: !delivery.isWorking))
                .disabled(delivery.isWorking)
            } else if order.status == .pickedUp {
                Button {
                    Task {
                        await delivery.complete(order.id)
                    }
                } label: {
                    Text(delivery.isWorking ? "Working…" : "Confirm Delivery")
                }
                .buttonStyle(PrimaryButtonStyle(enabled: !delivery.isWorking))
                .disabled(delivery.isWorking)
            }
        }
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
