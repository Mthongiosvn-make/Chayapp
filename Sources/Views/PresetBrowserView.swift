import Foundation
import Dispatch
import SwiftUI

struct PresetBrowserView: View {
    @ObservedObject var store: StudioStore
    let mode: String
    var onApplied: () -> Void

    @State private var selected: PresetSpec?
    @State private var searchText: String = ""

    private var presets: [PresetSpec] {
        let list = store.presets(for: mode)
        let keyword = searchText.trimmingCharacters(in: .whitespacesAndNewlines).lowercased()
        guard !keyword.isEmpty else { return list }
        return list.filter {
            $0.name.lowercased().contains(keyword)
            || "p\($0.id)".contains(keyword)
            || String($0.id) == keyword
        }
    }

    private var title: String {
        mode == "adr" ? "ADR Color" : "iOS Studio"
    }

    private var subtitle: String {
        if mode == "adr" {
            return "Vá shader súng/keo hoặc hologram nhân vật. Phù hợp bundle shaders trong Payload/*.app."
        }
        return "Aimlock, antena, hitbox và UMA. Phù hợp bundle optionalavatarres_commonab_shader."
    }

    var body: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: 14) {
                ScreenHeader(
                    eyebrow: mode == "adr" ? "ADR MODULE" : "IOS MODULE",
                    title: title,
                    subtitle: subtitle
                )
                .padding(.top, 6)

                sourceBanner

                HStack(spacing: 8) {
                    Image(systemName: "magnifyingglass")
                        .font(.system(size: 13, weight: .semibold))
                        .foregroundStyle(StudioTheme.faint)
                    TextField("Tìm preset (tên hoặc P1..P13)...", text: $searchText)
                        .font(.system(size: 13, weight: .medium, design: .rounded))
                        .foregroundStyle(StudioTheme.ink)
                        .autocorrectionDisabled()
                        .textInputAutocapitalization(.never)
                    if !searchText.isEmpty {
                        Button {
                            searchText = ""
                        } label: {
                            Image(systemName: "xmark.circle.fill")
                                .foregroundStyle(StudioTheme.faint)
                        }
                        .buttonStyle(.plain)
                    }
                }
                .padding(.horizontal, 13)
                .padding(.vertical, 10)
                .background {
                    RoundedRectangle(cornerRadius: 15, style: .continuous)
                        .fill(Color.white.opacity(0.06))
                }
                .overlay {
                    RoundedRectangle(cornerRadius: 15, style: .continuous)
                        .strokeBorder(Color.white.opacity(0.14), lineWidth: 1)
                }

                if presets.isEmpty {
                    GlassCard {
                        EmptyHint(
                            icon: searchText.isEmpty ? "exclamationmark.triangle" : "magnifyingglass",
                            title: searchText.isEmpty ? "Thiếu presets.json" : "Không tìm thấy preset",
                            message: searchText.isEmpty
                                ? "Không tải được danh sách preset. Kiểm tra Resources/presets.json trong app bundle."
                                : "Thử từ khóa khác hoặc xóa bộ lọc tìm kiếm."
                        )
                    }
                } else {
                    ForEach(presets) { preset in
                        Button {
                            selected = preset
                        } label: {
                            presetRow(preset)
                        }
                        .buttonStyle(.plain)
                    }
                }

                Text(mode == "adr" ? "Mẹo: bundle shaders thường nằm ở Data/.../shaders." : "Mẹo: bundle nhân vật thường có tên optionalavatarres_commonab_shader.")
                    .font(.system(size: 10.5, weight: .medium, design: .monospaced))
                    .foregroundStyle(StudioTheme.faint)
                    .padding(.top, 2)
            }
            .padding(.horizontal, 16)
            .padding(.bottom, 18)
        }
        .scrollIndicators(.hidden)
        .toolbar(.hidden, for: .navigationBar)
        .sheet(item: $selected) { preset in
            NavigationStack {
                PresetEditorView(store: store, preset: preset) {
                    selected = nil
                    DispatchQueue.main.asyncAfter(deadline: .now() + 0.25) {
                        onApplied()
                    }
                }
            }
            .presentationDetents([.large])
            .presentationDragIndicator(.visible)
            .preferredColorScheme(.dark)
        }
    }

    private var sourceBanner: some View {
        GlassCard(padding: 13) {
            HStack(spacing: 10) {
                Image(systemName: store.sourceURL == nil ? "exclamationmark.circle" : "checkmark.circle.fill")
                    .font(.system(size: 16, weight: .semibold))
                    .foregroundStyle(store.sourceURL == nil ? StudioTheme.muted : StudioTheme.ink)
                VStack(alignment: .leading, spacing: 2) {
                    Text(store.sourceURL == nil ? "Chưa nhập file nguồn" : store.sourceDisplayName)
                        .font(.system(size: 12, weight: .semibold, design: .rounded))
                        .foregroundStyle(StudioTheme.ink)
                        .lineLimit(1)
                    Text(store.selectedEntry?.name ?? "Hãy nhập IPA hoặc bundle ở Home")
                        .font(.system(size: 9.5, weight: .medium, design: .monospaced))
                        .foregroundStyle(StudioTheme.faint)
                        .lineLimit(1)
                }
                Spacer()
                Pill(text: store.selectedEntry == nil ? "CHƯA CHỌN" : "READY")
            }
        }
    }

    private func presetRow(_ preset: PresetSpec) -> some View {
        GlassCard(padding: 14) {
            HStack(spacing: 12) {
                ZStack {
                    RoundedRectangle(cornerRadius: 14, style: .continuous)
                        .fill(Color.white.opacity(0.07))
                        .frame(width: 44, height: 44)
                    Text(String(format: "%02d", preset.id))
                        .font(.system(size: 13, weight: .black, design: .monospaced))
                        .foregroundStyle(StudioTheme.ink)
                }
                VStack(alignment: .leading, spacing: 4) {
                    Text(preset.name)
                        .font(.system(size: 14, weight: .bold, design: .rounded))
                        .foregroundStyle(StudioTheme.ink)
                        .multilineTextAlignment(.leading)
                        .lineLimit(2)
                    Text(preset.subtitle)
                        .font(.system(size: 10, weight: .medium, design: .monospaced))
                        .foregroundStyle(StudioTheme.faint)
                }
                Spacer(minLength: 4)
                Image(systemName: "chevron.right")
                    .font(.system(size: 11, weight: .bold))
                    .foregroundStyle(StudioTheme.faint)
            }
        }
    }
}
