import SwiftUI

struct DeliveryHistoryView: View {
    @StateObject private var viewModel = HistoryViewModel()

    var body: some View {
        List {
            if viewModel.isLoading {
                ProgressView()
                    .frame(maxWidth: .infinity)
            } else if let error = viewModel.errorMessage {
                ErrorBanner(message: error)
            } else if viewModel.deliveries.isEmpty {
                EmptyStateView(
                    title: "No deliveries yet",
                    systemImage: "clock",
                    message: "Completed deliveries will appear here."
                )
            } else {
                ForEach(viewModel.deliveries) { order in
                    VStack(alignment: .leading, spacing: 6) {
                        HStack {
                            Text("Order #\(order.id.uuidString.prefix(8).uppercased())")
                                .font(.caption.bold())
                                .foregroundStyle(.secondary)
                            Spacer()
                            StatusPill(text: order.status.displayName, color: statusColor(order.status))
                        }
                        Text(order.restaurants?.name ?? "Restaurant")
                            .font(.subheadline.bold())
                        Text(order.deliveryAddress)
                            .font(.caption)
                            .foregroundStyle(.secondary)
                            .lineLimit(1)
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
        }
        .navigationTitle("History")
        .refreshable { await viewModel.load() }
        .task { await viewModel.load() }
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
