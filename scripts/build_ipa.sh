#!/usr/bin/env bash
set -euo pipefail

cd "$(dirname "$0")/.."

if ! command -v xcodegen >/dev/null 2>&1; then
  echo "Cần XcodeGen: brew install xcodegen" >&2
  exit 1
fi

PROJECT_FILE="${PROJECT_FILE:-MTHONGStudio.xcodeproj}"
SCHEME="${SCHEME:-MTHONGStudio}"
CONFIGURATION="${CONFIGURATION:-Release}"
DERIVED_DATA_PATH="${DERIVED_DATA_PATH:-build}"
OUTPUT_IPA="${OUTPUT_IPA:-MTHONGStudio-unsigned.ipa}"

echo "==> Generating Xcode project..."
xcodegen generate

echo "==> Building ${SCHEME} (${CONFIGURATION})..."
xcodebuild \
  -project "$PROJECT_FILE" \
  -scheme "$SCHEME" \
  -configuration "$CONFIGURATION" \
  -sdk iphoneos \
  -destination 'generic/platform=iOS' \
  -derivedDataPath "$DERIVED_DATA_PATH" \
  CODE_SIGNING_ALLOWED=NO \
  CODE_SIGNING_REQUIRED=NO \
  CODE_SIGN_IDENTITY="" \
  build

APP_PATH=$(find "${DERIVED_DATA_PATH}/Build/Products/${CONFIGURATION}-iphoneos" -maxdepth 1 -name '*.app' -print -quit)
if [[ -z "$APP_PATH" ]]; then
  echo "Không tìm thấy file .app sau khi build." >&2
  exit 1
fi

echo "==> Packaging ${OUTPUT_IPA} from ${APP_PATH}..."
rm -rf Payload "$OUTPUT_IPA"
mkdir -p Payload
cp -R "$APP_PATH" Payload/
zip -qry "$OUTPUT_IPA" Payload
rm -rf Payload

echo "Đã tạo: $(pwd)/${OUTPUT_IPA}"
