import SwiftUI

struct PresetEditorView: View {
    @ObservedObject var store: StudioStore
    let preset: PresetSpec
    var onApplied: () -> Void

    @Environment(\.dismiss) private var dismiss
    @State private var config: [String: ConfigValue]
    @State private var localError: String?

    init(store: StudioStore, preset: PresetSpec, onApplied: @escaping () -> Void) {
        self.store = store
        self.preset = preset
        self.onApplied = onApplied
        _config = State(initialValue: store.savedConfig(for: preset))
    }

    var body: some View {
        ZStack {
            AppBackground()

            ScrollView {
                VStack(alignment: .leading, spacing: 15) {
                    header
                    sourceCard

                    if preset.fields.isEmpty {
                        GlassCard {
                            EmptyHint(
                                icon: "wand.and.stars",
                                title: "Preset tự động",
                                message: "Preset này không cần thông số. Bấm VÁ & TẠO FILE để xử lý bundle đang chọn."
                            )
                        }
                    } else {
                        fieldsCard
                    }

                    applyArea
                }
                .padding(.horizontal, 16)
                .padding(.top, 10)
                .padding(.bottom, 24)
            }
            .scrollIndicators(.hidden)

            if store.isBusy {
                BusyOverlay(text: store.busyText)
                    .transition(.opacity)
                    .zIndex(20)
            }
        }
        .navigationTitle(preset.name)
        .navigationBarTitleDisplayMode(.inline)
        .toolbar {
            ToolbarItem(placement: .topBarLeading) {
                Button("Đóng") { dismiss() }
                    .foregroundStyle(StudioTheme.muted)
            }
            ToolbarItem(placement: .topBarTrailing) {
                Button("Reset") { resetConfig() }
                    .foregroundStyle(StudioTheme.muted)
                    .disabled(preset.fields.isEmpty)
            }
        }
        .alert("Không vá được", isPresented: localErrorBinding) {
            Button("OK", role: .cancel) { }
        } message: {
            Text(localError ?? "Lỗi không xác định.")
        }
        .preferredColorScheme(.dark)
    }

    private var header: some View {
        VStack(alignment: .leading, spacing: 9) {
            HStack {
                Pill(text: "\(preset.modeTitle) · P\(preset.id)", filled: true)
                Spacer()
                Pill(text: preset.fields.isEmpty ? "AUTO" : "\(preset.fields.count) FIELDS")
            }
            Text(preset.name)
                .font(.system(size: 27, weight: .black, design: .rounded))
                .foregroundStyle(StudioTheme.ink)
                .fixedSize(horizontal: false, vertical: true)
            Text("Chỉ áp dụng lên bundle đang chọn. App không thay đổi bundle khác trong IPA.")
                .font(.system(size: 12, weight: .medium, design: .rounded))
                .foregroundStyle(StudioTheme.muted)
                .fixedSize(horizontal: false, vertical: true)
        }
    }

    private var sourceCard: some View {
        GlassCard(padding: 13) {
            HStack(spacing: 10) {
                Image(systemName: store.sourceURL == nil ? "exclamationmark.circle" : "scope")
                    .font(.system(size: 15, weight: .semibold))
                    .foregroundStyle(store.sourceURL == nil ? StudioTheme.muted : StudioTheme.ink)
                VStack(alignment: .leading, spacing: 2) {
                    Text(store.selectedEntry?.name ?? "Chưa chọn bundle")
                        .font(.system(size: 12, weight: .semibold, design: .rounded))
                        .foregroundStyle(StudioTheme.ink)
                        .lineLimit(1)
                    Text(store.sourceDisplayName.isEmpty ? "Quay lại Home để nhập file" : store.sourceDisplayName)
                        .font(.system(size: 9.5, weight: .medium, design: .monospaced))
                        .foregroundStyle(StudioTheme.faint)
                        .lineLimit(1)
                }
                Spacer()
                Text(store.sourceKind?.title ?? "—")
                    .font(.system(size: 9, weight: .bold, design: .monospaced))
                    .foregroundStyle(StudioTheme.faint)
            }
        }
    }

    private var fieldsCard: some View {
        GlassCard {
            VStack(alignment: .leading, spacing: 0) {
                HStack {
                    SectionLabel(text: "Cấu hình")
                    Spacer()
                    Text("P\(preset.id)")
                        .font(.system(size: 10, weight: .bold, design: .monospaced))
                        .foregroundStyle(StudioTheme.faint)
                }
                .padding(.bottom, 4)

                ForEach(preset.fields) { field in
                    fieldView(field)
                        .padding(.vertical, 11)
                    if field.id != (preset.fields.last?.id ?? "") {
                        Divider().overlay(Color.white.opacity(0.08))
                    }
                }
            }
        }
    }

    @ViewBuilder
    private func fieldView(_ field: FieldSpec) -> some View {
        if field.isToggle {
            Toggle(isOn: boolBinding(for: field)) {
                Text(field.label)
                    .font(.system(size: 12.5, weight: .medium, design: .rounded))
                    .foregroundStyle(StudioTheme.ink)
                    .fixedSize(horizontal: false, vertical: true)
            }
            .tint(.white)
        } else if field.isColor {
            HStack(spacing: 12) {
                Text(field.label)
                    .font(.system(size: 12.5, weight: .medium, design: .rounded))
                    .foregroundStyle(StudioTheme.ink)
                    .fixedSize(horizontal: false, vertical: true)
                Spacer(minLength: 8)
                ColorPicker("", selection: colorBinding(for: field), supportsOpacity: false)
                    .labelsHidden()
                    .frame(width: 42)
            }
        } else if field.isNumber {
            VStack(alignment: .leading, spacing: 8) {
                HStack(spacing: 10) {
                    Text(field.label)
                        .font(.system(size: 12.5, weight: .medium, design: .rounded))
                        .foregroundStyle(StudioTheme.ink)
                        .fixedSize(horizontal: false, vertical: true)
                    Spacer(minLength: 8)
                    TextField("0", value: doubleBinding(for: field), format: .number.precision(.fractionLength(0...4)))
                        .keyboardType(.numbersAndPunctuation)
                        .multilineTextAlignment(.trailing)
                        .font(.system(size: 12, weight: .semibold, design: .monospaced))
                        .foregroundStyle(StudioTheme.ink)
                        .frame(width: 92)
                        .padding(.vertical, 6)
                        .padding(.horizontal, 8)
                        .background {
                            RoundedRectangle(cornerRadius: 10, style: .continuous)
                                .fill(Color.white.opacity(0.07))
                        }
                }
                if let range = field.range {
                    if let step = field.step, step > 0 {
                        Slider(value: doubleBinding(for: field), in: range, step: step)
                            .tint(.white)
                    } else {
                        Slider(value: doubleBinding(for: field), in: range)
                            .tint(.white)
                    }
                }
            }
        } else {
            VStack(alignment: .leading, spacing: 7) {
                Text(field.label)
                    .font(.system(size: 12.5, weight: .medium, design: .rounded))
                    .foregroundStyle(StudioTheme.ink)
                TextField("", text: stringBinding(for: field))
                    .font(.system(size: 12, weight: .medium, design: .monospaced))
                    .foregroundStyle(StudioTheme.ink)
                    .textInputAutocapitalization(.never)
                    .autocorrectionDisabled()
                    .padding(.vertical, 8)
                    .padding(.horizontal, 10)
                    .background {
                        RoundedRectangle(cornerRadius: 11, style: .continuous)
                            .fill(Color.white.opacity(0.07))
                    }
                    .overlay {
                        RoundedRectangle(cornerRadius: 11, style: .continuous)
                            .strokeBorder(Color.white.opacity(0.10), lineWidth: 1)
                    }
            }
        }
    }

    private var applyArea: some View {
        VStack(spacing: 9) {
            Button {
                apply()
            } label: {
                HStack(spacing: 9) {
                    if store.isBusy {
                        ProgressView().tint(.black)
                    } else {
                        Image(systemName: "bolt.fill")
                    }
                    Text(store.isBusy ? "ĐANG XỬ LÝ..." : "VÁ & TẠO FILE")
                }
            }
            .buttonStyle(PrimaryActionButtonStyle(enabled: store.canApply))
            .disabled(!store.canApply)

            Text("Bundle đã vá sẽ được đóng gói lại IPA và đưa sang tab Tải File.")
                .font(.system(size: 9.5, weight: .medium, design: .monospaced))
                .foregroundStyle(StudioTheme.faint)
                .multilineTextAlignment(.center)
        }
        .padding(.top, 4)
    }

    // MARK: - Actions

    private func apply() {
        guard !store.isBusy else { return }
        Task { @MainActor in
            let result = await store.apply(preset: preset, config: config)
            switch result {
            case .success:
                onApplied()
            case .failure(let error):
                localError = error.localizedDescription
            }
        }
    }

    private func resetConfig() {
        store.clearSavedConfig(for: preset)
        config = Dictionary(uniqueKeysWithValues: preset.fields.map { ($0.id, $0.initialValue) })
    }

    // MARK: - Bindings

    private func boolBinding(for field: FieldSpec) -> Binding<Bool> {
        Binding(
            get: { (config[field.id] ?? field.initialValue).boolValue },
            set: { config[field.id] = .bool($0) }
        )
    }

    private func doubleBinding(for field: FieldSpec) -> Binding<Double> {
        Binding(
            get: { (config[field.id] ?? field.initialValue).doubleValue },
            set: { config[field.id] = .number($0) }
        )
    }

    private func stringBinding(for field: FieldSpec) -> Binding<String> {
        Binding(
            get: { (config[field.id] ?? field.initialValue).stringValue },
            set: { config[field.id] = .string($0) }
        )
    }

    private func colorBinding(for field: FieldSpec) -> Binding<Color> {
        Binding(
            get: { Color(hex: (config[field.id] ?? field.initialValue).stringValue) },
            set: { config[field.id] = .string($0.hexString) }
        )
    }

    private var localErrorBinding: Binding<Bool> {
        Binding(
            get: { localError != nil },
            set: { if !$0 { localError = nil } }
        )
    }
}
