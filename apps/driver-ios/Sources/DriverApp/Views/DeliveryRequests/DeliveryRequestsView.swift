import SwiftUI

/// Full-screen list of incoming delivery requests broadcast by the automatic
/// matcher. The driver can accept or reject each.
struct DeliveryRequestsView: View {
    @StateObject private var dashboard = DashboardViewModel()

    var body: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: 14) {
                if dashboard.isLoading {
                    ProgressView()
                        .frame(maxWidth: .infinity)
                        .padding(.top, 40)
                } else if let error = dashboard.errorMessage {
                    ErrorBanner(message: error)
                } else if dashboard.incomingRequests.isEmpty {
                    EmptyStateView(
                        title: "No incoming requests",
                        systemImage: "tray",
                        message: dashboard.isOnline
                            ? "New delivery requests will appear here."
                            : "Go online to receive delivery requests."
                    )
                } else {
                    ForEach(dashboard.incomingRequests) { request in
                        requestCard(request)
                    }
                }
            }
            .padding(16)
        }
        .navigationTitle("Delivery Requests")
        .refreshable { await dashboard.load() }
        .task { await dashboard.load() }
    }

    private func requestCard(_ request: DeliveryRequest) -> some View {
        let order = request.orders
        return VStack(alignment: .leading, spacing: 8) {
            Text(order?.restaurants?.name ?? "Restaurant")
                .font(.subheadline.bold())
            Text(order?.deliveryAddress ?? "")
                .font(.caption)
                .foregroundStyle(.secondary)
            if let total = order?.totalAmount {
                Text(total.idrFormatted)
                    .font(.subheadline.bold())
                    .foregroundStyle(Color(red: 0.18, green: 0.49, blue: 0.20))
            }

            HStack(spacing: 10) {
                Button {
                    Task { await dashboard.reject(request) }
                } label: {
                    Text("Reject")
                        .frame(maxWidth: .infinity)
                }
                .buttonStyle(.bordered)
                .tint(.red)

                Button {
                    Task {
                        _ = await dashboard.accept(request)
                    }
                } label: {
                    Text("Accept")
                        .frame(maxWidth: .infinity)
                }
                .buttonStyle(.borderedProminent)
                .tint(Color(red: 0.18, green: 0.49, blue: 0.20))
            }
        }
        .padding(14)
        .background(.white, in: RoundedRectangle(cornerRadius: 16, style: .continuous))
    }
}
