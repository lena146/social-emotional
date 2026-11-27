#!/bin/bash
# 교사용·학부모용 두 링크로 배포. 사용: bash deploy.sh "v0.2 메모"
set -e
cd "$(dirname "$0")"
MSG="${1:-update}"
for ROLE in teacher parent; do
  SITE=$( [ $ROLE = teacher ] && echo sel-proto-teacher || echo sel-proto-parent )
  rm -rf dist-$ROLE
  VITE_ROLE=$ROLE npx vite build --outDir dist-$ROLE >/dev/null
  npx --yes netlify-cli deploy --prod --no-build --dir dist-$ROLE --site $SITE --message "$MSG" 2>&1 | grep -E "Production URL|Deployed to production|Error" || true
done
