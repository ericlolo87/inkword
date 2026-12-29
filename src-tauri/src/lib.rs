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

fn modules_dir(app: &tauri::AppHandle) -> Result<std::path::PathBuf, String> {
    use tauri::Manager;
    let d = app.path().app_data_dir().map_err(|e| e.to_string())?.join("modules");
    std::fs::create_dir_all(&d).map_err(|e| e.to_string())?;
    Ok(d)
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
            download_url,
            download_path,
            open_url,
            piper_probe,
            piper_fetch,
            piper_say,
            piper_stop,
            spell_dicts,
            spell_load,
            tts_probe,
            tts_say,
            tts_stop,
            write_b64,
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

#[tauri::command]
fn write_b64(path: String, data: String) -> Result<(), String> {
    fn val(c: u8) -> Option<u32> {
        match c {
            b'A'..=b'Z' => Some((c - b'A') as u32),
            b'a'..=b'z' => Some((c - b'a' + 26) as u32),
            b'0'..=b'9' => Some((c - b'0' + 52) as u32),
            b'+' => Some(62),
            b'/' => Some(63),
            _ => None,
        }
    }
    let mut out: Vec<u8> = Vec::new();
    let mut buf: u32 = 0;
    let mut bits: u32 = 0;
    for &c in data.as_bytes() {
        if c == b'=' || c == b'\n' || c == b'\r' { continue; }
        if let Some(v) = val(c) {
            buf = (buf << 6) | v;
            bits += 6;
            if bits >= 8 {
                bits -= 8;
                out.push(((buf >> bits) & 0xFF) as u8);
            }
        }
    }
    if let Some(p) = std::path::Path::new(&path).parent() {
        let _ = std::fs::create_dir_all(p);
    }
    std::fs::write(&path, out).map_err(|e| e.to_string())
}

#[tauri::command]
fn tts_probe() -> Result<Vec<String>, String> {
    let mut v = Vec::new();
    for b in ["spd-say", "espeak-ng", "espeak"] {
        if std::process::Command::new(b).arg("--version").output().is_ok() {
            v.push(b.to_string());
        }
    }
    Ok(v)
}

#[tauri::command]
fn tts_say(text: String, rate: Option<i32>, wait: Option<bool>) -> Result<String, String> {
    let r = rate.unwrap_or(0).clamp(-100, 100);
    let w = wait.unwrap_or(false);
    if std::process::Command::new("spd-say").arg("--version").output().is_ok() {
        let mut c = std::process::Command::new("spd-say");
        c.arg("-r").arg(r.to_string()).arg(&text);
        if w { c.status().map_err(|e| e.to_string())?; }
        else { c.spawn().map_err(|e| e.to_string())?; }
        return Ok("spd-say".into());
    }
    for b in ["espeak-ng", "espeak"] {
        if std::process::Command::new(b).arg("--version").output().is_ok() {
            let mut c = std::process::Command::new(b);
            c.arg("-v").arg("cmn").arg("-s").arg((175 + r).to_string()).arg(&text);
            if w { c.status().map_err(|e| e.to_string())?; }
            else { c.spawn().map_err(|e| e.to_string())?; }
            return Ok(b.into());
        }
    }
    Err("找不到語音引擎：sudo apt install speech-dispatcher espeak-ng".into())
}

#[tauri::command]
fn tts_stop() -> Result<(), String> {
    let _ = std::process::Command::new("spd-say").arg("-C").output();
    let _ = std::process::Command::new("pkill").arg("-f").arg("espeak").output();
    Ok(())
}

#[tauri::command]
fn spell_dicts() -> Result<Vec<String>, String> {
    let mut out = Vec::new();
    for d in ["/usr/share/hunspell", "/usr/share/myspell/dicts", "/usr/share/hunspell-1.7"] {
        if let Ok(rd) = std::fs::read_dir(d) {
            for e in rd.flatten() {
                let p = e.path();
                if p.extension().map(|x| x == "dic").unwrap_or(false) {
                    if let Some(s) = p.to_str() { out.push(s.to_string()); }
                }
            }
        }
    }
    out.sort();
    Ok(out)
}

#[tauri::command]
fn spell_load(path: String) -> Result<String, String> {
    let s = std::fs::read_to_string(&path).map_err(|e| e.to_string())?;
    let mut out: Vec<&str> = Vec::new();
    for (i, line) in s.lines().enumerate() {
        let t = line.trim();
        if i == 0 && t.parse::<usize>().is_ok() { continue; }
        let w = t.split('/').next().unwrap_or("").trim();
        if !w.is_empty() { out.push(w); }
    }
    Ok(out.join("\n"))
}

fn piper_root() -> std::path::PathBuf {
    if let Ok(h) = std::env::var("HOME") { return std::path::PathBuf::from(h).join(".local/share/inkword/piper"); }
    if let Ok(u) = std::env::var("USERPROFILE") { return std::path::PathBuf::from(u).join("AppData").join("Local").join("inkword").join("piper"); }
    std::env::temp_dir().join("inkword-piper")
}
fn piper_bin() -> std::path::PathBuf {
    piper_root().join("piper").join("piper")
}

#[tauri::command]
fn piper_probe() -> Result<Vec<String>, String> {
    let mut out = Vec::new();
    if piper_bin().exists() { out.push("BIN".to_string()); }
    if let Ok(rd) = std::fs::read_dir(piper_root().join("voices")) {
        for e in rd.flatten() {
            let p = e.path();
            if p.extension().map(|x| x == "onnx").unwrap_or(false) {
                if let Some(s) = p.to_str() { out.push(s.to_string()); }
            }
        }
    }
    Ok(out)
}

#[tauri::command]
fn piper_fetch(dry: Option<bool>) -> Result<String, String> {
    let root = piper_root();
    if dry.unwrap_or(false) {
        return Ok(format!("DRY bin={} model={}",
            piper_bin().to_string_lossy(),
            root.join("voices").join("zh_CN-huayan-medium.onnx").to_string_lossy()));
    }
    std::fs::create_dir_all(root.join("voices")).map_err(|e| e.to_string())?;
    let tar = root.join("piper.tar.gz");
    let url = "https://mirror.ghproxy.com/https://github.com/rhasspy/piper/releases/download/2023.11.14-2/piper_linux_x86_64.tar.gz";
    let st = std::process::Command::new("curl")
        .arg("-fL").arg("--retry").arg("3").arg("-o").arg(&tar).arg(url)
        .status().map_err(|e| e.to_string())?;
    if !st.success() { return Err("下載 Piper 失敗（檢查網路）".into()); }
    let st = std::process::Command::new("tar")
        .arg("-xzf").arg(&tar).arg("-C").arg(&root)
        .status().map_err(|e| e.to_string())?;
    if !st.success() { return Err("解壓 Piper 失敗".into()); }
    let base = "https://huggingface.co/rhasspy/piper-voices/resolve/main/zh/zh_CN/huayan/medium/zh_CN-huayan-medium.onnx";
    for suf in ["", ".json"] {
        let u = format!("{}{}", base, suf);
        let dest = root.join("voices").join(format!("zh_CN-huayan-medium.onnx{}", suf));
        let st = std::process::Command::new("curl")
            .arg("-fL").arg("--retry").arg("3").arg("-o").arg(&dest).arg(&u)
            .status().map_err(|e| e.to_string())?;
        if !st.success() { return Err("下載中文語音模型失敗".into()); }
    }
    Ok("Piper ＋ 中文語音模型安裝完成".into())
}

#[tauri::command]
fn piper_say(text: String, model: Option<String>, length: Option<f64>, wait: Option<bool>) -> Result<String, String> {
    let bin = piper_bin();
    if !bin.exists() { return Err("尚未安裝 Piper".into()); }
    let m = model.unwrap_or_else(|| {
        piper_root().join("voices").join("zh_CN-huayan-medium.onnx").to_string_lossy().to_string()
    });
    let wav = std::env::temp_dir().join("inkword-piper.wav");
    let mut c = std::process::Command::new(&bin);
    c.arg("--model").arg(&m).arg("--output_file").arg(&wav);
    if let Some(l) = length { c.arg("--length_scale").arg(format!("{:.2}", l.clamp(0.4, 2.5))); }
    let mut child = c.stdin(std::process::Stdio::piped())
        .stdout(std::process::Stdio::null())
        .stderr(std::process::Stdio::null())
        .spawn().map_err(|e| e.to_string())?;
    {
        use std::io::Write;
        if let Some(si) = child.stdin.as_mut() { let _ = si.write_all(text.as_bytes()); }
    }
    let _ = child.wait();
    let players = [["paplay", ""], ["aplay", "-q"], ["ffplay", "-nodisp -autoexit -loglevel quiet"]];
    for pair in players {
        let mut pc = std::process::Command::new(pair[0]);
        for a in pair[1].split_whitespace() { pc.arg(a); }
        pc.arg(&wav);
        if wait.unwrap_or(false) {
            if pc.status().is_ok() { return Ok(pair[0].into()); }
        } else if pc.spawn().is_ok() { return Ok(pair[0].into()); }
    }
    Err("找不到播放器：sudo apt install pulseaudio-utils".into())
}

#[tauri::command]
fn piper_stop() -> Result<(), String> {
    for n in ["piper", "paplay", "aplay", "ffplay"] {
        let _ = std::process::Command::new("pkill").arg("-f").arg(n).output();
    }
    Ok(())
}

#[tauri::command] fn download_path(name: String) -> Result<String, String> {
    let home = std::env::var("HOME").or_else(|_| std::env::var("USERPROFILE")).map_err(|e| e.to_string())?;
    let d = std::path::PathBuf::from(home).join("Downloads");
    std::fs::create_dir_all(&d).ok();
    Ok(d.join(name).to_string_lossy().to_string())
}
#[tauri::command] fn open_url(url: String) -> Result<(), String> {
    #[cfg(target_os = "linux")] let _ = std::process::Command::new("xdg-open").arg(&url).spawn();
    #[cfg(target_os = "windows")] let _ = std::process::Command::new("cmd").args(["/C", "start", "", &url]).spawn();
    Ok(())
}
#[tauri::command] fn download_url(url:String,path:String)->Result<(),String>{
  let st=std::process::Command::new("curl").args(["-fsSL","-o",&path,&url]).status().map_err(|e|e.to_string())?;
  if st.success(){Ok(())}else{Err("download failed".into())}
}
