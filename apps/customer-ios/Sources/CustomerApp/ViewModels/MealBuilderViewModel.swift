import Foundation
import SwiftUI

/// Drives both Build Your Own Meal screens: category switching, per-slot
/// selection caps, live nutrition/macro totals, quantity stepper, and cart item
/// generation.
@MainActor
final class MealBuilderViewModel: ObservableObject {
    @Published var activeSlot: MealBuilderSlot = .base
    @Published private(set) var selectedIds: [String]
    @Published var quantity: Int = 1

    private let optionsById: [String: MealBuilderOption]

    init(initialSelectedIds: [String] = ["base-nasi-merah"]) {
        let lookup = Dictionary(uniqueKeysWithValues: MealBuilderCatalog.options.map { ($0.id, $0) })
        self.optionsById = lookup
        self.selectedIds = initialSelectedIds.filter { lookup[$0] != nil }
    }

    var optionsForActiveSlot: [MealBuilderOption] {
        MealBuilderCatalog.options(for: activeSlot)
    }

    /// Selected options ordered by slot progression (Base → Protein → Veggies → Sides → Dressing).
    var selectedOptions: [MealBuilderOption] {
        MealBuilderSlot.allCases.flatMap { selectedOptions(in: $0) }
    }

    func selectedOptions(in slot: MealBuilderSlot) -> [MealBuilderOption] {
        selectedIds.compactMap { id in
            guard let option = optionsById[id], option.slot == slot else { return nil }
            return option
        }
    }

    func isSelected(_ option: MealBuilderOption) -> Bool {
        selectedIds.contains(option.id)
    }

    func toggle(_ option: MealBuilderOption) {
        if let idx = selectedIds.firstIndex(of: option.id) {
            selectedIds.remove(at: idx)
            return
        }

        let currentInSlot = selectedOptions(in: option.slot)
        let cap = option.slot.maxSelection
        if currentInSlot.count >= cap, let oldest = currentInSlot.first,
           let removeIdx = selectedIds.firstIndex(of: oldest.id) {
            selectedIds.remove(at: removeIdx)
        }
        selectedIds.append(option.id)
    }

    var totalNutrition: MealNutrition {
        selectedOptions.reduce(.zero) { $0 + $1.nutrition }
    }

    var unitPrice: Decimal {
        selectedOptions.reduce(.zero) { $0 + $1.price }
    }

    var totalPrice: Decimal {
        unitPrice * Decimal(quantity)
    }

    var canContinue: Bool {
        !selectedOptions.isEmpty
    }

    func incrementQuantity() {
        quantity += 1
    }

    func decrementQuantity() {
        if quantity > 1 {
            quantity -= 1
        }
    }

    /// Converts the composed bowl into a `MenuItem` suitable for `CartService`.
    func makeCartMenuItem(restaurantId: UUID) -> MenuItem {
        let ingredients = selectedOptions.map(\.name).joined(separator: " · ")
        let now = Date()
        return MenuItem(
            id: UUID(),
            restaurantId: restaurantId,
            name: "Custom Healthy Bowl",
            description: ingredients,
            price: unitPrice,
            imageUrl: StockFoodImages.stockURL(title: "Tempeh Buddha Bowl").absoluteString,
            isAvailable: true,
            createdAt: now,
            updatedAt: now
        )
    }
}
