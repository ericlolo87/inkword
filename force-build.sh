#!/usr/bin/env bash
set -uo pipefail
cd "$(dirname "$0")"
python3 - <<'PY'
import io,re
s=io.open('src-tauri/src/lib.rs',encoding='utf-8').read()
blocks=re.findall(r'tauri::generate_handler!\[(.*?)\]',s,re.S)
print('generate_handler 區塊數：',len(blocks))
for i,b in enumerate(blocks):
    n=[x.strip() for x in b.split(',') if x.strip()]
    print('  區塊',i+1,'命令數',len(n),'含 piper_fetch：','piper_fetch' in n)
PY
echo "== 強制重編 =="
touch src-tauri/src/lib.rs
FEAT=""
if grep -q 'custom-protocol' src-tauri/Cargo.toml; then FEAT="--features custom-protocol"; fi
cargo build --release --manifest-path src-tauri/Cargo.toml $FEAT 2>&1 | tail -14
echo "== 位元組驗證 =="
python3 - <<'PY'
import os,time
b='src-tauri/target/release/inkword'
if not os.path.exists(b):
    print('沒有執行檔');raise SystemExit(1)
d=open(b,'rb').read()
need=['read_text','write_text','read_b64','write_b64','tts_probe','tts_say','tts_stop',
'spell_dicts','spell_load','piper_probe','piper_fetch','piper_say','piper_stop']
print('大小',len(d),'bytes　mtime',time.ctime(os.path.getmtime(b)))
bad=[]
for n in need:
    ok=n.encode() in d
    print(('OK   ' if ok else '--   ')+n)
    if not ok: bad.append(n)
print('明文未出現：',bad or '無')
print('注意：rustc 會把字串 match 最佳化，命令名不一定以明文存在。')
print('存在判定請用 App 內：驗收 → 原生命令探測（真實呼叫 14 個命令）。')
PY
