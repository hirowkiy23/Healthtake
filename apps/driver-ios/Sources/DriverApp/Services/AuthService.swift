import Foundation
import Supabase

@MainActor
final class AuthService {
    static let shared = AuthService()

    private var auth: AuthClient {
        SupabaseManager.shared.client.auth
    }

    func signIn(email: String, password: String) async throws {
        _ = try await auth.signIn(email: email, password: password)
    }

    func signOut() async throws {
        try await auth.signOut()
    }

    var isSignedIn: Bool {
        auth.currentSession != nil
    }

    var currentUser: User? {
        auth.currentUser
    }

    var accessToken: String? {
        auth.currentSession?.accessToken
    }

    /// Confirms the signed-in user is a driver by checking the backend
    /// `/api/drivers/me` endpoint. Non-driver accounts receive 403 and are
    /// mapped to `.notDriver`.
    func validateDriverRole() async throws -> DriverMeResponse {
        do {
            return try await APIClient.shared.me()
        } catch let APIError.forbidden {
            throw APIError.notDriver
        }
    }
}
