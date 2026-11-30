import SwiftUI

/// Full-screen list of available delivery requests, reached from the
/// dashboard. Keeps the dashboard itself focused.
struct DeliveryRequestsView: View {
    @StateObject private var dashboard = DashboardViewModel()
    @StateObject private var delivery = DeliveryViewModel()

    var body: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: 14) {
                if dashboard.isLoading {
                    ProgressView()
                        .frame(maxWidth: .infinity)
                        .padding(.top, 40)
                } else if let error = dashboard.errorMessage {
                    ErrorBanner(message: error)
                } else if dashboard.availableDeliveries.isEmpty {
                    EmptyStateView(
                        title: "No available requests",
                        systemImage: "tray",
                        message: dashboard.isOnline
                            ? "Ready-for-pickup orders will appear here."
                            : "Go online to receive delivery requests."
                    )
                } else {
                    ForEach(dashboard.availableDeliveries) { order in
                        VStack(alignment: .leading, spacing: 8) {
                            Text(order.restaurants?.name ?? "Restaurant")
                                .font(.subheadline.bold())
                            Text(order.deliveryAddress)
                                .font(.caption)
                                .foregroundStyle(.secondary)
                            Button {
                                Task {
                                    if await delivery.accept(order.id) {
                                        await dashboard.load()
                                    }
                                }
                            } label: {
                                Text(delivery.isWorking ? "Accepting…" : "Accept Delivery")
                            }
                            .buttonStyle(.borderedProminent)
                            .tint(Color(red: 0.18, green: 0.49, blue: 0.20))
                            .disabled(delivery.isWorking)
                        }
                        .padding(14)
                        .background(.white, in: RoundedRectangle(cornerRadius: 16, style: .continuous))
                    }
                }
            }
            .padding(16)
        }
        .navigationTitle("Delivery Requests")
        .refreshable { await dashboard.load() }
        .task { await dashboard.load() }
    }
}
