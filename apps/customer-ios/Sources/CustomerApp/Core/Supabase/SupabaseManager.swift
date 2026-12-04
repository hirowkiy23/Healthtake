import Foundation
import Supabase

/// Thin wrapper around the Supabase Swift SDK.
///
/// - The client is initialized with the project URL and the **anon/publishable**
///   key only. The service-role key is never present in the iOS app.
/// - PostgREST reads (browsing restaurants/menus) are done directly through the
///   SDK so they automatically respect RLS.
@MainActor
final class SupabaseManager {
    static let shared = SupabaseManager()

    let client: SupabaseClient

    private init() {
        client = SupabaseClient(
            supabaseURL: AppEnvironment.supabaseURL,
            supabaseKey: AppEnvironment.supabaseAnonKey
        )
    }

    /// A JSONDecoder configured the same way the SDK decodes PostgREST rows.
    nonisolated static var decoder: JSONDecoder {
        SupabaseJSON.decoder
    }
}
