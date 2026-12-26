#!/usr/bin/env bash
cd "$(dirname "$0")"
for p in src-tauri/target/release/inkword /usr/bin/inkword; do
  if [ -x "$p" ]; then exec "$p"; fi
done
echo "沒有 release 執行檔，改用開發模式（會啟動 dev server）"
exec npm run dev
