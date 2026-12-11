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
    @Published var jobNotification: DeliveryRequest?
    @Published private(set) var isLoading = false
    @Published var errorMessage: String?

    private var knownRequestIds: Set<UUID> = []
    private var hasCompletedInitialLoad = false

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
            try await refreshLiveState()
            errorMessage = nil
        } catch {
            errorMessage = (error as? APIError)?.errorDescription ?? error.localizedDescription
        }
    }

    /// Lightweight REST poll called every few seconds so new job offers and
    /// concurrent restaurant/customer status changes appear automatically.
    func poll() async {
        do {
            try await refreshLiveState()
        } catch {
            // Keep existing UI state during background poll hiccups.
        }
    }

    private func refreshLiveState() async throws {
        let latestRequests = try await APIClient.shared.deliveryRequests()
        let latestActive = try await APIClient.shared.activeDeliveries()

        if hasCompletedInitialLoad {
            if let newlyArrived = latestRequests.first(where: { !knownRequestIds.contains($0.id) }) {
                jobNotification = newlyArrived
            }
        } else if let first = latestRequests.first {
            // Surface any already-pending job offer immediately on launch too.
            jobNotification = first
        }
        hasCompletedInitialLoad = true
        knownRequestIds = Set(latestRequests.map(\.id))

        // Clear the banner if the notified request is no longer pending.
        if let currentBanner = jobNotification,
           !latestRequests.contains(where: { $0.id == currentBanner.id }) {
            jobNotification = nil
        }

        incomingRequests = latestRequests
        activeDeliveries = latestActive
    }

    func dismissJobNotification() {
        jobNotification = nil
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
