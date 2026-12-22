#!/usr/bin/env bash
set -e
cd ~/inkword
OLD=$(python3 -c "import json;print(json.load(open('package.json'))['version'])")
N=${1:-}
if [ -z "$N" ]; then
B=${OLD##*-beta.}
N="1.0.0-beta.$((B+1))"
fi
python3 - "$N" <<'PY'
import json,sys,re
v=sys.argv[1]
d=json.load(open('package.json'));d['version']=v
json.dump(d,open('package.json','w'),indent=2,ensure_ascii=False)
d=json.load(open('src-tauri/tauri.conf.json'));d['version']=v
json.dump(d,open('src-tauri/tauri.conf.json','w'),indent=2,ensure_ascii=False)
s=open('src-tauri/Cargo.toml').read()
s=re.sub(r'(?m)^version = ".*"','version = "%s"'%v,s,count=1)
open('src-tauri/Cargo.toml','w').write(s)
print('bumped to',v)
PY
