#!/usr/bin/env bash
cd "$(dirname "$0")"
echo "== 專案檔案 =="
echo "src/*.js = $(ls -1 src/*.js 2>/dev/null | wc -l) 支"
[ -f src/index.html ] && echo "index.html OK" || echo "index.html 不見了"
echo "== 執行檔 =="
FOUND=""
for p in src-tauri/target/release/inkword /usr/bin/inkword src-tauri/target/debug/inkword /usr/bin/ink-word; do
  if [ -x "$p" ]; then echo "OK   $p"; [ -z "$FOUND" ] && FOUND="$p"; else echo "--   $p"; fi
done
echo "== 已安裝套件 =="
dpkg -l 2>/dev/null | grep -iE 'ink-?word' || echo "（沒有 deb 安裝紀錄）"
echo "== Release 下載 =="
ls -1 dist-dl 2>/dev/null || echo "（沒有 dist-dl）"
cat > run.sh <<'RS'
#!/usr/bin/env bash
cd "$(dirname "$0")"
for p in src-tauri/target/release/inkword src-tauri/target/debug/inkword /usr/bin/inkword; do
  if [ -x "$p" ]; then exec "$p"; fi
done
exec npm run dev
RS
chmod +x run.sh
if [ -z "$FOUND" ]; then
  echo "== 找不到執行檔，開始重建（約 2–4 分鐘）=="
  ./build-app.sh
  FOUND=src-tauri/target/release/inkword
fi
mkdir -p ~/.local/share/applications
cat > ~/.local/share/applications/inkword-dev.desktop <<DE
[Desktop Entry]
Type=Application
Name=InkWord (開發版)
Comment=離線原生中文文書處理器
Exec=$HOME/inkword/run.sh
Icon=$HOME/inkword/src-tauri/icons/128x128.png
Terminal=false
Categories=Office;WordProcessor;
StartupWMClass=InkWord
DE
update-desktop-database ~/.local/share/applications 2>/dev/null || true
echo "== 結果 =="
[ -x "$FOUND" ] && echo "執行檔：$FOUND" || echo "仍然沒有執行檔，把上面輸出貼給我"
echo "啟動：./run.sh　（選單也會有「InkWord (開發版)」）"
