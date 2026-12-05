#!/usr/bin/env bash
# shoot.sh: screenshots for line-lab-v2 at 1440 (full page) and 390 (iframe wrappers, one per variant)
C=/Users/justin/.claude/tmp/site-copyframes/concepts
S=$C/line-lab-v2-shots
SHOT=/Users/justin/.claude/jobs/a66a4139/tmp/shot.sh
for v in v2a v2b v2c; do
  printf '<!doctype html><html><body style="margin:0;background:#888"><iframe src="../line-lab-v2.html#%s" style="width:390px;height:%spx;border:0;display:block;background:#fff"></iframe></body></html>\n' "$v" 2600 > "$S/w390-$v.html"
done
bash "$SHOT" "$C/line-lab-v2.html" "$S/full-1440.png" 1440 7400
for v in v2a v2b v2c; do
  bash "$SHOT" "$S/w390-$v.html" "$S/390-$v.png" 600 2600
done
rc=$?
exit $rc
