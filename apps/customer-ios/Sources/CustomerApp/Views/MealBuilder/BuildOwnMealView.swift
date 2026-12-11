import SwiftUI

/// Step 1 of Build Your Own Meal (Figma `222:1735` — `Build own Meal Screen`).
struct BuildOwnMealView: View {
    let restaurants: [Restaurant]
    @StateObject private var viewModel = MealBuilderViewModel()
    @Namespace private var tabNamespace

    var body: some View {
        VStack(spacing: 0) {
            LiveTrayPreviewView(selectedOptions: viewModel.selectedOptions)

            categoryTabBar

            ScrollView(showsIndicators: false) {
                LazyVStack(spacing: 0) {
                    ForEach(viewModel.optionsForActiveSlot) { option in
                        IngredientOptionRow(
                            option: option,
                            isSelected: viewModel.isSelected(option)
                        ) {
                            withAnimation(.spring(response: 0.28, dampingFraction: 0.82)) {
                                viewModel.toggle(option)
                            }
                        }

                        if option.id != viewModel.optionsForActiveSlot.last?.id {
                            Divider()
                                .padding(.horizontal, 21)
                        }
                    }
                }
                .padding(.top, 8)
                .padding(.bottom, 24)
            }
        }
        .background(Brand.surface)
        .navigationTitle("Build Your Own Meal")
        .navigationBarTitleDisplayMode(.inline)
        .safeAreaInset(edge: .bottom, spacing: 0) {
            continueBar
        }
    }

    // MARK: - Category Tab Bar

    private var categoryTabBar: some View {
        ScrollView(.horizontal, showsIndicators: false) {
            HStack(spacing: 20) {
                ForEach(MealBuilderSlot.allCases) { slot in
                    let isActive = viewModel.activeSlot == slot
                    let selectedCount = viewModel.selectedOptions(in: slot).count

                    Button {
                        withAnimation(.spring(response: 0.3, dampingFraction: 0.85)) {
                            viewModel.activeSlot = slot
                        }
                    } label: {
                        VStack(spacing: 6) {
                            HStack(spacing: 4) {
                                Text(slot.title)
                                    .font(.system(size: 15, weight: .bold))
                                    .foregroundStyle(isActive ? Brand.ink : Brand.inkMuted)

                                if selectedCount > 0 {
                                    Text("\(selectedCount)")
                                        .font(.system(size: 10, weight: .bold))
                                        .foregroundStyle(.white)
                                        .padding(.horizontal, 5)
                                        .padding(.vertical, 1)
                                        .background(Brand.green, in: Capsule())
                                }
                            }

                            ZStack {
                                Color.clear.frame(height: 3)
                                if isActive {
                                    Capsule()
                                        .fill(Brand.green)
                                        .frame(height: 3)
                                        .matchedGeometryEffect(id: "mealBuilderTabUnderline", in: tabNamespace)
                                }
                            }
                        }
                        .padding(.top, 12)
                    }
                    .buttonStyle(.plain)
                }
            }
            .padding(.horizontal, 21)
        }
        .background(Brand.surface)
        .overlay(alignment: .bottom) {
            Divider()
        }
    }

    // MARK: - Continue Bar

    private var continueBar: some View {
        VStack(spacing: 0) {
            NavigationLink {
                BuildOwnMealSummaryView(
                    viewModel: viewModel,
                    restaurants: restaurants
                )
            } label: {
                Text("Continue")
                    .font(.system(size: 18, weight: .medium))
                    .foregroundStyle(.white)
                    .frame(maxWidth: .infinity)
                    .frame(height: 50)
                    .background(
                        RoundedRectangle(cornerRadius: 8, style: .continuous)
                            .fill(viewModel.canContinue ? Brand.green : Color(hex: 0xB8C7BC))
                    )
            }
            .buttonStyle(PressableStyle())
            .disabled(!viewModel.canContinue)
            .padding(.horizontal, 24)
            .padding(.top, 10)
            .padding(.bottom, 12)
        }
        .background(Brand.surface.opacity(0.96))
    }
}

// MARK: - Ingredient Row (Figma 222:1735)

private struct IngredientOptionRow: View {
    let option: MealBuilderOption
    let isSelected: Bool
    let onTap: () -> Void

    var body: some View {
        Button(action: onTap) {
            HStack(spacing: 14) {
                ZStack {
                    Circle()
                        .fill(Brand.surface)
                        .frame(width: 68, height: 68)
                        .overlay(
                            Circle()
                                .stroke(Brand.orange, lineWidth: 2)
                        )
                        .shadow(color: Brand.orange.opacity(0.22), radius: 4, y: 1)

                    Image(option.assetName)
                        .resizable()
                        .scaledToFill()
                        .frame(width: 64, height: 64)
                        .clipShape(Circle())
                }
                .frame(width: 72, height: 72)

                VStack(alignment: .leading, spacing: 4) {
                    Text(option.name)
                        .font(.system(size: 13.5, weight: .semibold))
                        .foregroundStyle(Brand.ink)
                        .lineLimit(2)
                        .multilineTextAlignment(.leading)

                    Text(option.price.idrFormatted)
                        .font(.system(size: 12.5, weight: .regular))
                        .foregroundStyle(Brand.inkMuted)

                    HStack(spacing: 6) {
                        if let badge = option.badge {
                            Text(badge)
                                .font(.system(size: 10, weight: .semibold))
                                .foregroundStyle(.white)
                                .padding(.horizontal, 7)
                                .padding(.vertical, 3)
                                .background(
                                    RoundedRectangle(cornerRadius: 6, style: .continuous)
                                        .fill(Brand.orange)
                                        .shadow(color: .black.opacity(0.18), radius: 2, y: 1)
                                )
                        }

                        Text(option.nutrition.badgeText)
                            .font(.system(size: 10, weight: .semibold))
                            .foregroundStyle(.white)
                            .padding(.horizontal, 7)
                            .padding(.vertical, 3)
                            .background(
                                RoundedRectangle(cornerRadius: 6, style: .continuous)
                                    .fill(Brand.green)
                                    .shadow(color: .black.opacity(0.18), radius: 2, y: 1)
                            )
                    }
                    .padding(.top, 2)
                }

                Spacer(minLength: 8)

                ZStack {
                    if isSelected {
                        RoundedRectangle(cornerRadius: 5, style: .continuous)
                            .fill(Brand.orange)
                            .frame(width: 26, height: 26)
                        Image(systemName: "checkmark")
                            .font(.system(size: 13, weight: .bold))
                            .foregroundStyle(.white)
                    } else {
                        RoundedRectangle(cornerRadius: 5, style: .continuous)
                            .stroke(Color(hex: 0x4C4C4C), lineWidth: 2)
                            .frame(width: 26, height: 26)
                    }
                }
            }
            .padding(.horizontal, 21)
            .padding(.vertical, 12)
            .contentShape(Rectangle())
        }
        .buttonStyle(.plain)
    }
}

// MARK: - Completed Summary Screen (Figma 231:2241)

struct BuildOwnMealSummaryView: View {
    @ObservedObject var viewModel: MealBuilderViewModel
    let restaurants: [Restaurant]

    @EnvironmentObject private var cart: CartService
    @Environment(\.dismiss) private var dismiss
    @State private var pendingConflictItem: MenuItem?
    @State private var addedToastVisible = false

    private var targetRestaurantId: UUID {
        if let warteg = restaurants.first(where: { $0.name.localizedCaseInsensitiveContains("Warteg") }) {
            return warteg.id
        }
        return restaurants.first?.id ?? UUID()
    }

    var body: some View {
        VStack(spacing: 0) {
            LiveTrayPreviewView(selectedOptions: viewModel.selectedOptions)

            Text("Your Meal")
                .font(.system(size: 17, weight: .bold))
                .foregroundStyle(Brand.ink)
                .padding(.top, 14)
                .padding(.bottom, 12)

            ScrollView(showsIndicators: false) {
                VStack(spacing: 14) {
                    macroSummaryCard

                    VStack(spacing: 10) {
                        ForEach(viewModel.selectedOptions) { option in
                            HStack {
                                Text(option.name)
                                    .font(.system(size: 14, weight: .medium))
                                    .foregroundStyle(Brand.ink)
                                    .lineLimit(1)
                                Spacer(minLength: 10)
                                Text(option.price.idrFormatted)
                                    .font(.system(size: 14, weight: .bold))
                                    .foregroundStyle(Brand.green)
                            }
                            .padding(.horizontal, 16)
                            .padding(.vertical, 13)
                            .background(
                                RoundedRectangle(cornerRadius: 12, style: .continuous)
                                    .fill(Brand.surface)
                                    .shadow(color: .black.opacity(0.05), radius: 6, y: 2)
                            )
                        }

                        HStack {
                            Text("Bowl Total (\(viewModel.quantity)×)")
                                .font(.system(size: 14, weight: .bold))
                                .foregroundStyle(Brand.ink)
                            Spacer()
                            Text(viewModel.totalPrice.idrFormatted)
                                .font(.system(size: 15, weight: .bold))
                                .foregroundStyle(Brand.greenDeep)
                        }
                        .padding(.horizontal, 16)
                        .padding(.vertical, 10)
                    }
                }
                .padding(.horizontal, 18)
                .padding(.bottom, 20)
            }
            .background(Color(hex: 0xF7F7F5))
        }
        .background(Brand.surface)
        .navigationTitle("Build Your Own Meal")
        .navigationBarTitleDisplayMode(.inline)
        .safeAreaInset(edge: .bottom, spacing: 0) {
            bottomActionBar
        }
        .overlay(alignment: .top) {
            if addedToastVisible {
                HStack(spacing: 8) {
                    Image(systemName: "checkmark.circle.fill")
                        .foregroundStyle(.white)
                    Text("Added custom bowl to cart!")
                        .font(.system(size: 13, weight: .semibold))
                        .foregroundStyle(.white)
                }
                .padding(.horizontal, 16)
                .padding(.vertical, 10)
                .background(Brand.greenDeep, in: Capsule())
                .shadow(color: .black.opacity(0.18), radius: 8, y: 4)
                .padding(.top, 12)
                .transition(.move(edge: .top).combined(with: .opacity))
            }
        }
        .alert(
            "Start a new cart?",
            isPresented: Binding(
                get: { pendingConflictItem != nil },
                set: { if !$0 { pendingConflictItem = nil } }
            )
        ) {
            Button("Clear cart & add", role: .destructive) {
                if let item = pendingConflictItem {
                    cart.replaceCart(
                        with: item,
                        quantity: viewModel.quantity,
                        customOptionIds: viewModel.selectedOptions.map(\.id)
                    )
                    pendingConflictItem = nil
                    showAddedFeedback()
                }
            }
            Button("Cancel", role: .cancel) {
                pendingConflictItem = nil
            }
        } message: {
            Text("Your cart contains items from another restaurant. Adding this custom bowl will replace your current cart.")
        }
    }

    // MARK: - Macro Summary Card (Figma 231:2241)

    private var macroSummaryCard: some View {
        let nutrition = viewModel.totalNutrition
        return VStack(spacing: 14) {
            HStack(spacing: 0) {
                macroStat(value: "\(nutrition.calories)", label: "kcal", accent: Brand.ink)
                macroStat(value: nutrition.proteinText, label: "Protein", accent: Brand.green)
                macroStat(value: nutrition.carbsText, label: "Carbs", accent: Brand.ink)
                macroStat(value: nutrition.fatText, label: "Fat", accent: Brand.ink)
            }

            GeometryReader { proxy in
                let totalWidth = proxy.size.width
                let pWidth = totalWidth * CGFloat(nutrition.proteinPercent) / 100
                let cWidth = totalWidth * CGFloat(nutrition.carbsPercent) / 100
                let fWidth = max(0, totalWidth - pWidth - cWidth)

                HStack(spacing: 0) {
                    Rectangle().fill(Brand.green).frame(width: pWidth)
                    Rectangle().fill(Color(hex: 0xF5B301)).frame(width: cWidth)
                    Rectangle().fill(Color(hex: 0x4ED8A4)).frame(width: fWidth)
                }
                .clipShape(Capsule())
            }
            .frame(height: 8)

            HStack {
                Text("Protein \(nutrition.proteinPercent)%")
                Spacer()
                Text("Carbs \(nutrition.carbsPercent)%")
                Spacer()
                Text("Fat \(nutrition.fatPercent)%")
            }
            .font(.system(size: 11.5, weight: .medium))
            .foregroundStyle(Brand.inkMuted)
        }
        .padding(16)
        .background(
            RoundedRectangle(cornerRadius: 16, style: .continuous)
                .fill(Brand.surface)
                .shadow(color: .black.opacity(0.06), radius: 8, y: 3)
        )
    }

    private func macroStat(value: String, label: String, accent: Color) -> some View {
        VStack(spacing: 3) {
            Text(value)
                .font(.system(size: 17, weight: .bold))
                .foregroundStyle(accent)
            Text(label)
                .font(.system(size: 11.5, weight: .regular))
                .foregroundStyle(Brand.inkMuted)
        }
        .frame(maxWidth: .infinity)
    }

    // MARK: - Bottom Quantity + Add to Cart Bar (Figma 231:2241)

    private var bottomActionBar: some View {
        HStack(spacing: 14) {
            HStack(spacing: 14) {
                Button {
                    viewModel.decrementQuantity()
                } label: {
                    Image(systemName: "minus")
                        .font(.system(size: 16, weight: .bold))
                        .foregroundStyle(viewModel.quantity > 1 ? Brand.ink : Brand.inkSubtle)
                        .frame(width: 45, height: 45)
                        .background(Color(hex: 0xF0F0EE), in: RoundedRectangle(cornerRadius: 8, style: .continuous))
                }
                .buttonStyle(.plain)
                .disabled(viewModel.quantity <= 1)

                Text("\(viewModel.quantity)")
                    .font(.system(size: 22, weight: .semibold))
                    .foregroundStyle(Brand.ink)
                    .frame(minWidth: 22)

                Button {
                    viewModel.incrementQuantity()
                } label: {
                    Image(systemName: "plus")
                        .font(.system(size: 16, weight: .bold))
                        .foregroundStyle(Brand.ink)
                        .frame(width: 45, height: 45)
                        .background(Color(hex: 0xF0F0EE), in: RoundedRectangle(cornerRadius: 8, style: .continuous))
                }
                .buttonStyle(.plain)
            }

            Button {
                addBowlToCart()
            } label: {
                Text("Add to Cart")
                    .font(.system(size: 17, weight: .medium))
                    .foregroundStyle(.white)
                    .frame(maxWidth: .infinity)
                    .frame(height: 45)
                    .background(Brand.green, in: RoundedRectangle(cornerRadius: 8, style: .continuous))
            }
            .buttonStyle(PressableStyle())
        }
        .padding(.horizontal, 22)
        .padding(.top, 12)
        .padding(.bottom, 12)
        .background(Brand.surface)
        .overlay(alignment: .top) {
            Divider()
        }
    }

    private func addBowlToCart() {
        let item = viewModel.makeCartMenuItem(restaurantId: targetRestaurantId)
        let optionIds = viewModel.selectedOptions.map(\.id)
        switch cart.add(item, quantity: viewModel.quantity, customOptionIds: optionIds) {
        case .added:
            showAddedFeedback()
        case .requiresConfirmation:
            pendingConflictItem = item
        }
    }

    private func showAddedFeedback() {
        withAnimation(.spring(response: 0.3, dampingFraction: 0.8)) {
            addedToastVisible = true
        }
        Task {
            try? await Task.sleep(for: .seconds(1.2))
            withAnimation {
                addedToastVisible = false
            }
            dismiss()
        }
    }
}
