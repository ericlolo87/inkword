# InkWord — 阿羅印記

離線原生的中文文書處理器。自己的執行檔、自己的視窗、自己的檔案對話框；不連線、不訂閱、不追蹤。

## 功能

- 編輯：字型／字級、粗斜底刪除線、整段劃重點（同色再按＝清除）、文字加框、18 色重點盤
- 表格：快速表格、加刪列欄、標題列、斑馬紋、框線、長條／折線／圓餅圖、欄列加總平均
- 數學：分數、根號、n 次根、上下標、伸縮括號、直式加減乘除（餘數或繼續算小數）
- 換算：長度／重量／體積／面積（含坪、甲）／時間／資料／速度／溫度；貨幣匯率可自訂
- 校對：贅字與格式掃描、紅色警示、逐項修正；朗讀校對（語速／聲音／暫停）
- 檔案：匯入 Word／PDF、匯出 HTML／TXT／Markdown、多文件分頁、復原歷史、定時儲存
- 檢視：縮放 100–200%、深色跟隨系統、4:3 精簡、寬頁、極簡、放大鏡
- 擴充：JS 外掛（A 型）與原生側車（B 型），外掛商店可選清單安裝
- 多語：正體中文／简体中文／English
- 品質：內建 26 項驗收自檢、開機診斷、上架就緒判定

## 安裝

    sudo apt install ./InkWord_1.1.0_amd64.deb
    chmod +x InkWord_1.1.0_amd64.AppImage
    ./InkWord_1.1.0_amd64.AppImage

## Windows

下載 Release 的 InkWord_1.1.0_x64-setup.exe，雙擊安裝（WebView2 會自動補）。

## 建置

    npm install
    npm run dev
    npx tauri build --bundles deb,appimage

Linux 相依：libwebkit2gtk-4.1-dev build-essential curl wget file libxdo-dev libssl-dev libayatana-appindicator3-dev librsvg2-dev libfuse2

## 模組規格

安裝於 app_data_dir/modules/{id}/。manifest.json 必填 id、name、type（js 或 sidecar）；
A 型必填 entry，B 型必填 bin（平台鍵 linux-x86_64 / windows-x86_64）。

## 發布

    ./publish-github.sh

推送 tag 後 GitHub Actions 會自動建置 Linux 安裝檔並附上 Release。

## 授權

MIT © 2026 阿羅 Aro
