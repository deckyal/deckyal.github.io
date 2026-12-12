#!/usr/bin/env bash
set -euo pipefail
cd -- "$(dirname -- "$0")"
sudo apt install nginx apache2-utils
state="$HOME/.config/hugo-personal"
mkdir -p "$state"; chmod 700 "$state"
if [[ ! -f "$state/htpasswd" ]]; then (umask 077; htpasswd -cB "$state/htpasswd" admin); fi
chmod +x ./*.sh
