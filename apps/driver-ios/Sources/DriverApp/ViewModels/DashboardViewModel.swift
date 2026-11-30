import Foundation
import SwiftUI

/// Dashboard state: driver profile, availability, available requests, and
/// the active delivery.
@MainActor
final class DashboardViewModel: ObservableObject {
    @Published private(set) var me: DriverMeResponse?
    @Published private(set) var availableDeliveries: [DeliveryOrder] = []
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
            availableDeliveries = try await APIClient.shared.availableDeliveries()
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
                availableDeliveries = try await APIClient.shared.availableDeliveries()
            } else {
                availableDeliveries = []
            }
            errorMessage = nil
        } catch {
            errorMessage = (error as? APIError)?.errorDescription ?? error.localizedDescription
        }
    }
}
