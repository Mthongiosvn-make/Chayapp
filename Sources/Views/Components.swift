import SwiftUI

struct BottomBar: View {
    @Binding var selection: AppTab
    var hasOutput: Bool

    var body: some View {
        HStack(spacing: 4) {
            ForEach(AppTab.allCases) { tab in
                Button {
                    withAnimation(.easeOut(duration: 0.16)) {
                        selection = tab
                    }
                } label: {
                    VStack(spacing: 4) {
                        ZStack(alignment: .topTrailing) {
                            Image(systemName: tab.icon)
                                .font(.system(size: 16, weight: .semibold))
                            if tab == .download && hasOutput {
                                Circle()
                                    .fill(Color.white)
                                    .frame(width: 5, height: 5)
                                    .offset(x: 5, y: -3)
                            }
                        }
                        Text(tab.title)
                            .font(.system(size: 9.5, weight: .bold, design: .rounded))
                            .lineLimit(1)
                    }
                    .foregroundStyle(selection == tab ? Color.black : Color.white.opacity(0.62))
                    .frame(maxWidth: .infinity, minHeight: 48)
                    .background {
                        if selection == tab {
                            RoundedRectangle(cornerRadius: 17, style: .continuous)
                                .fill(Color.white)
                        }
                    }
                }
                .buttonStyle(.plain)
            }
        }
        .padding(6)
        .background {
            RoundedRectangle(cornerRadius: 24, style: .continuous)
                .fill(.ultraThinMaterial)
                .overlay {
                    RoundedRectangle(cornerRadius: 24, style: .continuous)
                        .fill(Color.black.opacity(0.35))
                }
        }
        .overlay {
            RoundedRectangle(cornerRadius: 24, style: .continuous)
                .strokeBorder(Color.white.opacity(0.20), lineWidth: 1)
        }
        .shadow(color: .black.opacity(0.55), radius: 20, x: 0, y: 12)
        .padding(.horizontal, 16)
        .padding(.top, 6)
        .padding(.bottom, 6)
    }
}

struct ScreenHeader: View {
    let eyebrow: String
    let title: String
    let subtitle: String

    var body: some View {
        VStack(alignment: .leading, spacing: 8) {
            HStack {
                Text(eyebrow.uppercased())
                    .font(.system(size: 10, weight: .bold, design: .monospaced))
                    .tracking(1.8)
                    .foregroundStyle(StudioTheme.muted)
                Spacer()
                Pill(text: "V3.9 NATIVE")
            }
            Text(title)
                .font(.system(size: 32, weight: .black, design: .rounded))
                .foregroundStyle(StudioTheme.ink)
                .minimumScaleFactor(0.72)
                .lineLimit(2)
            Text(subtitle)
                .font(.system(size: 13, weight: .medium, design: .rounded))
                .foregroundStyle(StudioTheme.muted)
                .fixedSize(horizontal: false, vertical: true)
        }
    }
}

struct StatTile: View {
    let label: String
    let value: String
    let icon: String

    var body: some View {
        VStack(alignment: .leading, spacing: 9) {
            HStack(spacing: 6) {
                Image(systemName: icon)
                    .font(.system(size: 11, weight: .semibold))
                Text(label.uppercased())
                    .font(.system(size: 9, weight: .bold, design: .monospaced))
                    .tracking(0.8)
            }
            .foregroundStyle(StudioTheme.faint)
            Text(value)
                .font(.system(size: 15, weight: .bold, design: .rounded))
                .foregroundStyle(StudioTheme.ink)
                .lineLimit(1)
                .minimumScaleFactor(0.7)
        }
        .frame(maxWidth: .infinity, alignment: .leading)
        .padding(13)
        .background {
            RoundedRectangle(cornerRadius: 17, style: .continuous)
                .fill(Color.white.opacity(0.055))
        }
        .overlay {
            RoundedRectangle(cornerRadius: 17, style: .continuous)
                .strokeBorder(Color.white.opacity(0.14), lineWidth: 1)
        }
    }
}

struct BusyOverlay: View {
    let text: String

    var body: some View {
        ZStack {
            Color.black.opacity(0.62).ignoresSafeArea()
            GlassCard {
                VStack(spacing: 15) {
                    ProgressView()
                        .tint(.white)
                        .scaleEffect(1.15)
                    Text(text)
                        .font(.system(size: 14, weight: .semibold, design: .rounded))
                        .foregroundStyle(StudioTheme.ink)
                        .multilineTextAlignment(.center)
                    Text("Äang xá»­ lÃ½ trÃªn thiáº¿t bá» Â· khÃ´ng upload")
                        .font(.system(size: 10.5, weight: .medium, design: .monospaced))
                        .foregroundStyle(StudioTheme.faint)
                }
                .frame(maxWidth: .infinity)
            }
            .padding(.horizontal, 34)
        }
    }
}

struct SummaryView: View {
    let summary: PatchSummary

    var body: some View {
        GlassCard {
            VStack(alignment: .leading, spacing: 12) {
                HStack {
                    SectionLabel(text: "Káº¿t quáº£ vÃ¡")
                    Spacer()
                    Pill(text: "\(summary.rows.count) Má»¤C")
                }
                if !summary.note.isEmpty {
                    Text(summary.note)
                        .font(.system(size: 12.5, weight: .medium, design: .rounded))
                        .foregroundStyle(StudioTheme.muted)
                        .fixedSize(horizontal: false, vertical: true)
                }
                if !summary.rows.isEmpty {
                    VStack(spacing: 0) {
                        if !summary.cols.isEmpty {
                            row(summary.cols, header: true)
                            Divider().overlay(Color.white.opacity(0.10))
                        }
                        ForEach(Array(summary.rows.prefix(24).indices), id: \.self) { index in
                            row(summary.rows[index], header: false)
                            Divider().overlay(Color.white.opacity(0.07))
                        }
                    }
                    if summary.rows.count > 24 {
                        Text("+\(summary.rows.count - 24) má»¥c khÃ¡c")
                            .font(.system(size: 10.5, weight: .medium, design: .monospaced))
                            .foregroundStyle(StudioTheme.faint)
                    }
                }
            }
        }
    }

    private func row(_ cells: [String], header: Bool) -> some View {
        HStack(alignment: .top, spacing: 8) {
            ForEach(cells.indices, id: \.self) { index in
                Text(cells[index])
                    .font(.system(size: header ? 9.5 : 10.5, weight: header ? .bold : .regular, design: .monospaced))
                    .foregroundStyle(header ? StudioTheme.faint : StudioTheme.ink.opacity(0.86))
                    .frame(maxWidth: .infinity, alignment: .leading)
                    .lineLimit(3)
            }
        }
        .padding(.vertical, 7)
    }
}

struct EmptyHint: View {
    let icon: String
    let title: String
    let message: String

    var body: some View {
        VStack(spacing: 12) {
            Image(systemName: icon)
                .font(.system(size: 28, weight: .light))
                .foregroundStyle(StudioTheme.muted)
            Text(title)
                .font(.system(size: 16, weight: .bold, design: .rounded))
                .foregroundStyle(StudioTheme.ink)
            Text(message)
                .font(.system(size: 12.5, weight: .medium, design: .rounded))
                .foregroundStyle(StudioTheme.muted)
                .multilineTextAlignment(.center)
                .fixedSize(horizontal: false, vertical: true)
        }
        .frame(maxWidth: .infinity)
        .padding(.vertical, 30)
        .padding(.horizontal, 18)
    }
}
