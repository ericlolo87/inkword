#!/usr/bin/env bash
# 在 Cubic 的 chroot 內執行：裝四件套＋品牌化＋預設桌面
set -uo pipefail
export DEBIAN_FRONTEND=noninteractive
mkdir -p /tmp/ink-debs && cd /tmp/ink-debs
dl(){ gh release download "$1" -R "ericlolo87/$2" -p '*.deb' --clobber 2>/dev/null || \
      curl -fsSL -o "$2.deb" "https://github.com/ericlolo87/$2/releases/latest/download/$(curl -fsSL https://api.github.com/repos/ericlolo87/$2/releases/latest | grep -m1 'browser_download_url.*deb' | cut -d'"' -f4 | xargs basename)" 2>/dev/null || true; }
for r in inkword inkcalc inkslide inkbrowser; do
  curl -fsSL "https://api.github.com/repos/ericlolo87/$r/releases/latest" 2>/dev/null | \
    grep -o 'https://[^"]*\.deb' | head -1 | xargs -r curl -fsSL -O || true
done
apt-get update -y
apt-get install -y ./*.deb || true
apt-get install -y gnome-shell-extension-manager chrome-gnome-shell || true
# 品牌化
sed -i 's/^PRETTY_NAME=.*/PRETTY_NAME="Ink Ubuntu 24.04 LTS"/' /etc/os-release
sed -i 's/^NAME=.*/NAME="Ink Ubuntu"/' /etc/os-release
echo "ink-ubuntu" > /etc/hostname
# 預設桌面／壁紙
mkdir -p /usr/share/backgrounds/ink /etc/dconf/profile /etc/dconf/db/local.d
cat > /etc/dconf/profile/user <<'DP'
user-db:user
system-db:local
DP
cat > /etc/dconf/db/local.d/00-ink <<'DC'
[org/gnome/desktop/background]
picture-uri='file:///usr/share/backgrounds/ink/wall.png'
picture-uri-dark='file:///usr/share/backgrounds/ink/wall.png'
[org/gnome/desktop/interface]
color-scheme='prefer-dark'
accent-color='blue'
[org/gnome/shell]
favorite-apps=['inkword.desktop','inkcalc.desktop','org.gnome.Nautilus.desktop','firefox.desktop']
DC
dconf update 2>/dev/null || true
# 歡迎 autostart
mkdir -p /etc/skel/.config/autostart
cat > /etc/skel/.config/autostart/ink-welcome.desktop <<'AW'
[Desktop Entry]
Type=Application
Name=Ink 歡迎
Exec=/usr/lib/ink/welcome.sh
X-GNOME-Autostart-enabled=true
AW
mkdir -p /usr/lib/ink
cat > /usr/lib/ink/welcome.sh <<'WS'
#!/usr/bin/env bash
zenity --info --title="Ink Ubuntu" --text="歡迎！內建 InkWord／InkCalc／InkSlide／ink 瀏覽器。\n全部離線、不訂閱。" 2>/dev/null || true
WS
chmod +x /usr/lib/ink/welcome.sh
echo "== seed 完成 =="
