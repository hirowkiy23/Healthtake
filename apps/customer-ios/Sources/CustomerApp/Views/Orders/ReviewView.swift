import SwiftUI

/// Post-delivery rating sheet: rate the restaurant (required) and driver
/// (optional), plus an optional comment.
struct ReviewView: View {
    let orderId: UUID
    let hasDriver: Bool
    @Environment(\.dismiss) private var dismiss

    @State private var restaurantRating = 0
    @State private var driverRating = 0
    @State private var comment = ""
    @State private var isSubmitting = false
    @State private var errorMessage: String?
    @State private var didSubmit = false

    var body: some View {
        NavigationStack {
            Form {
                Section("Restaurant") {
                    StarPicker(rating: $restaurantRating)
                }

                if hasDriver {
                    Section("Driver") {
                        StarPicker(rating: $driverRating)
                    }
                }

                Section("Comment (optional)") {
                    TextField("How was your meal?", text: $comment, axis: .vertical)
                        .lineLimit(3 ... 6)
                }

                if let errorMessage {
                    Section {
                        Text(errorMessage)
                            .foregroundStyle(.red)
                            .font(.footnote)
                    }
                }
            }
            .navigationTitle("Rate Your Order")
            .navigationBarTitleDisplayMode(.inline)
            .toolbar {
                ToolbarItem(placement: .cancellationAction) {
                    Button("Cancel") { dismiss() }
                }
                ToolbarItem(placement: .confirmationAction) {
                    Button(isSubmitting ? "Submitting…" : "Submit") {
                        submit()
                    }
                    .disabled(restaurantRating == 0 || isSubmitting)
                }
            }
            .alert("Thanks!", isPresented: $didSubmit) {
                Button("Done") { dismiss() }
            } message: {
                Text("Your review has been submitted.")
            }
        }
    }

    private func submit() {
        isSubmitting = true
        Task {
            do {
                _ = try await APIClient.shared.submitReview(
                    orderId: orderId,
                    restaurantRating: restaurantRating,
                    driverRating: hasDriver && driverRating > 0 ? driverRating : nil,
                    comment: comment.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty ? nil : comment
                )
                isSubmitting = false
                didSubmit = true
            } catch {
                isSubmitting = false
                errorMessage = (error as? APIError)?.errorDescription ?? error.localizedDescription
            }
        }
    }
}

/// A row of tappable stars for 1–5 ratings.
struct StarPicker: View {
    @Binding var rating: Int

    var body: some View {
        HStack(spacing: 6) {
            ForEach(1 ... 5, id: \.self) { star in
                Image(systemName: star <= rating ? "star.fill" : "star")
                    .font(.title2)
                    .foregroundStyle(star <= rating ? Color(red: 0.98, green: 0.72, blue: 0.20) : .secondary)
                    .onTapGesture { rating = star }
            }
        }
        .padding(.vertical, 4)
    }
}
