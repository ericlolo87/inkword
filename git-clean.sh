#!/usr/bin/env bash
set -uo pipefail
cd "$(dirname "$0")"
cat > .gitignore <<'GI'
node_modules/
src-tauri/target/
dist-dl/
build-dir/
.flatpak-builder/
.flatpak-builder*/
flatpak-build/
*.log
tests/report.txt
.need_rebuild
GI
echo "== 目前追蹤的肥檔案 =="
git ls-files -z | xargs -0 du -h 2>/dev/null | sort -rh | head -8
echo "== 從索引移除 build 產物（實體檔保留）=="
for p in node_modules src-tauri/target dist-dl build-dir .flatpak-builder flatpak-build; do
  git rm -r --cached --quiet "$p" 2>/dev/null && echo "untrack $p" || true
done
git fetch origin main --quiet 2>/dev/null || true
AHEAD=$(git rev-list --count origin/main..HEAD 2>/dev/null || echo 0)
echo "未推送 commit 數：$AHEAD"
if [ "$AHEAD" -gt 0 ]; then
  git reset --soft origin/main
  echo "已退回 origin/main（保留所有檔案），等等重新做一次乾淨 commit"
fi
git add -A
git commit -q -m "feat: spell check, piper sidecar, native probe, build tooling; chore: ignore build artifacts" || echo "(沒有變更)"
git config http.postBuffer 524288000
git config http.lowSpeedLimit 0
git config http.lowSpeedTime 999999
echo "== 倉庫大小 =="
git count-objects -vH | grep -E 'size-pack|count'
echo "== 推送 =="
git push origin main && echo "推送成功" || echo "推送仍失敗，把錯誤貼給我"
