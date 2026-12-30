#!/usr/bin/env bash
# Rehearses the whole website on this computer, before the real server is touched: a stand-in hub,
# the real add-to-hub.sh and publish.sh, a broken build, and the site check. Needs Docker, and
# ports 80 and 443 free. Usage, after npm run build and writing dist/build.txt: bash tools/site/rehearse.sh
set -euo pipefail
name=$(cat dist/build.txt)
root=$(mktemp -d); export HUB_DIR="$root/hub"; export SITE_DIR="$HUB_DIR/downloads/portovela"
trap '(cd "$HUB_DIR" && docker compose down -v > /dev/null 2>&1) || true; rm -rf "$root"' EXIT
mkdir -p "$HUB_DIR" "$root/incoming"; chmod 755 "$root"
# local_certs: Caddy makes its own certificate and never asks the internet for one.
printf '{\n\tlocal_certs\n}\n\nother.localhost {\n\trespond "still here"\n}\n' > "$HUB_DIR/Caddyfile"
cat > "$HUB_DIR/docker-compose.yml" <<'YAML'
name: rehearsal
x-logging: &logging
  driver: json-file
services:
  caddy:
    image: caddy:2
    ports: ["127.0.0.1:80:80", "127.0.0.1:443:443"]
    volumes: ["./Caddyfile:/etc/caddy/Caddyfile:ro", "caddy_data:/data"]
    logging: *logging

volumes:
  caddy_data:
YAML
other() { curl -sS --insecure --retry 5 --retry-all-errors --resolve other.localhost:443:127.0.0.1 https://other.localhost | grep -q "still here" || { echo "ERROR: the other game went down"; exit 1; }; }
(cd "$HUB_DIR" && docker compose up -d caddy)
other
caddy_was=$(docker inspect --format '{{.State.StartedAt}}' "$(cd "$HUB_DIR" && docker compose ps -q caddy)")

echo "==> A broken Caddyfile: setup must put everything back"
cp "$HUB_DIR/Caddyfile" "$root/good"; echo 'nonsense {{{' >> "$HUB_DIR/Caddyfile"
cp "$HUB_DIR/Caddyfile" "$root/caddy.was"; cp "$HUB_DIR/docker-compose.yml" "$root/compose.was"
if bash deploy/hub/add-to-hub.sh; then echo "ERROR: it accepted a broken Caddyfile"; exit 1; fi
cmp "$HUB_DIR/Caddyfile" "$root/caddy.was"; cmp "$HUB_DIR/docker-compose.yml" "$root/compose.was"
cat "$root/good" > "$HUB_DIR/Caddyfile"

echo "==> Setup, twice"
bash deploy/hub/add-to-hub.sh; bash deploy/hub/add-to-hub.sh
[ "$(grep -c '^  portovela:' "$HUB_DIR/docker-compose.yml") $(grep -c '^portovela' "$HUB_DIR/Caddyfile")" = "1 1" ] || { echo "ERROR: added twice"; exit 1; }

cp tools/site/publish.sh "$root/incoming/"
publish() { bash "$root/incoming/publish.sh" "$name"; }
echo "==> Publish, then a broken build, then publish again"
tar -czf "$root/incoming/site.tar.gz" -C dist .; publish
first=$(readlink "$SITE_DIR/live")
mkdir "$root/broken"; echo half > "$root/broken/index.html"
tar -czf "$root/incoming/site.tar.gz" -C "$root/broken" .
if publish; then echo "ERROR: it published a broken build"; exit 1; fi
[ "$(readlink "$SITE_DIR/live")" = "$first" ] || { echo "ERROR: the broken build changed the live site"; exit 1; }
tar -czf "$root/incoming/site.tar.gz" -C dist .; publish
[ "$(find "$SITE_DIR" -mindepth 1 -maxdepth 1 -name 'build-*' | wc -l)" = 1 ] || { echo "ERROR: old builds left behind"; exit 1; }

bash tools/site/check.sh https://portovela.marz.gg rehearsal
other
[ "$caddy_was" = "$(docker inspect --format '{{.State.StartedAt}}' "$(cd "$HUB_DIR" && docker compose ps -q caddy)")" ] || { echo "ERROR: Caddy restarted, which would drop the other games"; exit 1; }
echo "REHEARSAL PASS"
