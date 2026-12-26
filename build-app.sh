#!/usr/bin/env bash
set -uo pipefail
cd "$(dirname "$0")"
FEAT=""
if grep -q 'custom-protocol' src-tauri/Cargo.toml; then FEAT="--features custom-protocol"; fi
echo "== 建置 release（前端嵌入，可獨立執行）=="
cargo build --release --manifest-path src-tauri/Cargo.toml $FEAT 2>&1 | tail -18
if [ -x src-tauri/target/release/inkword ]; then
  ls -lh src-tauri/target/release/inkword
  echo "完成，用 ./run.sh 啟動"
else
  echo "建置失敗，把上面錯誤貼給我"
fi
