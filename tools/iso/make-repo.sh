#!/usr/bin/env bash
# 建自家 apt repo（可放 GitHub Pages 或 ISO 內）
set -uo pipefail
cd "$(dirname "$0")"
mkdir -p repo && cd repo
for r in inkword inkcalc inkslide inkbrowser; do
  curl -fsSL "https://api.github.com/repos/ericlolo87/$r/releases/latest" 2>/dev/null | \
    grep -o 'https://[^"]*\.deb' | head -1 | xargs -r curl -fsSL -O || true
done
dpkg-scanpackages . /dev/null > Packages 2>/dev/null
gzip -kf Packages
cat > Release <<'RL'
Origin: Ink
Label: Ink Ubuntu
Suite: stable
Codename: noble
Architectures: amd64
Components: main
Description: Ink 自家套件庫
RL
echo "repo 完成。ISO 內加：deb [trusted=yes] file:///cdrom/ink-repo ./"
echo "或上傳 GitHub Pages 後：deb [trusted=yes] https://ericlolo87.github.io/ink-repo ./"
