#!/usr/bin/env bash
# 自動 fork／分支／提交／開 PR 到 flathub/flathub
set -uo pipefail
SRC=$(pwd)
APP=io.github.aro.inkword
BR="new-app-$APP"
echo "== 重生送審包（釘最新 tag）=="
./flathub-submit.sh > /dev/null
[ -f "flathub-pr/$APP.json" ] || { echo "送審 manifest 不存在"; exit 1; }
[ -f flathub-pr/generated-sources.json ] || { echo "離線相依不存在"; exit 1; }
USER=$(gh api user -q .login)
echo "GitHub 帳號：$USER"
echo "== fork flathub/flathub =="
gh repo fork flathub/flathub --clone=false --remote=false 2>/dev/null || echo "（fork 已存在）"
sleep 5
WORK=$(mktemp -d)
echo "== clone fork =="
git clone --depth 1 "https://github.com/$USER/flathub.git" "$WORK/flathub" || { echo "clone 失敗，稍等 10 秒再跑一次"; exit 1; }
cd "$WORK/flathub"
git checkout -b "$BR"
cp "$SRC/flathub-pr/$APP.json" .
cp "$SRC/flathub-pr/generated-sources.json" .
git add "$APP.json" generated-sources.json
git commit -q -m "Add $APP"
git push -u origin "$BR" || { echo "push 失敗"; exit 1; }
echo "== 開 PR =="
BODY=$(cat <<'BD'
Offline native Chinese word processor built with Tauri (Rust + WebKitGTK).

- License: MIT
- Runtime: org.gnome.Platform (webkit2gtk-4.1 available)
- Build is fully offline: all crates provided via generated-sources.json
- Source pinned to an upstream tag + commit
- AppStream metainfo and desktop file are installed by the manifest
- Three 16:9 screenshots are declared in the metainfo
- Locally built and launch-tested with flatpak-builder

Upstream: https://github.com/ericlolo87/inkword
BD
)
gh pr create --repo flathub/flathub --base master --head "$USER:$BR" \
  --title "Add $APP" --body "$BODY" && echo "PR 已送出"
cd "$SRC"
rm -rf "$WORK"
