import Foundation
import SwiftUI
import UniformTypeIdentifiers

struct HomeView: View {
    @ObservedObject var store: StudioStore
    var onNavigate: (AppTab) -> Void

    @State private var showIPAPicker = false
    @State private var showBundlePicker = false

    var body: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: 16) {
                ScreenHeader(
                    eyebrow: "MTHONGIOSVN Studio",
                    title: "IPA Studio",
                    subtitle: "Vá UnityFS trực tiếp trên iPhone, đóng gói lại IPA và chia sẻ — không qua server."
                )
                .padding(.top, 6)

                importCard
                if store.sourceURL != nil {
                    sourceCard
                    bundleCard
                } else {
                    GlassCard {
                        EmptyHint(
                            icon: "shippingbox",
                            title: "Chưa có file",
                            message: "Nhập một IPA hoặc bundle UnityFS để bắt đầu. App tự quét Payload/*.app tìm bundle phù hợp."
                        )
                    }
                }

                quickActions
                logCard
                footer
            }
            .padding(.horizontal, 16)
            .padding(.bottom, 18)
        }
        .scrollIndicators(.hidden)
        .toolbar(.hidden, for: .navigationBar)
        .fileImporter(
            isPresented: $showIPAPicker,
            allowedContentTypes: [UTType(filenameExtension: "ipa") ?? .archive, .archive],
            allowsMultipleSelection: false
        ) { result in
            switch result {
            case .success(let urls):
                guard let url = urls.first else { return }
                Task { await store.importFile(url) }
            case .failure(let error):
                Task { @MainActor in
                    store.errorMessage = error.localizedDescription
                }
            }
        }
        .fileImporter(
            isPresented: $showBundlePicker,
            allowedContentTypes: [.data, .archive],
            allowsMultipleSelection: false
        ) { result in
            switch result {
            case .success(let urls):
                guard let url = urls.first else { return }
                Task { await store.importFile(url) }
            case .failure(let error):
                Task { @MainActor in
                    store.errorMessage = error.localizedDescription
                }
            }
        }
    }

    private var importCard: some View {
        GlassCard {
            VStack(alignment: .leading, spacing: 14) {
                HStack {
                    SectionLabel(text: "Nguồn dữ liệu")
                    Spacer()
                    HStack(spacing: 6) {
                        StatusDot()
                        Text("ON-DEVICE")
                            .font(.system(size: 9.5, weight: .bold, design: .monospaced))
                            .foregroundStyle(StudioTheme.muted)
                    }
                }

                Text("Chọn IPA hoặc UnityFS")
                    .font(.system(size: 20, weight: .bold, design: .rounded))
                    .foregroundStyle(StudioTheme.ink)

                Text("IPA sẽ được quét trong Payload/*.app. Bundle thô có thể vá trực tiếp rồi xuất file.")
                    .font(.system(size: 12.5, weight: .medium, design: .rounded))
                    .foregroundStyle(StudioTheme.muted)
                    .fixedSize(horizontal: false, vertical: true)

                Button {
                    showIPAPicker = true
                } label: {
                    Label("Nhập IPA", systemImage: "square.and.arrow.down.fill")
                }
                .buttonStyle(PrimaryActionButtonStyle(enabled: !store.isBusy))
                .disabled(store.isBusy)

                Button {
                    showBundlePicker = true
                } label: {
                    Label("Nhập bundle UnityFS", systemImage: "shippingbox.fill")
                }
                .buttonStyle(SecondaryActionButtonStyle())
                .disabled(store.isBusy)
            }
        }
    }

    private var sourceCard: some View {
        GlassCard {
            VStack(alignment: .leading, spacing: 13) {
                HStack(alignment: .top, spacing: 12) {
                    ZStack {
                        RoundedRectangle(cornerRadius: 14, style: .continuous)
                            .fill(Color.white.opacity(0.08))
                            .frame(width: 46, height: 46)
                        Image(systemName: store.sourceKind == .ipa ? "shippingbox.fill" : "doc.fill")
                            .font(.system(size: 18, weight: .semibold))
                            .foregroundStyle(StudioTheme.ink)
                    }
                    VStack(alignment: .leading, spacing: 4) {
                        Text(store.sourceDisplayName.isEmpty ? "File nguồn" : store.sourceDisplayName)
                            .font(.system(size: 14.5, weight: .bold, design: .rounded))
                            .foregroundStyle(StudioTheme.ink)
                            .lineLimit(2)
                        Text("\(store.sourceKind?.title ?? "—") · \(ByteCountFormatter.string(fromByteCount: store.sourceSize, countStyle: .file))")
                            .font(.system(size: 10.5, weight: .medium, design: .monospaced))
                            .foregroundStyle(StudioTheme.faint)
                    }
                    Spacer(minLength: 4)
                    Button {
                        store.clearSource()
                    } label: {
                        Image(systemName: "xmark")
                            .font(.system(size: 11, weight: .bold))
                            .foregroundStyle(StudioTheme.muted)
                            .frame(width: 30, height: 30)
                            .background(Circle().fill(Color.white.opacity(0.08)))
                    }
                    .buttonStyle(.plain)
                }

                Divider().overlay(Color.white.opacity(0.10))

                HStack(spacing: 8) {
                    StatTile(label: "Bundle", value: "\(store.entries.count)", icon: "square.stack.3d.up")
                    StatTile(label: "Đang chọn", value: store.selectedEntry?.sizeText ?? "—", icon: "scope")
                }
            }
        }
    }

    private var bundleCard: some View {
        GlassCard {
            VStack(alignment: .leading, spacing: 12) {
                HStack {
                    SectionLabel(text: "Bundle mục tiêu")
                    Spacer()
                    if let entry = store.selectedEntry, entry.isShader {
                        Pill(text: "SHADER")
                    }
                }

                if store.entries.count > 1 {
                    Picker(
                        "Bundle",
                        selection: Binding(
                            get: { store.selectedEntryID ?? store.entries.first?.id ?? "" },
                            set: { store.selectEntry($0) }
                        )
                    ) {
                        ForEach(store.entries) { entry in
                            Text(entry.name).tag(entry.id)
                        }
                    }
                    .pickerStyle(.menu)
                    .tint(.white)
                    .font(.system(size: 13, weight: .semibold, design: .rounded))

                    if let entry = store.selectedEntry {
                        Text(entry.relativePath.isEmpty ? entry.archivePath : entry.relativePath)
                            .font(.system(size: 10, weight: .regular, design: .monospaced))
                            .foregroundStyle(StudioTheme.faint)
                            .lineLimit(3)
                            .textSelection(.enabled)
                    }
                } else if let entry = store.selectedEntry {
                    HStack(spacing: 10) {
                        Image(systemName: "doc.badge.gearshape")
                            .foregroundStyle(StudioTheme.muted)
                        VStack(alignment: .leading, spacing: 3) {
                            Text(entry.name)
                                .font(.system(size: 13, weight: .semibold, design: .rounded))
                                .foregroundStyle(StudioTheme.ink)
                            Text(entry.relativePath.isEmpty ? "Raw UnityFS" : entry.relativePath)
                                .font(.system(size: 10, weight: .regular, design: .monospaced))
                                .foregroundStyle(StudioTheme.faint)
                                .lineLimit(2)
                        }
                    }
                }

                if store.isInspectingBundle {
                    HStack(spacing: 8) {
                        ProgressView().tint(.white).scaleEffect(0.8)
                        Text("Đang phân tích cấu trúc UnityFS...")
                            .font(.system(size: 10.5, weight: .medium, design: .monospaced))
                            .foregroundStyle(StudioTheme.faint)
                    }
                    .padding(.top, 2)
                } else if let info = store.selectedBundleInfo {
                    Divider().overlay(Color.white.opacity(0.08))
                    HStack(spacing: 12) {
                        Label("\(info.blocks) blocks", systemImage: "square.grid.2x2")
                        Label("\(info.nodes.count) nodes", systemImage: "list.bullet.indent")
                        Label("Offset \(info.dataStart)", systemImage: "arrow.right.to.line")
                    }
                    .font(.system(size: 10, weight: .medium, design: .monospaced))
                    .foregroundStyle(StudioTheme.muted)

                    if !info.nodes.isEmpty {
                        VStack(alignment: .leading, spacing: 4) {
                            ForEach(Array(info.nodes.prefix(4).enumerated()), id: \.offset) { _, node in
                                HStack {
                                    Text(node.name)
                                        .font(.system(size: 10, weight: .medium, design: .monospaced))
                                        .foregroundStyle(StudioTheme.ink.opacity(0.85))
                                        .lineLimit(1)
                                    Spacer()
                                    Text(ByteCountFormatter.string(fromByteCount: Int64(node.size), countStyle: .file))
                                        .font(.system(size: 9.5, weight: .regular, design: .monospaced))
                                        .foregroundStyle(StudioTheme.faint)
                                }
                            }
                            if info.nodes.count > 4 {
                                Text("+\(info.nodes.count - 4) node nội bộ khác")
                                    .font(.system(size: 9.5, weight: .medium, design: .monospaced))
                                    .foregroundStyle(StudioTheme.faint)
                            }
                        }
                        .padding(10)
                        .background {
                            RoundedRectangle(cornerRadius: 12, style: .continuous)
                                .fill(Color.white.opacity(0.04))
                        }
                    }
                }

            }
        }
    }

    private var quickActions: some View {
        VStack(alignment: .leading, spacing: 10) {
            SectionLabel(text: "Preset")
            HStack(spacing: 10) {
                quickButton(title: "iOS Studio", icon: "iphone", tab: .ios)
                quickButton(title: "ADR Color", icon: "paintpalette.fill", tab: .adr)
                quickButton(title: "Tải File", icon: "arrow.down.circle.fill", tab: .download)
            }
        }
    }

    private func quickButton(title: String, icon: String, tab: AppTab) -> some View {
        Button {
            onNavigate(tab)
        } label: {
            VStack(spacing: 8) {
                Image(systemName: icon)
                    .font(.system(size: 18, weight: .semibold))
                Text(title)
                    .font(.system(size: 10.5, weight: .bold, design: .rounded))
                    .lineLimit(1)
                    .minimumScaleFactor(0.7)
            }
            .foregroundStyle(StudioTheme.ink)
            .frame(maxWidth: .infinity, minHeight: 76)
            .background {
                RoundedRectangle(cornerRadius: 18, style: .continuous)
                    .fill(Color.white.opacity(0.06))
            }
            .overlay {
                RoundedRectangle(cornerRadius: 18, style: .continuous)
                    .strokeBorder(Color.white.opacity(0.16), lineWidth: 1)
            }
        }
        .buttonStyle(.plain)
    }

    private var logCard: some View {
        GlassCard {
            VStack(alignment: .leading, spacing: 10) {
                SectionLabel(text: "Nhật ký phiên")
                if store.log.isEmpty {
                    Text("Chưa có hoạt động.")
                        .font(.system(size: 12, weight: .medium, design: .rounded))
                        .foregroundStyle(StudioTheme.faint)
                } else {
                    ForEach(store.log.prefix(6)) { item in
                        HStack(alignment: .top, spacing: 8) {
                            Text(item.timeText)
                                .font(.system(size: 9.5, weight: .medium, design: .monospaced))
                                .foregroundStyle(StudioTheme.faint)
                                .frame(width: 52, alignment: .leading)
                            Text(item.text)
                                .font(.system(size: 11, weight: .medium, design: .rounded))
                                .foregroundStyle(StudioTheme.muted)
                                .fixedSize(horizontal: false, vertical: true)
                        }
                    }
                }
            }
        }
    }

    private var footer: some View {
        VStack(spacing: 6) {
            Text("MTHONGIOSVN STUDIO · NATIVE SWIFTUI · JAVASCRIPTCORE")
                .font(.system(size: 8.5, weight: .bold, design: .monospaced))
                .tracking(0.6)
                .foregroundStyle(StudioTheme.faint)
            Text("Không WebView · không HTML · xử lý 100% trên thiết bị")
                .font(.system(size: 9.5, weight: .medium, design: .rounded))
                .foregroundStyle(StudioTheme.faint.opacity(0.8))
        }
        .frame(maxWidth: .infinity)
        .padding(.top, 6)
    }
}
