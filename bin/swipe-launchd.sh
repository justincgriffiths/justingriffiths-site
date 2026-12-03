#!/usr/bin/env bash
# swipe-launchd.sh: start the creative swipe sorter and its tunnel at login, and restart them if they stop.
# Installs two LaunchAgents: com.justin.swipe-server (pedal worktree creative-studio, bin/swipe.sh on 0.0.0.0:8765)
# and com.justin.swipe-tunnel (bin/swipe-tunnel.sh -> https://swipe.justingriffiths.com).
# Usage: bin/swipe-launchd.sh [install|uninstall]   Log: bin/swipe-launchd.log
set -uo pipefail
cd "$(dirname "$0")/.."
SITE="$PWD"; LOG="$SITE/bin/swipe-launchd.log"; LA="$HOME/Library/LaunchAgents"; UID_N=$(id -u)
SERVER_DIR="${SWIPE_SERVER_DIR:-/Users/justin/pedal/.claude/worktrees/creative-studio}"
ACTION="${1:-install}"
PATHS="/opt/homebrew/bin:/usr/local/bin:/usr/bin:/bin:/usr/sbin:/sbin"

plist() { # $1 label, $2 program, $3 workdir, $4 extra env xml
  cat <<EOF
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0"><dict>
  <key>Label</key><string>$1</string>
  <key>ProgramArguments</key><array><string>/bin/bash</string><string>$2</string></array>
  <key>WorkingDirectory</key><string>$3</string>
  <key>EnvironmentVariables</key><dict><key>PATH</key><string>$PATHS</string>$4</dict>
  <key>RunAtLoad</key><true/>
  <key>KeepAlive</key><true/>
  <key>ThrottleInterval</key><integer>15</integer>
  <key>StandardOutPath</key><string>/tmp/$1.out</string>
  <key>StandardErrorPath</key><string>/tmp/$1.out</string>
</dict></plist>
EOF
}

rc=0
for label in com.justin.swipe-server com.justin.swipe-tunnel; do
  launchctl bootout "gui/$UID_N/$label" 2>/dev/null
  rm -f "$LA/$label.plist"
done
if [ "$ACTION" = install ]; then
  [ -x "$SERVER_DIR/bin/swipe.sh" ] || { echo "no $SERVER_DIR/bin/swipe.sh" >&2; rc=1; }
  if [ $rc -eq 0 ]; then
    plist com.justin.swipe-server "$SERVER_DIR/bin/swipe.sh" "$SERVER_DIR" "<key>SWIPE_HOST</key><string>0.0.0.0</string>" > "$LA/com.justin.swipe-server.plist"
    plist com.justin.swipe-tunnel "$SITE/bin/swipe-tunnel.sh" "$SITE" "" > "$LA/com.justin.swipe-tunnel.plist"
    for label in com.justin.swipe-server com.justin.swipe-tunnel; do
      plutil -lint -s "$LA/$label.plist" && launchctl bootstrap "gui/$UID_N" "$LA/$label.plist" || rc=1
    done
  fi
fi
printf '[%s] argv=[%s] exit=%s\n' "$(date -u +%Y-%m-%dT%H:%M:%SZ)" "$*" "$rc" >> "$LOG"
echo "$ACTION exit=$rc"; exit $rc
