#!/usr/bin/env bash
# Fails if an APK is larger than 40 MB. Build it for one processor type, as a phone would get it:
#   (cd android && ./gradlew assembleRelease -PreactNativeArchitectures=arm64-v8a)
set -euo pipefail

apk=${1:-android/app/build/outputs/apk/release/app-release.apk}
limit=$((40 * 1000 * 1000))

size=$(stat -c %s "$apk")
echo "$apk: $((size / 1000 / 1000)) MB ($size bytes), limit 40 MB"
if ((size > limit)); then
  echo "The APK is over the limit." >&2
  exit 1
fi
