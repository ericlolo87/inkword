# ink 版 Ubuntu 建置（Cubic）

1. 下載 Ubuntu 24.04 ISO，裝 Cubic：`sudo apt install cubic`
2. 開 Cubic，選 ISO，進到 chroot 終端
3. 把 tools/iso/seed.sh 複製進去執行：`bash seed.sh`
4. （可選）把 wall.png 放到 /usr/share/backgrounds/ink/
5. 回 Cubic 圖形介面，選 kernel、產生 ISO
6. 自家更新庫：本機跑 make-repo.sh，把 repo/ 放進 ISO 或 GitHub Pages
7. 用 VM 先開機測試，順了再寫 USB

工時：L1 約 4–8h；L2（repo＋session）10–15h。寒假足夠。
