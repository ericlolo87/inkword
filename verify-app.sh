#!/usr/bin/env bash
set -uo pipefail
cd "$(dirname "$0")"
BIN=src-tauri/target/release/inkword
echo "== 等待 release 完成（最多 8 分鐘）=="
FRESH=0
for i in $(seq 1 96); do
  if [ -x "$BIN" ] && [ "$BIN" -nt src-tauri/src/lib.rs ]; then FRESH=1; break; fi
  sleep 5
done
[ -x "$BIN" ] || { echo "沒有執行檔，建置可能失敗"; exit 1; }
[ "$FRESH" = 1 ] && echo "OK 執行檔比 lib.rs 新" || echo "警告：執行檔比 lib.rs 舊，可能沒重編到"
ls -lh "$BIN"
echo "== 原生命令是否編進去 =="
for c in write_b64 tts_say spell_load piper_say piper_fetch; do
  if grep -a -q "$c" "$BIN"; then echo "OK   $c"; else echo "--   $c 沒編進去"; fi
done
echo "== 可否獨立執行 =="
DEV=$(python3 -c "import json;c=json.load(open('src-tauri/tauri.conf.json'));b=c.get('build') or {};print(b.get('devUrl') or '')")
if [ -n "$DEV" ]; then
  HOST=$(printf '%s' "$DEV" | sed -E 's#^https?://##; s#/$##')
  if grep -a -q "$HOST" "$BIN"; then
    echo "警告：仍含 $HOST → 請用 ./build-app.sh（會自動加 custom-protocol）"
  else
    echo "OK 不含 $HOST，可獨立執行"
  fi
else
  echo "OK 設定沒有 devUrl"
fi
echo "== 啟動 =="
pkill -f 'target/release/inkword' 2>/dev/null || true
nohup ./run.sh >/tmp/inkword.log 2>&1 &
sleep 6
pgrep -a inkword | head -3
tail -5 /tmp/inkword.log
echo "== 接下來在 App 裡 =="
echo "校對 → 一鍵安裝神經語音 → 試聽 → 朗讀"
echo "校對 → 拼寫檢查（字典晶片應顯示詞數）"
