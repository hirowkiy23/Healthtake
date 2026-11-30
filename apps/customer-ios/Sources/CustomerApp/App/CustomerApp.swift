import SwiftUI

@main
struct CustomerApp: App {
    @StateObject private var appState = AppState()

    var body: some Scene {
        WindowGroup {
            RootView()
                .environmentObject(appState)
                .task {
                    await appState.restoreSession()
                }
                .task {
                    await appState.monitorSession()
                }
        }
    }
}

/// Shared, observable app state: session and cart are owned here so they
/// survive across navigation.
@MainActor
final class AppState: ObservableObject {
    @Published var isSignedIn = false
    @Published var profile: User?
    @Published var sessionChecked = false

    let cart = CartService()

    func restoreSession() async {
        isSignedIn = AuthService.shared.isSignedIn
        sessionChecked = true
        if isSignedIn {
            await refreshProfile()
        }
    }

    /// Keeps the root view in sync with Supabase auth events (login/logout).
    func monitorSession() async {
        for await session in AuthService.shared.sessionUpdates {
            isSignedIn = session != nil
            if session != nil {
                await refreshProfile()
            } else {
                profile = nil
            }
        }
    }

    func refreshProfile() async {
        guard isSignedIn else { return }
        if let me = try? await APIClient.shared.me() {
            profile = me.profile
        }
    }
}

struct RootView: View {
    @EnvironmentObject private var appState: AppState

    var body: some View {
        if !appState.sessionChecked {
            ProgressView()
        } else if appState.isSignedIn {
            MainTabView()
                .environmentObject(appState.cart)
        } else {
            AuthView()
        }
    }
}
