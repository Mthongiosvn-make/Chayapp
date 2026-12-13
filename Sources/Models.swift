import Foundation

// MARK: - App tabs

enum AppTab: String, CaseIterable, Identifiable {
    case home, ios, adr, download

    var id: String { rawValue }

    var title: String {
        switch self {
        case .home: return "Home"
        case .ios: return "iOS"
        case .adr: return "ADR"
        case .download: return "Tải File"
        }
    }

    var icon: String {
        switch self {
        case .home: return "house.fill"
        case .ios: return "iphone"
        case .adr: return "paintpalette.fill"
        case .download: return "arrow.down.circle.fill"
        }
    }
}

// MARK: - Source / bundle

enum SourceKind: String, Codable, Sendable {
    case ipa
    case bundle

    var title: String {
        switch self {
        case .ipa: return "IPA"
        case .bundle: return "UnityFS"
        }
    }
}

struct BundleEntry: Identifiable, Hashable, Sendable {
    let id: String
    let name: String
    let archivePath: String
    let relativePath: String
    let size: Int64

    var sizeText: String {
        ByteCountFormatter.string(fromByteCount: size, countStyle: .file)
    }

    var isShader: Bool {
        let lower = name.lowercased() + " " + relativePath.lowercased()
        return lower.contains("shader") || lower.contains("optionalavatarres_commonab")
    }

    var isAvatar: Bool {
        let lower = name.lowercased() + " " + relativePath.lowercased()
        return lower.contains("avatar") || lower.contains("commonab") || lower.contains("uma")
    }
}

struct ImportResult: Sendable {
    let sourceURL: URL
    let kind: SourceKind
    let entries: [BundleEntry]
    let totalSize: Int64
}

// MARK: - Preset metadata

struct PresetSpec: Codable, Identifiable, Hashable, Sendable {
    let id: Int
    let name: String
    let mode: String
    let fields: [FieldSpec]

    var modeTitle: String { mode == "adr" ? "ADR" : "iOS" }

    var subtitle: String {
        if fields.isEmpty { return "Không cần cấu hình · vá trực tiếp" }
        return "\(fields.count) thông số có thể chỉnh"
    }
}

struct FieldSpec: Codable, Identifiable, Hashable, Sendable {
    let id: String
    let kind: String
    let label: String
    let `default`: String
    let on: Bool?
    let min: Double?
    let max: Double?
    let step: Double?

    var isToggle: Bool { kind == "toggle" }
    var isColor: Bool { kind == "color" }
    var isNumber: Bool { kind == "number" }

    var initialValue: ConfigValue {
        if isToggle { return .bool(on ?? false) }
        if isNumber {
            return .number(Double(`default`.replacingOccurrences(of: ",", with: ".")) ?? 0)
        }
        return .string(`default`)
    }

    var range: ClosedRange<Double>? {
        guard let min, let max, min < max else { return nil }
        return min...max
    }
}

enum ConfigValue: Equatable, Sendable {
    case bool(Bool)
    case string(String)
    case number(Double)

    var any: Any {
        switch self {
        case .bool(let value): return value
        case .string(let value): return value
        case .number(let value): return value
        }
    }

    var stringValue: String {
        switch self {
        case .bool(let value): return value ? "1" : "0"
        case .string(let value): return value
        case .number(let value): return String(value)
        }
    }

    var doubleValue: Double {
        switch self {
        case .bool(let value): return value ? 1 : 0
        case .string(let value): return Double(value) ?? 0
        case .number(let value): return value
        }
    }

    var boolValue: Bool {
        switch self {
        case .bool(let value): return value
        case .string(let value): return !value.isEmpty && value != "0" && value.lowercased() != "false"
        case .number(let value): return value != 0
        }
    }
}

enum PresetCatalog {
    static let all: [PresetSpec] = load()

    static func presets(for mode: String) -> [PresetSpec] {
        all.filter { $0.mode == mode }
    }

    private static func load() -> [PresetSpec] {
        guard let url = Bundle.main.url(forResource: "presets", withExtension: "json"),
              let data = try? Data(contentsOf: url),
              let decoded = try? JSONDecoder().decode([PresetSpec].self, from: data) else {
            return []
        }
        return decoded
    }
}

// MARK: - Patch result

struct PatchSummary: Codable, Equatable, Sendable {
    let note: String
    let cols: [String]
    let rows: [[String]]
}

struct CompletedPatch: Sendable {
    let outputURL: URL
    let summary: PatchSummary
    let presetID: Int
    let presetName: String
}

struct BundleInfo: Codable, Sendable {
    let size: Int
    let dataStart: Int
    let blocks: Int
    let nodes: [BundleNode]

    struct BundleNode: Codable, Sendable {
        let name: String
        let size: Int
    }
}

// MARK: - Log / errors

struct LogItem: Identifiable, Sendable {
    let id = UUID()
    let date: Date
    let text: String

    var timeText: String {
        let formatter = DateFormatter()
        formatter.dateFormat = "HH:mm:ss"
        return formatter.string(from: date)
    }
}

enum StudioError: LocalizedError, Sendable {
    case message(String)

    var errorDescription: String? {
        switch self {
        case .message(let text): return text
        }
    }
}
