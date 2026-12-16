#!/usr/bin/env bash
# Fails if the Android release build depends on Google Play services, Firebase or other
# proprietary Google libraries. F-Droid rejects apps that contain them (see ADR 0003).
# Run from the repo root after `npx expo prebuild --platform android`.
set -euo pipefail

PATTERN='com\.google\.(firebase|android\.gms|android\.play|mlkit|android\.datatransport)'

tree=$(cd android && ./gradlew -q :app:dependencies --configuration releaseRuntimeClasspath --console=plain)
if hits=$(grep -E "$PATTERN" <<<"$tree"); then
  echo "Proprietary Google dependencies found in releaseRuntimeClasspath:" >&2
  grep -oE "$PATTERN[^ :]*:[^ :]+" <<<"$hits" | sort -u >&2
  echo >&2
  echo "Find the module that pulls them in with:" >&2
  echo "  (cd android && ./gradlew :app:dependencies --configuration releaseRuntimeClasspath)" >&2
  exit 1
fi
echo "OK: no Firebase or Google Play services in the release dependencies."
