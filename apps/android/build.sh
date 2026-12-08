#!/usr/bin/env bash
# Builds Flanr's Android app, a WebView of the web client, into build/flanr.apk.
#
# The app opens the dev server: over Tailscale on a phone, and at localhost:3000 in the emulator
# (run-emulator.sh forwards that port to the computer).
# The Tailscale address comes from DEV_TAILSCALE_URL in the repository's gitignored .env at
# build time and is never written into a committed file: the repository is public.
#
# Only the Android SDK's own tools are used (no Gradle), with the SDK at $ANDROID_HOME. The
# release key is made on the first build and kept outside the repository, in
# $FLANR_ANDROID_KEY_DIR (~/.config/flanr/android by default), so that every later build can
# update the installed app: a worktree that goes takes nothing with it.
set -euo pipefail

here="$(cd "$(dirname "$0")" && pwd)"
root="$(cd "$here/../.." && pwd)"
sdk="${ANDROID_HOME:-${ANDROID_SDK_ROOT:-/opt/android-sdk}}"
platform="${ANDROID_PLATFORM:-android-34}"
build_tools="${ANDROID_BUILD_TOOLS:-34.0.0}"
min_sdk=26
target_sdk=34

android_jar="$sdk/platforms/$platform/android.jar"
tools="$sdk/build-tools/$build_tools"
out="$here/build"
key_dir="${FLANR_ANDROID_KEY_DIR:-$HOME/.config/flanr/android}"
keystore="$key_dir/release.keystore"
key_properties="$key_dir/keystore.properties"

for command in javac keytool python3; do
  command -v "$command" >/dev/null || { echo "Missing $command." >&2; exit 1; }
done
for file in "$android_jar" "$tools/aapt2" "$tools/d8" "$tools/zipalign" "$tools/apksigner"; do
  [[ -e "$file" ]] || { echo "Missing $file; set ANDROID_HOME, ANDROID_PLATFORM or ANDROID_BUILD_TOOLS." >&2; exit 1; }
done

# One value from .env, without sourcing the whole file into the environment.
env_value() {
  [[ -f "$root/.env" ]] || return 0
  grep -E "^$1=" "$root/.env" | tail -n 1 | cut -d= -f2- | sed -e 's/^["'\'']//' -e 's/["'\'']$//'
}

device_url="$(env_value DEV_TAILSCALE_URL)"
if [[ -z "$device_url" ]]; then
  echo "DEV_TAILSCALE_URL is empty in $root/.env; the app would have no address to open on a phone." >&2
  exit 1
fi
device_url="${device_url%/}/"

rm -rf "$out"
mkdir -p "$out/generated-res/values" "$out/gen" "$out/classes" "$out/dex"

# The phone's address as a string resource, only in the build output.
escaped_url="$(printf '%s' "$device_url" | sed -e 's/&/\&amp;/g' -e 's/</\&lt;/g' -e "s/'/\\\\'/g")"
cat > "$out/generated-res/values/device.xml" <<EOF
<?xml version="1.0" encoding="utf-8"?>
<resources>
    <string name="device_url" translatable="false">$escaped_url</string>
</resources>
EOF

echo "Compiling resources"
"$tools/aapt2" compile --dir "$here/res" -o "$out/res.zip"
"$tools/aapt2" compile --dir "$out/generated-res" -o "$out/generated-res.zip"
"$tools/aapt2" link \
  -I "$android_jar" \
  --manifest "$here/AndroidManifest.xml" \
  --min-sdk-version "$min_sdk" \
  --target-sdk-version "$target_sdk" \
  --java "$out/gen" \
  -o "$out/unsigned.apk" \
  "$out/res.zip" "$out/generated-res.zip"

echo "Compiling Java"
javac --release 11 -nowarn -encoding UTF-8 \
  -classpath "$android_jar" \
  -d "$out/classes" \
  $(find "$here/src" "$out/gen" -name '*.java')
"$tools/d8" --release --min-api "$min_sdk" --lib "$android_jar" --output "$out/dex" \
  $(find "$out/classes" -name '*.class')
# Appended without touching the other entries: resources.arsc must stay uncompressed.
python3 -c 'import sys, zipfile; zipfile.ZipFile(sys.argv[1], "a", zipfile.ZIP_DEFLATED).write(sys.argv[2], "classes.dex")' \
  "$out/unsigned.apk" "$out/dex/classes.dex"

if [[ ! -f "$keystore" ]]; then
  echo "Making the release key in $keystore"
  mkdir -p "$key_dir"
  chmod 700 "$key_dir"
  password="$(head -c 24 /dev/urandom | base64 | tr -dc 'A-Za-z0-9')"
  keytool -genkeypair -keystore "$keystore" -storepass "$password" -keypass "$password" \
    -alias flanr -keyalg RSA -keysize 2048 -validity 10000 -dname "CN=Flanr" >/dev/null 2>&1
  printf 'password=%s\n' "$password" > "$key_properties"
  chmod 600 "$keystore" "$key_properties"
fi
password="$(grep -E '^password=' "$key_properties" | cut -d= -f2-)"

echo "Signing"
"$tools/zipalign" -f -p 4 "$out/unsigned.apk" "$out/aligned.apk"
"$tools/apksigner" sign --ks "$keystore" --ks-key-alias flanr \
  --ks-pass "pass:$password" --key-pass "pass:$password" \
  --out "$out/flanr.apk" "$out/aligned.apk"
"$tools/apksigner" verify "$out/flanr.apk"

echo "Built $out/flanr.apk"
