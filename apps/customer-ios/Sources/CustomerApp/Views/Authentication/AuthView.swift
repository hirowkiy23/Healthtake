import SwiftUI

struct AuthView: View {
    @StateObject private var viewModel = AuthViewModel()

    var body: some View {
        NavigationStack {
            ScrollView {
                VStack(alignment: .leading, spacing: 20) {
                    header
                    form
                    submitButton
                    toggleButton
                }
                .padding(24)
            }
            .background(Color(red: 0.98, green: 0.98, blue: 0.97))
            .scrollDismissesKeyboard(.interactively)
        }
    }

    private var header: some View {
        VStack(alignment: .leading, spacing: 8) {
            Image(systemName: "leaf.fill")
                .font(.system(size: 34))
                .foregroundStyle(Color(red: 0.18, green: 0.49, blue: 0.20))
            Text(viewModel.isSignUp ? "Create your account" : "Welcome back")
                .font(.largeTitle.bold())
            Text("Healthy food delivery around \(AppEnvironment.serviceAreaName).")
                .foregroundStyle(.secondary)
        }
    }

    private var form: some View {
        VStack(spacing: 14) {
            if viewModel.isSignUp {
                TextField("Full name", text: $viewModel.fullName)
                    .textContentType(.name)
                    .fieldStyle()
            }

            TextField("Email", text: $viewModel.email)
                .textContentType(.emailAddress)
                .keyboardType(.emailAddress)
                .autocapitalization(.none)
                .fieldStyle()

            SecureField("Password (min 6 characters)", text: $viewModel.password)
                .textContentType(viewModel.isSignUp ? .newPassword : .password)
                .fieldStyle()

            if viewModel.isSignUp {
                TextField("Phone (optional)", text: $viewModel.phone)
                    .keyboardType(.phonePad)
                    .textContentType(.telephoneNumber)
                    .fieldStyle()
            }
        }
    }

    private var submitButton: some View {
        Button {
            Task { await viewModel.submit() }
        } label: {
            if viewModel.isLoading {
                ProgressView().tint(.white)
            } else {
                Text(viewModel.isSignUp ? "Create Account" : "Log In")
            }
        }
        .buttonStyle(PrimaryButtonStyle(enabled: viewModel.canSubmit))
        .disabled(!viewModel.canSubmit || viewModel.isLoading)
    }

    private var toggleButton: some View {
        Button(viewModel.isSignUp ? "Already have an account? Log in" : "New here? Create an account") {
            viewModel.isSignUp.toggle()
        }
        .font(.subheadline)
        .foregroundStyle(Color(red: 0.18, green: 0.49, blue: 0.20))
        .frame(maxWidth: .infinity)
    }
}

extension View {
    func fieldStyle() -> some View {
        padding(14)
            .background(.white, in: RoundedRectangle(cornerRadius: 12, style: .continuous))
            .overlay(
                RoundedRectangle(cornerRadius: 12, style: .continuous)
                    .stroke(Color.black.opacity(0.06))
            )
    }
}
