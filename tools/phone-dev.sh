#!/usr/bin/env bash
# 在小小容器(Debian)或任何 Linux 容器內建手機開發環境
set -uo pipefail
SUDO=""; [ "$(id -u)" != 0 ] && SUDO=sudo
$SUDO apt-get update -y
$SUDO apt-get install -y git curl nodejs npm
curl -fsSL https://code-server.dev/install.sh | sh
git config --global user.name "ericlolo87"
git config --global user.email "ericlolo87@users.noreply.github.com"
mkdir -p ~/dev && cd ~/dev
git clone https://github.com/ericlolo87/inkword 2>/dev/null || true
git clone https://github.com/ericlolo87/inkcalc 2>/dev/null || true
cd inkcalc && npm test
echo "開瀏覽器連 http://localhost:8080 即可開發；push 後 CI 自動建桌面版"
code-server --bind-addr 0.0.0.0:8080 --auth none
