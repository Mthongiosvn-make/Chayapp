import Foundation
import ZIPFoundation

enum IPAProcessor {
    static let unityMagic = Data([0x55, 0x6E, 0x69, 0x74, 0x79, 0x46, 0x53, 0x00]) // "UnityFS\0"
    static let maxEntrySize: Int64 = 512_000_000

    // MARK: - Scan

    static func scan(ipaURL: URL) throws -> [BundleEntry] {
        let archive: Archive
        do {
            archive = try Archive(url: ipaURL, accessMode: .read)
        } catch {
            throw StudioError.message("Không mở được IPA. File có thể hỏng hoặc không phải ZIP hợp lệ.")
        }

        var found: [BundleEntry] = []
        var seen = Set<String>()

        for entry in archive {
            guard entry.type == .file else { continue }
            let path = entry.path
            guard isLikelyCandidate(entry: entry, path: path) else { continue }
            guard probe(archive: archive, entry: entry) else { continue }

            let components = path.split(separator: "/", omittingEmptySubsequences: true).map(String.init)
            guard components.count >= 3,
                  components[0].lowercased() == "payload",
                  components[1].lowercased().hasSuffix(".app") else { continue }
            let appPrefix = components[0] + "/" + components[1] + "/"
            guard path.hasPrefix(appPrefix) else { continue }
            let relative = String(path.dropFirst(appPrefix.count))
            guard !relative.isEmpty, !seen.contains(path) else { continue }
            seen.insert(path)

            let size = entry.uncompressedSize <= UInt64(Int64.max) ? Int64(entry.uncompressedSize) : 0
            found.append(
                BundleEntry(
                    id: path,
                    name: (path as NSString).lastPathComponent,
                    archivePath: path,
                    relativePath: relative,
                    size: size
                )
            )
        }

        found.sort { score($0) > score($1) }
        return Array(found.prefix(100))
    }

    static func looksLikeUnityFS(_ url: URL) throws -> Bool {
        let handle = try FileHandle(forReadingFrom: url)
        defer { try? handle.close() }
        let data = try handle.read(upToCount: 8) ?? Data()
        return data.count == 8 && Data(data.prefix(8)) == unityMagic
    }

    // MARK: - Extract / replace

    static func extractEntry(ipaURL: URL, path: String) throws -> Data {
        let archive: Archive
        do {
            archive = try Archive(url: ipaURL, accessMode: .read)
        } catch {
            throw StudioError.message("Không mở lại được IPA để đọc bundle.")
        }
        guard let entry = archive.first(where: { $0.path == path }) else {
            throw StudioError.message("Không tìm thấy bundle \(path) trong IPA.")
        }
        guard entry.uncompressedSize <= UInt64(maxEntrySize) else {
            throw StudioError.message("Bundle quá lớn để xử lý trên thiết bị (giới hạn 512 MB).")
        }
        var data = Data()
        data.reserveCapacity(Int(entry.uncompressedSize))
        _ = try archive.extract(entry, bufferSize: 256 * 1024) { chunk in
            data.append(chunk)
        }
        return data
    }

    static func replaceEntry(in ipaURL: URL, entryPath: String, patchedData: Data, outputURL: URL) throws {
        let fm = FileManager.default
        if fm.fileExists(atPath: outputURL.path) {
            try fm.removeItem(at: outputURL)
        }
        try fm.copyItem(at: ipaURL, to: outputURL)

        let archive: Archive
        do {
            archive = try Archive(url: outputURL, accessMode: .update)
        } catch {
            throw StudioError.message("Không mở được bản IPA đầu ra để ghi.")
        }
        guard let entry = archive.first(where: { $0.path == entryPath }) else {
            throw StudioError.message("Không thấy entry \(entryPath) trong bản IPA đầu ra.")
        }
        let compressed = entry.isCompressed
        let temp = fm.temporaryDirectory.appendingPathComponent("mthong-\(UUID().uuidString).bin")
        try patchedData.write(to: temp, options: [.atomic])
        defer { try? fm.removeItem(at: temp) }

        do {
            try archive.remove(entry)
            try archive.addEntry(
                with: entryPath,
                fileURL: temp,
                compressionMethod: compressed ? .deflate : .none
            )
        } catch {
            throw StudioError.message("Không ghi được bundle đã vá vào IPA: \(error.localizedDescription)")
        }
    }

    // MARK: - Internals

    private static func isLikelyCandidate(entry: Entry, path: String) -> Bool {
        let lower = path.lowercased()
        guard lower.hasPrefix("payload/") else { return false }
        guard lower.contains(".app/") else { return false }
        guard !lower.contains("/frameworks/") else { return false }
        guard !lower.contains("__macosx") else { return false }
        guard entry.uncompressedSize >= 16, entry.uncompressedSize <= UInt64(maxEntrySize) else { return false }

        let ext = (path as NSString).pathExtension.lowercased()
        let skipped: Set<String> = [
            "png", "jpg", "jpeg", "gif", "webp", "heic", "heif", "tiff", "bmp",
            "ttf", "otf", "woff", "woff2", "plist", "strings", "stringsdict",
            "json", "xml", "xib", "nib", "storyboardc", "momd", "mom", "car",
            "metallib", "tbd", "swiftmodule", "swiftdoc", "swiftinterface",
            "h", "m", "mm", "cpp", "c", "a", "dylib", "der", "pem"
        ]
        return !skipped.contains(ext)
    }

    private static func probe(archive: Archive, entry: Entry) -> Bool {
        var head = Data()
        var found = false
        let progress = Progress(totalUnitCount: 1)
        do {
            _ = try archive.extract(entry, bufferSize: 16 * 1024, progress: progress) { chunk in
                if head.count < 8 {
                    head.append(contentsOf: chunk.prefix(8 - head.count))
                }
                if head.count >= 8 {
                    found = Data(head.prefix(8)) == unityMagic
                    progress.cancel()
                } else if chunk.isEmpty {
                    progress.cancel()
                }
            }
        } catch {
            // Cancelled extraction is expected after reading the header.
        }
        return found
    }

    private static func score(_ entry: BundleEntry) -> Int {
        var score = 0
        let lower = (entry.name + " " + entry.relativePath).lowercased()
        if entry.name.lowercased() == "shaders" { score += 120 }
        if lower.contains("shader") { score += 80 }
        if lower.contains("optionalavatarres_commonab") { score += 60 }
        if lower.contains("avatar") { score += 20 }
        if lower.contains("data/") { score += 10 }
        return score
    }
}
