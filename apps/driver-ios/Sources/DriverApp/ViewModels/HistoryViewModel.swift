import Foundation
import SwiftUI

@MainActor
final class HistoryViewModel: ObservableObject {
    @Published private(set) var deliveries: [DeliveryOrder] = []
    @Published private(set) var isLoading = false
    @Published var errorMessage: String?

    func load() async {
        isLoading = true
        defer { isLoading = false }
        do {
            deliveries = try await APIClient.shared.deliveryHistory()
            errorMessage = nil
        } catch {
            errorMessage = (error as? APIError)?.errorDescription ?? error.localizedDescription
        }
    }
}
