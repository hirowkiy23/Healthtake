import Foundation
import SwiftUI

/// Delivery lifecycle actions across the full GoFood-style flow.
@MainActor
final class DeliveryViewModel: ObservableObject {
    @Published private(set) var isWorking = false
    @Published var errorMessage: String?
    @Published var didCompleteDelivery = false

    func accept(_ orderId: UUID) async -> Bool {
        isWorking = true
        defer { isWorking = false }
        do {
            _ = try await APIClient.shared.acceptDelivery(orderId: orderId)
            errorMessage = nil
            return true
        } catch {
            errorMessage = (error as? APIError)?.errorDescription ?? error.localizedDescription
            return false
        }
    }

    func arriveAtRestaurant(_ orderId: UUID) async -> Bool {
        await transition(orderId, to: OrderStatus.arrivedAtRestaurant.rawValue)
    }

    func confirmPickup(_ orderId: UUID) async -> Bool {
        isWorking = true
        defer { isWorking = false }
        do {
            _ = try await APIClient.shared.confirmPickup(orderId: orderId)
            errorMessage = nil
            return true
        } catch {
            errorMessage = (error as? APIError)?.errorDescription ?? error.localizedDescription
            return false
        }
    }

    func startDelivery(_ orderId: UUID) async -> Bool {
        await transition(orderId, to: OrderStatus.onTheWay.rawValue)
    }

    func arriveAtCustomer(_ orderId: UUID) async -> Bool {
        await transition(orderId, to: OrderStatus.arrived.rawValue)
    }

    func complete(_ orderId: UUID) async {
        isWorking = true
        defer { isWorking = false }
        do {
            _ = try await APIClient.shared.completeDelivery(orderId: orderId)
            didCompleteDelivery = true
            errorMessage = nil
        } catch {
            errorMessage = (error as? APIError)?.errorDescription ?? error.localizedDescription
        }
    }

    /// Shared handler for the granular milestone transitions that go through
    /// PATCH /api/orders/:id/status.
    private func transition(_ orderId: UUID, to status: String) async -> Bool {
        isWorking = true
        defer { isWorking = false }
        do {
            _ = try await APIClient.shared.updateOrderStatus(orderId: orderId, status: status)
            errorMessage = nil
            return true
        } catch {
            errorMessage = (error as? APIError)?.errorDescription ?? error.localizedDescription
            return false
        }
    }
}
