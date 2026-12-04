import SwiftUI

struct DriverAuthView: View {
    @EnvironmentObject private var auth: AuthViewModel

    var body: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: 18) {
                Image(systemName: "car.fill")
                    .font(.system(size: 40))
                    .foregroundStyle(Color(red: 0.18, green: 0.49, blue: 0.20))

                Text("Driver Login")
                    .font(.largeTitle.bold())
                Text("Sign in with your approved driver account.")
                    .foregroundStyle(.secondary)

                TextField("Email", text: $auth.email)
                    .textContentType(.emailAddress)
                    .keyboardType(.emailAddress)
                    .autocapitalization(.none)
                    .padding(14)
                    .background(.white, in: RoundedRectangle(cornerRadius: 12, style: .continuous))

                SecureField("Password", text: $auth.password)
                    .textContentType(.password)
                    .padding(14)
                    .background(.white, in: RoundedRectangle(cornerRadius: 12, style: .continuous))

                if let error = auth.errorMessage {
                    Text(error)
                        .font(.subheadline)
                        .foregroundStyle(.red)
                        .frame(maxWidth: .infinity, alignment: .leading)
                        .padding(12)
                        .background(Color.red.opacity(0.08), in: RoundedRectangle(cornerRadius: 12, style: .continuous))
                }

                Button {
                    Task { await auth.signIn() }
                } label: {
                    if auth.isLoading {
                        ProgressView().tint(.white)
                    } else {
                        Text("Log In")
                    }
                }
                .buttonStyle(PrimaryButtonStyle(enabled: auth.canSubmit))
                .disabled(!auth.canSubmit || auth.isLoading)
            }
            .padding(24)
        }
        .background(Color(red: 0.98, green: 0.98, blue: 0.97))
    }
}

struct AccessDeniedView: View {
    @EnvironmentObject private var auth: AuthViewModel

    var body: some View {
        VStack(spacing: 18) {
            Image(systemName: "lock.shield")
                .font(.system(size: 56))
                .foregroundStyle(.red)
            Text("Access Denied")
                .font(.title.bold())
            Text(auth.errorMessage ?? "Only approved driver accounts can use this app.")
                .foregroundStyle(.secondary)
                .multilineTextAlignment(.center)
            Button("Log Out") {
                Task { await auth.signOut() }
            }
            .buttonStyle(PrimaryButtonStyle())
        }
        .padding(30)
    }
}
