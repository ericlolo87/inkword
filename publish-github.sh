#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"
VER=$(python3 -c "import json;print(json.load(open('package.json'))['version'])")
echo "== 語法驗證 =="
FAIL=0
for f in src/*.js; do
  if node --check "$f" >/dev/null 2>&1; then echo "  OK   $f"; else echo "  FAIL $f"; FAIL=1; fi
done
[ "$FAIL" = 0 ] || { echo "有語法錯誤，先修好"; exit 1; }
echo "== git =="
[ -d .git ] || git init -q
git config user.name >/dev/null 2>&1 || git config user.name "Aro"
git config user.email >/dev/null 2>&1 || git config user.email "aro@localhost"
git add -A
git commit -q -m "InkWord v$VER" || echo "  (沒有新變更)"
git tag -f "v$VER" -m "InkWord v$VER"
git branch -M main
echo "== 推送 =="
if command -v gh >/dev/null 2>&1 && gh auth status >/dev/null 2>&1; then
  git remote get-url origin >/dev/null 2>&1 || gh repo create inkword --public --source=. --remote=origin
  git push -u origin main
  git push -f origin "v$VER"
  echo "  已推 tag，Actions 會自動建 deb/AppImage 並附到 Release"
else
  echo "  請手動執行："
  echo "    git remote add origin https://github.com/ericlolo87/inkword.git"
  echo "    git push -u origin main"
  echo "    git push origin v$VER"
fi
echo "== 完成 v$VER =="
