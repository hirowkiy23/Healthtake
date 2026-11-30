import Foundation
import Supabase

/// Realtime order-tracking service.
///
/// Subscribes to `public:orders` UPDATE events filtered by `id=eq.<orderId>`.
/// RLS on the `orders` table ensures the authenticated customer is a
/// participant before any row is delivered; the channel is joined with the
/// SDK's automatically-managed auth token.
@MainActor
final class RealtimeOrderService {
    static let shared = RealtimeOrderService()

    private let decoder = SupabaseManager.decoder

    func observeOrder(id: UUID) -> AsyncStream<Order> {
        let channel = SupabaseManager.shared.client.channel("customer-order-\(id.uuidString)")
        let stream = AsyncStream<Order> { continuation in
            let task = Task {
                let subscription = channel.onPostgresChange(
                    UpdateAction.self,
                    schema: "public",
                    table: "orders",
                    filter: .eq("id", value: id.uuidString)
                ) { [decoder] update in
                    guard let order = try? update.decodeRecord(as: Order.self, decoder: decoder) else {
                        return
                    }
                    continuation.yield(order)
                }

                do {
                    try await channel.subscribeWithError()
                } catch {
                    continuation.finish()
                    return
                }

                withExtendedLifetime(subscription) {
                    // The subscription token is retained by the task for the
                    // lifetime of this stream. The stream is cancelled by the
                    // consumer when the view disappears.
                }

                // Keep the stream alive until cancelled.
                await withTaskCancellationHandler {
                    let _: Never? = nil
                    while !Task.isCancelled {
                        try? await Task.sleep(for: .seconds(60 * 60))
                    }
                } onCancel: {
                    Task {
                        await channel.unsubscribe()
                        await SupabaseManager.shared.client.removeChannel(channel)
                    }
                }
            }

            continuation.onTermination = { _ in
                task.cancel()
            }
        }
        return stream
    }
}
