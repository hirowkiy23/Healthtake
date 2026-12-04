import Foundation
import Supabase

/// Authentication service wrapping Supabase Auth.
///
/// - Registration uses `auth.signUp(email:password:data:)`; the database
///   trigger `handle_new_user` creates the `profiles` row with role
///   `customer`. The SDK persists the session (Keychain) automatically.
/// - The service-role key is never used here, so users cannot elevate their
///   own role.
@MainActor
final class AuthService {
    static let shared = AuthService()

    private var auth: AuthClient {
        SupabaseManager.shared.client.auth
    }

    func signUp(email: String, password: String, fullName: String, phone: String?) async throws {
        var data: [String: AnyJSON] = ["full_name": .string(fullName)]
        if let phone, !phone.isEmpty {
            data["phone"] = .string(phone)
        }

        let response = try await auth.signUp(email: email, password: password, data: data)

        // Local development disables email confirmations, so signUp returns a
        // full session. In hosted environments with confirmations enabled the
        // user is created but not signed in yet — that is still a success for
        // the registration screen.
        _ = response.session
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

    var currentUserId: UUID? {
        auth.currentUser?.id
    }

    var currentEmail: String? {
        auth.currentUser?.email
    }

    var accessToken: String? {
        auth.currentSession?.accessToken
    }

    /// Streams session changes so views can react to sign-in/sign-out.
    var sessionUpdates: AsyncStream<Session?> {
        AsyncStream { continuation in
            let task = Task {
                for await (_, session) in auth.authStateChanges {
                    continuation.yield(session)
                }
            }
            continuation.onTermination = { _ in
                task.cancel()
            }
        }
    }
}
