import Foundation
import SwiftUI

/// Order list + detail + live tracking.
@MainActor
final class OrderTrackingViewModel: ObservableObject {
    @Published private(set) var orders: [Order] = []
    @Published private(set) var selectedOrder: Order?
    @Published private(set) var selectedHistory: [OrderStatusHistory] = []
    @Published private(set) var driverLocation: DriverLocation?
    @Published private(set) var isLoading = false
    @Published private(set) var isSimulating = false
    @Published var errorMessage: String?

    private var realtimeTask: Task<Void, Never>?
    private var orderPollTask: Task<Void, Never>?
    private var locationTask: Task<Void, Never>?

    var activeOrders: [Order] {
        orders.filter { !$0.status.isTerminal }
    }

    var completedOrders: [Order] {
        orders.filter { $0.status.isTerminal }
    }

    func loadOrders() async {
        isLoading = true
        defer { isLoading = false }
        do {
            orders = try await OrderService.shared.myOrders().sorted {
                $0.createdAt > $1.createdAt
            }
            errorMessage = nil
        } catch {
            errorMessage = (error as? APIError)?.errorDescription ?? error.localizedDescription
        }
    }

    /// Starts live updates (Supabase Realtime + 3s REST polling fallback) for
    /// one order so restaurant and driver updates appear concurrently.
    func observeOrder(id: UUID) {
        realtimeTask?.cancel()
        realtimeTask = Task { [weak self] in
            for await order in RealtimeOrderService.shared.observeOrder(id: id) {
                guard let self, !Task.isCancelled else { return }
                self.applyUpdatedOrder(order)
            }
        }
        startOrderPolling(for: id)
        startLocationPolling(for: id)
    }

    func stopObserving() {
        realtimeTask?.cancel()
        realtimeTask = nil
        orderPollTask?.cancel()
        orderPollTask = nil
        locationTask?.cancel()
        locationTask = nil
        driverLocation = nil
    }

    func loadOrder(id: UUID) async {
        do {
            let order = try await OrderService.shared.order(id: id)
            applyUpdatedOrder(order)
            errorMessage = nil
        } catch {
            errorMessage = (error as? APIError)?.errorDescription ?? error.localizedDescription
        }
    }

    /// MVP control: advances the order one lifecycle step via REST.
    func simulateNextStep(orderId: UUID) async {
        guard !isSimulating else { return }
        isSimulating = true
        defer { isSimulating = false }
        do {
            let updated = try await OrderService.shared.simulateNextStep(orderId: orderId)
            applyUpdatedOrder(updated)
            errorMessage = nil
        } catch {
            errorMessage = (error as? APIError)?.errorDescription ?? error.localizedDescription
        }
    }

    private func applyUpdatedOrder(_ order: Order) {
        selectedOrder = order
        mergeIntoList(order)
        refreshDriverLocationIfNeeded(for: order)
        if order.status.isTerminal {
            orderPollTask?.cancel()
            orderPollTask = nil
        }
    }

    /// Polls `GET /api/orders/:id` every 3 seconds while the order is active.
    private func startOrderPolling(for orderId: UUID) {
        orderPollTask?.cancel()
        orderPollTask = Task { [weak self] in
            while !Task.isCancelled {
                try? await Task.sleep(for: .seconds(3))
                guard let self, !Task.isCancelled else { return }
                if let latest = try? await OrderService.shared.order(id: orderId) {
                    self.applyUpdatedOrder(latest)
                    if latest.status.isTerminal { return }
                }
            }
        }
    }

    /// Polls the driver's live location every 5 seconds while the order is in
    /// the delivery phase (driver assigned → delivered).
    private func startLocationPolling(for orderId: UUID) {
        locationTask?.cancel()
        locationTask = Task { [weak self] in
            while !Task.isCancelled {
                await self?.fetchDriverLocation(orderId: orderId)
                try? await Task.sleep(for: .seconds(5))
            }
        }
    }

    private func refreshDriverLocationIfNeeded(for order: Order) {
        // Stop polling once the order reaches a terminal / non-delivery state.
        if order.status.isTerminal {
            locationTask?.cancel()
            locationTask = nil
            driverLocation = nil
        } else if order.status == .driverAssigned
                    || order.status == .arrivedAtRestaurant
                    || order.status == .pickedUp
                    || order.status == .onTheWay
                    || order.status == .arrived {
            Task { [weak self] in await self?.fetchDriverLocation(orderId: order.id) }
        }
    }

    private func fetchDriverLocation(orderId: UUID) async {
        guard let location = try? await APIClient.shared.driverLocation(orderId: orderId) else { return }
        driverLocation = location
    }

    private func mergeIntoList(_ order: Order) {
        if let index = orders.firstIndex(where: { $0.id == order.id }) {
            orders[index] = order
        } else {
            orders.append(order)
        }
    }

    deinit {
        realtimeTask?.cancel()
        orderPollTask?.cancel()
        locationTask?.cancel()
    }
}
