import Foundation
import SwiftUI

@MainActor
final class AuthViewModel: ObservableObject {
    @Published var email = ""
    @Published var password = ""
    @Published var isLoading = false
    @Published var errorMessage: String?
    @Published var isSignedIn = false
    @Published var isDriver = false
    @Published var sessionChecked = false

    init() {
        isSignedIn = AuthService.shared.isSignedIn
    }

    var canSubmit: Bool {
        email.contains("@") && password.count >= 6
    }

    func restoreSession() async {
        isSignedIn = AuthService.shared.isSignedIn
        sessionChecked = true
        if isSignedIn {
            await validateRole()
        }
    }

    func signIn() async {
        let email = email.trimmingCharacters(in: .whitespaces)
        let password = password

        guard !email.isEmpty, password.count >= 6 else {
            errorMessage = "Enter a valid email and password."
            return
        }

        isLoading = true
        defer { isLoading = false }

        do {
            try await AuthService.shared.signIn(email: email, password: password)
            isSignedIn = true
            errorMessage = nil
            await validateRole()
        } catch {
            isSignedIn = false
            errorMessage = error.localizedDescription
        }
    }

    func signOut() async {
        try? await AuthService.shared.signOut()
        isSignedIn = false
        isDriver = false
        sessionChecked = true
    }

    private func validateRole() async {
        do {
            _ = try await AuthService.shared.validateDriverRole()
            isDriver = true
            errorMessage = nil
        } catch let APIError.notDriver {
            isDriver = false
            errorMessage = "This account is not authorized for driver access."
        } catch let APIError.driverProfileMissing {
            isDriver = false
            errorMessage = "No driver profile is linked to this account."
        } catch {
            isDriver = false
            errorMessage = error.localizedDescription
        }
    }
}
