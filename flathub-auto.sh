#!/usr/bin/env bash
# 自動建置 Flatpak：背景執行、失敗自動修正重試、成功自動驗證
set -uo pipefail
cd "$(dirname "$0")"
LOG=/tmp/flathub.log
RES=flathub-pr/BUILD-RESULT.txt
MAN=io.github.aro.inkword.json
if [ "${1:-}" = "--bg" ]; then
  nohup "$0" > /tmp/flathub-auto.log 2>&1 &
  echo "已在背景執行 PID $!"
  echo "看進度：tail -f /tmp/flathub.log"
  echo "看結果：cat $RES"
  exit 0
fi
mkdir -p flathub-pr
attempt=1
ok=0
while [ "$attempt" -le 3 ]; do
  echo "== 第 $attempt 次建置 $(date +%H:%M:%S) ==" | tee -a "$RES"
  flatpak-builder --user --install --force-clean --install-deps-from=flathub build-dir "$MAN" > "$LOG" 2>&1
  rc=$?
  if [ "$rc" -eq 0 ]; then ok=1; break; fi
  echo "失敗 rc=$rc，判斷原因…" | tee -a "$RES"
  if grep -q 'no loadable segments' "$LOG"; then
    echo "  工具鏈被 strip 壞 → 清 rofiles 快取" | tee -a "$RES"
    rm -rf .flatpak-builder/rofiles build-dir
  elif grep -q 'requires rustc' "$LOG"; then
    echo "  Rust 版本不足 → 重生 manifest（改用官方工具鏈）" | tee -a "$RES"
    python3 tools/flathub-manifest.py && rm -rf build-dir
  elif grep -qi 'webkit2gtk.*not found\|No package .*webkit' "$LOG"; then
    echo "  SDK 缺 webkit2gtk-4.1 → 換 SDK 分支" | tee -a "$RES"
    python3 tools/flathub-manifest.py && rm -rf build-dir
  elif grep -q 'Failed to download\|Connection timed out\|Could not resolve' "$LOG"; then
    echo "  網路暫時失敗 → 直接重試" | tee -a "$RES"
    sleep 10
  else
    echo "  未知錯誤，停止。最後 25 行：" | tee -a "$RES"
    tail -25 "$LOG" | tee -a "$RES"
    exit 1
  fi
  attempt=$((attempt+1))
done
if [ "$ok" != 1 ]; then
  echo "三次仍失敗，請把 $LOG 貼出來" | tee -a "$RES"
  exit 1
fi
echo "== 建置成功，驗證啟動 ==" | tee -a "$RES"
flatpak list --user | grep -i inkword | tee -a "$RES"
timeout 20 flatpak run io.github.aro.inkword > /tmp/fprun.log 2>&1 &
sleep 10
if pgrep -f 'io.github.aro.inkword' > /dev/null; then
  echo "啟動正常" | tee -a "$RES"
else
  echo "啟動異常，log：" | tee -a "$RES"
  tail -12 /tmp/fprun.log | tee -a "$RES"
fi
pkill -f 'io.github.aro.inkword' 2>/dev/null || true
echo "== 完成 ==" | tee -a "$RES"
echo "送審檔在 flathub-pr/，步驟見 flathub-pr/README.md" | tee -a "$RES"
tail -6 "$RES"
