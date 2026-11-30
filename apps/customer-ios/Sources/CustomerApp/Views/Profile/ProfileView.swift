import SwiftUI

struct ProfileView: View {
    @StateObject private var viewModel = ProfileViewModel()
    @EnvironmentObject private var appState: AppState

    var body: some View {
        List {
            Section {
                if let user = viewModel.user {
                    HStack {
                        Image(systemName: "person.crop.circle.fill")
                            .font(.system(size: 44))
                            .foregroundStyle(Color(red: 0.18, green: 0.49, blue: 0.20))
                        VStack(alignment: .leading, spacing: 4) {
                            Text(user.fullName.isEmpty ? "Customer" : user.fullName)
                                .font(.headline)
                            if let email = viewModel.email {
                                Text(email)
                                    .font(.caption)
                                    .foregroundStyle(.secondary)
                            }
                        }
                    }
                } else if viewModel.isLoading {
                    ProgressView()
                } else {
                    Text("Loading profile…")
                        .foregroundStyle(.secondary)
                }
            }

            if let user = viewModel.user {
                Section("Account") {
                    LabeledContent("Role", value: user.role.capitalized)
                    if let phone = user.phone {
                        LabeledContent("Phone", value: phone)
                    }
                }
            }

            if let error = viewModel.errorMessage {
                Section {
                    ErrorBanner(message: error)
                }
            }

            Section {
                Button("Log Out", role: .destructive) {
                    Task {
                        try? await AuthService.shared.signOut()
                        appState.isSignedIn = false
                        appState.profile = nil
                    }
                }
            }
        }
        .navigationTitle("Profile")
        .refreshable { await viewModel.load() }
        .task { await viewModel.load() }
    }
}
