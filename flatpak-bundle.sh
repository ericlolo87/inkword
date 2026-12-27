#!/usr/bin/env bash
# 產出單檔 Flatpak 安裝包（同學不用等 Flathub 審核就能裝）
set -uo pipefail
cd "$(dirname "$0")"
V=$(python3 -c "import json;print(json.load(open('package.json'))['version'])")
mkdir -p dist-dl
echo "== 匯出 Flatpak 倉庫 =="
flatpak-builder --user --repo=flatpak-repo --force-clean build-dir io.github.aro.inkword.json 2>&1 | tail -12
echo "== 打包成單檔 =="
flatpak build-bundle flatpak-repo "dist-dl/InkWord_${V}.flatpak" io.github.aro.inkword \
  --runtime-repo=https://flathub.org/repo/flathub.flatpakrepo
ls -lh "dist-dl/InkWord_${V}.flatpak"
echo "== 上傳到 Release v$V =="
gh release upload "v$V" "dist-dl/InkWord_${V}.flatpak" --clobber && echo "已上傳"
echo ""
echo "同學安裝方式："
echo "  flatpak install --user InkWord_${V}.flatpak"
echo "  flatpak run io.github.aro.inkword"
