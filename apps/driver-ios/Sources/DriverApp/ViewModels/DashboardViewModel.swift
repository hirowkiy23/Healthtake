import Foundation
import SwiftUI

/// Dashboard state: driver profile, availability, available requests, and
/// the active delivery.
@MainActor
final class DashboardViewModel: ObservableObject {
    @Published private(set) var me: DriverMeResponse?
    @Published private(set) var availableDeliveries: [DeliveryOrder] = []
    @Published private(set) var incomingRequests: [DeliveryRequest] = []
    @Published private(set) var activeDeliveries: [DeliveryOrder] = []
    @Published private(set) var isLoading = false
    @Published var errorMessage: String?

    var isOnline: Bool {
        get { me?.driverProfile.isAvailable ?? false }
        set { Task { await setOnline(newValue) } }
    }

    var activeDelivery: DeliveryOrder? {
        activeDeliveries.first
    }

    func load() async {
        isLoading = true
        defer { isLoading = false }
        do {
            me = try await AuthService.shared.validateDriverRole()
            incomingRequests = try await APIClient.shared.deliveryRequests()
            activeDeliveries = try await APIClient.shared.activeDeliveries()
            errorMessage = nil
        } catch {
            errorMessage = (error as? APIError)?.errorDescription ?? error.localizedDescription
        }
    }

    func setOnline(_ online: Bool) async {
        do {
            let location = LocationManager.shared.lastLocation
            let profile = try await APIClient.shared.updateAvailability(
                isAvailable: online,
                latitude: location?.coordinate.latitude,
                longitude: location?.coordinate.longitude
            )
            if var current = me {
                current = DriverMeResponse(
                    profile: current.profile,
                    driverProfile: profile,
                    completedDeliveries: current.completedDeliveries
                )
                me = current
            }
            if online {
                incomingRequests = try await APIClient.shared.deliveryRequests()
            } else {
                incomingRequests = []
            }
            errorMessage = nil
        } catch {
            errorMessage = (error as? APIError)?.errorDescription ?? error.localizedDescription
        }
    }

    func accept(_ request: DeliveryRequest) async -> Bool {
        do {
            _ = try await APIClient.shared.acceptRequest(requestId: request.id)
            await load()
            return true
        } catch {
            errorMessage = (error as? APIError)?.errorDescription ?? error.localizedDescription
            return false
        }
    }

    func reject(_ request: DeliveryRequest) async {
        do {
            _ = try await APIClient.shared.rejectRequest(requestId: request.id)
            incomingRequests = try await APIClient.shared.deliveryRequests()
        } catch {
            errorMessage = (error as? APIError)?.errorDescription ?? error.localizedDescription
        }
    }
}
