#!/usr/bin/env bash
cd "$(dirname "$0")"
if pgrep -f flatpak-builder > /dev/null; then
  echo "狀態：建置中"
  if pgrep -f 'rustc|cargo' > /dev/null; then echo "階段：編譯 Rust"; else echo "階段：下載／準備環境"; fi
else
  echo "狀態：已結束"
fi
if [ -f /tmp/flathub.log ]; then
  echo "已跑：$(( ($(date +%s) - $(stat -c %Y /tmp/flathub.log)) )) 秒前有更新"
  echo "--- 最後 8 行 ---"
  tail -8 /tmp/flathub.log
fi
echo "--- 結果 ---"
tail -12 flathub-pr/BUILD-RESULT.txt 2>/dev/null || echo "(還沒有結果)"
du -sh .flatpak-builder 2>/dev/null
