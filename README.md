# InkWord 1.1.0

離線原生的中文文書處理器。**不連線、不訂閱、不追蹤**，檔案留在你自己的電腦。

Linux（deb / AppImage）與 Windows 10/11 三平台，同一份程式碼。

## 畫面

![packaging/shot-1.png](packaging/shot-1.png)

![packaging/shot-2.png](packaging/shot-2.png)

![packaging/shot-3.png](packaging/shot-3.png)

## 一鍵安裝（Linux x86_64）

    curl -fsSL https://raw.githubusercontent.com/ericlolo87/inkword/main/install.sh | bash

腳本會自動判斷：Debian/Ubuntu/Zorin 裝 deb，其他發行版裝 AppImage（免 root）。

強制免安裝版：

    curl -fsSL https://raw.githubusercontent.com/ericlolo87/inkword/main/install.sh | bash -s -- --appimage


## Flatpak 單檔（任何發行版）

到 Releases 下載 InkWord_1.1.0.flatpak，然後：

    flatpak install --user InkWord_1.1.0.flatpak
    flatpak run io.github.aro.inkword

沙箱執行、桌面整合完整；Flathub 上架審核中。

## 手動下載

到 [Releases](https://github.com/ericlolo87/inkword/releases/latest) 取得：

| 平台 | 檔案 |
|---|---|
| Debian / Ubuntu / Zorin | InkWord_1.1.0_amd64.deb |
| 其他 Linux（免安裝） | InkWord_1.1.0_amd64.AppImage |
| Windows 10 / 11 | InkWord_1.1.0_x64-setup.exe |

## 功能

| 分類 | 內容 |
|---|---|
| 編輯 | 多分頁、復原歷史、範本、註解、大綱、尋找取代、**正規表示式** |
| 標記 | 整段劃重點、字色、**自訂加框（9 色＋粗細＋圓角）** |
| 表格 | 快速表格、斑馬紋、統計、排序／篩選、長條／折線／圓餅圖 |
| 數學 | 分數、根號、上下標、**直式加減乘除（含部分積與餘數）** |
| 計算 | 運算式引擎、單位換算（含台制坪）、貨幣換算、**解方程式** |
| 校對 | 贅字檢查、**拼寫檢查（系統字典＋中文錯字表）**、**追蹤修訂** |
| 朗讀 | **Piper 神經中文語音**（一鍵安裝）、系統 TTS 備援、逐段高亮 |
| 檔案 | **.inkw 專屬格式**、**AES-256-GCM 密碼保護**、臉部快速解鎖 |
| 匯出 | **Word .docx**、HTML、TXT、Markdown、列印／PDF、可開關浮水印 |
| 匯入 | Word .docx、PDF 文字層、HTML、TXT、Markdown |
| 檢視 | **頁面縮圖側欄（四向停駐）**、淺色／深色／跟隨系統、六種主色、4:3 精簡 |
| 其他 | 多語（正體／簡體／English）、外掛商店、快捷鍵表 |

## 品質

    npm test

命令列自動測試 **73 項**（語法、設定、原生命令註冊、數學渲染、加密往返、ZIP 位元組、差異比對、拼寫、臉部相似度）。

App 內另有 **26 項驗收**、**自動功能測試**（真的點擊與打字）與 **原生命令探測**。

CI 同時建置 Linux 與 Windows，測試沒過不會發布。

## 開發

    npm install
    ./dev.sh          # 熱重載開發
    ./build-app.sh    # 建可獨立執行的 release
    ./run.sh          # 啟動
    npm test          # 自動測試

## 已知限制

- PDF 匯入為文字層擷取，掃描檔會明確告知無法擷取
- 匯率為離線參考值，可自訂，非即時牌告
- 臉部解鎖為本機相似度比對，非高強度生物辨識；真正保護仍是密碼

## 授權

MIT
