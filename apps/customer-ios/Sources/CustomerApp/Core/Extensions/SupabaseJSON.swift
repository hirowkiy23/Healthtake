import Foundation

/// Shared JSON encoder/decoder matching Supabase's PostgREST wire format:
/// ISO8601 dates and snake_case keys.
///
/// IMPORTANT: models declare explicit snake_case `CodingKeys`, so the
/// key strategy must be `.useDefaultKeys`. Combining `.convertFromSnakeCase`
/// with explicit snake_case CodingKeys double-transforms the keys and makes
/// every response fail with "key not found".
enum SupabaseJSON {
    static let encoder: JSONEncoder = {
        let encoder = JSONEncoder()
        encoder.keyEncodingStrategy = .useDefaultKeys
        encoder.dateEncodingStrategy = .iso8601
        return encoder
    }()

    static let decoder: JSONDecoder = {
        let decoder = JSONDecoder()
        decoder.keyDecodingStrategy = .useDefaultKeys
        decoder.dateDecodingStrategy = .iso8601
        return decoder
    }()
}
