#!/usr/bin/env bash
# swipe-tunnel.sh: run the Cloudflare connector for https://swipe.justingriffiths.com (tunnel swipe-sorter-mac; config ~/.cloudflared/swipe.yml, made with cloudflared tunnel login/create/route dns on 2026-12-03).
# The sorter itself must be running too (pedal worktree creative-studio: bin/swipe.sh). Log: bin/swipe-tunnel.log
set -uo pipefail
cd "$(dirname "$0")/.."
LOG="bin/swipe-tunnel.log"
cloudflared tunnel --no-autoupdate --config "$HOME/.cloudflared/swipe.yml" run >> "$LOG.out" 2>&1
rc=$?
printf '[%s] argv=[%s] exit=%s\n' "$(date -u +%Y-%m-%dT%H:%M:%SZ)" "$*" "$rc" >> "$LOG"
exit $rc
