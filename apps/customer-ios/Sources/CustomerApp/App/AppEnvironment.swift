import Foundation

enum AppEnvironment {
    /// Resolved lazily from Info.plist (set in the XcodeGen project.yml) with
    /// sensible local-development fallbacks. Secrets are read from the build
    /// configuration, never hardcoded in source.
    static var supabaseURL: URL {
        guard
            let raw = Bundle.main.object(forInfoDictionaryKey: "SupabaseURL") as? String,
            !raw.isEmpty,
            let url = URL(string: raw)
        else {
            return URL(string: "http://127.0.0.1:54321")!
        }
        return url
    }

    static var supabaseAnonKey: String {
        guard
            let raw = Bundle.main.object(forInfoDictionaryKey: "SupabaseAnonKey") as? String,
            !raw.isEmpty
        else {
            // Local Supabase publishable anon key placeholder. In a real
            // distribution build this must come from the project.yml /
            // configuration and point at the hosted project.
            return "sb_publishable_ACJWlzQHlZjBrEguHvfOxg_3BJgxAaH"
        }
        return raw
    }

    /// Backend base URL (Node + Express on localhost:3000 in development).
    static var backendBaseURL: URL {
        guard
            let raw = Bundle.main.object(forInfoDictionaryKey: "BackendBaseURL") as? String,
            !raw.isEmpty,
            let url = URL(string: raw)
        else {
            return URL(string: "http://127.0.0.1:3000")!
        }
        return url
    }

    static let serviceAreaName = "UMN Gading Serpong"
    static let serviceRadiusKm = 2.0
    static let deliveryFee: Decimal = 8000
}
