import Foundation
import Combine

@MainActor
final class StudioStore: ObservableObject {
    @Published var sourceURL: URL?
    @Published var sourceKind: SourceKind?
    @Published var sourceDisplayName: String = ""
    @Published var sourceSize: Int64 = 0
    @Published var entries: [BundleEntry] = []
    @Published var selectedEntryID: String?
    @Published var selectedBundleInfo: BundleInfo?
    @Published var isInspectingBundle: Bool = false
    @Published var outputURL: URL?
    @Published var summary: PatchSummary?
    @Published var lastPresetName: String = ""
    @Published var isBusy: Bool = false
    @Published var busyText: String = ""
    @Published var errorMessage: String?
    @Published var log: [LogItem] = []

    let presets: [PresetSpec] = PresetCatalog.all
    private let sharedPatcher: Patcher?

    init() {
        self.sharedPatcher = try? Patcher()
        addLog("MTHONGIOSVN Studio V3.9 · native SwiftUI")
        addLog("Nhập IPA hoặc bundle UnityFS để bắt đầu.")
    }

    var selectedEntry: BundleEntry? {
        guard let selectedEntryID else { return entries.first }
        return entries.first { $0.id == selectedEntryID }
    }

    var canApply: Bool {
        sourceURL != nil && selectedEntry != nil && !isBusy
    }

    var outputSizeText: String {
        guard let outputURL,
              let values = try? outputURL.resourceValues(forKeys: [.fileSizeKey]),
              let size = values.fileSize else { return "—" }
        return ByteCountFormatter.string(fromByteCount: Int64(size), countStyle: .file)
    }

    func presets(for mode: String) -> [PresetSpec] {
        presets.filter { $0.mode == mode }
    }

    // MARK: - Saved Preset Configs

    func savedConfig(for preset: PresetSpec) -> [String: ConfigValue] {
        var result = Dictionary(uniqueKeysWithValues: preset.fields.map { ($0.id, $0.initialValue) })
        let key = "mthong.preset.config.\(preset.id)"
        guard let raw = UserDefaults.standard.dictionary(forKey: key) else { return result }
        for field in preset.fields {
            guard let stored = raw[field.id] else { continue }
            if field.isToggle, let b = stored as? Bool {
                result[field.id] = .bool(b)
            } else if field.isNumber, let n = stored as? Double {
                result[field.id] = .number(n)
            } else if let s = stored as? String {
                result[field.id] = .string(s)
            }
        }
        return result
    }

    func saveConfig(_ config: [String: ConfigValue], for preset: PresetSpec) {
        let key = "mthong.preset.config.\(preset.id)"
        let encoded = config.mapValues { $0.any }
        UserDefaults.standard.set(encoded, forKey: key)
    }

    func clearSavedConfig(for preset: PresetSpec) {
        let key = "mthong.preset.config.\(preset.id)"
        UserDefaults.standard.removeObject(forKey: key)
    }

    // MARK: - Import

    func importFile(_ url: URL) async {
        guard !isBusy else { return }
        isBusy = true
        busyText = "Đang đọc file..."
        defer { isBusy = false }

        do {
            let copied = try Self.copyToImports(url)
            let originalName = url.lastPathComponent
            let lowerExtension = copied.pathExtension.lowercased()

            let result = try await Task.detached(priority: .userInitiated) { () -> ImportResult in
                if lowerExtension == "ipa" {
                    return try Self.inspectIPA(copied)
                }
                return try Self.inspectBundle(copied)
            }.value

            if let old = sourceURL, old.path.contains("/Imports/") {
                try? FileManager.default.removeItem(at: old)
            }

            sourceURL = result.sourceURL
            sourceKind = result.kind
            sourceDisplayName = originalName
            sourceSize = result.totalSize
            entries = result.entries
            selectedEntryID = result.entries.first?.id
            selectedBundleInfo = nil
            outputURL = nil
            summary = nil
            lastPresetName = ""

            addLog("Đã nhập \(originalName) · \(result.entries.count) bundle")
            if result.kind == .ipa {
                addLog("Chọn bundle trong Home, sau đó mở iOS hoặc ADR để vá.")
            }
            await inspectSelectedBundle()
        } catch {
            present(error)
        }
    }

    func selectEntry(_ id: String) {
        guard selectedEntryID != id else { return }
        selectedEntryID = id
        selectedBundleInfo = nil
        Task { await inspectSelectedBundle() }
    }

    func inspectSelectedBundle() async {
        guard let sourceURL, let kind = sourceKind, let entry = selectedEntry else {
            selectedBundleInfo = nil
            return
        }
        isInspectingBundle = true
        defer { isInspectingBundle = false }

        let patcherInstance = self.sharedPatcher
        let infoResult = await Task.detached(priority: .utility) { () -> BundleInfo? in
            guard let patcher = patcherInstance ?? (try? Patcher()) else { return nil }
            let data: Data
            switch kind {
            case .ipa:
                guard let extracted = try? IPAProcessor.extractEntry(ipaURL: sourceURL, path: entry.archivePath) else {
                    return nil
                }
                data = extracted
            case .bundle:
                guard let raw = try? Data(contentsOf: sourceURL) else { return nil }
                data = raw
            }
            return try? patcher.info(data: data)
        }.value

        if selectedEntry?.id == entry.id {
            selectedBundleInfo = infoResult
        }
    }

    func clearSource() {
        if let sourceURL, sourceURL.path.contains("/Imports/") {
            try? FileManager.default.removeItem(at: sourceURL)
        }
        sourceURL = nil
        sourceKind = nil
        sourceDisplayName = ""
        sourceSize = 0
        entries = []
        selectedEntryID = nil
        selectedBundleInfo = nil
        outputURL = nil
        summary = nil
        lastPresetName = ""
        addLog("Đã xóa file nguồn khỏi phiên làm việc.")
    }

    func clearExports() {
        let fm = FileManager.default
        if let docs = try? fm.url(for: .documentDirectory, in: .userDomainMask, appropriateFor: nil, create: false) {
            let exports = docs.appendingPathComponent("Exports", isDirectory: true)
            try? fm.removeItem(at: exports)
        }
        outputURL = nil
        summary = nil
        lastPresetName = ""
        addLog("Đã dọn dẹp thư mục Exports.")
    }

    // MARK: - Apply

    func apply(preset: PresetSpec, config: [String: ConfigValue]) async -> Result<Void, Error> {
        guard let sourceURL, let kind = sourceKind, let entry = selectedEntry else {
            return .failure(StudioError.message("Hãy nhập file và chọn bundle trước khi vá."))
        }
        guard !isBusy else {
            return .failure(StudioError.message("Đang có tác vụ khác chạy."))
        }

        isBusy = true
        busyText = "Đang vá \(preset.name)..."
        defer { isBusy = false }

        saveConfig(config, for: preset)

        do {
            let output = try Self.makeOutputURL(
                sourceName: sourceDisplayName,
                kind: kind,
                presetID: preset.id
            )
            let patcherInstance = self.sharedPatcher

            let completed = try await Task.detached(priority: .userInitiated) { () -> CompletedPatch in
                let patcher = try patcherInstance ?? Patcher()

                switch kind {
                case .ipa:
                    let original = try IPAProcessor.extractEntry(ipaURL: sourceURL, path: entry.archivePath)
                    let (patched, summary) = try patcher.apply(presetID: preset.id, data: original, config: config)
                    try IPAProcessor.replaceEntry(
                        in: sourceURL,
                        entryPath: entry.archivePath,
                        patchedData: patched,
                        outputURL: output
                    )
                    return CompletedPatch(
                        outputURL: output,
                        summary: summary,
                        presetID: preset.id,
                        presetName: preset.name
                    )

                case .bundle:
                    let original = try Data(contentsOf: sourceURL)
                    let (patched, summary) = try patcher.apply(presetID: preset.id, data: original, config: config)
                    try patched.write(to: output, options: [.atomic])
                    return CompletedPatch(
                        outputURL: output,
                        summary: summary,
                        presetID: preset.id,
                        presetName: preset.name
                    )
                }
            }.value

            outputURL = completed.outputURL
            summary = completed.summary
            lastPresetName = completed.presetName
            addLog("Đã tạo \(completed.outputURL.lastPathComponent)")
            if !completed.summary.note.isEmpty {
                addLog(completed.summary.note)
            }
            return .success(())
        } catch {
            addLog("Lỗi: \(error.localizedDescription)")
            return .failure(error)
        }
    }

    // MARK: - Helpers

    func addLog(_ text: String) {
        log.insert(LogItem(date: Date(), text: text), at: 0)
        if log.count > 40 { log.removeLast(log.count - 40) }
    }

    private func present(_ error: Error) {
        if let studio = error as? StudioError {
            errorMessage = studio.errorDescription
        } else {
            errorMessage = error.localizedDescription
        }
        addLog("Lỗi: \(errorMessage ?? "không rõ")")
    }

    nonisolated private static func copyToImports(_ url: URL) throws -> URL {
        let fm = FileManager.default
        let docs = try fm.url(for: .documentDirectory, in: .userDomainMask, appropriateFor: nil, create: true)
        let imports = docs.appendingPathComponent("Imports", isDirectory: true)
        try fm.createDirectory(at: imports, withIntermediateDirectories: true)

        let access = url.startAccessingSecurityScopedResource()
        defer { if access { url.stopAccessingSecurityScopedResource() } }

        let destination = imports.appendingPathComponent("\(UUID().uuidString)-\(url.lastPathComponent)")
        if fm.fileExists(atPath: destination.path) {
            try fm.removeItem(at: destination)
        }
        try fm.copyItem(at: url, to: destination)
        return destination
    }

    nonisolated private static func inspectIPA(_ url: URL) throws -> ImportResult {
        let entries = try IPAProcessor.scan(ipaURL: url)
        guard !entries.isEmpty else {
            throw StudioError.message("Không tìm thấy bundle UnityFS trong Payload/*.app. Hãy chắc chắn đây là IPA game Unity.")
        }
        return ImportResult(
            sourceURL: url,
            kind: .ipa,
            entries: entries,
            totalSize: fileSize(url)
        )
    }

    nonisolated private static func inspectBundle(_ url: URL) throws -> ImportResult {
        let size = fileSize(url)
        guard size <= IPAProcessor.maxEntrySize else {
            throw StudioError.message("Bundle quá lớn để xử lý trên thiết bị (giới hạn 512 MB).")
        }
        guard try IPAProcessor.looksLikeUnityFS(url) else {
            throw StudioError.message("File này không phải UnityFS. Header phải bắt đầu bằng UnityFS.")
        }
        let entry = BundleEntry(
            id: "raw",
            name: url.lastPathComponent,
            archivePath: "",
            relativePath: "",
            size: size
        )
        return ImportResult(sourceURL: url, kind: .bundle, entries: [entry], totalSize: entry.size)
    }

    nonisolated private static func fileSize(_ url: URL) -> Int64 {
        let values = try? url.resourceValues(forKeys: [.fileSizeKey])
        return Int64(values?.fileSize ?? 0)
    }

    nonisolated private static func makeOutputURL(sourceName: String, kind: SourceKind, presetID: Int) throws -> URL {
        let fm = FileManager.default
        let docs = try fm.url(for: .documentDirectory, in: .userDomainMask, appropriateFor: nil, create: true)
        let exports = docs.appendingPathComponent("Exports", isDirectory: true)
        try fm.createDirectory(at: exports, withIntermediateDirectories: true)

        let source = URL(fileURLWithPath: sourceName)
        let base = source.deletingPathExtension().lastPathComponent.isEmpty ? "MTHONG" : source.deletingPathExtension().lastPathComponent
        let ext: String
        switch kind {
        case .ipa: ext = "ipa"
        case .bundle: ext = source.pathExtension.isEmpty ? "unity3d" : source.pathExtension
        }
        return exports.appendingPathComponent("\(base)-MTHONG-P\(presetID).\(ext)")
    }
}
