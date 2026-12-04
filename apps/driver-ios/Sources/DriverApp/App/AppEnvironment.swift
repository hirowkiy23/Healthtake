import Foundation

enum AppEnvironment {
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
            return "sb_publishable_ACJWlzQHlZjBrEguHvfOxg_3BJgxAaH"
        }
        return raw
    }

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
}
