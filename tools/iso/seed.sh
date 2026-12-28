#!/usr/bin/env bash
# 在 Cubic 的 chroot 內執行：安裝 ink 全家桶＋品牌＋預設
set -uo pipefail
export DEBIAN_FRONTEND=noninteractive
apt-get update -y
apt-get install -y curl gnome-shell gnome-tweaks dconf-cli fonts-noto-cjk
mkdir -p /tmp/ink-debs && cd /tmp/ink-debs
for app in inkword inkcalc inkslide inkbrowser; do
  TAG=$(curl -fsSL "https://api.github.com/repos/ericlolo87/$app/releases/latest" | grep -m1 '"tag_name"' | cut -d'"' -f4) || continue
  VER=${TAG#v}
  curl -fsL -o "$app.deb" "https://github.com/ericlolo87/$app/releases/download/$TAG/$(echo $app | sed 's/inkword/InkWord/;s/inkcalc/InkCalc/;s/inkslide/InkSlide/;s/inkbrowser/InkBrowser/')_${VER}_amd64.deb" || continue
  apt-get install -y "./$app.deb" || true
done
# 品牌
sed -i 's/^PRETTY_NAME=.*/PRETTY_NAME="Ink Ubuntu 24.04 LTS"/' /etc/os-release
echo "Ink Ubuntu" > /etc/hostname
# 預設與桌布
mkdir -p /usr/share/ink /etc/dconf/profile /etc/dconf/db/local.d
cat > /etc/dconf/profile/user <<'DP'
user-db:user
system-db:local
DP
cat > /etc/dconf/db/local.d/00-ink <<'DC'
[org/gnome/desktop/interface]
color-scheme='prefer-dark'
gtk-theme='Yaru-dark'
[org/gnome/desktop/background]
picture-uri='file:///usr/share/ink/wall.png'
[org/gnome/shell]
favorite-apps=['inkword.desktop','inkcalc.desktop','inkbrowser.desktop','org.gnome.Nautilus.desktop','org.gnome.Terminal.desktop']
DC
dconf update
# 歡迎 autostart
mkdir -p /etc/skel/.config/autostart
cat > /etc/skel/.config/autostart/ink-welcome.desktop <<'AW'
[Desktop Entry]
Type=Application
Name=Ink 歡迎
Exec=sh -c 'xdg-open https://github.com/ericlolo87/inkword'
AW
echo "seed 完成"
