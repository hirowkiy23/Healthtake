import SwiftUI

/// Reusable remote image view with a soft rounded placeholder and failure
/// fallback. Uses URLSession under the hood via AsyncImage.
struct RemoteFoodImage: View {
    let url: URL?
    var cornerRadius: CGFloat = 16

    var body: some View {
        Group {
            // No URL means there is nothing to load — show the static
            // placeholder rather than an `AsyncImage` stuck in `.empty`
            // (which would spin indefinitely).
            if url == nil {
                placeholder
            } else {
                AsyncImage(url: url) { phase in
                    switch phase {
                    case .success(let image):
                        image
                            .resizable()
                            .scaledToFill()
                    case .failure:
                        placeholder
                    case .empty:
                        ProgressView()
                    @unknown default:
                        placeholder
                    }
                }
            }
        }
        .clipShape(RoundedRectangle(cornerRadius: cornerRadius, style: .continuous))
    }

    private var placeholder: some View {
        ZStack {
            Rectangle()
                .fill(Color(red: 0.96, green: 0.96, blue: 0.94))
            Image(systemName: "fork.knife")
                .font(.title2)
                .foregroundStyle(.secondary)
        }
    }
}

/// A small status pill, e.g. Open / Closed / Pending.
struct StatusPill: View {
    let text: String
    let color: Color

    var body: some View {
        Text(text)
            .font(.caption)
            .fontWeight(.semibold)
            .foregroundStyle(color)
            .padding(.horizontal, 10)
            .padding(.vertical, 5)
            .background(color.opacity(0.12), in: Capsule())
    }
}

/// iOS 16-compatible empty-state placeholder (ContentUnavailableView is iOS 17+).
struct EmptyStateView: View {
    let title: String
    let systemImage: String
    let message: String

    var body: some View {
        VStack(spacing: 12) {
            Image(systemName: systemImage)
                .font(.system(size: 40))
                .foregroundStyle(.secondary)
            Text(title)
                .font(.headline)
            Text(message)
                .font(.subheadline)
                .foregroundStyle(.secondary)
                .multilineTextAlignment(.center)
        }
        .frame(maxWidth: .infinity)
        .padding(.vertical, 40)
        .padding(.horizontal, 24)
    }
}

/// Shared green button style for primary actions.
struct PrimaryButtonStyle: ButtonStyle {
    var enabled = true

    func makeBody(configuration: Configuration) -> some View {
        configuration.label
            .font(.headline)
            .foregroundStyle(.white)
            .frame(maxWidth: .infinity)
            .padding(.vertical, 14)
            .background(
                enabled ? Color(red: 0.18, green: 0.49, blue: 0.20) : Color.gray.opacity(0.5),
                in: RoundedRectangle(cornerRadius: 14, style: .continuous)
            )
            .opacity(configuration.isPressed ? 0.85 : 1)
    }
}

/// A simple error banner used across screens.
struct ErrorBanner: View {
    let message: String

    var body: some View {
        Text(message)
            .font(.subheadline)
            .foregroundStyle(.red)
            .frame(maxWidth: .infinity, alignment: .leading)
            .padding(12)
            .background(Color.red.opacity(0.08), in: RoundedRectangle(cornerRadius: 12, style: .continuous))
    }
}
