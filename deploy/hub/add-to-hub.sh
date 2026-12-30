#!/usr/bin/env bash
# One-time setup, run on the hub droplet as the deploy user (docs/deploy.md): gives Portovela its
# address. Adds a small file server to docker-compose.yml and a portovela.marz.gg block to the
# Caddyfile, checks both, starts only that service and reloads Caddy, so the other games stay up.
# If anything fails, both files go back as they were. Safe to run twice.
# Afterwards, put the same two blocks in the hub repo (MarcialPimentel/hub), the master copy.
set -euo pipefail
cd "${HUB_DIR:-/opt/hub}"   # HUB_DIR is only for rehearsing

stamp=$(date -u +%Y%m%d-%H%M%S)
cp docker-compose.yml "docker-compose.yml.before-portovela-$stamp"
cp Caddyfile "Caddyfile.before-portovela-$stamp"
added=0
undo() {
  if [ "$added" = 1 ]; then docker compose rm -sf portovela > /dev/null 2>&1 || true; fi
  # `cat >`, not `mv`: Caddy's container follows the original file.
  cat "docker-compose.yml.before-portovela-$stamp" > docker-compose.yml
  cat "Caddyfile.before-portovela-$stamp" > Caddyfile
  echo "ERROR: that didn't work. Both files are back as they were."
}
trap undo ERR

echo "==> 1/3 The folder"
mkdir -p downloads/portovela/build-none
if [ ! -e downloads/portovela/live ]; then
  echo '<!doctype html><meta charset="utf-8"><title>Portovela</title><p>The first build is on its way.' > downloads/portovela/build-none/index.html
  ln -s build-none downloads/portovela/live
fi

echo "==> 2/3 The file server"
if ! grep -q '^  portovela:' docker-compose.yml; then
  grep -q '^x-logging: &logging' docker-compose.yml
  grep -q '^volumes:' docker-compose.yml
  service=$(cat <<'SERVICE'
  # Portovela (repo: portovela, deploy/hub/add-to-hub.sh). A plain file server for the browser build in
  # ./downloads/portovela, which portovela's CI fills. Read-only, and nothing to lose on a restart.
  portovela:
    image: caddy:2
    restart: unless-stopped
    command: caddy file-server --root /srv/live --listen :8080
    volumes:
      - ./downloads/portovela:/srv:ro
    stop_grace_period: 5s
    healthcheck:
      test: ["CMD", "wget", "-q", "--spider", "http://localhost:8080/"]
      interval: 30s
      timeout: 5s
      retries: 3
      start_period: 5s
    logging: *logging
    mem_limit: 64m
    cpus: 0.25
SERVICE
)
  text=$(SERVICE="$service" awk '/^volumes:/ && !done { print ENVIRON["SERVICE"]; print ""; done=1 } { print }' docker-compose.yml)
  printf '%s\n' "$text" > docker-compose.yml
fi
docker compose config -q
added=1
docker compose up -d portovela

echo "==> 3/3 The address"
if ! grep -q '^portovela\.marz\.gg {' Caddyfile; then
  cat >> Caddyfile <<'CADDY'

# Portovela (repo: portovela). The browser build; portovela's CI uploads it.
# no-cache: browsers check for a newer build each visit instead of showing an old one.
portovela.marz.gg {
	encode gzip
	header Cache-Control "no-cache"
	reverse_proxy portovela:8080
}
CADDY
fi
docker compose exec -T caddy caddy validate --config /etc/caddy/Caddyfile --adapter caddyfile
docker compose exec -T caddy caddy reload --config /etc/caddy/Caddyfile --adapter caddyfile
trap - ERR
echo "Done. Now put a build there: docs/deploy.md, step 4."
