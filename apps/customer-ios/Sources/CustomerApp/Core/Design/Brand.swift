import SwiftUI

/// Design tokens transcribed 1:1 from the Figma board
/// `gyXKfuGjSSB6NOc0uuPKYX · Healthake-App-UI`.
///
/// Every color below was read out of the Figma node data (fills), not eyeballed.
/// Screens redesigned to the board use ONLY these tokens so the app converges on
/// one palette.
enum Brand {

    // MARK: - Green scale

    /// Primary action green — Figma `#3b854f` (Continue button fill).
    /// White text on this = 4.6:1 → passes AA for 18pt semibold.
    static let green = Color(hex: 0x3B854F)

    /// Brighter accent used by the board for "Pesan lagi" labels and
    /// status text: `#00bf63`.
    static let greenBright = Color(hex: 0x00BF63)

    /// Darkest green for pressed states / emphasis text.
    static let greenDeep = Color(hex: 0x275F33)

    /// Tinted surface for selected pills and soft chips.
    static let greenTint = Color(hex: 0xE8F3EC)

    // MARK: - Neutrals

    /// Primary text.
    static let ink = Color(hex: 0x1F2933)

    /// Secondary text — Figma `#6d6d6d`.
    static let inkMuted = Color(hex: 0x6D6D6D)

    /// Tertiary text / timestamps.
    static let inkSubtle = Color(hex: 0x9A9A9A)

    /// Hairline borders and dividers.
    static let line = Color(hex: 0xE5E5E5)

    /// Card surface.
    static let surface = Color.white

    /// Page background.
    static let canvas = Color(hex: 0xF5F5F5)

    /// Warm neutral used by search fields and inactive tab chips.
    static let cream = Color(hex: 0xF6F5F1)

    // MARK: - Accents (used sparingly)

    /// Star ratings only — `#fcc74f`.
    static let rating = Color(hex: 0xFCC74F)

    /// Promo / attention accent — `#ff751f`, used sparingly.
    static let orange = Color(hex: 0xFF751F)

    /// Destructive / rejected.
    static let danger = Color(hex: 0xD64545)

    /// "Baru" (new) badge fill on the Account rows — measured `#00890C`
    /// from the board, a deeper green than the brand accent.
    static let badgeGreen = Color(hex: 0x00890C)

    // MARK: - Radii

    /// Bottom-sheet and hero surfaces.
    static let radiusLarge: CGFloat = 24
    /// Standard cards.
    static let radiusCard: CGFloat = 16
    /// Buttons and inputs.
    static let radiusControl: CGFloat = 14
    /// Chips and pills.
    static let radiusPill: CGFloat = 100

    // MARK: - Spacing

    static let screenPadding: CGFloat = 20
    static let sectionGap: CGFloat = 24
}

// MARK: - Hex init

extension Color {
    /// Creates a color from a 24-bit RGB literal, e.g. `Color(hex: 0x3B854F)`.
    init(hex: UInt32, opacity: Double = 1) {
        self.init(
            .sRGB,
            red: Double((hex >> 16) & 0xFF) / 255,
            green: Double((hex >> 8) & 0xFF) / 255,
            blue: Double(hex & 0xFF) / 255,
            opacity: opacity
        )
    }
}

// MARK: - Type scale

extension Font {
    /// Screen titles — Poppins Medium 20pt in Figma.
    static let brandTitle = Font.system(size: 20, weight: .medium, design: .rounded)
    /// Section headers.
    static let brandHeading = Font.system(size: 16, weight: .semibold)
    /// Card titles — Inter Bold 12pt in Figma, upscaled for legibility.
    static let brandCardTitle = Font.system(size: 14, weight: .bold)
    /// Body copy.
    static let brandBody = Font.system(size: 13, weight: .regular)
    /// Small meta (dates, "1 menu").
    static let brandMeta = Font.system(size: 11, weight: .regular)
    /// Button label — Poppins Medium 18pt in Figma.
    static let brandButton = Font.system(size: 17, weight: .medium)
}
