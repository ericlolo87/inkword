#!/usr/bin/env bash
set -uo pipefail
cd "$(dirname "$0")"
mkdir -p dist-dl
gh release download v1.0.0 -D dist-dl -p '*.deb' -p '*.AppImage' --clobber
ls -lh dist-dl
if ls dist-dl/*.deb >/dev/null 2>&1; then
  sudo apt install -y ./dist-dl/*.deb
  echo "已安裝 deb，執行 inkword 啟動"
fi
if ls dist-dl/*.AppImage >/dev/null 2>&1; then
  chmod +x dist-dl/*.AppImage
  echo "AppImage 可免安裝執行：./dist-dl/*.AppImage"
fi
echo "驗收：開啟打包版 → 商店安裝 hello → 模組自檢應 7 項通過 → 驗收分頁應 26/26"
