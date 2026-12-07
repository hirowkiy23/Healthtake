import SwiftUI

/// Splash / launch screen — Figma `Uber Splash Screen` (node 3:95).
///
/// The board is a full-bleed brand-green field with the logo centred.
struct SplashView: View {
    @State private var hasAppeared = false

    var body: some View {
        ZStack {
            Brand.green
                .ignoresSafeArea()

            VStack(spacing: 14) {
                ZStack {
                    RoundedRectangle(cornerRadius: 28, style: .continuous)
                        .fill(.white)
                    VStack(spacing: 2) {
                        Image(systemName: "leaf.fill")
                            .font(.system(size: 38, weight: .semibold))
                            .foregroundStyle(Brand.green)
                        Text("Healthtake")
                            .font(.system(size: 12, weight: .semibold))
                            .foregroundStyle(Brand.greenDeep)
                    }
                }
                .frame(width: 124, height: 124)
                .shadow(color: .black.opacity(0.10), radius: 18, y: 8)
                .scaleEffect(hasAppeared ? 1 : 0.88)
                .opacity(hasAppeared ? 1 : 0)

                Text("Makan sehat, antar cepat")
                    .font(.system(size: 13, weight: .medium))
                    .foregroundStyle(.white.opacity(0.9))
                    .opacity(hasAppeared ? 1 : 0)
            }
        }
        .onAppear {
            withAnimation(.spring(response: 0.55, dampingFraction: 0.78)) {
                hasAppeared = true
            }
        }
    }
}
