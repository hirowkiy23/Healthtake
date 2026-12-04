import SwiftUI

struct DriverProfileView: View {
    @StateObject private var viewModel = DashboardViewModel()
    @EnvironmentObject private var auth: AuthViewModel

    var body: some View {
        List {
            Section {
                if let me = viewModel.me {
                    HStack {
                        Image(systemName: "person.crop.circle.fill")
                            .font(.system(size: 44))
                            .foregroundStyle(Color(red: 0.18, green: 0.49, blue: 0.20))
                        VStack(alignment: .leading, spacing: 4) {
                            Text(me.profile.fullName)
                                .font(.headline)
                            Text("Driver")
                                .font(.caption)
                                .foregroundStyle(.secondary)
                        }
                    }
                } else if viewModel.isLoading {
                    ProgressView()
                }
            }

            if let me = viewModel.me {
                Section("Account") {
                    LabeledContent("Phone", value: me.profile.phone ?? "—")
                    LabeledContent("Completed deliveries", value: "\(me.completedDeliveries)")
                }
            }

            if let error = viewModel.errorMessage {
                Section {
                    ErrorBanner(message: error)
                }
            }

            Section {
                Button("Log Out", role: .destructive) {
                    Task { await auth.signOut() }
                }
            }
        }
        .navigationTitle("Profile")
        .refreshable { await viewModel.load() }
        .task { await viewModel.load() }
    }
}
