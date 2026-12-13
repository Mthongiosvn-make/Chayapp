# MTHONG Studio iOS — Native IPA Studio

App iOS thật (SwiftUI native, không WebView, không file HTML) để:

- Nhập **IPA** hoặc **bundle UnityFS**.
- Tự quét `Payload/*.app` tìm bundle UnityFS.
- Vá bằng 13 preset iOS/ADR của MTHONG Studio V3.7.
- Ghi bundle đã vá trở lại IPA mà không đụng tới entry khác.
- Xuất file qua Files/Share Sheet.
- Build **IPA unsigned** hoàn toàn trên GitHub Actions, không cần Mac.

UI native 100%. Engine vá nhị phân chạy trong **JavaScriptCore** (không phải WebView/HTML); preset, tên field và default được sinh từ bản V3.7.

---

## 1. Đưa lên GitHub và build IPA

1. Tạo repository mới trên GitHub.
2. Giải nén zip và upload **toàn bộ nội dung bên trong** lên root repo — phải thấy `.github/workflows/build-ipa.yml`, `project.yml`, `Sources/`, `Resources/` ở ngay root (kéo-thả trên web GitHub cũng được).
3. Vào tab **Actions** → chọn **Build unsigned IPA** → **Run workflow**.
4. Đợi job `Build MTHONGStudio.ipa` chạy xong.
5. Vào job → mục **Artifacts** → tải `MTHONGStudio-unsigned-ipa`.
6. Giải nén artifact để lấy `MTHONGStudio-unsigned.ipa`.

Workflow dùng `macos-14`, cài XcodeGen, generate project, build với:

```text
CODE_SIGNING_ALLOWED=NO
CODE_SIGNING_REQUIRED=NO
CODE_SIGN_IDENTITY=""
```

Sau đó đóng gói `Payload/MTHONGStudio.app` thành IPA unsigned.

### Cài IPA lên máy

IPA tạo ra **chưa được ký**. Cần ký/cài bằng một trong các cách:

- Sideloadly
- AltStore / SideStore
- TrollStore (nếu máy phù hợp)
- ReSign bằng certificate cá nhân

Nếu IPA nguồn là bản App Store còn FairPlay/encrypted, cần **decrypt** trước khi cài lại trên máy không jailbreak. App này vá phần resource UnityFS; nó không phá FairPlay của Mach-O.

Nếu ký bằng certificate cá nhân, đổi `PRODUCT_BUNDLE_IDENTIFIER` trong `project.yml` (mặc định `com.mthongiosvn.studio`) cho khớp profile.

---

## 2. Dùng app

### Nhập file

- **Nhập IPA**: chọn file `.ipa`. App mở archive, quét `Payload/*.app`, tìm các file bắt đầu bằng `UnityFS\0`.
- **Nhập bundle UnityFS**: chọn file bundle thô (`shaders`, `optionalavatarres_commonab_shader`, `.unity3d`, `.bundle`, `.assets`...).

### Chọn bundle

- Preset iOS thường dùng `optionalavatarres_commonab_shader`.
- Preset ADR (3 & 4) thường dùng `shaders`.
- Nếu IPA có nhiều bundle, mở **Home** → **Bundle mục tiêu** để đổi.

### Vá và xuất

1. Mở tab **iOS** hoặc **ADR**.
2. Chọn preset.
3. Chỉnh thông số.
4. Bấm **VÁ & TẠO FILE**.
5. Sang tab **Tải File** → **Chia sẻ / Lưu File**.

Với IPA, app copy IPA gốc, mở archive ở chế độ update, thay đúng entry bundle, giữ nguyên toàn bộ entry còn lại. Không giải nén/đóng gói lại toàn bộ app.

---

## 3. Build local (nếu có Mac)

Yêu cầu:

- macOS + Xcode 15+
- XcodeGen: `brew install xcodegen`

```bash
xcodegen generate
./scripts/build_ipa.sh
```

Hoặc:

```bash
make ipa
```

Kết quả: `MTHONGStudio-unsigned.ipa`.

---

## 4. Cấu trúc project

```text
.
├── project.yml
├── Resources/
│   ├── Info.plist
│   ├── patcher.js              # engine vá UnityFS (JavaScriptCore)
│   ├── presets.json            # 13 preset + field/default
│   └── Assets.xcassets/
├── Sources/
│   ├── MTHONGStudioApp.swift
│   ├── Models.swift
│   ├── StudioStore.swift
│   ├── Theme.swift
│   ├── Services/
│   │   ├── Patcher.swift
│   │   └── IPAProcessor.swift
│   └── Views/
│       ├── RootView.swift
│       ├── HomeView.swift
│       ├── PresetBrowserView.swift
│       ├── PresetEditorView.swift
│       ├── DownloadView.swift
│       └── Components.swift
├── scripts/build_ipa.sh
└── .github/workflows/build-ipa.yml
```

### Luồng xử lý

```text
IPA
 └─ ZIPFoundation Archive (.read)
     ├─ quét entry Payload/*.app
     ├─ đọc 8 byte đầu mỗi entry
     └─ tìm "UnityFS\0"
          └─ chọn bundle
              └─ Patcher (JavaScriptCore)
                  └─ áp preset
                      └─ copy IPA → Archive (.update)
                          ├─ remove entry cũ
                          └─ add entry đã vá
                              └─ IPA đầu ra
```

Bundle thô đi thẳng qua `Patcher` rồi ghi file output.

---

## 5. Preset

13 preset lấy từ bản V3.7:

- P1 — Dị Tật Aim Head
- P2 — AimDrag Cân Cap USP
- P3 — Định vị Súng & Keo (X-Ray)
- P4 — Định vị Nhân vật (Hologram)
- P5 — Aimlock Đỉnh Đầu
- P6 — Antena Tay (Cột sóng)
- P7 — Aimlock Body 90%
- P8 — Aimlock Cổ (Neck Lock)
- P9 — Magic Bullet
- P10 — Aim Cằm Face Lock
- P11 — Aim Kín / Chống Tố Cáo
- P12 — Combo Antena + Aimlock Cổ
- P13 — Studio Aim Tự Do (Custom)

`presets.json` chứa field, kiểu dữ liệu, min/max/step và default. UI tự dựng form từ JSON, không hard-code từng preset.

---

## 6. Giới hạn kỹ thuật

- Bundle tối đa **512 MB** mỗi file (giới hạn bộ nhớ xử lý trên thiết bị).
- IPA phải là ZIP hợp lệ; không hỗ trợ file `.ipa` đang bị mã hoá toàn bộ.
- Không tìm thấy bundle → kiểm tra IPA có `Payload/*.app/...` và file bắt đầu bằng `UnityFS`.
- App chạy hoàn toàn trên thiết bị, không upload file.
- Build Actions là **unsigned**; GitHub không ký bằng certificate của bạn.

---

## 7. Ghi chú

- Không có WebView, không load HTML, không cần server.
- Patcher JS chỉ chạy trong JavaScriptCore và trả `Uint8Array` qua base64.
- Việc vá chỉ thay đổi bundle được chọn; các entry khác trong IPA giữ nguyên.
