import SwiftUI

/// Interactive layered tray stage matching the Figma `LIVE TRAY PREVIEW`
/// header on `222:1735` and `231:2241`.
struct LiveTrayPreviewView: View {
    let selectedOptions: [MealBuilderOption]

    private var base: MealBuilderOption? {
        selectedOptions.first { $0.slot == .base }
    }

    private var proteins: [MealBuilderOption] {
        selectedOptions.filter { $0.slot == .protein }
    }

    private var veggies: [MealBuilderOption] {
        selectedOptions.filter { $0.slot == .veggie }
    }

    private var solidSides: [MealBuilderOption] {
        selectedOptions.filter { $0.slot == .side && !$0.isSoupSide }
    }

    private var soupSides: [MealBuilderOption] {
        selectedOptions.filter { $0.slot == .side && $0.isSoupSide }
    }

    private var dressing: MealBuilderOption? {
        selectedOptions.first { $0.slot == .dressing }
    }

    var body: some View {
        VStack(spacing: 8) {
            HStack {
                Text("LIVE TRAY PREVIEW")
                    .font(.system(size: 11, weight: .bold))
                    .tracking(0.5)
                    .foregroundStyle(Brand.greenDeep)
                Spacer()
                Text("\(selectedOptions.count) item\(selectedOptions.count == 1 ? "" : "s") plated")
                    .font(.system(size: 11, weight: .medium))
                    .foregroundStyle(Brand.inkMuted)
            }
            .padding(.horizontal, 20)

            GeometryReader { proxy in
                let w = proxy.size.width
                let h = proxy.size.height

                ZStack {
                    RoundedRectangle(cornerRadius: 14, style: .continuous)
                        .fill(Color(hex: 0xEFECE2))
                        .overlay(
                            RoundedRectangle(cornerRadius: 14, style: .continuous)
                                .stroke(Color(hex: 0xDDD6C7), lineWidth: 1.5)
                        )

                    // 1. Left — Sambal / Dressing slot
                    sambalSlot(size: min(w * 0.17, h * 0.34))
                        .position(x: w * 0.12, y: h * 0.5)

                    // 2. Center — Main Ceramic Plate (Veggies · Base · Protein)
                    mainPlate(size: min(w * 0.48, h * 0.86))
                        .position(x: w * 0.48, y: h * 0.5)

                    // 3. Right — Side Plate / Soup Bowl slot
                    sideSlot(trayWidth: w, trayHeight: h)
                }
            }
            .frame(height: 172)
            .padding(.horizontal, 18)
        }
        .padding(.top, 10)
        .padding(.bottom, 14)
        .frame(maxWidth: .infinity)
        .background(Color(hex: 0xF5F5F3))
        .animation(.spring(response: 0.32, dampingFraction: 0.8), value: selectedOptions.map(\.id))
    }

    // MARK: - Sambal / Dressing

    @ViewBuilder
    private func sambalSlot(size: CGFloat) -> some View {
        if let dressing {
            Image(dressing.assetName)
                .resizable()
                .scaledToFit()
                .frame(width: size, height: size)
                .shadow(color: .black.opacity(0.14), radius: 3, y: 2)
                .transition(.scale.combined(with: .opacity))
        } else {
            ZStack {
                Circle()
                    .fill(Color(hex: 0xFAF8F4).opacity(0.75))
                Circle()
                    .stroke(Color(hex: 0xC7BFB0), style: StrokeStyle(lineWidth: 1, dash: [3, 3]))
                Text("Sambal")
                    .font(.system(size: 10, weight: .semibold))
                    .foregroundStyle(Color(hex: 0x9C9588))
            }
            .frame(width: size, height: size)
        }
    }

    // MARK: - Main Plate

    private func mainPlate(size: CGFloat) -> some View {
        ZStack {
            Image("plate-main")
                .resizable()
                .scaledToFit()
                .frame(width: size, height: size)

            // Veggies — left side of the plate
            if veggies.isEmpty {
                Text("Veggies")
                    .font(.system(size: 10, weight: .semibold))
                    .foregroundStyle(Color(hex: 0xB3AC9F))
                    .offset(x: -size * 0.24)
            } else {
                ForEach(Array(veggies.enumerated()), id: \.element.id) { idx, veg in
                    let vegOffset = veggieOffset(index: idx, total: veggies.count, plateSize: size)
                    Image(veg.assetName)
                        .resizable()
                        .scaledToFit()
                        .frame(width: size * 0.34, height: size * 0.34)
                        .shadow(color: .black.opacity(0.14), radius: 3, y: 2)
                        .offset(x: vegOffset.width, y: vegOffset.height)
                        .transition(.scale.combined(with: .opacity))
                }
            }

            // Base — center of the plate
            if let base {
                Image(base.assetName)
                    .resizable()
                    .scaledToFit()
                    .frame(width: size * 0.38, height: size * 0.38)
                    .shadow(color: .black.opacity(0.18), radius: 4, y: 2)
                    .zIndex(10)
                    .transition(.scale.combined(with: .opacity))
            } else {
                ZStack {
                    Circle()
                        .stroke(Color(hex: 0xC7BFB0), style: StrokeStyle(lineWidth: 1, dash: [3, 3]))
                    Text("Base")
                        .font(.system(size: 10, weight: .semibold))
                        .foregroundStyle(Color(hex: 0x9C9588))
                }
                .frame(width: size * 0.30, height: size * 0.30)
                .zIndex(10)
            }

            // Protein — right side of the plate
            if proteins.isEmpty {
                Text("Protein")
                    .font(.system(size: 10, weight: .semibold))
                    .foregroundStyle(Color(hex: 0xB3AC9F))
                    .offset(x: size * 0.24)
            } else {
                ForEach(Array(proteins.enumerated()), id: \.element.id) { idx, prot in
                    let protOffset = proteinOffset(index: idx, total: proteins.count, plateSize: size)
                    Image(prot.assetName)
                        .resizable()
                        .scaledToFit()
                        .frame(width: size * 0.37, height: size * 0.37)
                        .shadow(color: .black.opacity(0.16), radius: 4, y: 2)
                        .offset(x: protOffset.width, y: protOffset.height)
                        .zIndex(20 + Double(idx))
                        .transition(.scale.combined(with: .opacity))
                }
            }
        }
        .frame(width: size, height: size)
    }

    // MARK: - Side Plate & Soup Slot

    @ViewBuilder
    private func sideSlot(trayWidth w: CGFloat, trayHeight h: CGFloat) -> some View {
        let slotSize = min(w * 0.22, h * 0.44)
        let centerX = w * 0.85

        if solidSides.isEmpty && soupSides.isEmpty {
            ZStack {
                Circle()
                    .fill(Color(hex: 0xFAF8F4).opacity(0.75))
                Circle()
                    .stroke(Color(hex: 0xC7BFB0), style: StrokeStyle(lineWidth: 1, dash: [3, 3]))
                VStack(spacing: 1) {
                    Text("Side Plate")
                        .font(.system(size: 9.5, weight: .bold))
                    Text("or Soup")
                        .font(.system(size: 9, weight: .regular))
                }
                .foregroundStyle(Color(hex: 0x9C9588))
            }
            .frame(width: slotSize, height: slotSize)
            .position(x: centerX, y: h * 0.5)
        } else if !solidSides.isEmpty && soupSides.isEmpty {
            solidSidePlate(size: slotSize)
                .position(x: centerX, y: h * 0.5)
        } else if soupSides.count == 1 && solidSides.isEmpty {
            Image(soupSides[0].assetName)
                .resizable()
                .scaledToFit()
                .frame(width: slotSize * 1.04, height: slotSize * 1.04)
                .shadow(color: .black.opacity(0.14), radius: 4, y: 2)
                .position(x: centerX, y: h * 0.5)
                .transition(.scale.combined(with: .opacity))
        } else if soupSides.count >= 2 && solidSides.isEmpty {
            let mini = slotSize * 0.82
            Image(soupSides[0].assetName)
                .resizable()
                .scaledToFit()
                .frame(width: mini, height: mini)
                .shadow(color: .black.opacity(0.14), radius: 3, y: 2)
                .position(x: centerX, y: h * 0.28)
            Image(soupSides[1].assetName)
                .resizable()
                .scaledToFit()
                .frame(width: mini, height: mini)
                .shadow(color: .black.opacity(0.14), radius: 3, y: 2)
                .position(x: centerX, y: h * 0.72)
        } else {
            // Both solid side on plate + soup bowl
            let mini = slotSize * 0.82
            solidSidePlate(size: mini)
                .position(x: centerX, y: h * 0.28)
            if let soup = soupSides.first {
                Image(soup.assetName)
                    .resizable()
                    .scaledToFit()
                    .frame(width: mini, height: mini)
                    .shadow(color: .black.opacity(0.14), radius: 3, y: 2)
                    .position(x: centerX, y: h * 0.72)
            }
        }
    }

    private func solidSidePlate(size: CGFloat) -> some View {
        ZStack {
            Image("plate-side")
                .resizable()
                .scaledToFit()
                .frame(width: size, height: size)

            ForEach(Array(solidSides.enumerated()), id: \.element.id) { idx, side in
                let yOffset: CGFloat = solidSides.count == 1 ? 0 : (idx == 0 ? -size * 0.14 : size * 0.14)
                Image(side.assetName)
                    .resizable()
                    .scaledToFit()
                    .frame(width: size * (solidSides.count == 1 ? 0.66 : 0.54),
                           height: size * (solidSides.count == 1 ? 0.66 : 0.54))
                    .shadow(color: .black.opacity(0.14), radius: 2, y: 1)
                    .offset(y: yOffset)
            }
        }
        .frame(width: size, height: size)
        .transition(.scale.combined(with: .opacity))
    }

    // MARK: - Plate Offsets

    private func veggieOffset(index: Int, total: Int, plateSize: CGFloat) -> CGSize {
        if total == 1 {
            return CGSize(width: -plateSize * 0.22, height: 0)
        } else if total == 2 {
            return CGSize(width: -plateSize * 0.20, height: index == 0 ? -plateSize * 0.15 : plateSize * 0.15)
        } else {
            switch index {
            case 0: return CGSize(width: -plateSize * 0.19, height: -plateSize * 0.20)
            case 1: return CGSize(width: -plateSize * 0.24, height: 0)
            default: return CGSize(width: -plateSize * 0.19, height: plateSize * 0.20)
            }
        }
    }

    private func proteinOffset(index: Int, total: Int, plateSize: CGFloat) -> CGSize {
        if total == 1 {
            return CGSize(width: plateSize * 0.22, height: 0)
        }
        return CGSize(width: plateSize * 0.20, height: index == 0 ? -plateSize * 0.15 : plateSize * 0.15)
    }
}
