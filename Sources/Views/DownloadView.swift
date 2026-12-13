import Foundation
import SwiftUI

struct DownloadView: View {
    @ObservedObject var store: StudioStore
    var onNavigate: (AppTab) -> Void

    var body: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: 15) {
                ScreenHeader(
                    eyebrow: "OUTPUT",
                    title: "Tải File",
                    subtitle: "File đã vá nằm trong Documents/Exports. Chia sẻ sang Files hoặc app ký IPA để cài đặt."
                )
                .padding(.top, 6)

                if let outputURL = store.outputURL {
                    outputCard(outputURL)
                    if let summary = store.summary {
                        SummaryView(summary: summary)
                    }
                    installGuide
                } else {
                    GlassCard {
                        EmptyHint(
                            icon: "arrow.down.circle",
                            title: "Chưa có file đầu ra",
                            message: "Nhập file, chọn preset ở iOS/ADR rồi bấm VÁ & TẠO FILE. Kết quả sẽ xuất hiện tại đây."
                        )
                    }
                    HStack(spacing: 10) {
                        Button {
                            onNavigate(.home)
                        } label: {
                            Label("Về Home", systemImage: "house.fill")
                        }
                        .buttonStyle(SecondaryActionButtonStyle())
                        Button {
                            onNavigate(.ios)
                        } label: {
                            Label("Mở iOS", systemImage: "iphone")
                        }
                        .buttonStyle(SecondaryActionButtonStyle())
                    }
                }
            }
            .padding(.horizontal, 16)
            .padding(.bottom, 18)
        }
        .scrollIndicators(.hidden)
        .toolbar(.hidden, for: .navigationBar)
    }

    private func outputCard(_ outputURL: URL) -> some View {
        GlassCard {
            VStack(alignment: .leading, spacing: 14) {
                HStack {
                    SectionLabel(text: "File đã tạo")
                    Spacer()
                    Pill(text: "READY", filled: true)
                }

                HStack(spacing: 12) {
                    ZStack {
                        RoundedRectangle(cornerRadius: 15, style: .continuous)
                            .fill(Color.white.opacity(0.09))
                            .frame(width: 48, height: 48)
                        Image(systemName: "doc.zipper")
                            .font(.system(size: 19, weight: .semibold))
                            .foregroundStyle(StudioTheme.ink)
                    }
                    VStack(alignment: .leading, spacing: 4) {
                        Text(outputURL.lastPathComponent)
                            .font(.system(size: 14, weight: .bold, design: .rounded))
                            .foregroundStyle(StudioTheme.ink)
                            .lineLimit(2)
                        Text("\(store.outputSizeText) · \(store.lastPresetName.isEmpty ? "Preset" : store.lastPresetName)")
                            .font(.system(size: 10, weight: .medium, design: .monospaced))
                            .foregroundStyle(StudioTheme.faint)
                            .lineLimit(2)
                    }
                }

                ShareLink(item: outputURL) {
                    Label("Chia sẻ / Lưu File", systemImage: "square.and.arrow.up")
                }
                .buttonStyle(PrimaryActionButtonStyle())

                Button(role: .destructive) {
                    store.clearExports()
                } label: {
                    Label("Xóa file đã xuất", systemImage: "trash")
                }
                .buttonStyle(SecondaryActionButtonStyle())

                HStack(spacing: 8) {
                    InfoChip(icon: "checkmark.shield", text: "Giữ nguyên entry khác")
                    InfoChip(icon: "iphone", text: "IPA / UnityFS")
                }
            }
        }
    }

    private var installGuide: some View {
        GlassCard {
            VStack(alignment: .leading, spacing: 12) {
                SectionLabel(text: "Cài đặt")
                guideRow(number: "01", title: "Lưu file", text: "Bấm Chia sẻ / Lưu File → Save to Files.")
                guideRow(number: "02", title: "Ký IPA", text: "Dùng Sideloadly, AltStore hoặc TrollStore để ký/cài.")
                guideRow(number: "03", title: "Mở app", text: "IPA từ GitHub Actions là bản unsigned, cần ký trước khi cài.")
            }
        }
    }

    private func guideRow(number: String, title: String, text: String) -> some View {
        HStack(alignment: .top, spacing: 10) {
            Text(number)
                .font(.system(size: 9, weight: .black, design: .monospaced))
                .foregroundStyle(StudioTheme.void)
                .frame(width: 26, height: 26)
                .background(Circle().fill(Color.white))
            VStack(alignment: .leading, spacing: 2) {
                Text(title)
                    .font(.system(size: 12, weight: .bold, design: .rounded))
                    .foregroundStyle(StudioTheme.ink)
                Text(text)
                    .font(.system(size: 10.5, weight: .medium, design: .rounded))
                    .foregroundStyle(StudioTheme.muted)
                    .fixedSize(horizontal: false, vertical: true)
            }
        }
    }
}

struct InfoChip: View {
    let icon: String
    let text: String

    var body: some View {
        HStack(spacing: 5) {
            Image(systemName: icon)
                .font(.system(size: 9, weight: .semibold))
            Text(text)
                .font(.system(size: 9, weight: .medium, design: .monospaced))
                .lineLimit(1)
        }
        .foregroundStyle(StudioTheme.faint)
        .padding(.horizontal, 8)
        .padding(.vertical, 5)
        .background {
            Capsule().fill(Color.white.opacity(0.055))
        }
    }
}
