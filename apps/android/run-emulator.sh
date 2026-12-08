#!/usr/bin/env bash
# Installs and opens the app in a running Android emulator (or a phone on USB), with the
# emulator's localhost:3000 forwarded to the dev server on this computer. Build it first with
# build.sh, and start the dev server.
set -euo pipefail

here="$(cd "$(dirname "$0")" && pwd)"
apk="$here/build/flanr.apk"
[[ -f "$apk" ]] || { echo "No $apk yet; run build.sh first." >&2; exit 1; }

adb wait-for-device
adb reverse tcp:3000 tcp:3000
adb install -r "$apk"
adb shell am start -n me.flanr.app/.MainActivity
