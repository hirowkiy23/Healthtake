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
    @Published var errorMessage: String?

    private var realtimeTask: Task<Void, Never>?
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

    /// Starts a live subscription for one order. The view owns this stream and
    /// cancels it by setting `realtimeTask = nil` when it disappears.
    func observeOrder(id: UUID) {
        realtimeTask?.cancel()
        realtimeTask = Task { [weak self] in
            for await order in RealtimeOrderService.shared.observeOrder(id: id) {
                guard let self, !Task.isCancelled else { return }
                self.selectedOrder = order
                self.mergeIntoList(order)
                self.refreshDriverLocationIfNeeded(for: order)
            }
        }
        startLocationPolling(for: id)
    }

    func stopObserving() {
        realtimeTask?.cancel()
        realtimeTask = nil
        locationTask?.cancel()
        locationTask = nil
        driverLocation = nil
    }

    func loadOrder(id: UUID) async {
        do {
            selectedOrder = try await OrderService.shared.order(id: id)
        } catch {
            errorMessage = (error as? APIError)?.errorDescription ?? error.localizedDescription
        }
    }

    /// Polls the driver's live location every 10 seconds while the order is in
    /// the delivery phase (driver assigned → delivered).
    private func startLocationPolling(for orderId: UUID) {
        locationTask?.cancel()
        locationTask = Task { [weak self] in
            while !Task.isCancelled {
                await self?.fetchDriverLocation(orderId: orderId)
                try? await Task.sleep(for: .seconds(10))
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
        locationTask?.cancel()
    }
}
