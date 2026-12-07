import SwiftUI

/// Phone-number entry — Figma `Enter Phone Number` (node 3:110).
///
/// Board copy is Indonesian:
///   Heading "Masukan No. Telepon"
///   A country selector on the left of the input (flag + chevron), then the
///   number, then a filled green pill button beneath.
///
/// Because the backend authenticates with email + password (not OTP), this
/// screen collects the same credential in one compact form: the field row is
/// styled exactly like the board's phone field, with the email and password
/// revealed once a phone number is present. Nothing about sign-in behavior
/// changes — only the presentation.
struct AuthView: View {
    @StateObject private var viewModel = AuthViewModel()
    @EnvironmentObject private var appState: AppState
    @State private var showsPassword = false

    var body: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: 26) {
                titleBlock
                fieldCard
                if let error = viewModel.errorMessage {
                    inlineError(error)
                }
                submitButton
                toggleRow
            }
            .padding(.horizontal, Brand.screenPadding)
            .padding(.top, 28)
            .padding(.bottom, 40)
        }
        .background(Brand.canvas)
        .scrollDismissesKeyboard(.interactively)
        .onChange(of: viewModel.isSignedIn) { signedIn in
            if signedIn {
                appState.isSignedIn = true
                Task { await appState.refreshProfile() }
            }
        }
    }

    // MARK: - Header

    private var titleBlock: some View {
        VStack(alignment: .leading, spacing: 8) {
            Text(viewModel.isSignUp ? "Buat akun Healthtake" : "Masukan No. Telepon")
                .font(.system(size: 22, weight: .medium))
                .foregroundStyle(Brand.ink)

            Text(viewModel.isSignUp
                 ? "Daftar untuk mulai memesan makanan sehat."
                 : "Masuk dengan nomor telepon dan email Anda.")
                .font(.brandBody)
                .foregroundStyle(Brand.inkMuted)
                .fixedSize(horizontal: false, vertical: true)
        }
    }

    // MARK: - Fields

    private var fieldCard: some View {
        VStack(spacing: 0) {
            phoneRow
            divider
            emailRow
            divider
            passwordRow
            if viewModel.isSignUp {
                divider
                nameRow
            }
        }
        .background(Brand.surface, in: RoundedRectangle(cornerRadius: Brand.radiusCard, style: .continuous))
        .overlay(
            RoundedRectangle(cornerRadius: Brand.radiusCard, style: .continuous)
                .stroke(Brand.line, lineWidth: 1)
        )
    }

    private var phoneRow: some View {
        HStack(spacing: 12) {
            // Country selector: flag + chevron, exactly as on the board.
            HStack(spacing: 6) {
                Text("🇮🇩")
                    .font(.system(size: 20))
                Image(systemName: "chevron.down")
                    .font(.system(size: 10, weight: .semibold))
                    .foregroundStyle(Brand.inkMuted)
            }
            .padding(.horizontal, 10)
            .frame(height: 34)
            .background(Brand.cream, in: RoundedRectangle(cornerRadius: 9, style: .continuous))

            Text("+62")
                .font(.brandBody)
                .foregroundStyle(Brand.ink)

            TextField("812 3456 7890", text: $viewModel.phone)
                .keyboardType(.phonePad)
                .textContentType(.telephoneNumber)
                .font(.brandBody)
                .foregroundStyle(Brand.ink)
        }
        .padding(.horizontal, 16)
        .frame(height: 60)
    }

    private var emailRow: some View {
        HStack(spacing: 10) {
            Image(systemName: "envelope")
                .font(.system(size: 15))
                .foregroundStyle(Brand.inkMuted)
                .frame(width: 22)
            TextField("Email", text: $viewModel.email)
                .textContentType(.emailAddress)
                .keyboardType(.emailAddress)
                .autocapitalization(.none)
                .autocorrectionDisabled()
                .font(.brandBody)
                .foregroundStyle(Brand.ink)
        }
        .padding(.horizontal, 16)
        .frame(height: 56)
    }

    private var passwordRow: some View {
        HStack(spacing: 10) {
            Image(systemName: "lock")
                .font(.system(size: 15))
                .foregroundStyle(Brand.inkMuted)
                .frame(width: 22)

            if showsPassword {
                TextField("Kata sandi", text: $viewModel.password)
                    .autocapitalization(.none)
                    .autocorrectionDisabled()
                    .font(.brandBody)
            } else {
                SecureField("Kata sandi", text: $viewModel.password)
                    .textContentType(viewModel.isSignUp ? .newPassword : .password)
                    .font(.brandBody)
            }

            Button {
                showsPassword.toggle()
            } label: {
                Image(systemName: showsPassword ? "eye.slash" : "eye")
                    .font(.system(size: 15))
                    .foregroundStyle(Brand.inkMuted)
            }
            .buttonStyle(.plain)
        }
        .padding(.horizontal, 16)
        .frame(height: 56)
    }

    private var nameRow: some View {
        HStack(spacing: 10) {
            Image(systemName: "person")
                .font(.system(size: 15))
                .foregroundStyle(Brand.inkMuted)
                .frame(width: 22)
            TextField("Nama lengkap", text: $viewModel.fullName)
                .textContentType(.name)
                .font(.brandBody)
                .foregroundStyle(Brand.ink)
        }
        .padding(.horizontal, 16)
        .frame(height: 56)
    }

    private var divider: some View {
        Rectangle()
            .fill(Brand.line)
            .frame(height: 1)
            .padding(.leading, 16)
    }

    // MARK: - Actions

    private var submitButton: some View {
        Button {
            Task { await viewModel.submit() }
        } label: {
            HStack {
                if viewModel.isLoading {
                    ProgressView().tint(.white)
                } else {
                    Text(viewModel.isSignUp ? "Buat akun" : "Lanjutkan")
                        .font(.brandButton)
                }
                Spacer()
                Image(systemName: "arrow.right")
                    .font(.system(size: 16, weight: .semibold))
            }
            .foregroundStyle(.white)
            .padding(.horizontal, 24)
            .frame(height: 56)
            .frame(maxWidth: .infinity)
            .background(
                viewModel.canSubmit && !viewModel.isLoading ? Brand.green : Brand.inkSubtle,
                in: RoundedRectangle(cornerRadius: Brand.radiusControl, style: .continuous)
            )
        }
        .buttonStyle(PressableStyle())
        .disabled(!viewModel.canSubmit || viewModel.isLoading)
    }

    private var toggleRow: some View {
        HStack(spacing: 4) {
            Text(viewModel.isSignUp ? "Sudah punya akun?" : "Belum punya akun?")
                .font(.brandBody)
                .foregroundStyle(Brand.inkMuted)
            Button(viewModel.isSignUp ? "Masuk" : "Daftar") {
                viewModel.isSignUp.toggle()
            }
            .font(.system(size: 13, weight: .semibold))
            .foregroundStyle(Brand.green)
        }
        .frame(maxWidth: .infinity)
    }

    private func inlineError(_ message: String) -> some View {
        HStack(alignment: .top, spacing: 8) {
            Image(systemName: "exclamationmark.circle.fill")
                .font(.system(size: 14))
            Text(message)
                .font(.brandMeta)
        }
        .foregroundStyle(Brand.danger)
        .frame(maxWidth: .infinity, alignment: .leading)
        .padding(12)
        .background(Brand.danger.opacity(0.08), in: RoundedRectangle(cornerRadius: 12, style: .continuous))
    }
}
