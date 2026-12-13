import SwiftUI

struct RootView: View {
    @StateObject private var store = StudioStore()
    @State private var tab: AppTab = .home

    var body: some View {
        ZStack {
            AppBackground()

            VStack(spacing: 0) {
                Group {
                    switch tab {
                    case .home:
                        NavigationStack {
                            HomeView(store: store) { tab = $0 }
                        }
                    case .ios:
                        NavigationStack {
                            PresetBrowserView(store: store, mode: "ios") {
                                tab = .download
                            }
                        }
                    case .adr:
                        NavigationStack {
                            PresetBrowserView(store: store, mode: "adr") {
                                tab = .download
                            }
                        }
                    case .download:
                        NavigationStack {
                            DownloadView(store: store) { tab = $0 }
                        }
                    }
                }
                .frame(maxWidth: .infinity, maxHeight: .infinity)

                BottomBar(selection: $tab, hasOutput: store.outputURL != nil)
            }
        }
        .tint(.white)
        .overlay {
            if store.isBusy {
                BusyOverlay(text: store.busyText)
                    .transition(.opacity)
                    .zIndex(50)
            }
        }
        .animation(.easeOut(duration: 0.18), value: store.isBusy)
        .alert("Không xử lý được", isPresented: alertBinding) {
            Button("OK", role: .cancel) { }
        } message: {
            Text(store.errorMessage ?? "Lỗi không xác định.")
        }
        .onOpenURL { url in
            Task { await store.importFile(url) }
        }
    }

    private var alertBinding: Binding<Bool> {
        Binding(
            get: { store.errorMessage != nil },
            set: { newValue in
                if !newValue { store.errorMessage = nil }
            }
        )
    }
}
