import SwiftUI

/// Account — Figma `Account Screen` (node 195:3852).
///
/// A light grey canvas holding a white profile card (avatar, name, contact)
/// and a white "Preferensi" card of settings rows. Rows can carry a small
/// green "Baru" (new) pill before the disclosure chevron.
struct AccountView: View {
    @StateObject private var viewModel = ProfileViewModel()
    @EnvironmentObject private var appState: AppState
    @State private var showsLogoutConfirm = false

    var body: some View {
        ScrollView {
            VStack(spacing: 18) {
                profileCard
                preferencesCard
                activityCard
                if let error = viewModel.errorMessage {
                    ErrorBanner(message: error)
                }
                logoutButton
            }
            .padding(.horizontal, 16)
            .padding(.top, 12)
            .padding(.bottom, 104)
        }
        .background(Color(hex: 0xF2F2F4))
        .refreshable { await viewModel.load() }
        .task { await viewModel.load() }
        .confirmationDialog("Keluar dari akun?", isPresented: $showsLogoutConfirm, titleVisibility: .visible) {
            Button("Keluar", role: .destructive) {
                Task {
                    try? await AuthService.shared.signOut()
                    appState.isSignedIn = false
                    appState.profile = nil
                }
            }
            Button("Batal", role: .cancel) {}
        }
    }

    // MARK: - Profile

    private var profileCard: some View {
        HStack(spacing: 14) {
            ZStack {
                Circle()
                    .fill(Brand.greenTint)
                    .frame(width: 58, height: 58)
                Text(initials)
                    .font(.system(size: 20, weight: .semibold))
                    .foregroundStyle(Brand.greenDeep)
            }
            .overlay(Circle().stroke(Brand.surface, lineWidth: 2))

            VStack(alignment: .leading, spacing: 3) {
                Text(displayName)
                    .font(.system(size: 16, weight: .semibold))
                    .foregroundStyle(Brand.ink)
                if let email = viewModel.email ?? appState.profile.map({ _ in "" }) {
                    Text(email.isEmpty ? "Healthtake member" : email)
                        .font(.brandMeta)
                        .foregroundStyle(Brand.inkMuted)
                }
                if let phone = viewModel.user?.phone, !phone.isEmpty {
                    Text(phone)
                        .font(.brandMeta)
                        .foregroundStyle(Brand.inkMuted)
                }
            }

            Spacer()

            Image(systemName: "pencil")
                .font(.system(size: 14, weight: .medium))
                .foregroundStyle(Brand.inkMuted)
                .padding(8)
                .background(Circle().fill(Brand.cream))
        }
        .padding(16)
        .background(Brand.surface, in: RoundedRectangle(cornerRadius: Brand.radiusCard, style: .continuous))
    }

    private var displayName: String {
        guard let name = viewModel.user?.fullName, !name.isEmpty else { return "Customer" }
        return name
    }

    private var initials: String {
        let parts = displayName.split(separator: " ").prefix(2)
        return parts.compactMap { $0.first.map(String.init) }.joined().uppercased()
    }

    // MARK: - Preferences

    private var preferencesCard: some View {
        VStack(alignment: .leading, spacing: 0) {
            Text("Preferensi")
                .font(.system(size: 12, weight: .medium))
                .foregroundStyle(Brand.inkMuted)
                .padding(.horizontal, 16)
                .padding(.top, 14)
                .padding(.bottom, 10)

            SettingRow(icon: "person.text.rectangle", title: "Akun Saya", badge: nil)
            rowDivider
            SettingRow(icon: "creditcard", title: "Metode Pembayaran", badge: "Baru")
            rowDivider
            SettingRow(icon: "mappin.and.ellipse", title: "Alamat Tersimpan", badge: nil)
            rowDivider
            SettingRow(icon: "bell", title: "Notifikasi", badge: nil)
            rowDivider
            SettingRow(icon: "percent", title: "Promo & Voucher", badge: "Baru")
            rowDivider
            SettingRow(icon: "shield.lefthalf.filled", title: "Pusat Akun Terverifikasi", badge: "Baru")
            rowDivider
            SettingRow(icon: "questionmark.circle", title: "Pusat Bantuan", badge: nil)
        }
        .padding(.bottom, 6)
        .background(Brand.surface, in: RoundedRectangle(cornerRadius: Brand.radiusCard, style: .continuous))
    }

    // MARK: - Activity

    private var activityCard: some View {
        VStack(alignment: .leading, spacing: 0) {
            Text("Aktivitas di Healthtake")
                .font(.system(size: 12, weight: .medium))
                .foregroundStyle(Brand.inkMuted)
                .padding(.horizontal, 16)
                .padding(.top, 14)
                .padding(.bottom, 10)

            SettingRow(icon: "bag", title: "Riwayat Pesanan", badge: nil)
            rowDivider
            SettingRow(icon: "star", title: "Ulasan Saya", badge: nil)
            rowDivider
            SettingRow(icon: "heart", title: "Favorit", badge: nil)
        }
        .padding(.bottom, 6)
        .background(Brand.surface, in: RoundedRectangle(cornerRadius: Brand.radiusCard, style: .continuous))
    }

    private var rowDivider: some View {
        Rectangle()
            .fill(Color(hex: 0xEFEFF1))
            .frame(height: 1)
            .padding(.leading, 50)
    }

    // MARK: - Logout

    private var logoutButton: some View {
        Button {
            showsLogoutConfirm = true
        } label: {
            HStack(spacing: 8) {
                Image(systemName: "rectangle.portrait.and.arrow.right")
                    .font(.system(size: 14))
                Text("Keluar")
                    .font(.system(size: 13, weight: .semibold))
            }
            .foregroundStyle(Brand.danger)
            .frame(maxWidth: .infinity)
            .frame(height: 48)
            .background(Brand.surface, in: RoundedRectangle(cornerRadius: Brand.radiusCard, style: .continuous))
        }
        .buttonStyle(PressableStyle())
    }
}

/// One row in an Account card: leading icon, label, optional green "Baru"
/// pill, trailing chevron.
private struct SettingRow: View {
    let icon: String
    let title: String
    let badge: String?

    var body: some View {
        HStack(spacing: 12) {
            Image(systemName: icon)
                .font(.system(size: 15))
                .foregroundStyle(Brand.ink)
                .frame(width: 22)

            Text(title)
                .font(.brandBody)
                .foregroundStyle(Brand.ink)

            if let badge {
                Text(badge)
                    .font(.system(size: 9, weight: .semibold))
                    .foregroundStyle(.white)
                    .padding(.horizontal, 6)
                    .padding(.vertical, 2)
                    .background(Brand.greenBright, in: RoundedRectangle(cornerRadius: 4, style: .continuous))
            }

            Spacer()

            Image(systemName: "chevron.right")
                .font(.system(size: 11, weight: .semibold))
                .foregroundStyle(Color(hex: 0xC0C0C0))
        }
        .padding(.horizontal, 16)
        .frame(height: 48)
        .contentShape(Rectangle())
    }
}
