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
