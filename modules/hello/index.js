export function activate(host) {
  let count = host.store.get('count', 0);

  host.ui.ribbon('插入簽名', 'seal', () => {
    host.doc.insert('<p style="text-align:right">— 阿羅 · ' + new Date().toLocaleString('zh-TW') + '</p>');
    count++;
    host.store.set('count', count);
    host.ui.toast('已插入簽名（第 ' + count + ' 次）', 'ok');
  });

  host.ui.ribbon('字數報告', 'search', () => {
    const t = host.doc.getText();
    const cjk = (t.match(/[\u4e00-\u9fff]/g) || []).length;
    const lat = (t.match(/[A-Za-z0-9]+/g) || []).length;
    host.ui.toast('中文 ' + cjk + ' 字 · 英數 ' + lat + ' 詞 · 平台 ' + host.platform, 'ok');
  });

  host.ui.ribbon('模組自檢', 'check', async () => {
    const checks = [];
    checks.push(['doc.getHTML', typeof host.doc.getHTML === 'function']);
    checks.push(['doc.insert', typeof host.doc.insert === 'function']);
    checks.push(['ui.ribbon', typeof host.ui.ribbon === 'function']);
    checks.push(['fs.pickOpen', typeof host.fs.pickOpen === 'function']);
    checks.push(['store', host.store.get('count', 0) === count]);
    checks.push(['sidecar.start', typeof host.sidecar.start === 'function']);
    checks.push(['sidecar.onStdout', typeof host.sidecar.onStdout === 'function']);
    const bad = checks.filter(c => !c[1]);
    host.ui.toast(
      bad.length ? '自檢失敗：' + bad.map(c => c[0]).join(', ') : 'A/B 介面自檢全數通過（' + checks.length + ' 項）',
      bad.length ? 'err' : 'ok'
    );
  });
}