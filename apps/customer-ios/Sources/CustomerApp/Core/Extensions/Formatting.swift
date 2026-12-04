import Foundation

extension Decimal {
    /// Formats a monetary value as Indonesian Rupiah, e.g. `Rp 25.000`.
    var idrFormatted: String {
        let number = NSDecimalNumber(decimal: self)
        let formatter = NumberFormatter()
        formatter.numberStyle = .decimal
        formatter.groupingSeparator = "."
        formatter.decimalSeparator = ","
        formatter.maximumFractionDigits = 0
        let amount = formatter.string(from: number) ?? "\(self)"
        return "Rp \(amount)"
    }
}

extension Date {
    /// Short display format for order cards, e.g. `27 Nov 2026`.
    var shortFormatted: String {
        let formatter = DateFormatter()
        formatter.dateFormat = "d MMM yyyy"
        return formatter.string(from: self)
    }

    /// Includes time for status history entries.
    var mediumFormatted: String {
        let formatter = DateFormatter()
        formatter.dateFormat = "d MMM yyyy, HH:mm"
        return formatter.string(from: self)
    }
}
