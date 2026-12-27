#!/usr/bin/env bash
set -uo pipefail
cd "$(dirname "$0")"
BUILD=0
[ "${1:-}" = "--build" ] && BUILD=1
echo "== 本機 manifest =="
python3 tools/flathub-manifest.py
echo "== 送審包 =="
mkdir -p flathub-pr
python3 - <<'PY'
import io,json,subprocess
m=json.load(io.open('io.github.aro.inkword.json',encoding='utf-8'))
tag=subprocess.run(['git','describe','--tags','--abbrev=0'],capture_output=True,text=True).stdout.strip() or 'v1.1.0'
sha=subprocess.run(['git','rev-list','-n1',tag],capture_output=True,text=True).stdout.strip()
mod=m['modules'][-1]
src=[]
for s in mod['sources']:
    if isinstance(s,dict) and s.get('type')=='dir':
        src.append({"type":"git","url":"https://github.com/ericlolo87/inkword.git","tag":tag,"commit":sha})
    elif s=='packaging/generated-sources.json':
        src.append('generated-sources.json')
    else:
        src.append(s)
mod['sources']=src
json.dump(m,io.open('flathub-pr/io.github.aro.inkword.json','w',encoding='utf-8'),ensure_ascii=False,indent=2)
print('送審 manifest：tag',tag,'commit',sha[:12])
PY
cp packaging/generated-sources.json flathub-pr/generated-sources.json
cat > flathub-pr/README.md <<'RM'
# Flathub 送審步驟

本資料夾兩個檔案就是要提交的內容：

- io.github.aro.inkword.json（manifest，來源指向 GitHub tag 與 commit）
- generated-sources.json（Cargo 離線相依，Flathub 建置時不連網抓 crate）

## 流程

1. Fork https://github.com/flathub/flathub
2. clone 你的 fork，建立分支 new-app-io.github.aro.inkword
3. 把本資料夾兩個檔案放到倉庫根目錄
4. commit 後 push，開 PR 到 flathub/flathub 的 master
5. PR 標題：Add io.github.aro.inkword
6. 等 flathubbot 自動建置，機器人會給測試安裝指令
7. 審核通過後倉庫會轉到 flathub/io.github.aro.inkword

## 本機先驗證

    ./flathub-submit.sh --build
    flatpak run io.github.aro.inkword

## 檢查重點

- app-id 與 metainfo / desktop / 圖示名稱一致
- command 為 inkword（與 mainBinaryName 相同）
- metainfo 有三張 16:9 截圖、release 版本與 tag 一致
- 建置全程離線（generated-sources.json 提供所有 crate）
RM
ls -lh flathub-pr
if [ "$BUILD" = 1 ]; then
  echo "== 本機 Flatpak 建置 =="
  flatpak-builder --user --install --force-clean --install-deps-from=flathub build-dir io.github.aro.inkword.json 2>&1 | tee /tmp/flathub.log
fi
