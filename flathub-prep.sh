#!/usr/bin/env bash
set -uo pipefail
cd "$(dirname "$0")"
mkdir -p tools packaging
BUILD=0
[ "${1:-}" = "--build" ] && BUILD=1
echo "== 1/7 工具鏈 =="
sudo apt-get update -qq
sudo apt-get install -y flatpak flatpak-builder appstream desktop-file-utils python3-pip cargo curl
echo "== 2/7 Flatpak runtime（首次約 1GB）=="
flatpak remote-add --if-not-exists --user flathub https://flathub.org/repo/flathub.flatpakrepo
flatpak install -y --user --noninteractive org.gnome.Platform//47 org.gnome.Sdk//47 org.freedesktop.Sdk.Extension.rust-stable//24.08 || true
echo "== 3/7 python 相依 =="
pip3 install --user -q tomlkit aiohttp 2>/dev/null || pip3 install --user -q --break-system-packages tomlkit aiohttp
echo "== 4/7 cargo 離線來源 =="
[ -f tools/flatpak-cargo-generator.py ] || curl -fsSL -o tools/flatpak-cargo-generator.py https://raw.githubusercontent.com/flatpak/flatpak-builder-tools/master/cargo/flatpak-cargo-generator.py
[ -f src-tauri/Cargo.lock ] || (cd src-tauri && cargo generate-lockfile)
python3 tools/flatpak-cargo-generator.py src-tauri/Cargo.lock -o packaging/generated-sources.json
ls -lh packaging/generated-sources.json
echo "== 5/7 manifest =="
python3 - <<'PY'
import io,json
m={"app-id":"io.github.aro.inkword","runtime":"org.gnome.Platform","runtime-version":"47",
"sdk":"org.gnome.Sdk","sdk-extensions":["org.freedesktop.Sdk.Extension.rust-stable"],
"command":"inkword",
"finish-args":["--share=ipc","--socket=fallback-x11","--socket=wayland","--device=dri",
"--filesystem=home","--talk-name=org.freedesktop.portal.Desktop"],
"build-options":{"append-path":"/usr/lib/sdk/rust-stable/bin",
"env":{"CARGO_HOME":"/run/build/inkword/cargo"}},
"modules":[{"name":"inkword","buildsystem":"simple","build-commands":[
"cargo --offline build --release --manifest-path src-tauri/Cargo.toml",
"install -Dm755 src-tauri/target/release/inkword /app/bin/inkword",
"install -Dm644 packaging/io.github.aro.inkword.desktop /app/share/applications/io.github.aro.inkword.desktop",
"install -Dm644 packaging/io.github.aro.inkword.metainfo.xml /app/share/metainfo/io.github.aro.inkword.metainfo.xml",
"install -Dm644 src-tauri/icons/128x128.png /app/share/icons/hicolor/128x128/apps/io.github.aro.inkword.png",
"install -Dm644 src-tauri/icons/32x32.png /app/share/icons/hicolor/32x32/apps/io.github.aro.inkword.png"],
"sources":[{"type":"dir","path":"."},"packaging/generated-sources.json"]}]}
json.dump(m,io.open('io.github.aro.inkword.json','w',encoding='utf-8'),ensure_ascii=False,indent=2)
print('io.github.aro.inkword.json written')
PY
echo "== 6/7 驗證 =="
appstreamcli validate --no-net packaging/io.github.aro.inkword.metainfo.xml || true
desktop-file-validate packaging/io.github.aro.inkword.desktop || true
echo "== 7/7 =="
if [ "$BUILD" = 1 ]; then
  flatpak-builder --user --install --force-clean --install-deps-from=flathub build-dir io.github.aro.inkword.json 2>&1 | tail -40
  echo "建置完成，執行：flatpak run io.github.aro.inkword"
else
  echo "準備完成。要本機建置請跑：./flathub-prep.sh --build"
fi
