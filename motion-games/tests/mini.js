/* 試玩版檢查：每一款都按開始、照規則玩一段，確認分數會動、能結束、沒有錯誤。
 * node motion-games/tests/mini.js [http://localhost:8765/motion-games/] [截圖資料夾] [只測哪些代號…] */
'use strict';
let chromium;
try { ({ chromium } = require('playwright')); } catch (_) { ({ chromium } = require('/opt/node22/lib/node_modules/playwright')); }
const BASE = process.argv[2] || 'http://localhost:8765/motion-games/', OUT = process.argv[3], only = process.argv.slice(4);
let fails = 0; const ok = (c, m) => { console.log((c ? '  ✓ ' : '  ✗ ') + m); if (!c) fails++; };
/* 在頁面裡每 90 毫秒做一次的動作，用真正的 down()/up()/point() 入口 */
const BOT = {
  'gold-ingot': 'const m=S3.items.filter(i=>i.userData.k!=="bomb"&&i.position.y>1.5).sort((a,b)=>a.position.y-b.position.y)[0]; if(m) G.point((m.position.x/13+.5)*W,300,"move")',
  'rabbit-race': 'const p=S.p[0],n=S.logs.find(l=>l>p.x); if(n&&n-p.x<1.2&&p.y===0){up(0);up(1);down(0);down(1)}else{up(0);up(1);down(1-p.side===0?0:p.side===0?1:0)}',
  'rocking-horse': 'const i=S.p[0].side===0?1:0;down(i);up(i)', 'boxing': 'const i=S.p[0].t;down(i);up(i)', 'pedal-runner': 'const i=S.p[0].side===0?1:0;down(i);up(i)',
  'jungle-pedal': 'const n=S.n.find(n=>!n.d&&Math.abs(n.t-T)<.09);if(n){down(n.s);up(n.s)}',
  'puzzle16': 'const i=S.a.findIndex((v,k)=>v!==k);if(i>=0){const j=S.a.indexOf(i),q=k=>[250+(k%4)*115+50,40+(k>>2)*115+50];G.point(...q(i),"down");G.point(...q(j),"down")}',
  'relic-player': 'window._n=(window._n||0)+1;if(_n%20===1){const i=((_n/20)|0)%6;G.point(130+i*140,462,"down");G.point(810,200,"move");G.point(810,200,"up")}',
  'touch-music': 'window._n=(window._n||0)+1;if(_n%24===0)down(12+(_n/24)%3),up(12+(_n/24)%3);down(_n*5%12);up(_n*5%12)',
  'moving-lights': 'window._n=(window._n||0)+1;if(_n===10){down(8);up(8)}if(S.mode==="mem"){if(!S.show){const i=S.seq[S.in];down(i);up(i)}}else{down(_n%8);up(_n%8)}',
  'webcam-mini': 'if(!(S.ok>0)){down(S.t);up(S.t)}'
};
const META = { 'gold-ingot': 'S.score', 'rabbit-race': 'S.p[0].x', 'rocking-horse': 'S.p[0].x', 'boxing': 'S.p[0].n', 'pedal-runner': 'S.p[0].x', 'jungle-pedal': 'S.score', 'puzzle16': 'S.a.filter((v,i)=>v===i).length', 'relic-player': 'S.seen.size', 'touch-music': 'S.n', 'moving-lights': 'S.lv', 'webcam-mini': 'S.n' };
const ENDS = ['gold-ingot', 'rabbit-race', 'rocking-horse', 'boxing', 'pedal-runner', 'jungle-pedal', 'puzzle16', 'webcam-mini'];
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const ids = only.length ? only : Object.keys(BOT);
  await Promise.all([0, 1, 2, 3].map(async w => {
    for (let i = w; i < ids.length; i += 4) {
      const id = ids[i], p = await b.newPage({ viewport: { width: 1280, height: 800 } }), errs = [];
      p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
      await p.goto(BASE + 'mini.html?g=' + id); await p.waitForFunction(() => !document.getElementById('go').disabled); await p.click('#go');
      const s0 = await p.evaluate(META[id]);
      await p.evaluate(c => { window._bot = setInterval(new Function('if(!running)return;' + c), 90); }, BOT[id]);
      await p.waitForTimeout(id === 'puzzle16' ? 500 : 4500); const s1 = await p.evaluate(META[id]); if (OUT) await p.locator('#c').screenshot({ path: OUT + '/mini-' + id + '.png' });
      ok(s1 > s0, `${id} 玩了會有進展（${+(+s0).toFixed(2)} → ${+(+s1).toFixed(2)}）`);
      if (ENDS.includes(id)) {
        await p.evaluate(() => { if (G.time) left = Math.min(left, 1); });
        const done = await p.waitForFunction(() => !running && !document.getElementById('ov').hidden, null, { timeout: 25000 }).then(() => p.textContent('#ot'), () => null);
        ok(done, `${id} 會結束：${done}`); if (done) { await p.click('#go'); ok(await p.evaluate(() => running), `${id} 可以再玩一次`); }
      }
      ok(!errs.length, `${id} 沒有錯誤 ${errs.join(' | ')}`);
      await p.setViewportSize({ width: 360, height: 640 }); await p.waitForTimeout(200); ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth && document.getElementById('c').getBoundingClientRect().height > 150), `${id} 手機寬度放得下`);
      await p.close();
    }
  }));
  await b.close(); console.log(fails ? fails + ' 項失敗' : '全部通過'); process.exit(fails ? 1 : 0);
})();
