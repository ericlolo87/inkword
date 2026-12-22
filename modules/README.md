# InkWord 模組規格 · 1.0.0-beta.1

模組安裝位置：`{app_data_dir}/modules/{id}/`
Linux 實際路徑：`~/.local/share/io.github.aro.inkword/modules/`

## manifest.json（必要）

| 欄位 | 必填 | 說明 |
|---|---|---|
| `id` | ✅ | 只能英數、`-`、`_` |
| `name` | ✅ | 顯示名稱 |
| `type` | ✅ | `js`（A 型）或 `sidecar`（B 型） |
| `entry` | A 必填 | ES module 入口，相對於模組目錄 |
| `bin` | B 必填 | 平台 → 執行檔相對路徑 |
| `version` `author` `description` | — | 顯示用 |
| `permissions` | — | 字串陣列，安裝時向使用者明示 |

平台鍵由 Rust `std::env::consts` 產生：`linux-x86_64`、`windows-x86_64`。

## A 型 · JS 模組

```json
{
  "id": "hello",
  "name": "範例模組",
  "type": "js",
  "entry": "index.js",
  "version": "1.0.0",
  "author": "阿羅",
  "description": "在功能區加一顆按鈕",
  "permissions": ["讀取文件內容", "插入內容"]
}