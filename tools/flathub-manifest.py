#!/usr/bin/env python3
import subprocess,os,io,json,glob,urllib.request
def sh(c):
    return subprocess.run(c,shell=True,capture_output=True,text=True).stdout.strip()
sh("flatpak remote-add --if-not-exists --user flathub https://flathub.org/repo/flathub.flatpakrepo")
refs=sh("flatpak remote-ls --user flathub --columns=ref")
avail=sorted({r.split('/')[-1] for r in refs.splitlines()
              if r.startswith('runtime/org.gnome.Sdk/x86_64/')},
             key=lambda s:[int(x) for x in s.split('.') if x.isdigit()],reverse=True)
cands=[b for b in avail if b in ("49","48","47")] or avail[:3]
def has_webkit(br):
    for base in [os.path.expanduser("~/.local/share/flatpak"),"/var/lib/flatpak"]:
        root="%s/runtime/org.gnome.Sdk/x86_64/%s/active/files"%(base,br)
        if not os.path.isdir(root): continue
        for pat in ["lib/pkgconfig/webkit2gtk-4.1.pc",
                    "lib/*/pkgconfig/webkit2gtk-4.1.pc",
                    "lib/pkgconfig/webkit2gtk-web-extension-4.1.pc"]:
            if glob.glob(os.path.join(root,pat)): return True
    return False
chosen=None
for br in cands:
    print("try GNOME SDK",br)
    sh("flatpak install -y --user --noninteractive org.gnome.Platform//%s org.gnome.Sdk//%s"%(br,br))
    if has_webkit(br):
        chosen=br;print("  webkit2gtk-4.1 found");break
    print("  no webkit2gtk-4.1, try older")
if not chosen:
    chosen="47";print("fallback runtime 47")
import tomlkit
d=tomlkit.parse(urllib.request.urlopen("https://static.rust-lang.org/dist/channel-rust-stable.toml").read().decode())
t=d["pkg"]["rust"]["target"]["x86_64-unknown-linux-gnu"]
print("standalone rust:",d["pkg"]["rust"]["version"])
rust={"name":"rust","buildsystem":"simple","build-options":{"strip":False,"no-debuginfo":True},
 "build-commands":["./install.sh --prefix=/app/rust-toolchain --disable-ldconfig --without=rust-docs"],
 "sources":[{"type":"archive","url":t["xz_url"],"sha256":t["xz_hash"]}]}
app={"name":"inkword","buildsystem":"simple","build-commands":[
 "cargo --offline build --release --manifest-path src-tauri/Cargo.toml",
 "install -Dm755 src-tauri/target/release/inkword /app/bin/inkword",
 "install -Dm644 packaging/io.github.aro.inkword.desktop /app/share/applications/io.github.aro.inkword.desktop",
 "install -Dm644 packaging/io.github.aro.inkword.metainfo.xml /app/share/metainfo/io.github.aro.inkword.metainfo.xml",
 "install -Dm644 src-tauri/icons/128x128.png /app/share/icons/hicolor/128x128/apps/io.github.aro.inkword.png",
 "install -Dm644 src-tauri/icons/32x32.png /app/share/icons/hicolor/32x32/apps/io.github.aro.inkword.png"],
 "sources":[{"type":"dir","path":".","skip":["node_modules","src-tauri/target","dist-dl","build-dir",".flatpak-builder",".git","tests/report.txt"]},"packaging/generated-sources.json"]}
m={"app-id":"io.github.aro.inkword","runtime":"org.gnome.Platform","runtime-version":chosen,
 "sdk":"org.gnome.Sdk","command":"inkword",
 "finish-args":["--share=ipc","--socket=fallback-x11","--socket=wayland","--device=dri",
  "--filesystem=home","--talk-name=org.freedesktop.portal.Desktop"],
 "build-options":{"env":{"CARGO_HOME":"/run/build/inkword/cargo",
   "PATH":"/app/rust-toolchain/bin:/usr/bin:/bin:/usr/sbin:/sbin"}},
 "cleanup":["/rust-toolchain"],
 "modules":[rust,app]}
json.dump(m,io.open('io.github.aro.inkword.json','w',encoding='utf-8'),ensure_ascii=False,indent=2)
print("manifest: runtime",chosen,"+ standalone rust")
