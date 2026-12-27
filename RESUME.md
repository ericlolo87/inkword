# InkWord 復工筆記（2026-12-27 11:35 去奶奶家）

## 已完成
- v1.1.0 已發布 GitHub，deb / AppImage / Windows exe 三檔齊全
- 系統已安裝 1.1.0，排版正常
- 一鍵安裝腳本 install.sh 上線（同學貼一行就能裝）
- README 已改版，含三張 1920x1080 截圖
- 自動測試 73/73
- Flathub 送審包 flathub-pr/ 已產生（manifest 釘 v1.1.0 commit＋離線相依）
- 已修正 Rust 工具鏈被 strip 壞掉的問題（strip=False, no-debuginfo=True）

## 回來第一步
    ./flathub-auto.sh --bg

（背景跑、失敗會自動修正重試、成功自動驗證；進度 tail -f /tmp/flathub.log，結果 cat flathub-pr/BUILD-RESULT.txt）

現在是即時輸出，會看到下載與編譯進度（約 5–10 分鐘，有快取會更快）。
成功後：

    flatpak run io.github.aro.inkword

## 之後
- Flathub 開 PR（步驟在 flathub-pr/README.md）
- InkSlide 補到同標準（約 3 小時）
- InkCalc 從零（約 12–17 小時）
- 瀏覽器外殼（7–9 小時）
- Ubuntu remix（Cubic，6–8 小時）
