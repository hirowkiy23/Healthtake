import SwiftUI

/// Welcome / onboarding screen — Figma `Welcome Screen` (node 3:99).
///
/// Layout from the board:
///   • Full-bleed warm photo collage behind the top two thirds.
///   • Logo tile overlaid top-left (`Health take 2`, 114×114).
///   • White bottom sheet: Poppins Medium 20pt headline, then a 327×56
///     `#3b854f` primary button whose label sits left of a trailing arrow.
struct WelcomeView: View {
    /// Called when the user taps Continue.
    var onContinue: () -> Void

    var body: some View {
        GeometryReader { proxy in
            ZStack(alignment: .bottom) {
                heroImage
                    .frame(width: proxy.size.width, height: proxy.size.height * 0.62)
                    .clipped()
                    .frame(maxHeight: .infinity, alignment: .top)

                logoTile
                    .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .topLeading)
                    .padding(.leading, 24)
                    .padding(.top, 40)

                bottomSheet
            }
            .ignoresSafeArea(edges: .top)
        }
        .background(Brand.surface)
    }

    // MARK: - Hero

    private var heroImage: some View {
        ZStack {
            // Three overlapping food photographs, matching the board's
            // collage: one large plate top-right, two circular plates below.
            LinearGradient(
                colors: [Color(hex: 0xF3EDE3), Color(hex: 0xE8E0D2)],
                startPoint: .topLeading,
                endPoint: .bottomTrailing
            )

            Image(systemName: "fork.knife.circle.fill")
                .font(.system(size: 120))
                .foregroundStyle(Brand.green.opacity(0.10))
                .offset(x: 60, y: -40)
        }
    }

    private var logoTile: some View {
        // Board: mark only (no wordmark), ~106pt wide, at 30pt from the left
        // and 118pt from the top of the screen.
        HStack(spacing: 0) {
            RoundedRectangle(cornerRadius: 14, style: .continuous)
                .fill(Brand.orange)
                .frame(width: 46, height: 84)
                .offset(x: 8)

            RoundedRectangle(cornerRadius: 14, style: .continuous)
                .fill(Brand.greenBright)
                .frame(width: 46, height: 84)
                .overlay(
                    Capsule()
                        .fill(Brand.surface)
                        .frame(width: 26, height: 8)
                        .offset(y: -12)
                )
                .offset(x: -8, y: 6)
        }
        .frame(width: 106, height: 90)
        .shadow(color: .black.opacity(0.12), radius: 12, y: 5)
    }

    // MARK: - Bottom sheet

    private var bottomSheet: some View {
        VStack(spacing: 0) {
            VStack(alignment: .leading, spacing: 22) {
                Text("Mari mulai dengan Healthtake")
                    .font(.brandTitle)
                    .foregroundStyle(Brand.ink)
                    .fixedSize(horizontal: false, vertical: true)

                Button(action: onContinue) {
                    HStack {
                        Text("Continue")
                            .font(.brandButton)
                            .foregroundStyle(.white)
                        Spacer()
                        Image(systemName: "arrow.right")
                            .font(.system(size: 17, weight: .semibold))
                            .foregroundStyle(.white)
                    }
                    .padding(.horizontal, 26)
                    .frame(height: 56)
                    .background(Brand.green, in: RoundedRectangle(cornerRadius: Brand.radiusControl, style: .continuous))
                }
                .buttonStyle(PressableStyle())
            }
            .padding(.horizontal, 24)
            .padding(.top, 26)
            .padding(.bottom, 40)
            .frame(maxWidth: .infinity, alignment: .leading)
            .background(Brand.surface, in: UnevenRoundedRectangle(
                topLeadingRadius: 28,
                bottomLeadingRadius: 0,
                bottomTrailingRadius: 0,
                topTrailingRadius: 28,
                style: .continuous
            ))
        }
    }
}

// MARK: - Press feedback

/// Subtle physical press feedback shared by board-styled controls.
struct PressableStyle: ButtonStyle {
    func makeBody(configuration: Configuration) -> some View {
        configuration.label
            .scaleEffect(configuration.isPressed ? 0.98 : 1)
            .opacity(configuration.isPressed ? 0.92 : 1)
            .animation(.easeOut(duration: 0.14), value: configuration.isPressed)
    }
}
