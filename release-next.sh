#!/usr/bin/env bash
set -uo pipefail
cd "$(dirname "$0")"
V=1.1.0
echo "== 1/6 自動測試 =="
npm test >/tmp/iwtest.log 2>&1 || { tail -25 /tmp/iwtest.log; echo "測試沒過，先修"; exit 1; }
tail -2 /tmp/iwtest.log
echo "== 2/6 版本與文件 =="
python3 - "$V" <<'PY'
import io,json,re,sys
v=sys.argv[1]
p=json.load(io.open('package.json',encoding='utf-8')); p['version']=v
json.dump(p,io.open('package.json','w',encoding='utf-8'),ensure_ascii=False,indent=2)
s=io.open('src-tauri/Cargo.toml',encoding='utf-8').read()
s=re.sub(r'^version\s*=\s*"[^"]+"','version = "'+v+'"',s,count=1,flags=re.M)
io.open('src-tauri/Cargo.toml','w',encoding='utf-8').write(s)
c=json.load(io.open('src-tauri/tauri.conf.json',encoding='utf-8')); c['version']=v
json.dump(c,io.open('src-tauri/tauri.conf.json','w',encoding='utf-8'),ensure_ascii=False,indent=2)
for f in ['README.md','install-release.sh','wait-release.sh']:
    try: t=io.open(f,encoding='utf-8').read()
    except FileNotFoundError: continue
    io.open(f,'w',encoding='utf-8').write(t.replace('1.0.0',v))
rel = """# InkWord """+v+"""

離線原生的中文文書處理器。不連線、不訂閱、不追蹤，檔案留在你自己的電腦。

## 安裝

Linux（Debian / Ubuntu / Zorin）

    sudo apt install ./InkWord_"""+v+"""_amd64.deb

Linux 免安裝（AppImage）

    chmod +x InkWord_"""+v+"""_amd64.AppImage
    ./InkWord_"""+v+"""_amd64.AppImage

Windows 10 / 11

    雙擊 InkWord_"""+v+"""_x64-setup.exe（WebView2 會自動補齊）

## 這一版新增

- 拼寫檢查：讀系統 hunspell 字典，中文成語錯字表，可取代 / 忽略 / 加入字典
- 追蹤修訂：打字、空白、換行、整行刪除都記錄，逐項或全部接受 / 拒絕
- 歷史差異比較：紅綠對照，自動挑不同版本，可還原到任一版本
- 正規表示式尋找 / 取代：預覽高亮、支援 $1 群組
- 表格排序 / 篩選：數值與文字自動判斷，標題箭頭指示
- 解方程式：一元一次、二次、負係數、無實根判定，附步驟
- 文件密碼保護：PBKDF2 + AES-256-GCM；另提供臉部快速解鎖（本機比對）
- .inkw 專屬格式：無損保存內容與註解
- 匯出 Word .docx：標題階層、表格、清單、圖片、數學點陣、修訂、頁尾浮水印
- 真正的分頁符：列印與匯出會換頁
- 自訂加框：9 色 + 粗細 + 圓角即時調整
- 頁面縮圖側欄：左右上下四向停駐 + 大小調整，點擊跳頁
- 外觀：淺色 / 深色 / 跟隨系統，六種主色
- 語音朗讀：Piper 神經中文語音（一鍵安裝），系統 TTS 備援，逐段高亮
- 匯出浮水印可開關，預設關

## 品質

- 命令列自動測試：71 項（語法、設定、原生命令、數學、加密、ZIP、差異、拼寫、臉部）
- App 內驗收：26 項；另有自動功能測試與原生命令探測
- CI 同時建置 Linux 與 Windows，測試沒過不會發布

## 已知限制

- PDF 匯入為文字層擷取，掃描檔會明確告知無法擷取
- 匯率為離線參考值，可自訂，非即時牌告
- 臉部解鎖為本機相似度比對，非高強度生物辨識，真正保護仍是密碼
"""
io.open('RELEASE.md','w',encoding='utf-8').write(rel)
m='packaging/io.github.aro.inkword.metainfo.xml'
try:
    t=io.open(m,encoding='utf-8').read()
    if 'version="'+v+'"' not in t:
        t=t.replace('<releases>','<releases>\n    <release version="'+v+'" date="'+__import__('datetime').date.today().isoformat()+'"/>',1)
        io.open(m,'w',encoding='utf-8').write(t)
except FileNotFoundError: pass
print('version ->',v)
PY
echo "== 3/6 鎖定檔 =="
cargo update -p inkword --manifest-path src-tauri/Cargo.toml 2>&1 | tail -3
echo "== 4/6 清理倉庫 =="
[ -f .gitignore ] || printf 'node_modules/\nsrc-tauri/target/\ndist-dl/\nbuild-dir/\n.flatpak-builder/\n*.log\ntests/report.txt\n' > .gitignore
for p in node_modules src-tauri/target dist-dl build-dir .flatpak-builder; do
  git rm -r --cached --quiet "$p" 2>/dev/null || true
done
git config http.postBuffer 524288000
git config http.lowSpeedLimit 0
git config http.lowSpeedTime 999999
echo "== 5/6 提交與標籤 =="
git add -A
git commit -q -m "release: v$V (spell, track changes, diff, docx, piper, thumbnails)" || echo "(沒有新變更)"
git push -q origin main || { echo "main 推送失敗"; exit 1; }
git tag -f "v$V" -m "InkWord v$V"
git push -f origin "v$V"
echo "== 6/6 等 CI =="
sleep 8
./wait-release.sh || true
