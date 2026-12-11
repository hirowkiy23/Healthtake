import SwiftUI
import MapKit

/// Orders list — Figma `Main Home Screen` (node 183:2486), which despite the
/// layer name is the order-history screen: a bold "Orders" title over a stack
/// of order cards, each with a 88×72 thumbnail, restaurant name, the item
/// summary, a date, a completion status on the left and a "Pesan lagi"
/// (order again) pill plus a star rating badge on the right.
struct OrdersListView: View {
    @StateObject private var viewModel = OrderTrackingViewModel()

    var body: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: 0) {
                Text("Orders")
                    .font(.system(size: 20, weight: .semibold))
                    .foregroundStyle(Brand.ink)
                    .padding(.horizontal, Brand.screenPadding)
                    .padding(.top, 8)
                    .padding(.bottom, 18)

                if viewModel.isLoading && viewModel.orders.isEmpty {
                    skeletonList
                } else if let error = viewModel.errorMessage {
                    ErrorBanner(message: error)
                        .padding(.horizontal, Brand.screenPadding)
                } else if viewModel.orders.isEmpty {
                    EmptyStateView(
                        title: "No orders yet",
                        systemImage: "bag",
                        message: "Your order history will appear here."
                    )
                } else {
                    LazyVStack(spacing: 0) {
                        ForEach(viewModel.orders) { order in
                            NavigationLink {
                                OrderTrackingView(orderId: order.id)
                            } label: {
                                OrderRowCard(order: order)
                            }
                            .buttonStyle(.plain)
                        }
                    }
                }
            }
            .padding(.bottom, 24)
        }
        .background(Brand.surface)
        .refreshable { await viewModel.loadOrders() }
        .task {
            await viewModel.loadOrders()
            while !Task.isCancelled {
                try? await Task.sleep(for: .seconds(4))
                guard !Task.isCancelled else { break }
                await viewModel.loadOrders()
            }
        }
    }

    private var skeletonList: some View {
        VStack(spacing: 18) {
            ForEach(0 ..< 4, id: \.self) { _ in
                HStack(spacing: 12) {
                    RoundedRectangle(cornerRadius: 12, style: .continuous)
                        .fill(Brand.cream)
                        .frame(width: 88, height: 72)
                    VStack(alignment: .leading, spacing: 8) {
                        RoundedRectangle(cornerRadius: 4).fill(Brand.cream).frame(width: 150, height: 11)
                        RoundedRectangle(cornerRadius: 4).fill(Brand.cream).frame(width: 90, height: 9)
                        RoundedRectangle(cornerRadius: 4).fill(Brand.cream).frame(width: 70, height: 9)
                    }
                    Spacer()
                }
                .padding(.horizontal, Brand.screenPadding)
            }
        }
        .padding(.top, 4)
        .redacted(reason: .placeholder)
    }
}

/// A single order card, laid out to the board's measurements.
private struct OrderRowCard: View {
    let order: Order

    var body: some View {
        VStack(spacing: 0) {
            HStack(alignment: .top, spacing: 12) {
                ZStack(alignment: .bottomLeading) {
                    RemoteFoodImage(
                        url: order.resolvedImageURL,
                        fallbackTitle: order.restaurantName ?? "",
                        cornerRadius: 12
                    )
                    .frame(width: 88, height: 72)

                    if order.status == .delivered {
                        ratingBadge
                            .offset(x: 4, y: 4)
                    }
                }

                VStack(alignment: .leading, spacing: 5) {
                    Text(order.restaurantName ?? "Restaurant")
                        .font(.brandCardTitle)
                        .foregroundStyle(Brand.ink)
                        .lineLimit(1)

                    Text(order.createdAt.mediumFormatted)
                        .font(.brandMeta)
                        .foregroundStyle(Brand.inkMuted)

                    HStack(spacing: 5) {
                        Text(summary)
                            .font(.system(size: 11, weight: .medium))
                            .foregroundStyle(Brand.inkMuted)
                            .lineLimit(1)

                        Circle()
                            .fill(Color(hex: 0x4E4E4E))
                            .frame(width: 3, height: 3)

                        Text(statusLabel)
                            .font(.system(size: 11, weight: .medium))
                            .foregroundStyle(isComplete ? Brand.greenBright : Brand.inkMuted)
                    }

                    if let itemSummary = order.itemNamesSummary {
                        Text(itemSummary)
                            .font(.brandMeta)
                            .foregroundStyle(Brand.inkMuted)
                            .lineLimit(1)
                    }
                }

                Spacer(minLength: 4)
            }
            .padding(.vertical, 14)

            HStack {
                Text(order.totalAmount.idrFormatted)
                    .font(.brandCardTitle)
                    .foregroundStyle(Brand.ink)

                Spacer()

                Text("Pesan lagi")
                    .font(.system(size: 12, weight: .bold))
                    .foregroundStyle(Brand.greenBright)
                    .padding(.horizontal, 12)
                    .padding(.vertical, 7)
                    .background(
                        Capsule().fill(Brand.surface)
                    )
                    .overlay(
                        Capsule().stroke(Brand.line, lineWidth: 1)
                    )
            }
            .padding(.bottom, 14)

            DashedDivider()
        }
        .padding(.horizontal, Brand.screenPadding)
    }

    private var summary: String {
        "\(order.itemCount) menu"
    }

    private var isComplete: Bool {
        order.status == .delivered
    }

    private var statusLabel: String {
        switch order.status {
        case .delivered: return "Selesai"
        case .cancelled, .rejected: return "Dibatalkan"
        case .refunded: return "Dikembalikan"
        default: return order.status.displayName
        }
    }

    private var ratingBadge: some View {
        HStack(spacing: 3) {
            Text("4.9")
                .font(.system(size: 12, weight: .bold))
                .foregroundStyle(Brand.ink)
            Image(systemName: "star.fill")
                .font(.system(size: 10))
                .foregroundStyle(Brand.rating)
        }
        .padding(.horizontal, 8)
        .padding(.vertical, 5)
        .background(Capsule().fill(Brand.surface))
        .overlay(Capsule().stroke(Brand.line, lineWidth: 1))
    }
}

/// Thin dashed rule used between order cards on the board.
struct DashedDivider: View {
    var body: some View {
        Rectangle()
            .fill(.clear)
            .frame(height: 1)
            .overlay(
                Rectangle()
                    .stroke(style: StrokeStyle(lineWidth: 1, dash: [3, 3]))
                    .foregroundStyle(Brand.line)
            )
            .frame(height: 1)
    }
}
