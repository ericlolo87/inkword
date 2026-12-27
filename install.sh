#!/usr/bin/env bash
# InkWord 一鍵安裝（Linux x86_64）
set -uo pipefail
REPO="ericlolo87/inkword"
MODE="${1:-auto}"
say(){ printf '%s\n' "$*"; }
has(){ command -v "$1" >/dev/null 2>&1; }
has curl || { say "需要 curl：sudo apt install -y curl"; exit 1; }
ARCH=$(uname -m)
if [ "$ARCH" != "x86_64" ]; then say "目前只提供 x86_64（偵測到 $ARCH）"; exit 1; fi
say "== 取得最新版本 =="
JSON=$(curl -fsSL "https://api.github.com/repos/$REPO/releases/latest") || { say "無法讀取 Release"; exit 1; }
TAG=$(printf '%s' "$JSON" | python3 -c 'import sys,json;print(json.load(sys.stdin)["tag_name"])' 2>/dev/null || true)
[ -n "$TAG" ] || TAG=$(printf '%s' "$JSON" | grep -m1 '"tag_name"' | cut -d'"' -f4)
[ -n "$TAG" ] || { say "解析版本失敗"; exit 1; }
VER=${TAG#v}
say "最新版本：$TAG"
BASE="https://github.com/$REPO/releases/download/$TAG"
TMP=$(mktemp -d)
trap 'rm -rf "$TMP"' EXIT
USE=appimage
if [ "$MODE" != "--appimage" ] && has dpkg && has apt; then USE=deb; fi
if [ "$MODE" = "--appimage" ]; then USE=appimage; fi
if [ "$USE" = deb ]; then
  say "== 下載 deb =="
  curl -fL --retry 3 -o "$TMP/inkword.deb" "$BASE/InkWord_${VER}_amd64.deb" || { say "下載失敗"; exit 1; }
  say "== 安裝（需要密碼）=="
  sudo apt install -y "$TMP/inkword.deb" || { say "安裝失敗"; exit 1; }
  say ""
  say "完成！啟動方式："
  say "  1) 應用程式選單搜尋 InkWord"
  say "  2) 或終端機輸入：inkword"
else
  say "== 下載 AppImage（免安裝）=="
  mkdir -p "$HOME/.local/bin" "$HOME/.local/share/applications" "$HOME/.local/share/icons"
  curl -fL --retry 3 -o "$HOME/.local/bin/inkword" "$BASE/InkWord_${VER}_amd64.AppImage" || { say "下載失敗"; exit 1; }
  chmod +x "$HOME/.local/bin/inkword"
  curl -fsL -o "$HOME/.local/share/icons/inkword.png" \
    "https://raw.githubusercontent.com/$REPO/main/src-tauri/icons/128x128.png" 2>/dev/null || true
  cat > "$HOME/.local/share/applications/inkword.desktop" <<DE
[Desktop Entry]
Type=Application
Name=InkWord
Comment=離線原生中文文書處理器
Exec=$HOME/.local/bin/inkword
Icon=$HOME/.local/share/icons/inkword.png
Terminal=false
Categories=Office;WordProcessor;
StartupWMClass=InkWord
DE
  update-desktop-database "$HOME/.local/share/applications" 2>/dev/null || true
  say ""
  say "完成！啟動方式："
  say "  1) 應用程式選單搜尋 InkWord"
  say "  2) 或終端機輸入：~/.local/bin/inkword"
  case ":$PATH:" in *":$HOME/.local/bin:"*) ;; *) say "（建議把 ~/.local/bin 加進 PATH）";; esac
fi
say ""
say "移除方式：sudo apt remove ink-word　或　rm ~/.local/bin/inkword"
