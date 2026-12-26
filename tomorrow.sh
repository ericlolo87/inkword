#!/usr/bin/env bash
cd "$(dirname "$0")"
cat RESUME.md
echo
B=src-tauri/target/release/inkword
if [ ! -x "$B" ] || [ src-tauri/src/lib.rs -nt "$B" ] || [ src/index.html -nt "$B" ]; then
  ./force-build.sh
else
  echo "執行檔是新的，直接啟動"
fi
pkill -f 'target/release/inkword' 2>/dev/null || true
nohup ./run.sh >/tmp/inkword.log 2>&1 &
sleep 6
pgrep -a inkword | head -3
echo "接著：驗收 → 原生命令探測　然後　校對 → 一鍵安裝神經語音"
