/* 作品清單檢查：資料完整、縮圖存在、每個連結打得開、篩選與三種寬度的版面。
 * 先在倉庫根目錄開伺服器：npx http-server . -p 8765 -c-1
 * 執行：node motion-games/tests/gallery.js [網址] [截圖資料夾]
 * claude.ai 的頁面有機器人驗證，只能檢查網址有回應，內容要人工打開確認。 */
'use strict';
const fs = require('fs'), path = require('path');
const { execFile } = require('child_process');
let chromium;
try { ({ chromium } = require('playwright')); } catch (_) { ({ chromium } = require('/opt/node22/lib/node_modules/playwright')); }
const BASE = process.argv[2] || 'http://localhost:8765/motion-games/', OUT = process.argv[3];
const W = require('../works.js'), dir = path.join(__dirname, '..');
let fails = 0;
const ok = (c, m) => { console.log((c ? '  ✓ ' : '  ✗ ') + m); if (!c) fails++; };
const status = u => new Promise(r => execFile('curl', ['-sL', '-m', '25', '-o', '/dev/null', '-w', '%{http_code}', u], (e, o) => r(o || String(e))));

(async () => {
  ok(new Set(W.map(w => w.id)).size === W.length, W.length + ' 筆，代號不重複');
  ok(W.every(w => w.name && w.desc && /^\d{4}\/\d{2}$/.test(w.date) && ['game3d', 'show3d', 'play', 'learn', 'real'].includes(w.cat)), '必填欄位齊全');
  ok(W.every(w => !w.img || fs.existsSync(path.join(dir, 'thumbs', w.img + '.webp'))), '縮圖都存在');
  ok(W.every(w => w.cat === 'real' || w.url || w.note), '沒有網址的作品都有說明');
  const urls = [...new Set(W.flatMap(w => [w.url, ...(w.more || []).map(m => m[1])]).filter(Boolean))];
  const res = await Promise.all(urls.map(async u => [u, await status(new URL(u, BASE).href)]));
  const bad = res.filter(r => r[1] !== '200');
  ok(!bad.length, urls.length + ' 個連結都回應 200' + (bad.length ? '：' + JSON.stringify(bad) : ''));

  const b = await chromium.launch(), errs = [];
  await Promise.all([[1366, 'desktop'], [768, 'tablet'], [360, 'phone']].map(async ([w, n]) => {
    const p = await b.newPage({ viewport: { width: w, height: 800 } });
    p.on('pageerror', e => errs.push(e.message));
    p.on('response', r => { if (r.status() >= 400) errs.push(r.status() + ' ' + r.url()); });
    await p.goto(BASE + 'index.html'); await p.waitForTimeout(500);
    ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), n + ' ' + w + 'px 沒有左右捲動');
    if (OUT) { await p.evaluate(async () => { document.querySelectorAll('img').forEach(i => i.loading = 'eager'); await Promise.all([...document.images].map(i => i.decode().catch(() => 0))); }); await p.screenshot({ path: path.join(OUT, 'gallery-' + n + '.png'), fullPage: true }); }
    if (n === 'desktop') {
      const N = () => p.locator('article').count(), all = W.filter(x => x.cat !== 'real');
      ok(await N() === all.length, '顯示全部 ' + all.length + ' 張卡片');
      await p.click('[data-c=game3d]'); ok(await N() === W.filter(x => x.cat === 'game3d').length, '3D 遊戲分類');
      await p.click('[data-c=all]'); await p.click('#cam'); ok(await N() === W.filter(x => x.cam).length, '攝影機篩選');
      await p.click('#cam'); await p.fill('#q', '投籃'); ok(await N() === 1, '搜尋「投籃」找到 1 件');
      await p.fill('#q', 'zzz'); ok(await p.locator('.empty').isVisible(), '找不到時有提示');
    }
    await p.close();
  }));
  ok(!errs.length, '沒有錯誤' + (errs.length ? '：' + errs.join(' | ') : ''));
  await b.close();
  console.log(fails ? fails + ' 項失敗' : '全部通過'); process.exit(fails ? 1 : 0);
})();
