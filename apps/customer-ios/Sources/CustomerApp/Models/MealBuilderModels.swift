import Foundation

/// Categories along the Build Your Own Meal tab bar (Figma `222:1735`).
enum MealBuilderSlot: String, CaseIterable, Identifiable, Hashable, Sendable {
    case base
    case protein
    case veggie
    case side
    case dressing

    var id: String { rawValue }

    var title: String {
        switch self {
        case .base: return "Base"
        case .protein: return "Protein"
        case .veggie: return "Vegetables"
        case .side: return "Sides"
        case .dressing: return "Dressing"
        }
    }

    var maxSelection: Int {
        switch self {
        case .base: return 1
        case .protein: return 2
        case .veggie: return 3
        case .side: return 2
        case .dressing: return 1
        }
    }

    var ruleSummary: String {
        switch self {
        case .base: return "Pick 1 base"
        case .protein: return "Pick up to 2 proteins"
        case .veggie: return "Pick up to 3 vegetables"
        case .side: return "Optional · up to 2 sides"
        case .dressing: return "Optional · pick 1 dressing"
        }
    }
}

/// Nutritional breakdown for a single ingredient or a composed custom bowl.
struct MealNutrition: Equatable, Hashable, Sendable {
    let calories: Int
    let proteinGrams: Double
    let carbsGrams: Double
    let fatGrams: Double

    static let zero = MealNutrition(calories: 0, proteinGrams: 0, carbsGrams: 0, fatGrams: 0)

    static func + (lhs: MealNutrition, rhs: MealNutrition) -> MealNutrition {
        MealNutrition(
            calories: lhs.calories + rhs.calories,
            proteinGrams: (lhs.proteinGrams + rhs.proteinGrams).roundedToTenth,
            carbsGrams: (lhs.carbsGrams + rhs.carbsGrams).roundedToTenth,
            fatGrams: (lhs.fatGrams + rhs.fatGrams).roundedToTenth
        )
    }

    /// Compact badge text shown on ingredient rows, e.g. `"165 kcal · 4g P"`.
    var badgeText: String {
        "\(calories) kcal · \(Self.formatGrams(proteinGrams))g P"
    }

    var proteinText: String { "\(Self.formatGrams(proteinGrams))g" }
    var carbsText: String { "\(Self.formatGrams(carbsGrams))g" }
    var fatText: String { "\(Self.formatGrams(fatGrams))g" }

    var proteinPercent: Int {
        let total = proteinGrams + carbsGrams + fatGrams
        guard total > 0 else { return 0 }
        return Int((proteinGrams / total * 100).rounded())
    }

    var carbsPercent: Int {
        let total = proteinGrams + carbsGrams + fatGrams
        guard total > 0 else { return 0 }
        return Int((carbsGrams / total * 100).rounded())
    }

    var fatPercent: Int {
        let total = proteinGrams + carbsGrams + fatGrams
        guard total > 0 else { return 0 }
        return max(0, 100 - proteinPercent - carbsPercent)
    }

    static func formatGrams(_ value: Double) -> String {
        let rounded = value.roundedToTenth
        if rounded.truncatingRemainder(dividingBy: 1) == 0 {
            return "\(Int(rounded))"
        }
        return String(format: "%.1f", rounded)
    }
}

private extension Double {
    var roundedToTenth: Double {
        (self * 10).rounded() / 10
    }
}

/// One selectable ingredient inside Build Your Own Meal.
struct MealBuilderOption: Identifiable, Equatable, Hashable, Sendable {
    let id: String
    let slot: MealBuilderSlot
    let name: String
    let subtitle: String
    let price: Decimal
    let assetName: String
    let nutrition: MealNutrition
    let badge: String?

    var isSoupSide: Bool {
        id == "side-sayur-asem" || id == "side-sop-bening"
    }
}

/// Complete ingredient catalog matching the Healthtake Figma board and tray cutouts.
enum MealBuilderCatalog {
    static let options: [MealBuilderOption] = [
        // 1. Base
        MealBuilderOption(
            id: "base-nasi-merah",
            slot: .base,
            name: "Nasi Merah Pulen",
            subtitle: "High-fiber Indonesian steamed red rice",
            price: 6000,
            assetName: "base-nasi-merah",
            nutrition: MealNutrition(calories: 165, proteinGrams: 4, carbsGrams: 35, fatGrams: 1),
            badge: "Student Favorite"
        ),
        MealBuilderOption(
            id: "base-nasi-cokelat",
            slot: .base,
            name: "Nasi Cokelat Organik",
            subtitle: "Slow-digesting whole-grain brown rice",
            price: 6500,
            assetName: "base-nasi-cokelat",
            nutrition: MealNutrition(calories: 170, proteinGrams: 4, carbsGrams: 36, fatGrams: 1.5),
            badge: nil
        ),
        MealBuilderOption(
            id: "base-quinoa-mix",
            slot: .base,
            name: "Half Nasi Merah + Quinoa",
            subtitle: "Extra plant amino acids & lower glycemic load",
            price: 9500,
            assetName: "base-quinoa-mix",
            nutrition: MealNutrition(calories: 155, proteinGrams: 6, carbsGrams: 29, fatGrams: 2),
            badge: "Higher Protein"
        ),
        MealBuilderOption(
            id: "base-shirataki",
            slot: .base,
            name: "Nasi Shirataki Rendah Kalori",
            subtitle: "Konjac fiber rice for ultra-light cutting meals",
            price: 11000,
            assetName: "base-shirataki",
            nutrition: MealNutrition(calories: 35, proteinGrams: 0, carbsGrams: 8, fatGrams: 0),
            badge: "35 kcal"
        ),
        MealBuilderOption(
            id: "base-kentang",
            slot: .base,
            name: "Kentang Panggang Rempah",
            subtitle: "Herb-roasted baby potatoes with zero deep frying",
            price: 7500,
            assetName: "base-kentang",
            nutrition: MealNutrition(calories: 145, proteinGrams: 3.5, carbsGrams: 31, fatGrams: 1),
            badge: nil
        ),

        // 2. Protein
        MealBuilderOption(
            id: "prot-ayam-suwir",
            slot: .protein,
            name: "Ayam Suwir Kemangi",
            subtitle: "Shredded skinless chicken breast with lemon basil",
            price: 11000,
            assetName: "prot-ayam-suwir",
            nutrition: MealNutrition(calories: 145, proteinGrams: 26, carbsGrams: 2, fatGrams: 3),
            badge: "26g Protein"
        ),
        MealBuilderOption(
            id: "prot-ayam-bakar",
            slot: .protein,
            name: "Dada Ayam Bakar Madu Limau",
            subtitle: "Charcoal-grilled chicken breast, honey & calamansi",
            price: 14000,
            assetName: "prot-ayam-bakar",
            nutrition: MealNutrition(calories: 165, proteinGrams: 29, carbsGrams: 4, fatGrams: 3.5),
            badge: "Best Seller"
        ),
        MealBuilderOption(
            id: "prot-kembung",
            slot: .protein,
            name: "Ikan Kembung Panggang Kunyit",
            subtitle: "Turmeric-baked mackerel rich in Omega-3",
            price: 13500,
            assetName: "prot-kembung",
            nutrition: MealNutrition(calories: 175, proteinGrams: 22, carbsGrams: 1, fatGrams: 9),
            badge: "Omega-3"
        ),
        MealBuilderOption(
            id: "prot-dori-kukus",
            slot: .protein,
            name: "Ikan Dori Kukus Jahe",
            subtitle: "Steamed white dory fillet with ginger & scallions",
            price: 14500,
            assetName: "prot-dori-kukus",
            nutrition: MealNutrition(calories: 140, proteinGrams: 23, carbsGrams: 1, fatGrams: 4.5),
            badge: nil
        ),
        MealBuilderOption(
            id: "prot-telur-balado",
            slot: .protein,
            name: "Telur Rebus Balado Minim Minyak (2 pcs)",
            subtitle: "2 boiled eggs lightly coated in fresh tomato chili",
            price: 8000,
            assetName: "prot-telur-balado",
            nutrition: MealNutrition(calories: 155, proteinGrams: 13, carbsGrams: 3, fatGrams: 10),
            badge: "Budget Pick"
        ),
        MealBuilderOption(
            id: "prot-pepes-tahu",
            slot: .protein,
            name: "Pepes Tahu Jamur Kemangi",
            subtitle: "Banana-leaf steamed organic tofu & oyster mushroom",
            price: 8500,
            assetName: "prot-pepes-tahu",
            nutrition: MealNutrition(calories: 120, proteinGrams: 12, carbsGrams: 7, fatGrams: 5),
            badge: "Plant-Based"
        ),

        // 3. Vegetables
        MealBuilderOption(
            id: "veg-buncis",
            slot: .veggie,
            name: "Tumis Buncis Bawang Putih",
            subtitle: "Crisp French green beans sautéed with garlic",
            price: 5000,
            assetName: "veg-buncis",
            nutrition: MealNutrition(calories: 55, proteinGrams: 2.5, carbsGrams: 8, fatGrams: 1.5),
            badge: nil
        ),
        MealBuilderOption(
            id: "veg-kangkung",
            slot: .veggie,
            name: "Oseng Kangkung Segar",
            subtitle: "Quick-seared water spinach in light olive oil",
            price: 4500,
            assetName: "veg-kangkung",
            nutrition: MealNutrition(calories: 50, proteinGrams: 3, carbsGrams: 6, fatGrams: 1.5),
            badge: nil
        ),
        MealBuilderOption(
            id: "veg-capcay",
            slot: .veggie,
            name: "Capcay Rebus Kuah Bening",
            subtitle: "Carrots, cauliflower, bok choy & mushroom broth",
            price: 6500,
            assetName: "veg-capcay",
            nutrition: MealNutrition(calories: 70, proteinGrams: 4, carbsGrams: 11, fatGrams: 1),
            badge: "High Fiber"
        ),
        MealBuilderOption(
            id: "veg-urap",
            slot: .veggie,
            name: "Urap Sayur Kelapa Sangrai",
            subtitle: "Steamed greens tossed in aromatic toasted coconut",
            price: 5500,
            assetName: "veg-urap",
            nutrition: MealNutrition(calories: 85, proteinGrams: 3.5, carbsGrams: 9, fatGrams: 4),
            badge: nil
        ),
        MealBuilderOption(
            id: "veg-brokoli",
            slot: .veggie,
            name: "Brokoli & Wortel Kukus",
            subtitle: "Pure steamed broccoli florets and sweet carrots",
            price: 6000,
            assetName: "veg-brokoli",
            nutrition: MealNutrition(calories: 45, proteinGrams: 3.5, carbsGrams: 8, fatGrams: 0.5),
            badge: nil
        ),

        // 4. Sides
        MealBuilderOption(
            id: "side-tempe-panggang",
            slot: .side,
            name: "Tempe Panggang Ketumbar",
            subtitle: "Oven-baked coriander tempeh (2 slices, zero frying)",
            price: 4000,
            assetName: "side-tempe-panggang",
            nutrition: MealNutrition(calories: 110, proteinGrams: 10, carbsGrams: 7, fatGrams: 4.5),
            badge: "+10g Protein"
        ),
        MealBuilderOption(
            id: "side-tahu-kukus",
            slot: .side,
            name: "Tahu Kukus Saus Wijen",
            subtitle: "Silky steamed tofu drizzled with toasted sesame",
            price: 4500,
            assetName: "side-tahu-kukus",
            nutrition: MealNutrition(calories: 90, proteinGrams: 8, carbsGrams: 4, fatGrams: 4.5),
            badge: nil
        ),
        MealBuilderOption(
            id: "side-sayur-asem",
            slot: .side,
            name: "Kuah Sayur Asem Segar",
            subtitle: "Warm tamarind soup with corn, chayote & melinjo",
            price: 5000,
            assetName: "side-sayur-asem",
            nutrition: MealNutrition(calories: 55, proteinGrams: 2, carbsGrams: 11, fatGrams: 0.5),
            badge: nil
        ),
        MealBuilderOption(
            id: "side-sop-bening",
            slot: .side,
            name: "Sop Bening Wortel & Buncis",
            subtitle: "Clear zero-MSG vegetable soup for light digestion",
            price: 5000,
            assetName: "side-sop-bening",
            nutrition: MealNutrition(calories: 45, proteinGrams: 2, carbsGrams: 9, fatGrams: 0.5),
            badge: nil
        ),

        // 5. Dressing / Sambal
        MealBuilderOption(
            id: "sambal-tomat",
            slot: .dressing,
            name: "Sambal Tomat Segar",
            subtitle: "Fresh crushed tomato, chili & lime juice",
            price: 2000,
            assetName: "sambal-tomat",
            nutrition: MealNutrition(calories: 20, proteinGrams: 0.5, carbsGrams: 4, fatGrams: 0.5),
            badge: nil
        ),
        MealBuilderOption(
            id: "sambal-matah",
            slot: .dressing,
            name: "Sambal Matah Jeruk Nipis",
            subtitle: "Balinese raw shallot, lemongrass & lime relish",
            price: 2500,
            assetName: "sambal-matah",
            nutrition: MealNutrition(calories: 35, proteinGrams: 0.5, carbsGrams: 4, fatGrams: 2),
            badge: nil
        ),
        MealBuilderOption(
            id: "sambal-kacang",
            slot: .dressing,
            name: "Saus Kacang Sangrai Ringan",
            subtitle: "Roasted peanut dressing with zero refined sugar",
            price: 3000,
            assetName: "sambal-kacang",
            nutrition: MealNutrition(calories: 60, proteinGrams: 2.5, carbsGrams: 4, fatGrams: 4),
            badge: nil
        ),
    ]

    static func options(for slot: MealBuilderSlot) -> [MealBuilderOption] {
        options.filter { $0.slot == slot }
    }
}
