#!/usr/bin/env bash
# Checks a served site like a visitor would: every file is byte for byte the one in dist, the game
# code is sent small, and the game starts in headless Chrome.
# Usage: bash tools/site/check.sh <https://address> ["rehearsal"]
# "rehearsal" sends the address to this computer and accepts its home-made certificate.
set -euo pipefail
site="${1:?address}"; mode="${2:-}"
host="${site#https://}"
tmp=$(mktemp -d); trap 'rm -rf "$tmp"' EXIT
fail() { echo "SITE CHECK FAIL: $*"; exit 1; }
extra=()
if [ "$mode" = rehearsal ]; then extra=(--insecure --resolve "$host:443:127.0.0.1"); fi
get() { curl -sS --fail --retry 5 --retry-all-errors --max-time 120 "${extra[@]}" "$@"; }

while IFS= read -r path; do
  f="${path#dist/}"
  get --compressed -o "$tmp/file" "$site/$f" || fail "couldn't fetch $f"
  cmp "$path" "$tmp/file" || fail "$f isn't this build's"
done < <(find dist -type f ! -name index.html)
get --compressed -o "$tmp/file" "$site/" && cmp dist/index.html "$tmp/file" || fail "the front page isn't the game"
echo "Every file matches $(cat dist/build.txt)"

js=$(cd dist && ls -S assets/*.js | head -1)
get -H 'Accept-Encoding: gzip' -D "$tmp/headers" -o /dev/null "$site/$js"
grep -Eiq '^content-encoding: gzip' "$tmp/headers" || fail "the game code isn't sent small"
grep -Eiq '^cache-control: no-cache' "$tmp/headers" || fail "browsers could keep an old build"

node --experimental-strip-types --no-warnings tools/site/open.ts "$site" "$mode" || fail "the game didn't start in Chrome"
echo "SITE CHECK PASS"
