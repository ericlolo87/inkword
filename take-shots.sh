#!/usr/bin/env bash
set -uo pipefail
cd "$(dirname "$0")"
mkdir -p packaging
tool=""
command -v gnome-screenshot >/dev/null 2>&1 && tool=gnome
[ -z "$tool" ] && command -v import >/dev/null 2>&1 && tool=im
[ -z "$tool" ] && command -v grim >/dev/null 2>&1 && tool=grim
if [ -z "$tool" ]; then
  sudo apt-get install -y gnome-screenshot imagemagick x11-utils || true
  command -v gnome-screenshot >/dev/null 2>&1 && tool=gnome
fi
[ -n "$tool" ] || { echo "沒有擷圖工具"; exit 1; }
echo "請先把 InkWord 視窗最大化（需要 1280x720 以上）"
for i in 1 2 3; do
  echo "第 $i 張：切到 InkWord 並停在要拍的畫面，5 秒後擷取"
  sleep 5
  case "$tool" in
    gnome) gnome-screenshot -w -f "packaging/shot-$i.png" ;;
    im) import -window "$(xdotool getactivewindow 2>/dev/null || echo root)" "packaging/shot-$i.png" ;;
    grim) grim "packaging/shot-$i.png" ;;
  esac
done
python3 - <<'PY'
import struct,glob
ok=True
for f in sorted(glob.glob('packaging/shot-*.png')):
    d=open(f,'rb').read(33)
    w,h=struct.unpack('>II',d[16:24])
    good=w>=1280 and h>=720
    ok=ok and good
    print(f,w,'x',h,'OK' if good else '太小，請放大視窗重拍')
print('全部合格' if ok else '有不合格尺寸')
PY
