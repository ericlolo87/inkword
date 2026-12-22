use serde::{Deserialize, Serialize};
use std::collections::HashMap;
use std::io::{BufRead, BufReader, Write};
use std::path::PathBuf;
use std::process::{Child, ChildStdin, Command, Stdio};
use std::sync::Mutex;
use tauri::{Emitter, Manager, State};

// ── 側車模組行程管理（B 型模組）──
struct Sidecar {
    child: Child,
    stdin: Option<ChildStdin>,
}

#[derive(Default)]
struct ProcTable(Mutex<HashMap<String, Sidecar>>);

#[derive(Serialize, Deserialize, Clone, Debug)]
struct Manifest {
    id: String,
    name: String,
    #[serde(default)]
    version: String,
    #[serde(default)]
    author: String,
    #[serde(default)]
    description: String,
    #[serde(rename ="type")]
    kind: String,
    #[serde(default)]
    entry: String,
    #[serde(default)]
    bin: HashMap<String, String>,
    #[serde(default)]
    permissions: Vec<String>,
}

#[derive(Serialize)]
struct ModuleInfo {
    manifest: Manifest,
    dir: String,
    enabled: bool,
}

fn modules_dir(app: &tauri::AppHandle) -> Result<PathBuf, String> {
    let base = app
        .path()
        .app_data_dir()
        .map_err(|e| format!("無法取得 app data 目錄: {e}"))?;
    let dir = base.join("modules");
    std::fs::create_dir_all(&dir).map_err(|e| format!("無法建立模組目錄: {e}"))?;
    Ok(dir)
}

fn disabled_flag(app: &tauri::AppHandle) -> PathBuf {
    app.path()
        .app_data_dir()
        .unwrap_or_else(|_| PathBuf::from("."))
        .join("disabled.json")
}

fn read_disabled(app: &tauri::AppHandle) -> Vec<String> {
    std::fs::read_to_string(disabled_flag(app))
        .ok()
        .and_then(|s| serde_json::from_str(&s).ok())
        .unwrap_or_default()
}

// ── 檔案系統 ──
#[tauri::command]
fn read_text(path: String) -> Result<String, String> {
    std::fs::read_to_string(&path).map_err(|e| format!("讀取失敗 {path}: {e}"))
}

#[tauri::command]
fn write_text(path: String, data: String) -> Result<u64, String> {
    if let Some(parent) = std::path::Path::new(&path).parent() {
        let _ = std::fs::create_dir_all(parent);
    }
    std::fs::write(&path, data.as_bytes()).map_err(|e| format!("寫入失敗 {path}: {e}"))?;
    Ok(data.len() as u64)
}

#[tauri::command]
fn file_exists(path: String) -> bool {
    std::path::Path::new(&path).is_file()
}

// ── 模組管理 ──
#[tauri::command]
fn list_modules(app: tauri::AppHandle) -> Result<Vec<ModuleInfo>, String> {
    let dir = modules_dir(&app)?;
    let disabled = read_disabled(&app);
    let mut out = Vec::new();
    let entries = std::fs::read_dir(&dir).map_err(|e| e.to_string())?;
    for ent in entries.flatten() {
        let p = ent.path();
        if !p.is_dir() {
            continue;
        }
        let mf = p.join("manifest.json");
        if !mf.is_file() {
            continue;
        }
        let raw = match std::fs::read_to_string(&mf) {
            Ok(s) => s,
            Err(_) => continue,
        };
        let manifest: Manifest = match serde_json::from_str(&raw) {
            Ok(m) => m,
            Err(_) => continue,
        };
        let enabled = !disabled.contains(&manifest.id);
        out.push(ModuleInfo {
            manifest,
            dir: p.to_string_lossy().to_string(),
            enabled,
        });
    }
    out.sort_by(|a, b| a.manifest.name.cmp(&b.manifest.name));
    Ok(out)
}

fn copy_dir(src: &PathBuf, dst: &PathBuf) -> Result<(), String> {
    std::fs::create_dir_all(dst).map_err(|e| e.to_string())?;
    for ent in std::fs::read_dir(src).map_err(|e| e.to_string())?.flatten() {
        let from = ent.path();
        let to = dst.join(ent.file_name());
        if from.is_dir() {
            copy_dir(&from, &to)?;
        } else {
            std::fs::copy(&from, &to).map_err(|e| e.to_string())?;
        }
    }
    Ok(())
}

#[tauri::command]
fn install_module(app: tauri::AppHandle, src: String) -> Result<Manifest, String> {
    let src_path = PathBuf::from(&src);
    let mf = src_path.join("manifest.json");
    if !mf.is_file() {
        return Err("這個資料夾沒有 manifest.json，不是有效的 InkWord 模組".into());
    }
    let raw = std::fs::read_to_string(&mf).map_err(|e| e.to_string())?;
    let manifest: Manifest =
        serde_json::from_str(&raw).map_err(|e| format!("manifest.json 格式錯誤: {e}"))?;
    if manifest.kind !="js" && manifest.kind !="sidecar" {
        return Err("type 必須是 js 或 sidecar".into());
    }
    if manifest.id.is_empty()
        || !manifest
            .id
            .chars()
            .all(|c| c.is_ascii_alphanumeric() || c == '-' || c == '_')
    {
        return Err("id 只能是英數、減號、底線".into());
    }
    let dst = modules_dir(&app)?.join(&manifest.id);
    if dst.exists() {
        std::fs::remove_dir_all(&dst).map_err(|e| e.to_string())?;
    }
    copy_dir(&src_path, &dst)?;

    #[cfg(unix)]
    {
        use std::os::unix::fs::PermissionsExt;
        for (_, rel) in manifest.bin.iter() {
            let bp = dst.join(rel);
            if bp.is_file() {
                let _ = std::fs::set_permissions(&bp, std::fs::Permissions::from_mode(0o755));
            }
        }
    }
    Ok(manifest)
}

#[tauri::command]
fn remove_module(app: tauri::AppHandle, id: String) -> Result<(), String> {
    let dir = modules_dir(&app)?.join(&id);
    if dir.exists() {
        std::fs::remove_dir_all(&dir).map_err(|e| e.to_string())?;
    }
    Ok(())
}

#[tauri::command]
fn set_module_enabled(app: tauri::AppHandle, id: String, enabled: bool) -> Result<(), String> {
    let mut list = read_disabled(&app);
    list.retain(|x| x != &id);
    if !enabled {
        list.push(id);
    }
    let p = disabled_flag(&app);
    if let Some(parent) = p.parent() {
        let _ = std::fs::create_dir_all(parent);
    }
    std::fs::write(&p, serde_json::to_string(&list).unwrap_or_default())
        .map_err(|e| e.to_string())
}

#[tauri::command]
fn modules_path(app: tauri::AppHandle) -> Result<String, String> {
    Ok(modules_dir(&app)?.to_string_lossy().to_string())
}

// ── B 型：原生側車行程 ──
#[tauri::command]
fn sidecar_start(
    app: tauri::AppHandle,
    table: State<'_, ProcTable>,
    id: String,
    bin: String,
    args: Vec<String>,
    cwd: Option<String>,
) -> Result<u32, String> {
    {
        let map = table.0.lock().map_err(|e| e.to_string())?;
        if map.contains_key(&id) {
            return Err(format!("側車 {id} 已經在執行"));
        }
    }
    let mut cmd = Command::new(&bin);
    cmd.args(&args)
        .stdin(Stdio::piped())
        .stdout(Stdio::piped())
        .stderr(Stdio::piped());
    if let Some(d) = cwd {
        cmd.current_dir(d);
    }
    let mut child = cmd.spawn().map_err(|e| format!("啟動 {bin} 失敗: {e}"))?;
    let pid = child.id();
    let stdin = child.stdin.take();
    let stdout = child.stdout.take();
    let stderr = child.stderr.take();

    if let Some(so) = stdout {
        let app2 = app.clone();
        let key = id.clone();
        std::thread::spawn(move || {
            let reader = BufReader::new(so);
            for line in reader.lines().map_while(Result::ok) {
                let _ = app2.emit(&format!("sidecar://stdout/{key}"), line);
            }
            let _ = app2.emit(&format!("sidecar://closed/{key}"),"stdout-end");
        });
    }
    if let Some(se) = stderr {
        let app3 = app.clone();
        let key = id.clone();
        std::thread::spawn(move || {
            let reader = BufReader::new(se);
            for line in reader.lines().map_while(Result::ok) {
                let _ = app3.emit(&format!("sidecar://stderr/{key}"), line);
            }
        });
    }

    table
        .0
        .lock()
        .map_err(|e| e.to_string())?
        .insert(id, Sidecar { child, stdin });
    Ok(pid)
}

#[tauri::command]
fn sidecar_write(table: State<'_, ProcTable>, id: String, data: String) -> Result<(), String> {
    let mut map = table.0.lock().map_err(|e| e.to_string())?;
    let sc = map.get_mut(&id).ok_or_else(|| format!("側車 {id} 不存在"))?;
    let si = sc.stdin.as_mut().ok_or("這支側車沒有 stdin")?;
    si.write_all(data.as_bytes()).map_err(|e| e.to_string())?;
    si.flush().map_err(|e| e.to_string())
}

#[tauri::command]
fn sidecar_stop(table: State<'_, ProcTable>, id: String) -> Result<(), String> {
    let mut map = table.0.lock().map_err(|e| e.to_string())?;
    if let Some(mut sc) = map.remove(&id) {
        let _ = sc.child.kill();
        let _ = sc.child.wait();
    }
    Ok(())
}

#[tauri::command]
fn sidecar_list(table: State<'_, ProcTable>) -> Result<Vec<String>, String> {
    let map = table.0.lock().map_err(|e| e.to_string())?;
    Ok(map.keys().cloned().collect())
}

#[tauri::command]
fn platform_tag() -> String {
    format!("{}-{}", std::env::consts::OS, std::env::consts::ARCH)
}

#[tauri::command]
fn app_version() -> String {
    env!("CARGO_PKG_VERSION").to_string()
}

#[tauri::command]
fn read_b64(path: String) -> Result<String, String> {
    let b = std::fs::read(&path).map_err(|e| format!("讀取失敗 {path}: {e}"))?;
    const T: &[u8] = b"ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
    let mut s = String::with_capacity((b.len() + 2) / 3 * 4);
    for c in b.chunks(3) {
        let n = ((c[0] as u32) << 16)
            | ((if c.len() > 1 { c[1] as u32 } else { 0 }) << 8)
            | (if c.len() > 2 { c[2] as u32 } else { 0 });
        s.push(T[((n >> 18) & 63) as usize] as char);
        s.push(T[((n >> 12) & 63) as usize] as char);
        s.push(if c.len() > 1 { T[((n >> 6) & 63) as usize] as char } else { '=' });
        s.push(if c.len() > 2 { T[(n & 63) as usize] as char } else { '=' });
    }
    Ok(s)
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_dialog::init())
        .manage(ProcTable::default())
        .invoke_handler(tauri::generate_handler![
read_text,
write_text,
file_exists,
list_modules,
install_module,
remove_module,
set_module_enabled,
modules_path,
sidecar_start,
sidecar_write,
sidecar_stop,
sidecar_list,
platform_tag,
app_version,
read_b64
])
        .build(tauri::generate_context!())
        .expect("InkWord 啟動失敗")
        .run(|app, event| {
            if let tauri::RunEvent::Exit = event {
                if let Some(t) = app.try_state::<ProcTable>() {
                    if let Ok(mut map) = t.0.lock() {
                        for (_, mut sc) in map.drain() {
                            let _ = sc.child.kill();
                        }
                    }
                }
            }
        });
}