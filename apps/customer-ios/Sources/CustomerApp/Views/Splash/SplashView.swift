import SwiftUI

/// Splash / launch screen — Figma `Uber Splash Screen` (node 3:95).
///
/// Measured from the board render: a pure white field with the Healthtake
/// monogram (orange `#FF751F` left form, green `#00BF63` right form) and the
/// black "Healthtake" wordmark, centred vertically. Nothing else is on the
/// screen — no gradient, no coloured background, no tagline.
struct SplashView: View {
    @State private var hasAppeared = false

    var body: some View {
        ZStack {
            Brand.surface
                .ignoresSafeArea()

            VStack(spacing: 8) {
                logoMark
                Text("Healthtake")
                    .font(.system(size: 26, weight: .bold))
                    .foregroundStyle(Brand.ink)
                    .tracking(-0.4)
            }
            .scaleEffect(hasAppeared ? 1 : 0.92)
            .opacity(hasAppeared ? 1 : 0)
        }
        .onAppear {
            withAnimation(.spring(response: 0.5, dampingFraction: 0.8)) {
                hasAppeared = true
            }
        }
    }

    /// Two overlapping rounded letterforms matching the board's monogram:
    /// an orange form on the left, a green form on the right.
    private var logoMark: some View {
        ZStack {
            RoundedRectangle(cornerRadius: 12, style: .continuous)
                .fill(Brand.orange)
                .frame(width: 26, height: 46)
                .offset(x: -9)

            RoundedRectangle(cornerRadius: 12, style: .continuous)
                .fill(Brand.greenBright)
                .frame(width: 26, height: 46)
                .offset(x: 9, y: 4)
                .overlay(
                    Capsule()
                        .fill(Brand.surface)
                        .frame(width: 16, height: 5)
                        .offset(x: 9, y: -7)
                )
        }
        .frame(width: 64, height: 58)
        .shadow(color: .black.opacity(0.10), radius: 8, y: 3)
    }
}
