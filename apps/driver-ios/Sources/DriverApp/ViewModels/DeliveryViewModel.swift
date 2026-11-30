import Foundation
import SwiftUI

/// Delivery lifecycle actions: accept, pickup, complete.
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
}
