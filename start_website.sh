#!/usr/bin/env bash
set -euo pipefail
cd -- "$(dirname -- "$0")"
export NVM_DIR="${NVM_DIR:-$HOME/.nvm}"
if [[ -s "$NVM_DIR/nvm.sh" ]]; then source "$NVM_DIR/nvm.sh"; nvm use 24; fi
for cmd in hugo npx nginx python3; do command -v "$cmd" >/dev/null || { echo "Missing $cmd"; exit 1; }; done
state="$HOME/.config/hugo-personal"
test -f "$state/htpasswd" || { echo 'Run install_local_cms.sh first'; exit 1; }
python3 - <<'PY'
import socket

# Check only the personal website's ports.
for port in (9000, 1314, 8082):
    with socket.socket() as sock:
        sock.setsockopt(socket.SOL_SOCKET, socket.SO_REUSEADDR, 1)
        try:
            sock.bind(('127.0.0.1', port))
        except OSError as error:
            raise SystemExit(f'Port {port}: {error}')
PY
run=$(mktemp -d "$state/run.XXXXXX")
ln -s "$state/htpasswd" "$run/htpasswd"
cp personal-nginx.conf "$run/nginx.conf"
mkdir -p "$run/logs"
nginx -t -p "$run/" -c nginx.conf
pids=()
# Stop only process groups launched by this script.
cleanup() {
    trap - EXIT INT TERM
    for p in "${pids[@]}"; do
        kill -- "-$p" 2>/dev/null || true
    done
    wait || true
    rm -rf "$run"
    rm -f "$state/launcher.pid"
}
trap cleanup EXIT
trap 'exit 0' INT TERM
printf '%s\n' "$$" > "$state/launcher.pid"
setsid hugo server -D --config ./hugo.toml --bind 127.0.0.1 --port 1314 --baseURL http://localhost:9000/ --appendPort=false > "$run/hugo.log" 2>&1 & pids+=("$!")
setsid env BIND_HOST=127.0.0.1 PORT=8082 npx --yes decap-server > "$run/decap.log" 2>&1 & pids+=("$!")
setsid nginx -p "$run/" -c nginx.conf -g 'daemon off;' & pids+=("$!")
echo 'Website: http://localhost:9000/ | CMS: http://localhost:9000/admin/'
echo "Logs: $run | Ctrl+C to stop"
wait -n "${pids[@]}"
echo 'A service exited; check logs below.'
for f in "$run"/*.log; do echo "--- $f"; tail -15 "$f"; done
