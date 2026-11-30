import Foundation
import SwiftUI

/// Manages authentication UI state.
@MainActor
final class AuthViewModel: ObservableObject {
    enum Field: String { case email, password, fullName, phone }

    @Published var email = ""
    @Published var password = ""
    @Published var fullName = ""
    @Published var phone = ""
    @Published var isLoading = false
    @Published var errorMessage: String?
    @Published var isSignedIn = false

    var isSignUp: Bool {
        didSet { errorMessage = nil }
    }

    init(isSignUp: Bool = false) {
        self.isSignUp = isSignUp
        self.isSignedIn = AuthService.shared.isSignedIn
    }

    var canSubmit: Bool {
        guard email.contains("@"), password.count >= 6 else { return false }
        if isSignUp {
            return !fullName.trimmingCharacters(in: .whitespaces).isEmpty
        }
        return true
    }

    func submit() async {
        let email = email.trimmingCharacters(in: .whitespaces)
        let password = password
        let fullName = fullName.trimmingCharacters(in: .whitespaces)
        let phone = phone.trimmingCharacters(in: .whitespaces)

        guard !email.isEmpty, password.count >= 6 else {
            errorMessage = "Enter a valid email and a password with at least 6 characters."
            return
        }

        if isSignUp, fullName.isEmpty {
            errorMessage = "Full name is required."
            return
        }

        isLoading = true
        defer { isLoading = false }

        do {
            if isSignUp {
                try await AuthService.shared.signUp(
                    email: email,
                    password: password,
                    fullName: fullName,
                    phone: phone.isEmpty ? nil : phone
                )
                isSignedIn = AuthService.shared.isSignedIn
            } else {
                try await AuthService.shared.signIn(email: email, password: password)
                isSignedIn = true
            }
            errorMessage = nil
        } catch {
            errorMessage = Self.userMessage(for: error)
        }
    }

    func signOut() async {
        do {
            try await AuthService.shared.signOut()
        } catch {
            errorMessage = Self.userMessage(for: error)
        }
        isSignedIn = false
    }

    private static func userMessage(for error: Error) -> String {
        if let apiError = error as? APIError {
            return apiError.errorDescription ?? "Authentication failed."
        }
        let message = error.localizedDescription.lowercased()
        if message.contains("invalid login credentials") {
            return "Invalid email or password."
        }
        if message.contains("already registered") {
            return "This email is already registered."
        }
        return error.localizedDescription
    }
}
