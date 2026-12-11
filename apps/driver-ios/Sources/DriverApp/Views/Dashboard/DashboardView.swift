import SwiftUI

struct DashboardView: View {
    @StateObject private var viewModel = DashboardViewModel()
    @StateObject private var delivery = DeliveryViewModel()

    var body: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: 18) {
                if let banner = viewModel.jobNotification {
                    jobNotificationBanner(banner)
                }
                welcome
                availabilityToggle
                activeDeliverySection
                availableRequestsSection
            }
            .padding(16)
        }
        .navigationTitle("Dashboard")
        .refreshable { await viewModel.load() }
        .task {
            await viewModel.load()
            while !Task.isCancelled {
                try? await Task.sleep(for: .seconds(3))
                guard !Task.isCancelled else { break }
                await viewModel.poll()
            }
        }
    }

    private func jobNotificationBanner(_ request: DeliveryRequest) -> some View {
        VStack(alignment: .leading, spacing: 10) {
            HStack {
                Label("New Job Notification", systemImage: "bell.badge.fill")
                    .font(.subheadline.bold())
                    .foregroundStyle(.white)
                Spacer()
                Button {
                    viewModel.dismissJobNotification()
                } label: {
                    Image(systemName: "xmark")
                        .font(.caption.bold())
                        .foregroundStyle(.white.opacity(0.85))
                }
            }
            Text(request.orders?.restaurants?.name ?? "New Delivery Order")
                .font(.headline)
                .foregroundStyle(.white)
            if let address = request.orders?.deliveryAddress {
                Text("Deliver to: \(address)")
                    .font(.caption)
                    .foregroundStyle(.white.opacity(0.9))
            }
            HStack(spacing: 10) {
                Button("Decline") {
                    Task { await viewModel.reject(request) }
                }
                .buttonStyle(.bordered)
                .tint(.white)

                Button("Accept Job") {
                    Task { _ = await viewModel.accept(request) }
                }
                .buttonStyle(.borderedProminent)
                .tint(.white)
                .foregroundStyle(Color(red: 0.14, green: 0.42, blue: 0.16))
            }
        }
        .padding(14)
        .frame(maxWidth: .infinity, alignment: .leading)
        .background(Color(red: 0.14, green: 0.42, blue: 0.16), in: RoundedRectangle(cornerRadius: 16, style: .continuous))
        .shadow(color: .black.opacity(0.12), radius: 8, y: 4)
    }

    private var welcome: some View {
        VStack(alignment: .leading, spacing: 4) {
            Text("Welcome, \(viewModel.me?.profile.fullName ?? "Driver")")
                .font(.title2.bold())
            Text("Manage your deliveries.")
                .foregroundStyle(.secondary)
        }
    }

    private var availabilityToggle: some View {
        HStack {
            VStack(alignment: .leading, spacing: 4) {
                Text(viewModel.isOnline ? "You're online" : "You're offline")
                    .font(.headline)
                Text(viewModel.isOnline ? "Eligible for new deliveries" : "Not receiving new assignments")
                    .font(.caption)
                    .foregroundStyle(.secondary)
            }
            Spacer()
            Toggle("", isOn: Binding(
                get: { viewModel.isOnline },
                set: { newValue in
                    Task { await viewModel.setOnline(newValue) }
                }
            ))
            .labelsHidden()
            .tint(Color(red: 0.18, green: 0.49, blue: 0.20))
        }
        .padding(14)
        .background(.white, in: RoundedRectangle(cornerRadius: 14, style: .continuous))
    }

    private var activeDeliverySection: some View {
        Group {
            if let active = viewModel.activeDelivery {
                VStack(alignment: .leading, spacing: 10) {
                    Text("Active Delivery")
                        .font(.headline)
                    NavigationLink {
                        ActiveDeliveryView(order: active)
                    } label: {
                        VStack(alignment: .leading, spacing: 6) {
                            Text(active.restaurants?.name ?? "Restaurant")
                                .font(.subheadline.bold())
                            Text(active.deliveryAddress)
                                .font(.caption)
                                .foregroundStyle(.secondary)
                            StatusPill(text: active.status.displayName, color: .blue)
                        }
                        .frame(maxWidth: .infinity, alignment: .leading)
                        .padding(12)
                        .background(Color(red: 0.96, green: 0.96, blue: 0.94), in: RoundedRectangle(cornerRadius: 12, style: .continuous))
                    }
                    .buttonStyle(.plain)

                    if let next = active.status.nextSimulatedStatus {
                        Button {
                            Task {
                                _ = await delivery.simulateNextStep(active.id)
                                await viewModel.poll()
                            }
                        } label: {
                            Label(
                                delivery.isWorking ? "Updating…" : "Simulate Next Step · \(next.displayName)",
                                systemImage: "forward.fill"
                            )
                        }
                        .buttonStyle(PrimaryButtonStyle(enabled: !delivery.isWorking))
                        .disabled(delivery.isWorking)
                    }
                }
            } else {
                EmptyStateView(
                    title: "No active delivery",
                    systemImage: "car",
                    message: "Go online to receive delivery requests."
                )
            }
        }
    }

    private var availableRequestsSection: some View {
        VStack(alignment: .leading, spacing: 12) {
            Text("Available Requests")
                .font(.headline)

            if viewModel.isLoading {
                ProgressView()
                    .frame(maxWidth: .infinity)
            } else if let error = viewModel.errorMessage {
                ErrorBanner(message: error)
            } else if viewModel.incomingRequests.isEmpty {
                EmptyStateView(
                    title: "No available requests",
                    systemImage: "tray",
                    message: viewModel.isOnline
                        ? "New delivery requests will appear here."
                        : "Go online to see delivery requests."
                )
            } else {
                ForEach(viewModel.incomingRequests) { request in
                    AvailableRequestCard(
                        request: request,
                        onAccept: {
                            Task {
                                _ = await viewModel.accept(request)
                            }
                        },
                        onReject: {
                            Task { await viewModel.reject(request) }
                        }
                    )
                }
            }
        }
    }
}

private struct AvailableRequestCard: View {
    let request: DeliveryRequest
    let onAccept: () -> Void
    let onReject: () -> Void

    private var order: DeliveryOrder? { request.orders }

    var body: some View {
        VStack(alignment: .leading, spacing: 10) {
            HStack {
                Text("Order #\(request.orderId.uuidString.prefix(8).uppercased())")
                    .font(.caption.bold())
                    .foregroundStyle(.secondary)
                Spacer()
                StatusPill(text: order?.status.displayName ?? "Ready", color: .blue)
            }
            Text(order?.restaurants?.name ?? "Restaurant")
                .font(.subheadline.bold())
            if let address = order?.restaurants?.address {
                Label(address, systemImage: "mappin.and.ellipse")
                    .font(.caption)
                    .foregroundStyle(.secondary)
            }
            if let deliveryAddress = order?.deliveryAddress {
                Label(deliveryAddress, systemImage: "house")
                    .font(.caption)
                    .foregroundStyle(.secondary)
            }
            HStack {
                if let total = order?.totalAmount {
                    Text(total.idrFormatted)
                        .font(.subheadline.bold())
                }
                Spacer()
                Button("Reject", action: onReject)
                    .buttonStyle(.bordered)
                    .tint(.red)
                Button("Accept Delivery", action: onAccept)
                    .buttonStyle(.borderedProminent)
                    .tint(Color(red: 0.18, green: 0.49, blue: 0.20))
            }
        }
        .padding(14)
        .background(.white, in: RoundedRectangle(cornerRadius: 16, style: .continuous))
        .shadow(color: .black.opacity(0.05), radius: 8, y: 3)
    }
}
