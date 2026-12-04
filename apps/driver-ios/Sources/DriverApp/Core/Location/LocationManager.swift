import Foundation
import CoreLocation

/// CoreLocation wrapper that exposes the driver's current position and
/// permission status. Location updates are only active while the driver has
/// an active delivery; call stop() when no delivery is in progress.
@MainActor
final class LocationManager: NSObject, ObservableObject {
    static let shared = LocationManager()

    @Published private(set) var lastLocation: CLLocation?
    @Published private(set) var authorizationStatus: CLAuthorizationStatus = .notDetermined

    private let manager = CLLocationManager()

    override init() {
        super.init()
        manager.delegate = self
        manager.desiredAccuracy = kCLLocationAccuracyHundredMeters
        manager.distanceFilter = 50
    }

    var isAuthorized: Bool {
        authorizationStatus == .authorizedWhenInUse || authorizationStatus == .authorizedAlways
    }

    /// Requests when-in-use permission and returns the granted status.
    func requestPermission() async -> CLAuthorizationStatus {
        let current = manager.authorizationStatus
        if current != .notDetermined {
            authorizationStatus = current
            return current
        }

        manager.requestWhenInUseAuthorization()
        // Await the delegate callback by polling briefly (avoids Sendable
        // issues with continuation captures of the CLLocationManager).
        for _ in 0 ..< 40 {
            let status = manager.authorizationStatus
            if status != .notDetermined {
                authorizationStatus = status
                return status
            }
            try? await Task.sleep(for: .milliseconds(100))
        }
        authorizationStatus = manager.authorizationStatus
        return authorizationStatus
    }

    func start() {
        guard isAuthorized else { return }
        manager.startUpdatingLocation()
    }

    func stop() {
        manager.stopUpdatingLocation()
    }
}

extension LocationManager: CLLocationManagerDelegate {
    nonisolated func locationManagerDidChangeAuthorization(_ manager: CLLocationManager) {
        let status = manager.authorizationStatus
        Task { @MainActor in
            LocationManager.shared.authorizationStatus = status
        }
    }

    nonisolated func locationManager(_ manager: CLLocationManager, didUpdateLocations locations: [CLLocation]) {
        let location = locations.last
        Task { @MainActor in
            LocationManager.shared.lastLocation = location
        }
    }
}
