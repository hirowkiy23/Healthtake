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

        // Debug affordance: `-demoLogin` auto-signs-in a demo customer so
        // screenshots and UI verification can run without manual input.
        // Compiled into debug builds only; it never ships in release.
        #if DEBUG
        if !isSignedIn, ProcessInfo.processInfo.arguments.contains("-demoLogin") {
            let email = ProcessInfo.processInfo.environment["DEMO_EMAIL"] ?? "customer1@example.com"
            let password = ProcessInfo.processInfo.environment["DEMO_PASSWORD"] ?? "test123456"
            if (try? await AuthService.shared.signIn(email: email, password: password)) != nil {
                isSignedIn = AuthService.shared.isSignedIn
            }
        }
        #endif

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
    @State private var showSplash = true
    @State private var sawWelcome = UserDefaults.standard.bool(forKey: "healthtake.sawWelcome")

    var body: some View {
        ZStack {
            if !appState.sessionChecked || showSplash {
                SplashView()
                    .transition(.opacity)
            } else if appState.isSignedIn {
                MainTabView()
                    .environmentObject(appState.cart)
                    .transition(.opacity)
            } else if sawWelcome {
                NavigationStack {
                    AuthView()
                }
                .transition(.opacity)
            } else {
                WelcomeView {
                    UserDefaults.standard.set(true, forKey: "healthtake.sawWelcome")
                    withAnimation(.easeInOut(duration: 0.3)) {
                        sawWelcome = true
                    }
                }
                .transition(.opacity)
            }
        }
        .animation(.easeInOut(duration: 0.32), value: showSplash)
        .animation(.easeInOut(duration: 0.3), value: sawWelcome)
        .animation(.easeInOut(duration: 0.3), value: appState.isSignedIn)
        .task {
            // Hold the splash briefly so the board's launch screen registers.
            try? await Task.sleep(nanoseconds: 1_100_000_000)
            showSplash = false
        }
    }
}
