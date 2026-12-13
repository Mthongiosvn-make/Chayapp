import Foundation
import JavaScriptCore

protocol PatchingService: Sendable {
    func apply(presetID: Int, data: Data, config: [String: ConfigValue]) throws -> (Data, PatchSummary)
    func info(data: Data) throws -> BundleInfo
}

/// Chạy lõi vá UnityFS trong JavaScriptCore.
/// Không dùng WebView, không có HTML: chỉ có engine nhị phân JS + SwiftUI native.
final class Patcher: PatchingService, @unchecked Sendable {
    private let lock = NSLock()
    private let context: JSContext
    private let patcherObject: JSValue

    init() throws {
        guard let resource = Bundle.main.url(forResource: "patcher", withExtension: "js") else {
            throw StudioError.message("Thiếu patcher.js trong app bundle.")
        }
        let script = try String(contentsOf: resource, encoding: .utf8)
        guard let context = JSContext() else {
            throw StudioError.message("Không tạo được JavaScriptCore context.")
        }

        var exceptionText: String?
        context.exceptionHandler = { _, exception in
            exceptionText = exception?.toString() ?? "JavaScriptCore exception"
        }
        context.evaluateScript(script)
        if let exceptionText {
            throw StudioError.message("Patcher JS lỗi: \(exceptionText)")
        }
        guard let patcher = context.objectForKeyedSubscript("MTHONGPatcher"), !patcher.isUndefined else {
            throw StudioError.message("Patcher JS không khởi tạo được MTHONGPatcher.")
        }

        self.context = context
        self.patcherObject = patcher
    }

    func apply(presetID: Int, data: Data, config: [String: ConfigValue]) throws -> (Data, PatchSummary) {
        lock.lock()
        defer { lock.unlock() }

        let configObject = config.mapValues { $0.any }
        guard JSONSerialization.isValidJSONObject(configObject) else {
            throw StudioError.message("Cấu hình preset không hợp lệ.")
        }
        let configData = try JSONSerialization.data(withJSONObject: configObject, options: [])
        let configJSON = String(data: configData, encoding: .utf8) ?? "{}"

        guard let function = patcherObject.objectForKeyedSubscript("applyPreset"), !function.isUndefined else {
            throw StudioError.message("Thiếu hàm applyPreset trong patcher.")
        }
        guard let result = function.call(withArguments: [presetID, data.base64EncodedString(), configJSON]) else {
            throw StudioError.message("Patcher không trả về kết quả.")
        }
        let raw = result.toString() ?? ""
        guard let jsonData = raw.data(using: .utf8),
              let json = try JSONSerialization.jsonObject(with: jsonData) as? [String: Any] else {
            throw StudioError.message("Kết quả patcher không phải JSON hợp lệ.")
        }
        if let ok = json["ok"] as? Bool, ok == false {
            throw StudioError.message(json["error"] as? String ?? "Preset thất bại.")
        }
        guard let outBase64 = json["outB64"] as? String,
              let output = Data(base64Encoded: outBase64) else {
            throw StudioError.message("Patcher không trả về file đầu ra.")
        }

        let summary = PatchSummary(
            note: json["note"] as? String ?? "",
            cols: json["cols"] as? [String] ?? [],
            rows: json["rows"] as? [[String]] ?? []
        )
        return (output, summary)
    }

    func info(data: Data) throws -> BundleInfo {
        lock.lock()
        defer { lock.unlock() }

        guard let function = patcherObject.objectForKeyedSubscript("bundleInfo"), !function.isUndefined else {
            throw StudioError.message("Thiếu hàm bundleInfo trong patcher.")
        }
        guard let result = function.call(withArguments: [data.base64EncodedString()]),
              let raw = result.toString(),
              let jsonData = raw.data(using: .utf8),
              let json = try JSONSerialization.jsonObject(with: jsonData) as? [String: Any] else {
            throw StudioError.message("Không đọc được thông tin bundle.")
        }
        if let ok = json["ok"] as? Bool, ok == false {
            throw StudioError.message(json["error"] as? String ?? "Bundle không hợp lệ.")
        }
        guard let size = json["size"] as? Int,
              let dataStart = json["dataStart"] as? Int,
              let blocks = json["blocks"] as? Int else {
            throw StudioError.message("Thiếu metadata bundle.")
        }
        let nodes = (json["nodes"] as? [[String: Any]] ?? []).compactMap { node -> BundleInfo.BundleNode? in
            guard let name = node["name"] as? String, let size = node["size"] as? Int else { return nil }
            return BundleInfo.BundleNode(name: name, size: size)
        }
        return BundleInfo(size: size, dataStart: dataStart, blocks: blocks, nodes: nodes)
    }
}
