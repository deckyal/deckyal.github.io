#!/usr/bin/env bash
set -euo pipefail
htpasswd -B "$HOME/.config/hugo-personal/htpasswd" admin
