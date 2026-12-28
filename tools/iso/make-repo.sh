#!/usr/bin/env bash
# 自建 apt repo（本機或丢 GitHub Pages）
set -uo pipefail
cd "$(dirname "$0")"
mkdir -p repo && cd repo
for app in inkword inkcalc inkslide inkbrowser; do
  TAG=$(curl -fsSL "https://api.github.com/repos/ericlolo87/$app/releases/latest" | grep -m1 '"tag_name"' | cut -d'"' -f4) || continue
  VER=${TAG#v}
  curl -fsL -O "https://github.com/ericlolo87/$app/releases/download/$TAG/$(echo $app | sed 's/inkword/InkWord/;s/inkcalc/InkCalc/;s/inkslide/InkSlide/;s/inkbrowser/InkBrowser/')_${VER}_amd64.deb" || true
done
dpkg-scanpackages . /dev/null > Packages
gzip -kf Packages
cat > Release <<'RL'
Origin: Ink
Label: Ink
Suite: stable
Codename: stable
Architectures: amd64
Components: main
Description: Ink 全家桶自建 repo
RL
echo "repo 完成。本機加：deb [trusted=yes] file://$(pwd) ./"
echo "或把 repo/ 丢 GitHub Pages，加：deb [trusted=yes] https://ericlolo87.github.io/ink-repo ./"
