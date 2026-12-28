#!/usr/bin/env bash
set -uo pipefail
cd "$(dirname "$0")"
REPO=ericlolo87/inkword
TAG=$(gh api repos/$REPO/releases/latest -q .tag_name)
VER=${TAG#v}
echo "最新：$TAG"
mkdir -p dist-dl
for f in InkWord_${VER}_amd64.deb InkWord_${VER}_amd64.AppImage InkWord_${VER}_x64-setup.exe InkWord_${VER}.flatpak; do
  gh release download "$TAG" -R "$REPO" -p "$f" -D dist-dl --clobber || true
done
ls -lh dist-dl | grep "$VER"
sudo apt install -y "./dist-dl/InkWord_${VER}_amd64.deb"
echo "已安裝 $VER（含 Windows 路徑修正與免路徑匯入）"
