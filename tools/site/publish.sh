#!/usr/bin/env bash
# Runs on the hub droplet as the "deploy" user: puts a browser build live.
# GitHub copies this and the build up, then runs it:  bash publish.sh "Build 12 abc1234"
# Reads site.tar.gz from this script's own folder. Everything is checked before the live site
# changes, then `live` is pointed at the new folder in one move, so nobody gets half a build.
set -euo pipefail
name="${1:?build name}"
dir="${SITE_DIR:-/opt/hub/downloads/portovela}"
pack="$(cd "$(dirname "$0")" && pwd)/site.tar.gz"
test -d "$dir" || { echo "ERROR: $dir isn't there. Run deploy/hub/add-to-hub.sh first (docs/deploy.md)."; exit 1; }

new="$dir/build-$(date -u +%Y%m%d%H%M%S)-$$"
mkdir "$new"
trap 'rm -rf "${new:?}"' EXIT   # only until it's live
tar -xzf "$pack" -C "$new"
for f in index.html build.txt; do
  test -s "$new/$f" || { echo "ERROR: the build has no $f. The live site hasn't changed."; exit 1; }
done
ls "$new"/assets/*.js > /dev/null 2>&1 || { echo "ERROR: the build has no game code. The live site hasn't changed."; exit 1; }
[ "$(cat "$new/build.txt")" = "$name" ] || { echo "ERROR: this isn't $name. The live site hasn't changed."; exit 1; }
chmod -R u=rwX,go=rX "$new"

ln -sfn "$(basename "$new")" "$dir/.live.new"
mv -Tf "$dir/.live.new" "$dir/live"
trap - EXIT
rm -f "$pack"
# Only the newest build is kept. To go back, re-run an older GitHub run (docs/deploy.md).
find "$dir" -mindepth 1 -maxdepth 1 -type d -name 'build-*' ! -name "$(basename "$new")" -exec rm -rf {} +
echo "Live: $name"
