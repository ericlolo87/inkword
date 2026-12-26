#!/usr/bin/env python3
import subprocess,json,re,os,io,urllib.request
def sh(c):
    r=subprocess.run(c,shell=True,capture_output=True,text=True)
    return r.stdout.strip()
refs=sh("flatpak remote-ls --user flathub --columns=ref")
br=sorted({r.split('/')[-1] for r in refs.splitlines()
           if r.startswith('runtime/org.gnome.Sdk/x86_64/')},
          key=lambda s:[int(x) for x in s.split('.') if x.isdigit()])
gb=br[-1] if br else "49"
print("gnome sdk branch:",gb)
sh("flatpak install -y --user --noninteractive org.gnome.Platform//%s org.gnome.Sdk//%s"%(gb,gb))
meta=sh("flatpak info -m org.gnome.Sdk//%s"%gb)
fb=None;cur=""
for line in meta.splitlines():
    if line.startswith('['): cur=line
    if 'versions=' in line and 'org.freedesktop.Sdk.Extension' in cur:
        fb=line.split('=',1)[1].strip().split(';')[0].strip()
if not fb: fb="25.08"
print("freedesktop extension branch:",fb)
sh("flatpak install -y --user --noninteractive org.freedesktop.Sdk.Extension.rust-stable//%s"%fb)
ver=None
for base in [os.path.expanduser("~/.local/share/flatpak"),"/var/lib/flatpak"]:
    p="%s/runtime/org.freedesktop.Sdk.Extension.rust-stable/x86_64/%s/active/files/bin/rustc"%(base,fb)
    if os.path.exists(p):
        m=re.search(r'rustc (\d+)\.(\d+)',sh('"%s" --version'%p))
        if m: ver=(int(m.group(1)),int(m.group(2)))
        break
print("sdk rustc:",ver)
NEED=(1,94)
app={"name":"inkword","buildsystem":"simple","build-commands":[
 "cargo --offline build --release --manifest-path src-tauri/Cargo.toml",
 "install -Dm755 src-tauri/target/release/inkword /app/bin/inkword",
 "install -Dm644 packaging/io.github.aro.inkword.desktop /app/share/applications/io.github.aro.inkword.desktop",
 "install -Dm644 packaging/io.github.aro.inkword.metainfo.xml /app/share/metainfo/io.github.aro.inkword.metainfo.xml",
 "install -Dm644 src-tauri/icons/128x128.png /app/share/icons/hicolor/128x128/apps/io.github.aro.inkword.png",
 "install -Dm644 src-tauri/icons/32x32.png /app/share/icons/hicolor/32x32/apps/io.github.aro.inkword.png"],
 "sources":[{"type":"dir","path":"."},"packaging/generated-sources.json"]}
m={"app-id":"io.github.aro.inkword","runtime":"org.gnome.Platform","runtime-version":gb,
 "sdk":"org.gnome.Sdk","command":"inkword",
 "finish-args":["--share=ipc","--socket=fallback-x11","--socket=wayland","--device=dri",
   "--filesystem=home","--talk-name=org.freedesktop.portal.Desktop"],
 "build-options":{"env":{"CARGO_HOME":"/run/build/inkword/cargo"}},
 "modules":[app]}
if ver and ver>=NEED:
    m["sdk-extensions"]=["org.freedesktop.Sdk.Extension.rust-stable"]
    m["build-options"]["append-path"]="/usr/lib/sdk/rust-stable/bin"
    print("use SDK rust extension")
else:
    import tomlkit
    d=tomlkit.parse(urllib.request.urlopen("https://static.rust-lang.org/dist/channel-rust-stable.toml").read().decode())
    t=d["pkg"]["rust"]["target"]["x86_64-unknown-linux-gnu"]
    url=t["xz_url"];sha=t["xz_hash"]
    print("use standalone rust:",d["pkg"]["rust"]["version"])
    m["modules"].insert(0,{"name":"rust","buildsystem":"simple",
      "build-commands":["./install.sh --prefix=/app/rust-toolchain --disable-ldconfig --without=rust-docs"],
      "sources":[{"type":"archive","url":url,"sha256":sha}]})
    m["build-options"]["env"]["PATH"]="/app/rust-toolchain/bin:/usr/bin:/bin:/usr/lib/sdk/rust-stable/bin"
    m["cleanup"]=["/rust-toolchain"]
json.dump(m,io.open('io.github.aro.inkword.json','w',encoding='utf-8'),ensure_ascii=False,indent=2)
print("manifest written")
