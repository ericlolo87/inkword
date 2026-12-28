# ink 版 Ubuntu 建置（Cubic）

1. 下載 Ubuntu 24.04 ISO，開 Cubic，選 ISO 進 chroot。
2. 把 tools/iso/seed.sh 拷進 chroot 執行：bash seed.sh
   （自動裝四个应用、品牌、深色預設、桌布、歡迎）
3. 放一張 wall.png 到 /usr/share/ink/wall.png（可選）。
4. 回 Cubic 繼續→產生 ISO。
5. 自建更新 repo：本機跑 make-repo.sh，把 repo/ 丢 GitHub Pages；
   ISO 內 /etc/apt/sources.list.d/ink.list 加 deb [trusted=yes] <repo> ./
6. VM 開機測試→實機。

工時：L1 4–8h、L2 10–15h。寒假足够。
