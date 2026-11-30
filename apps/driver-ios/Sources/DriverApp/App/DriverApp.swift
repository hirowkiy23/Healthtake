import SwiftUI

@main
struct DriverApp: App {
    @StateObject private var auth = AuthViewModel()

    var body: some Scene {
        WindowGroup {
            RootView()
                .environmentObject(auth)
                .task {
                    await auth.restoreSession()
                }
        }
    }
}

struct RootView: View {
    @EnvironmentObject private var auth: AuthViewModel

    var body: some View {
        if !auth.sessionChecked {
            ProgressView()
        } else if !auth.isSignedIn {
            DriverAuthView()
        } else if !auth.isDriver {
            AccessDeniedView()
        } else {
            MainTabView()
        }
    }
}
