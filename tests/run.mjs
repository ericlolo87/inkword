#!/usr/bin/env node
/* InkWord automated tests · 完成代碼 #293 */
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
const ROOT = process.cwd();
const R = [];
let SUITE = '';
function suite(n){ SUITE = n; }
function read(p){ return fs.readFileSync(path.join(ROOT, p), 'utf8'); }
function exists(p){ return fs.existsSync(path.join(ROOT, p)); }
function slice(file, from, to){
  const s = read(file);
  const i = s.indexOf(from);
  if (i < 0) throw new Error('marker missing: ' + from);
  const j = to ? s.indexOf(to, i + from.length) : -1;
  return s.slice(i, j < 0 ? s.length : j);
}
function build(code, names, vals, ret){
  const fn = new Function(...names, code + '\nreturn {' + ret + '};');
  return fn(...vals);
}
function t(name, fn){
  try { const r = fn(); R.push({ s: SUITE, n: name, ok: !!r.ok, got: String(r.got ?? '') }); }
  catch (e) { R.push({ s: SUITE, n: name, ok: false, got: 'EXCEPTION ' + e.message }); }
}
async function ta(name, fn){
  try { const r = await fn(); R.push({ s: SUITE, n: name, ok: !!r.ok, got: String(r.got ?? '') }); }
  catch (e) { R.push({ s: SUITE, n: name, ok: false, got: 'EXCEPTION ' + e.message }); }
}
suite('語法與結構');
const jsFiles = fs.readdirSync(path.join(ROOT, 'src')).filter(f => f.endsWith('.js')).sort();
for (const f of jsFiles) {
  t('src/' + f + ' 語法正確', () => {
    new vm.Script(read('src/' + f), { filename: f });
    return { ok: true, got: 'parsed' };
  });
}
t('index.html 腳本都存在', () => {
  const h = read('src/index.html');
  const refs = [...h.matchAll(/<script src="([^"]+)"><\/script>/g)].map(m => m[1]);
  const miss = refs.filter(r => !exists('src/' + r));
  return { ok: refs.length > 0 && !miss.length, got: miss.join(',') || refs.length + ' 支' };
});
t('IIFE 收尾正確', () => {
  const bad = [];
  for (const f of jsFiles) {
    const lines = read('src/' + f).split('\n').filter(x => x.trim() !== '');
    const head = lines.find(x => !x.startsWith('/*') && !x.startsWith('//') && !x.startsWith(' *'));
    if (!head || !/^\(function/.test(head)) continue;
    const last = lines[lines.length - 1];
    if (!/^\}\)\(\);$/.test(last)) bad.push(f + ' 結尾=' + last.slice(0, 20));
  }
  return { ok: !bad.length, got: bad.join(' ') || '全部以 })(); 收尾' };
});
t('載入順序正確', () => {
  const h = read('src/index.html');
  const at = n => h.indexOf('src="' + n + '"');
  const ok = at('fx-track.js') < at('fx-sys.js') && at('fx-thumbs.js') < at('fx-fix5.js');
  return { ok, got: 'track<sys, thumbs<fix5' };
});
suite('設定與原生層');
t('tauri.conf 設定正確', () => {
  const c = JSON.parse(read('src-tauri/tauri.conf.json'));
  const okId = /^[a-z0-9.\-]+$/i.test(c.identifier || '');
  const okCat = ['Productivity','Utility','Office','Education'].includes(c.bundle && c.bundle.category);
  const okBin = c.mainBinaryName === 'inkword';
  return { ok: okId && okCat && okBin, got: c.identifier + ' / ' + (c.bundle && c.bundle.category) + ' / ' + c.mainBinaryName };
});
t('CSP 允許 blob 與 data', () => {
  const c = JSON.parse(read('src-tauri/tauri.conf.json'));
  const csp = JSON.stringify((c.app && c.app.security && c.app.security.csp) || '');
  return { ok: csp.includes('blob:') && csp.includes('data:'), got: csp.slice(0, 70) };
});
t('原生命令齊全且註冊', () => {
  const s = read('src-tauri/src/lib.rs');
  const need = ['write_b64','tts_probe','tts_say','tts_stop','read_b64','write_text','read_text','spell_dicts','spell_load','piper_probe','piper_fetch','piper_say','piper_stop'];
  const miss = need.filter(n => !s.includes('fn ' + n));
  const h = s.slice(s.indexOf('generate_handler!['));
  const un = need.filter(n => !h.includes(n));
  return { ok: !miss.length && !un.length, got: miss.join(',') || un.join(',') || '13/13' };
});
t('三處版本一致', () => {
  const p = JSON.parse(read('package.json')).version;
  const m = read('src-tauri/Cargo.toml').match(/^version\s*=\s*"([^"]+)"/m);
  const c = m ? m[1] : '?';
  const tc = JSON.parse(read('src-tauri/tauri.conf.json')).version;
  return { ok: p === c && (!tc || tc === p), got: p + ' / ' + c + ' / ' + (tc || 'inherit') };
});
suite('樣式與資產');
t('CSS 關鍵規則', () => {
  const s = read('src/app.css');
  const need = ['--p:', '::-webkit-scrollbar', '.iwpagebreak', 'break-after:page', 'ins.tk', 'white-space:pre-wrap', '.thumbs[data-dock="left"]', '.thumbs[data-dock="bottom"]'];
  const miss = need.filter(n => !s.includes(n));
  return { ok: !miss.length, got: miss.join(' ') || need.length + '/' + need.length };
});
t('上架檔案齊全無佔位', () => {
  const need = ['LICENSE','README.md','RELEASE.md','packaging/io.github.aro.inkword.metainfo.xml','packaging/io.github.aro.inkword.desktop','.github/workflows/release.yml'];
  const miss = need.filter(p => !exists(p));
  const meta = exists(need[3]) ? read(need[3]) : '';
  return { ok: !miss.length && !meta.includes('yourname'), got: miss.join(',') || '齊全' };
});
t('metainfo 三張截圖', () => {
  const n = (read('packaging/io.github.aro.inkword.metainfo.xml').match(/<screenshot/g) || []).length;
  return { ok: n >= 3, got: n + ' 張' };
});
t('圖示為真實圖像', () => {
  const p = path.join(ROOT, 'icon.png');
  const sz = fs.existsSync(p) ? fs.statSync(p).size : 0;
  const need = ['32x32.png','128x128.png','icon.ico'].filter(f => !exists('src-tauri/icons/' + f));
  return { ok: sz > 6000 && !need.length, got: sz + ' bytes' };
});
t('CI 建置雙平台', () => {
  const s = read('.github/workflows/release.yml');
  const ok = s.includes('runs-on: ubuntu') && s.includes('runs-on: windows-latest') && s.includes('action-gh-release');
  return { ok, got: ok ? 'linux+windows+release' : '缺項' };
});
suite('數學渲染');
const NUM = s => { const v = parseFloat(s); return Number.isFinite(v) ? v : null; };
const ESC = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const MCODE = slice('src/fx-math.js', 'function svgRows(', 'function body(');
const MATH = build(MCODE, ['MK','num','esc','suffix'], [{ divmode:'rem', dec:3, bar:1.4 }, NUM, ESC, () => ''], 'va,ld');
function rowsOf(svg){
  const m = [...svg.matchAll(/<text x="([\d.]+)" y="([\d.]+)"[^>]*>([^<]*)<\/text>/g)];
  const by = new Map();
  for (const x of m) {
    if (!by.has(x[2])) by.set(x[2], []);
    by.get(x[2]).push([parseFloat(x[1]), x[3]]);
  }
  const ys = [...by.keys()].sort((a, b) => parseFloat(a) - parseFloat(b));
  return ys.map(y => by.get(y).sort((a, b) => a[0] - b[0]).map(v => v[1]).join(''));
}
t('直式乘法 24×13 部分積', () => {
  const rows = rowsOf(MATH.va('vmul','24','13')).map(r => r.replace(/[^\d]/g, ''));
  const need = ['24','13','72','240','312'];
  const miss = need.filter(x => !rows.includes(x));
  return { ok: !miss.length, got: rows.join(' | ') };
});
t('直式除法 156÷12 整除', () => {
  const s = MATH.ld('156','12');
  return { ok: s.includes('商 13') && s.includes('整除'), got: (s.match(/商[^<]*/) || [''])[0] };
});
t('直式除法 157÷12 餘 1', () => {
  const s = MATH.ld('157','12');
  return { ok: s.includes('商 13') && s.includes('餘 1'), got: (s.match(/商[^<]*/) || [''])[0] };
});
t('直式除法 1÷8 小數 3 位', () => {
  const mk = { divmode:'dec', dec:3, bar:1.4 };
  const m = build(MCODE, ['MK','num','esc','suffix'], [mk, NUM, ESC, () => ''], 'ld');
  const s = m.ld('1','8');
  return { ok: s.includes('0.125'), got: (s.match(/商[^<]*/) || [''])[0] };
});
t('SVG 有明確 em 寬高', () => {
  const s = MATH.va('vadd','1','2');
  const m = s.match(/style="width:([\d.]+)em;height:([\d.]+)em/);
  return { ok: !!m && s.includes('viewBox'), got: m ? m[1] + 'em x ' + m[2] + 'em' : 'no size' };
});
suite('解方程式');
const SV = build(slice('src/fx-solve.js', 'function prep(', 'function render('), [], [], 'solve,fmt');
t('2x+5=13 → 4', () => {
  const r = SV.solve('2x+5=13');
  return { ok: r.roots.length === 1 && Math.abs(r.roots[0] - 4) < 1e-9, got: r.roots.map(SV.fmt).join(',') };
});
t('-x+5=3 → 2', () => {
  const r = SV.solve('-x+5=3');
  return { ok: r.roots.length === 1 && Math.abs(r.roots[0] - 2) < 1e-9, got: r.roots.map(SV.fmt).join(',') };
});
t('x^2-5x+6=0 → 2,3', () => {
  const r = SV.solve('x^2-5x+6=0').roots.slice().sort((a, b) => a - b);
  return { ok: r.length === 2 && Math.abs(r[0]-2) < 1e-9 && Math.abs(r[1]-3) < 1e-9, got: r.map(SV.fmt).join(',') };
});
t('x^2+1=0 無實根', () => {
  const r = SV.solve('x^2+1=0');
  return { ok: r.roots.length === 0 && r.note === '無實數解', got: r.note || 'has roots' };
});
suite('INK 容器與加密');
const INK = build(slice('src/fx-ink.js', 'var MAGIC=', 'function payload('), ['window'], [{ CompressionStream, DecompressionStream }], 'pack,unpack');
await ta('.inkw 打包解回', async () => {
  const obj = { title: 'T', html: '<p>你好</p>' };
  const s = await INK.pack('doc', obj);
  const r = await INK.unpack(s);
  return { ok: s.startsWith('INK1:doc:') && r.data.html === obj.html, got: s.slice(0, 14) + ' len=' + s.length };
});
await ta('AES-GCM 正確可解／錯誤被拒', async () => {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const iv = crypto.getRandomValues(new Uint8Array(12));
  async function key(pw){
    const km = await crypto.subtle.importKey('raw', new TextEncoder().encode(pw), 'PBKDF2', false, ['deriveKey']);
    return crypto.subtle.deriveKey({ name:'PBKDF2', salt, iterations: 20000, hash:'SHA-256' }, km, { name:'AES-GCM', length:256 }, false, ['encrypt','decrypt']);
  }
  const msg = '你好 InkWord';
  const ct = await crypto.subtle.encrypt({ name:'AES-GCM', iv }, await key('test1234'), new TextEncoder().encode(msg));
  const pt = new TextDecoder().decode(await crypto.subtle.decrypt({ name:'AES-GCM', iv }, await key('test1234'), ct));
  let rejected = false;
  try { await crypto.subtle.decrypt({ name:'AES-GCM', iv }, await key('bad'), ct); }
  catch (e) { rejected = true; }
  return { ok: pt === msg && rejected, got: '往返正確且錯密碼被拒' };
});
suite('DOCX 底層');
const DX = build(slice('src/fx-docx.js', 'var CRCT=', 'var EMU='), [], [], 'crc32,zip,te,hlName,rgb2hex,b64,unb64');
t('CRC32 標準向量', () => {
  const v = DX.crc32(DX.te('123456789'));
  return { ok: v === 0xCBF43926, got: '0x' + v.toString(16).toUpperCase() };
});
t('ZIP 標頭與 EOCD', () => {
  const z = DX.zip([{ name:'a.txt', data: DX.te('hello') }, { name:'b/c.xml', data: DX.te('<x/>') }]);
  const sig = o => z[o] | (z[o+1] << 8) | (z[o+2] << 16) | (z[o+3] << 24);
  const tail = z.length - 22;
  const n = z[tail+8] | (z[tail+9] << 8);
  return { ok: sig(0) === 0x04034b50 && sig(tail) === 0x06054b50 && n === 2, got: 'entries=' + n + ' bytes=' + z.length };
});
t('base64 往返', () => {
  const u = new Uint8Array([0,1,2,250,255,128]);
  const b = DX.unb64(DX.b64(u));
  return { ok: b.length === u.length && b.every((v,i) => v === u[i]), got: Array.from(b).join(',') };
});
t('重點色映射', () => {
  const a = DX.hlName('#ffe07a'), b = DX.hlName('#00ff00'), c = DX.hlName('#ff0000');
  return { ok: a === 'yellow' && b === 'green' && c === 'red', got: [a,b,c].join('/') };
});
t('rgb 轉 hex', () => {
  const v = DX.rgb2hex('rgb(61, 94, 240)');
  return { ok: v === '3D5EF0', got: v };
});
suite('差異比對');
const DF = build(slice('src/fx-diff.js', 'function toks(', 'function render('), [], [], 'toks,diff');
t('新增與刪除都抓到', () => {
  const d = DF.diff('我愛寫程式', '我愛寫文章');
  const ins = d.filter(x => x.k === 'ins').map(x => x.v).join('');
  const del = d.filter(x => x.k === 'del').map(x => x.v).join('');
  return { ok: ins.includes('文章') && del.includes('程式'), got: '+' + ins + ' / -' + del };
});
t('相同文字無差異', () => {
  const d = DF.diff('一樣', '一樣');
  return { ok: d.every(x => x.k === 'eq'), got: d.map(x => x.k).join(',') };
});
suite('拼寫檢查');
const SP = build(slice('src/fx-spell.js', 'var ZH=', 'async function load('),
  ['DICT','USER'],
  [new Set(['run','cat','misspelled','sentence','hello']), new Set(['inkword'])],
  'ZH,bases,known,suggest');
t('詞形還原 running → run', () => {
  const b = SP.bases('running');
  return { ok: b.includes('run'), got: b.join(',') };
});
t('複數／進行式／使用者字典都判為已知', () => {
  const a = SP.known('cats'), b = SP.known('running'), c = SP.known('inkword');
  return { ok: a && b && c, got: [a,b,c].join('/') };
});
t('拼錯字給出正確建議', () => {
  const g = SP.suggest('mispelled');
  return { ok: g.includes('misspelled'), got: g.join(',') };
});
t('中文錯字表對應正確', () => {
  const a = SP.ZH['因該'], b = SP.ZH['迫不急待'];
  return { ok: a === '應該' && b === '迫不及待', got: a + '/' + b };
});
suite('臉部比對');
const FC = build(slice('src/fx-face.js', 'function cos(', 'function grab('), [], [], 'cos');
t('相同向量相似度 1', () => {
  const v = FC.cos([0.6,0.8],[0.6,0.8]);
  return { ok: Math.abs(v-1) < 1e-9, got: v.toFixed(6) };
});
t('正交向量相似度 0', () => {
  const v = FC.cos([1,0],[0,1]);
  return { ok: Math.abs(v) < 1e-9, got: v.toFixed(6) };
});
t('缺資料回 0 不拋例外', () => {
  const v = FC.cos(null,[1]);
  return { ok: v === 0, got: String(v) };
});
suite('新功能接線');
t('三支新模組都已接線', () => {
  const h = read('src/index.html');
  const need = ['fx-spell.js','fx-piper.js','fx-probe.js'];
  const miss = need.filter(n => !h.includes('src="' + n + '"'));
  return { ok: !miss.length, got: miss.join(',') || '3/3' };
});
t('新功能樣式存在', () => {
  const s2 = read('src/app.css');
  const need = ['#sp-list','#fc-video','.readnow','#tk-list','.thumbs[data-dock="top"]'];
  const miss = need.filter(n => !s2.includes(n));
  return { ok: !miss.length, got: miss.join(' ') || need.length + '/' + need.length };
});
const pass = R.filter(r => r.ok).length;
const lines = ['InkWord 自動測試報告　' + new Date().toLocaleString('zh-TW'), ''];
let cur = '';
R.forEach((r, i) => {
  if (r.s !== cur) { cur = r.s; lines.push('== ' + cur + ' =='); }
  lines.push((i+1) + '. [' + (r.ok ? 'PASS' : 'FAIL') + '] ' + r.n);
  lines.push('   實際：' + r.got);
});
lines.push('');
lines.push('總計：通過 ' + pass + '／' + R.length + (pass === R.length ? '　全部通過' : '　失敗 ' + (R.length - pass) + ' 項'));
const out = lines.join('\n');
fs.writeFileSync(path.join(ROOT, 'tests', 'report.txt'), out, 'utf8');
console.log(out);
process.exit(pass === R.length ? 0 : 1);
