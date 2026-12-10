import SwiftUI

/// Curated, verified stock food photography mapped to Healthtake restaurants
/// and menu items, plus keyword-based fallbacks so blank or relative image URLs
/// always display an appropriate dish photo.
enum StockFoodImages {
    static let defaultMealURL = URL(string: "https://images.unsplash.com/photo-1540189549336-e6e99c3679fe?auto=format&fit=crop&w=800&q=80")!

    private static let exactMatches: [String: String] = [
        // Restaurants
        "warteg sehat umn": "https://images.unsplash.com/photo-1603133872878-684f208fb84b?auto=format&fit=crop&w=800&q=80",
        "grillfit ayam bakar": "https://images.unsplash.com/photo-1532550907401-a500c9a57435?auto=format&fit=crop&w=800&q=80",
        "green spoon salad bar": "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=800&q=80",
        // Warteg Sehat UMN menu
        "nasi + ayam bakar + sayur asem": "https://images.unsplash.com/photo-1598515214211-89d3c73ae83b?auto=format&fit=crop&w=800&q=80",
        "nasi + telur balado + capcay": "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=800&q=80",
        "nasi + tempe panggang + tumis kangkung": "https://images.unsplash.com/photo-1564834724105-918b73d1b9e0?auto=format&fit=crop&w=800&q=80",
        "sop ayam kampung + nasi merah": "https://images.unsplash.com/photo-1547592166-23ac45744acd?auto=format&fit=crop&w=800&q=80",
        "es jeruk tanpa gula tambahan": "https://images.unsplash.com/photo-1600271886742-f049cd451bba?auto=format&fit=crop&w=800&q=80",
        // GrillFit Ayam Bakar menu
        "ayam bakar madu rice bowl": "https://images.unsplash.com/photo-1604908176997-125f25cc6f3d?auto=format&fit=crop&w=800&q=80",
        "dori kukus rice bowl": "https://images.unsplash.com/photo-1580476262798-bddd9f4b7369?auto=format&fit=crop&w=800&q=80",
        "kembung bakar rice bowl": "https://images.unsplash.com/photo-1519708227418-c8fd9a32b7a2?auto=format&fit=crop&w=800&q=80",
        "tahu pepes rice bowl": "https://images.unsplash.com/photo-1546069901-d5bfd2cbfb1f?auto=format&fit=crop&w=800&q=80",
        // Green Spoon Salad Bar menu
        "grilled chicken caesar salad": "https://images.unsplash.com/photo-1550304943-4f24f54ddde9?auto=format&fit=crop&w=800&q=80",
        "tempeh buddha bowl": "https://images.unsplash.com/photo-1543339308-43e59d6b73a6?auto=format&fit=crop&w=800&q=80",
        "fresh fruit cup": "https://images.unsplash.com/photo-1490474418585-ba9bad8fd0ea?auto=format&fit=crop&w=800&q=80",
        "cold-pressed melon mint juice": "https://images.unsplash.com/photo-1610970881699-44a5587cabec?auto=format&fit=crop&w=800&q=80",
    ]

    private static let keywordFallbacks: [(keywords: [String], url: String)] = [
        (["caesar"], "https://images.unsplash.com/photo-1550304943-4f24f54ddde9?auto=format&fit=crop&w=800&q=80"),
        (["buddha"], "https://images.unsplash.com/photo-1543339308-43e59d6b73a6?auto=format&fit=crop&w=800&q=80"),
        (["melon", "mint", "green juice", "smoothie"], "https://images.unsplash.com/photo-1610970881699-44a5587cabec?auto=format&fit=crop&w=800&q=80"),
        (["jeruk", "orange", "citrus"], "https://images.unsplash.com/photo-1600271886742-f049cd451bba?auto=format&fit=crop&w=800&q=80"),
        (["fruit", "buah", "berry"], "https://images.unsplash.com/photo-1490474418585-ba9bad8fd0ea?auto=format&fit=crop&w=800&q=80"),
        (["dori", "steamed fish"], "https://images.unsplash.com/photo-1580476262798-bddd9f4b7369?auto=format&fit=crop&w=800&q=80"),
        (["kembung", "mackerel", "ikan", "fish", "salmon"], "https://images.unsplash.com/photo-1519708227418-c8fd9a32b7a2?auto=format&fit=crop&w=800&q=80"),
        (["tahu", "pepes", "tofu"], "https://images.unsplash.com/photo-1546069901-d5bfd2cbfb1f?auto=format&fit=crop&w=800&q=80"),
        (["tempe", "tempeh", "kangkung"], "https://images.unsplash.com/photo-1564834724105-918b73d1b9e0?auto=format&fit=crop&w=800&q=80"),
        (["telur", "balado", "egg", "capcay"], "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=800&q=80"),
        (["sop", "soto", "soup", "sayur asem"], "https://images.unsplash.com/photo-1547592166-23ac45744acd?auto=format&fit=crop&w=800&q=80"),
        (["salad", "greens", "spoon"], "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=800&q=80"),
        (["madu", "rice bowl"], "https://images.unsplash.com/photo-1604908176997-125f25cc6f3d?auto=format&fit=crop&w=800&q=80"),
        (["ayam bakar", "grill", "chicken"], "https://images.unsplash.com/photo-1598515214211-89d3c73ae83b?auto=format&fit=crop&w=800&q=80"),
        (["warteg", "nasi", "rice"], "https://images.unsplash.com/photo-1603133872878-684f208fb84b?auto=format&fit=crop&w=800&q=80"),
    ]

    private static let supplementalPool: [String] = [
        "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=800&q=80",
        "https://images.unsplash.com/photo-1604908176997-125f25cc6f3d?auto=format&fit=crop&w=800&q=80",
        "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=800&q=80",
        "https://images.unsplash.com/photo-1598515214211-89d3c73ae83b?auto=format&fit=crop&w=800&q=80",
        "https://images.unsplash.com/photo-1543339308-43e59d6b73a6?auto=format&fit=crop&w=800&q=80",
    ]

    /// Validates that a raw string is a real `http`/`https` URL (ignoring `nil`,
    /// empty strings, and legacy relative paths such as `"/images/foo.jpg"`).
    static func usableRemoteURL(_ raw: String?) -> URL? {
        guard let trimmed = raw?.trimmingCharacters(in: .whitespacesAndNewlines),
              !trimmed.isEmpty,
              let url = URL(string: trimmed),
              let scheme = url.scheme?.lowercased(),
              (scheme == "http" || scheme == "https"),
              let host = url.host,
              !host.isEmpty
        else {
            return nil
        }
        return url
    }

    /// Resolves `explicit` if it is a valid remote HTTP(S) URL; otherwise picks
    /// the best-fitting stock food photo based on `title` and `subtitle`.
    static func url(explicit: String?, title: String, subtitle: String = "") -> URL {
        if let valid = usableRemoteURL(explicit) {
            return valid
        }
        return stockURL(title: title, subtitle: subtitle)
    }

    static func stockURL(title: String, subtitle: String = "") -> URL {
        let normalizedTitle = title.trimmingCharacters(in: .whitespacesAndNewlines).lowercased()
        if let exact = exactMatches[normalizedTitle], let url = URL(string: exact) {
            return url
        }

        let haystack = "\(normalizedTitle) \(subtitle.lowercased())"
        for entry in keywordFallbacks {
            if entry.keywords.contains(where: { haystack.contains($0) }),
               let url = URL(string: entry.url) {
                return url
            }
        }

        return defaultMealURL
    }

    /// Builds a `count`-photo preview gallery for a restaurant row in Browse,
    /// preferring distinct photos from its menu items and padding with the
    /// restaurant cover and supplemental stock food photos when needed.
    static func galleryURLs(
        for restaurant: Restaurant,
        menuItems: [MenuItem],
        count: Int = 3
    ) -> [URL] {
        var result: [URL] = []
        for item in menuItems where item.restaurantId == restaurant.id {
            let url = item.resolvedImageURL
            if !result.contains(url) {
                result.append(url)
            }
            if result.count == count {
                return result
            }
        }

        let cover = restaurant.resolvedImageURL
        if !result.contains(cover) {
            result.append(cover)
        }

        for raw in supplementalPool {
            if result.count >= count { break }
            if let url = URL(string: raw), !result.contains(url) {
                result.append(url)
            }
        }

        while result.count < count {
            result.append(defaultMealURL)
        }
        return Array(result.prefix(count))
    }
}

/// Reusable remote image view with automatic stock-photo fallback so food and
/// restaurant thumbnails never stay blank.
struct RemoteFoodImage: View {
    let url: URL?
    var fallbackTitle: String = ""
    var cornerRadius: CGFloat = 16

    var body: some View {
        let fallbackURL = StockFoodImages.stockURL(title: fallbackTitle)
        let primaryURL = url ?? fallbackURL

        GeometryReader { proxy in
            AsyncImage(url: primaryURL) { phase in
                switch phase {
                case .success(let image):
                    image
                        .resizable()
                        .scaledToFill()
                        .frame(width: proxy.size.width, height: proxy.size.height)
                case .failure:
                    if primaryURL != fallbackURL {
                        AsyncImage(url: fallbackURL) { retryPhase in
                            if case .success(let retryImage) = retryPhase {
                                retryImage
                                    .resizable()
                                    .scaledToFill()
                                    .frame(width: proxy.size.width, height: proxy.size.height)
                            } else {
                                placeholder
                            }
                        }
                    } else {
                        placeholder
                    }
                case .empty:
                    ZStack {
                        Rectangle()
                            .fill(Color(red: 0.96, green: 0.96, blue: 0.94))
                        ProgressView()
                    }
                @unknown default:
                    placeholder
                }
            }
            .frame(width: proxy.size.width, height: proxy.size.height)
            .clipped()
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
