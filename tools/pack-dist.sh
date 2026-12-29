#!/usr/bin/env bash
set -uo pipefail
cd "$(dirname "$0")/.."
mkdir -p dist-mirror
for repo in inkword inkcalc; do
  TAG=$(gh api repos/ericlolo87/$repo/releases/latest -q .tag_name)
  gh release download "$TAG" -R ericlolo87/$repo -D dist-mirror --clobber || true
done
cd dist-mirror
sha256sum Ink* > SHA256SUMS.txt 2>/dev/null || true
python3 - <<'PY'
import zipfile,glob,os
z=zipfile.ZipFile('../ink-dist.zip','w',zipfile.ZIP_DEFLATED)
for f in glob.glob('Ink*')+['SHA256SUMS.txt']:
    if os.path.isfile(f):z.write(f)
z.close();print('ink-dist.zip',os.path.getsize('../ink-dist.zip')//1024//1024,'MB')
PY
cd ..
cat > dist-mirror/download.html <<'HT'
<!doctype html><html lang="zh-Hant"><head><meta charset="utf-8"><title>Ink 全家桶下載</title>
<style>body{font:14px/1.6 system-ui,"Noto Sans TC",sans-serif;max-width:760px;margin:40px auto;padding:0 16px}
a{color:#12a150}td,th{border:1px solid #ddd;padding:6px 10px}table{border-collapse:collapse}</style></head><body>
<h1>Ink 全家桶（離線・不追蹤）</h1>
<p>GitHub 為唯一來源；網盤為大陸加速鏡像。安裝前請比對 SHA256。</p>
<table><tr><th>應用</th><th>Linux deb</th><th>Linux AppImage</th><th>Windows exe</th></tr>
<tr><td>InkWord</td><td><a href="https://github.com/ericlolo87/inkword/releases/latest">GitHub</a></td><td><a href="https://github.com/ericlolo87/inkword/releases/latest">GitHub</a></td><td><a href="https://github.com/ericlolo87/inkword/releases/latest">GitHub</a></td></tr>
<tr><td>InkCalc</td><td><a href="https://github.com/ericlolo87/inkcalc/releases/latest">GitHub</a></td><td><a href="https://github.com/ericlolo87/inkcalc/releases/latest">GitHub</a></td><td><a href="https://github.com/ericlolo87/inkcalc/releases/latest">GitHub</a></td></tr></table>
<h2>大陸鏡像（上傳後填連結）</h2>
<ul>
<li>123 雲盤（大檔不限速）：<a href="#">待填</a></li>
<li>藍奏雲（小檔直連）：<a href="#">待填</a></li>
<li>百度網盤（備援）：<a href="#">待填</a></li>
</ul>
<p>一鍵安裝（Linux）：<code>curl -fsSL https://raw.githubusercontent.com/ericlolo87/inkword/main/install.sh | bash</code></p>
</body></html>
HT
echo "完成：dist-mirror/（含 download.html）＋ ink-dist.zip"
