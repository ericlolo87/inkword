#!/usr/bin/env bash
set -uo pipefail
cd "$(dirname "$0")"
REPO="https://github.com/ericlolo87/inkword"
python3 - "$REPO" <<'PY'
import io,json,sys
repo=sys.argv[1]
for p in ['README.md','RELEASE.md','publish-github.sh',
          'packaging/io.github.aro.inkword.metainfo.xml']:
    try: s=io.open(p,encoding='utf-8').read()
    except FileNotFoundError: continue
    o=s
    s=s.replace('https://github.com/yourname/inkword',repo)
    s=s.replace('https://github.com/<你的帳號>/inkword.git',repo+'.git')
    s=s.replace('inkword_1.0.0_amd64.deb','InkWord_1.0.0_amd64.deb')
    if s!=o:
        io.open(p,'w',encoding='utf-8').write(s);print('fixed',p)
pkg=json.load(io.open('package.json',encoding='utf-8'))
pkg['license']='MIT';pkg['author']='阿羅 Aro'
pkg['repository']={'type':'git','url':repo+'.git'};pkg['homepage']=repo
json.dump(pkg,io.open('package.json','w',encoding='utf-8'),ensure_ascii=False,indent=2)
print('package.json metadata ok')
PY
if ! grep -q '^  windows:' .github/workflows/release.yml; then
cat >> .github/workflows/release.yml <<'YW'
  windows:
    runs-on: windows-latest
    timeout-minutes: 45
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 22
      - uses: dtolnay/rust-toolchain@stable
      - uses: Swatinem/rust-cache@v2
        with:
          workspaces: src-tauri
      - name: js deps
        shell: bash
        run: npm ci || npm install
      - name: build nsis
        run: npx tauri build --bundles nsis --verbose
      - uses: actions/upload-artifact@v4
        with:
          name: inkword-windows
          path: src-tauri/target/release/bundle/nsis/*.exe
          if-no-files-found: warn
      - if: startsWith(github.ref, 'refs/tags/')
        uses: softprops/action-gh-release@v2
        with:
          body_path: RELEASE.md
          files: src-tauri/target/release/bundle/nsis/*.exe
YW
echo "windows job added"
else
echo "windows job already present"
fi
git add -A
git commit -q -m "ci: windows nsis; docs: real repo links and asset names" || echo "(no changes)"
git push -q origin main
git tag -f v1.0.0 -m "InkWord v1.0.0"
git push -f origin v1.0.0
echo "已重發 v1.0.0，Linux 與 Windows 會同時建置"
