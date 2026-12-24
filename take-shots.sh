#!/usr/bin/env bash
set -uo pipefail
cd "$(dirname "$0")"
mkdir -p packaging
for t in xdotool import; do
  command -v "$t" >/dev/null 2>&1 || sudo apt-get install -y xdotool imagemagick
done
command -v gnome-screenshot >/dev/null 2>&1 || sudo apt-get install -y gnome-screenshot
WID=$(xdotool search --name "InkWord" | head -1)
[ -n "$WID" ] || { echo "找不到 InkWord 視窗，請先開啟打包版"; exit 1; }
xdotool windowactivate "$WID"; sleep 1
xdotool windowsize "$WID" 1600 900
xdotool windowmove "$WID" 0 0
sleep 1
echo "視窗已調成 1600x900（16:9）。請確認右上角 4:3 精簡模式為關閉。"
T1="編輯畫面：常用分頁＋一段劃重點文字"
T2="數學分頁：直式除法或乘法已插入文件"
T3="計算分頁：單位／貨幣換算結果＋校對紅驚嘆號"
for i in 1 2 3; do
  eval "T=\$T$i"
  echo ""
  echo "第 $i 張：$T"
  echo "切到該畫面，6 秒後擷取"
  sleep 6
  xdotool windowactivate "$WID" >/dev/null 2>&1
  sleep 1
  rm -f "packaging/shot-$i.png"
  if command -v import >/dev/null 2>&1; then
    import -window "$WID" "packaging/shot-$i.png" 2>/dev/null || true
  fi
  if [ ! -s "packaging/shot-$i.png" ]; then
    gnome-screenshot -w -f "packaging/shot-$i.png" 2>/dev/null || true
  fi
  if [ ! -s "packaging/shot-$i.png" ]; then
    gnome-screenshot -f "packaging/shot-$i.png" 2>/dev/null || true
  fi
  [ -s "packaging/shot-$i.png" ] && echo "  已存 shot-$i.png" || echo "  擷取失敗，改用手动截圖"
done
python3 - <<'PY'
import struct,glob,io,re
caps=["編輯畫面：整段劃重點與功能區","數學分頁：直式四則照書寫排版","計算分頁：單位與貨幣換算、校對警示"]
ok=True;blocks=[]
for f in sorted(glob.glob('packaging/shot-*.png')):
    d=open(f,'rb').read(33);w,h=struct.unpack('>II',d[16:24])
    ratio=w/h if h else 0
    good=w>=1280 and h>=720 and abs(ratio-16/9)<0.06
    ok=ok and good
    print(f,w,'x',h,round(ratio,3),'OK' if good else '請用 16:9 且 >=1280x720 重拍')
    n=int(f.split('-')[-1].split('.')[0])
    blocks.append('    <screenshot%s>\n      <caption>%s</caption>\n      <image>https://github.com/ericlolo87/inkword/raw/main/packaging/shot-%d.png</image>\n    </screenshot>'%(' type="default"' if n==1 else '',caps[n-1],n))
p='packaging/io.github.aro.inkword.metainfo.xml'
s=io.open(p,encoding='utf-8').read()
xml='  <screenshots>\n'+'\n'.join(blocks)+'\n  </screenshots>\n'
if '<screenshots>' in s:
    s=re.sub(r'  <screenshots>.*?</screenshots>\n',xml,s,flags=re.S)
else:
    s=s.replace('  <url type="homepage"',xml+'  <url type="homepage"',1)
io.open(p,'w',encoding='utf-8').write(s)
print('截圖位置：',__import__('os').path.abspath('packaging'))
print('metainfo 已更新' if ok else 'metainfo 已寫入，但尺寸/比例不合格請重拍')
PY
