#!/usr/bin/env bash
set -uo pipefail
cd "$(dirname "$0")"
REPO=$(gh repo view --json nameWithOwner -q .nameWithOwner)
V=$(python3 -c "import json;print(json.load(open('package.json'))['version'])")
echo "倉庫：$REPO　本機版本：$V"
echo "== 本機三處版本 =="
python3 - <<'PY'
import json,re,io
p=json.load(open('package.json'))['version']
m=re.search(r'^version\s*=\s*"([^"]+)"',io.open('src-tauri/Cargo.toml',encoding='utf-8').read(),re.M)
t=json.load(open('src-tauri/tauri.conf.json')).get('version')
print('package.json',p,'／Cargo.toml',m.group(1) if m else '?','／tauri.conf',t)
PY
echo "== 遠端 main 的 package.json =="
gh api "repos/$REPO/contents/package.json" -q .content | base64 -d | python3 -c "import sys,json;print('remote',json.load(sys.stdin)['version'])"
echo "== 所有 Release =="
gh release list --limit 10
LATEST=$(gh api "repos/$REPO/releases/latest" -q .tag_name 2>/dev/null || echo none)
echo "GitHub 標記 Latest：$LATEST"
echo "== v$V 狀態 =="
gh api "repos/$REPO/releases/tags/v$V" -q '{tag:.tag_name,draft:.draft,prerelease:.prerelease,name:.name}'
if [ "$LATEST" != "v$V" ]; then
  echo "→ 修正：把 v$V 設為 Latest、非草稿、非預覽"
  gh release edit "v$V" --draft=false --prerelease=false --latest --title "InkWord v$V" --notes-file RELEASE.md
else
  gh release edit "v$V" --title "InkWord v$V" --notes-file RELEASE.md
fi
echo "== 資產清單 =="
gh release view "v$V" --json assets -q '.assets[].name'
echo "== 是否有未推送內容 =="
git status --porcelain | head -5
git log origin/main..HEAD --oneline | head -5
git push origin main 2>&1 | tail -2
gh repo edit "$REPO" --description "離線原生中文文書處理器 · Linux / Windows · Tauri" \
  --add-topic office --add-topic chinese --add-topic tauri --add-topic rust --add-topic offline 2>/dev/null || true
echo "== 修正後 Latest =="
gh api "repos/$REPO/releases/latest" -q .tag_name
