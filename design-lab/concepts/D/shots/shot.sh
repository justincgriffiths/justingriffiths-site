#!/bin/bash
# shot.sh <html-file-in-D> <width> <height> <out-name> [hash]
D=/Users/justin/.claude/tmp/site-copyframes/concepts/D
CH="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
"$CH" --headless=new --disable-gpu --hide-scrollbars --virtual-time-budget=5000 \
  --screenshot="$D/shots/$4.png" --window-size="$2,$3" "file://$D/$1${5:+#$5}" >/dev/null 2>&1
rc=$?; echo "exit=$rc $D/shots/$4.png"; exit $rc
