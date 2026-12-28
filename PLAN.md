# 開發時程（2026-12-28 重估）

優先序：InkCalc(Linux→Win10 22H2+) → InkSlide(Linux+Win) → ink瀏覽器(Linux+Win) → Android → 蘋果不做

## 可用時間
- 平日（學期中）：1h/天
- 假日：千問配额燒完前約 4h/天
- 12/31–1/2：改用「小小容器」手機開發（1–2h/天）或 Codespaces
- 1/18–1/19：段考，0
- 1/20 起寒假：平日 4–6h

## 里程碑
| 項目 | 工時 | 目標 |
|---|---|---|
| InkCalc 完成+Win | 10h | 1/5 |
| InkSlide+PPTX | 6h | 1/9 |
| ink 瀏覽器 | 8h | 1/14 |
| Android | 12h | 1/21 |
| ink 版 Ubuntu（L1+L2） | 15–23h | 1/24–1/28 |

## 手機開發（小小容器 / Codespaces）
- 容器內：code-server + node + git，改碼/測試/push
- Tauri 建置一律走 GitHub CI（Linux+Windows）
- 詳見 tools/phone-dev.sh
