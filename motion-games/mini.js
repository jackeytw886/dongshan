/* 試玩版：清單裡沒有線上版的作品，各寫一個網頁小遊戲示範玩法。
 * 網址 mini.html?g=代號。這些是重新寫的示範，不是現場裝置的原始程式。
 * 每個遊戲：{ name, how, note, time(秒，可省略), pads:[[按鍵碼, 按鈕字, 鍵名, 顏色]], init(), step(dt), draw(), press(i), release(i), point(x,y,type) } */
'use strict';
const W = 960, H = 540, $ = i => document.getElementById(i), cv = $('c'), TAU = Math.PI * 2;
let ctx, S = {}, G, running = false, T = 0, left = 0, last = 0;
const rnd = (a, b) => a + Math.random() * (b - a), pick = a => a[Math.floor(Math.random() * a.length)], clamp = (v, a, b) => Math.max(a, Math.min(b, v));

/* ── 聲音 ── */
let AC;
function tone(f, d = .15, type = 'sine', v = .18, slide) {
  if (!AC) return; const o = AC.createOscillator(), g = AC.createGain(), t = AC.currentTime;
  o.type = type; o.frequency.setValueAtTime(f, t); if (slide) o.frequency.exponentialRampToValueAtTime(slide, t + d);
  g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(g).connect(AC.destination); o.start(t); o.stop(t + d);
}
function noise(d = .3, v = .2, f = 1200) {
  if (!AC) return; const n = AC.sampleRate * d, b = AC.createBuffer(1, n, AC.sampleRate), a = b.getChannelData(0); for (let i = 0; i < n; i++) a[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 2;
  const s = AC.createBufferSource(), q = AC.createBiquadFilter(), g = AC.createGain(); s.buffer = b; q.type = 'lowpass'; q.frequency.value = f; g.gain.value = v; s.connect(q).connect(g).connect(AC.destination); s.start();
}
const good = () => { tone(784, .12, 'triangle'); setTimeout(() => tone(1175, .18, 'triangle'), 80); }, bad = () => tone(150, .25, 'sawtooth', .1), drum = () => { tone(130, .22, 'sine', .4, 45); noise(.06, .1, 900); };

/* ── 畫圖工具 ── */
const rect = (x, y, w, h, c, r = 0) => { ctx.fillStyle = c; ctx.beginPath(); r ? ctx.roundRect(x, y, w, h, r) : ctx.rect(x, y, w, h); ctx.fill(); };
const circ = (x, y, r, c) => { ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x, y, Math.max(0, r), 0, TAU); ctx.fill(); };
const ell = (x, y, a, b, c, rot = 0) => { ctx.fillStyle = c; ctx.beginPath(); ctx.ellipse(x, y, a, b, rot, 0, TAU); ctx.fill(); };
const line = (x1, y1, x2, y2, c, w = 4) => { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke(); };
const text = (s, x, y, size = 24, c = '#fff', a = 'center') => { ctx.fillStyle = c; ctx.font = `700 ${size}px "Noto Sans TC","PingFang TC","Microsoft JhengHei",sans-serif`; ctx.textAlign = a; ctx.textBaseline = 'middle'; ctx.fillText(s, x, y); };
const sky = (a, b) => { const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, a); g.addColorStop(1, b); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); };
const glow = (x, y, r, c) => { const g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, c); g.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2); };
const P4 = ['#ffcf3f', '#4cc9f0', '#ff6b6b', '#7ddf64'];

/* 左右交替才算一步：回傳這一下有沒有效 */
function alt(p, side, power) { if (p.side === side) return false; p.side = side; p.v = Math.min(p.v + power, p.max || 99); return true; }
const place = ps => 1 + ps.filter(p => p !== ps[0] && p.done && (!ps[0].done || p.done < ps[0].done)).length;

const GAMES = {
  /* 1. 接元寶（3D） */
  'gold-ingot': {
    name: '三羊開泰接元寶', how: '左右移動小羊，接住掉下來的元寶和紅包，避開鞭炮。', note: '重新製作的 3D 試玩版。方向鍵或手指左右拖曳。', time: 45, three: true,
    pads: [['ArrowLeft', '往左', '←'], ['ArrowRight', '往右', '→']],
    init() {
      if (!S3.scene) build3D(); S3.items.forEach(i => S3.scene.remove(i)); S3.items = [];
      Object.assign(S, { x: 0, tx: 0, score: 0, next: 0, shake: 0 });
    },
    press(i) { S.hold = i ? 1 : -1; }, release() { S.hold = 0; },
    point(x, y, t) { if (t !== 'up') S.tx = clamp((x / W - .5) * 13, -5, 5); },
    step(dt) {
      if (S.hold) S.tx = clamp(S.tx + S.hold * 9 * dt, -5, 5);
      S.x += (S.tx - S.x) * Math.min(1, dt * 10);
      S.next -= dt; if (S.next < 0) { S.next = rnd(.35, .75) * (left < 15 ? .65 : 1); const r = Math.random(), k = r < .62 ? 'gold' : r < .8 ? 'red' : 'bomb', m = S3.make(k); m.userData = { k, v: rnd(3.4, 5), r: rnd(-2, 2) }; m.position.set(rnd(-5, 5), 9, 0); S3.scene.add(m); S3.items.push(m); }
      S3.items = S3.items.filter(m => {
        const u = m.userData; m.position.y -= u.v * dt; m.rotation.y += u.r * dt; m.rotation.z += u.r * .4 * dt;
        const hit = m.position.y < 2.4 && m.position.y > 1.2 && Math.abs(m.position.x - S.x) < 1.15;
        if (hit) { if (u.k === 'bomb') { S.score = Math.max(0, S.score - 20); S.shake = .4; noise(.4, .3); } else { S.score += u.k === 'red' ? 30 : 10; good(); } }
        if (hit || m.position.y < -.5) { S3.scene.remove(m); return false; } return true;
      });
      S.shake = Math.max(0, S.shake - dt);
    },
    draw() { S3.sheep.position.x = S.x || 0; S3.sheep.rotation.z = ((S.x || 0) - (S.tx || 0)) * .08; S3.sheep.position.y = Math.abs(Math.sin(T * 7)) * .12; S3.camera.position.x = Math.sin(T * 60) * (S.shake || 0) * .4; S3.lamps.forEach((l, i) => l.rotation.z = Math.sin(T * 1.4 + i) * .09); S3.renderer.render(S3.scene, S3.camera); },
    hud: () => `${S.score} 分`, end: () => `接到 ${S.score} 分！`
  },

  /* 2. 兔子跑跑 */
  'rabbit-race': {
    name: '兔子跑跑', how: '左右腳交替踩就往前跑，兩腳同時踩可以跳過木樁。先到終點的兔子贏。', note: '用鍵盤或按鈕代替腳踏開關。另一位玩家按 K、L 就能加入，沒人按時由電腦跑。',
    pads: [['KeyA', '左腳', 'A', '#c96b00'], ['KeyS', '右腳', 'S', '#c96b00'], ['KeyK', '左腳', 'K（2P）', '#2a6fb0'], ['KeyL', '右腳', 'L（2P）', '#2a6fb0']],
    init() { S.p = [0, 1].map(i => ({ x: 0, v: 0, y: 0, vy: 0, side: -1, max: 9, down: [0, 0], at: [-9, -9], dizzy: 0, ai: i === 1, t: 0 })); S.logs = [18, 31, 45, 58, 72, 86]; },
    press(i) {
      const p = S.p[i >> 1], s = i & 1; if (i > 1) p.ai = false; p.down[s] = 1; p.at[s] = T; if (p.dizzy > 0 || p.done) return;
      if (p.down[1 - s] && T - p.at[1 - s] < .12) { if (p.y === 0) { p.vy = 7.5; tone(330, .2, 'triangle', .2, 700); } } else if (alt(p, s, 1.5)) tone(190 + s * 40, .06, 'square', .05);
    },
    release(i) { S.p[i >> 1].down[i & 1] = 0; },
    step(dt) {
      S.p.forEach(p => {
        if (p.done) return; if (p.dizzy > 0) { p.dizzy -= dt; p.v = 0; }
        else if (p.ai) { p.v = 5.2; const n = S.logs.find(l => l > p.x); if (n && n - p.x < 1.1 && p.y === 0 && !p.miss) { if (Math.random() < .8) p.vy = 7.5; else p.miss = 1; } if (n && n - p.x > 3) p.miss = 0; }
        p.v *= Math.exp(-dt * .9); const x0 = p.x; p.x += p.v * dt; p.t += p.v * dt * 2.2; p.vy -= 19 * dt; p.y = Math.max(0, p.y + p.vy * dt); if (p.y === 0) p.vy = 0;
        for (const l of S.logs) if (x0 < l && p.x >= l && p.y < .55) { p.dizzy = 1.2; p.x = l + .3; noise(.15, .2, 600); }
        if (p.x >= 100) { p.done = T; good(); }
      });
      if (S.p.some(p => p.done)) { S.wait = (S.wait || 0) + dt; if (S.wait > .8) finish(S.p[0].done ? (S.p[1].done && S.p[1].done < S.p[0].done ? '藍兔子贏了！' : '橘兔子贏了！') : '藍兔子贏了！'); }
    },
    draw() {
      sky('#8fd3ee', '#d8f3c9'); circ(820, 90, 44, '#fff3b0'); [0, 1, 2, 3, 4].forEach(i => ell(i * 250, 250, 190, 90, i % 2 ? '#8ecb74' : '#7dbf66'));
      S.p.forEach((p, i) => {
        const gy = 330 + i * 165, col = i ? '#5aa7e8' : '#ff9d42'; rect(0, gy - 76, W, 150, i ? '#a8dd84' : '#96d273'); rect(0, gy + 18, W, 40, '#d9a968'); const sx = u => 230 + (u - p.x) * 72;
        for (let k = Math.floor(p.x) - 4; k < p.x + 12; k++) if (k % 4 === 0) ell(sx(k), gy + 66, 10, 5, '#6fae52');
        S.logs.forEach(l => { const x = sx(l); if (x > -40 && x < W + 40) { rect(x - 13, gy - 14, 26, 40, '#8a5a2f', 5); ell(x, gy - 14, 13, 6, '#c99255'); } });
        const f = sx(100); if (f < W + 60) for (let a = 0; a < 8; a++) rect(f + (a % 2) * 12, gy - 60 + a * 14, 12, 14, '#222');
        const hop = Math.abs(Math.sin(p.t)) * (p.v > .3 ? 9 : 0), y = gy + 14 - p.y * 62 - hop; ell(230, gy + 34, 34, 7, 'rgba(0,0,0,.18)');
        ell(214, y - 14, 34, 25, '#fff'); circ(182, y - 18, 10, col); ell(262 - 14, y - 42, 21, 19, '#fff'); ell(238, y - 74, 7, 22, '#fff', -.25); ell(238, y - 74, 3.5, 15, '#ffc1c8', -.25); ell(254, y - 74, 7, 22, '#fff', .15); rect(228, y - 30, 40, 9, col, 4);
        circ(256, y - 45, 3.4, '#222'); circ(269, y - 38, 3, '#ff8b98'); const k = Math.sin(p.t * 1) * 14; ell(200 + k, y + 12, 14, 7, '#eee'); ell(232 - k, y + 12, 12, 7, '#eee');
        if (p.dizzy > 0) for (let a = 0; a < 3; a++) text('★', 248 + Math.cos(T * 7 + a * 2.1) * 32, y - 98 + Math.sin(T * 7 + a * 2.1) * 9, 22, '#ffcf3f');
        rect(20, gy - 68, 200, 12, 'rgba(255,255,255,.6)', 6); rect(20, gy - 68, 2 * p.x, 12, col, 6); text((i ? '藍兔子' : '橘兔子') + (i && p.ai ? '（電腦）' : ''), 22, gy - 44, 17, '#24451c', 'left');
      });
    }, hud: () => `${Math.min(100, Math.floor(S.p[0].x))} / 100 公尺`
  },

  /* 3. 搖搖木馬：LED 環形賽道 */
  'rocking-horse': {
    name: '搖搖木馬大賽', how: '左右交替按，像在搖木馬。搖得越快，你的黃色光點在 LED 賽道上跑得越遠，先跑完 3 圈獲勝。', note: '現場版是真的木馬和 LED 燈條，這裡用按鍵代替搖動。',
    pads: [['ArrowLeft', '往前搖', '←'], ['ArrowRight', '往後搖', '→']],
    init() { S.p = P4.map((c, i) => ({ c, x: 0, v: 0, side: -1, max: 1, ai: i && rnd(.092, .125) })); S.rock = 0; },
    press(i) { if (alt(S.p[0], i, .021)) { S.rock = i ? 1 : -1; tone(i ? 240 : 200, .07, 'triangle', .15); } },
    step(dt) { S.p.forEach(p => { if (p.done) return; p.v = p.ai ? p.ai * (1 + .25 * Math.sin(T * 1.3 + p.ai * 90)) : p.v * Math.exp(-dt * 1.1); p.x += p.v * dt; if (p.x >= 3) { p.done = T; good(); } }); S.r = (S.r || 0) + (S.rock * .32 - (S.r || 0)) * Math.min(1, dt * 9); if (S.p[0].done || S.p.filter(p => p.done).length > 2) finish(S.p[0].done ? `第 ${place(S.p)} 名！` : '再搖快一點，下次會贏！'); },
    draw() {
      sky('#1a0d2e', '#3b1020'); const N = 72;
      S.p.forEach((p, i) => { const a = 420 - i * 42, b = 236 - i * 34; for (let k = 0; k < N; k++) { const th = k / N * TAU - Math.PI / 2, on = ((p.x % 1) * N - k + N) % N, x = W / 2 + Math.cos(th) * a, y = 276 + Math.sin(th) * b, lit = p.x > 0 && on < 9; if (lit && on < 2) glow(x, y, 26, p.c); circ(x, y, lit ? 6.5 : 4, lit ? p.c : '#3a2a44'); if (lit) { ctx.globalAlpha = on / 9 * .7; circ(x, y, 6.5, '#1a0d2e'); ctx.globalAlpha = 1; } } });
      ctx.save(); ctx.translate(W / 2, 330); ctx.rotate(S.r || 0); ctx.strokeStyle = '#b5702f'; ctx.lineWidth = 10; ctx.beginPath(); ctx.arc(0, -150, 172, 1.05, 2.09); ctx.stroke(); line(-40, -28, -52, 6, '#d98b45', 11); line(40, -28, 52, 6, '#d98b45', 11); ell(0, -46, 62, 27, '#f0a75a'); line(44, -56, 70, -96, '#f0a75a', 26); ell(84, -102, 26, 14, '#f0a75a', .35); line(58, -112, 36, -66, '#7a3b12', 9); circ(84, -107, 3, '#222'); rect(-22, -78, 44, 14, '#c21f2c', 6); line(-60, -52, -82, -26, '#7a3b12', 9); ctx.restore();
      S.p.forEach((p, i) => { rect(18, 18 + i * 30, 18, 18, p.c, 4); text(`${i ? '電腦 ' + i : '你'}　第 ${Math.min(3, Math.floor(p.x) + 1)} 圈`, 46, 28 + i * 30, 17, '#fff', 'left'); });
    }, hud: () => `第 ${Math.min(3, Math.floor(S.p[0].x) + 1)} / 3 圈`
  },

  /* 4. 雙人拳擊 */
  'boxing': {
    name: '雙人拳擊競賽', how: '看頭上的拳靶，左邊亮就出左拳，右邊亮就出右拳。30 秒內打中比較多的隊伍獲勝。', note: '現場版踩踏板出拳。藍隊按 A、D，橘隊按左右方向鍵；沒人玩橘隊時由電腦出拳。', time: 30,
    pads: [['KeyA', '藍 左拳', 'A', '#1f6fc4'], ['KeyD', '藍 右拳', 'D', '#1f6fc4'], ['ArrowLeft', '橘 左拳', '←', '#d1660f'], ['ArrowRight', '橘 右拳', '→', '#d1660f']],
    init() { S.p = [0, 1].map(i => ({ n: 0, t: pick([0, 1]), f: [0, 0], ai: i === 1, w: .9, bad: 0 })); },
    hit(p, s) { p.f[s] = 1; if (p.t === s) { p.n++; drum(); let n = pick([0, 1]); p.t = n; p.pop = 1; } else { p.n = Math.max(0, p.n - 1); p.bad = .4; bad(); } },
    press(i) { const p = S.p[i >> 1]; if (i > 1) p.ai = false; this.hit(p, i & 1); },
    step(dt) { S.p.forEach(p => { p.f = p.f.map(f => Math.max(0, f - dt * 5)); p.bad = Math.max(0, p.bad - dt); p.pop = Math.max(0, (p.pop || 0) - dt * 4); if (p.ai && (p.w -= dt) < 0) { p.w = rnd(.4, .85); this.hit(p, Math.random() < .88 ? p.t : 1 - p.t); } }); },
    draw() {
      sky('#26121a', '#4a1a22'); glow(W / 2, 60, 420, 'rgba(255,220,150,.35)'); rect(40, 430, 880, 90, '#d8c7a8', 8); rect(40, 430, 880, 12, '#fff'); [300, 345, 390].forEach((y, i) => line(40, y, 920, y, ['#e23b3b', '#fff', '#3b7fe2'][i], 5)); [50, 910].forEach(x => rect(x - 9, 280, 18, 160, '#888', 4));
      S.p.forEach((p, i) => {
        const x = i ? 680 : 280, c = i ? '#f08a2c' : '#3f8fe6', d = i ? '#b45b10' : '#1d5ba6', b = Math.sin(T * 6 + i) * 4;
        rect(x - 34, 360 + b, 68, 74, d, 18); line(x - 16, 432, x - 24, 470, '#e9b98f', 18); line(x + 16, 432, x + 24, 470, '#e9b98f', 18); circ(x, 325 + b, 32, '#f2c79d'); rect(x - 34, 300 + b, 68, 18, c, 8); circ(x - 11, 326 + b, 4, '#222'); circ(x + 11, 326 + b, 4, '#222'); line(x - 8, 341 + b, x + 8, p.bad ? 338 + b : 341 + b, '#8a3b2a', 3);
        [0, 1].forEach(s => { const q = s ? 1 : -1, hx = x + q * (54 + p.f[s] * 10), hy = 378 + b - p.f[s] * 158; line(x + q * 30, 378 + b, hx, hy, '#f2c79d', 15); circ(hx, hy, 24, c); circ(hx - 6, hy - 7, 7, 'rgba(255,255,255,.45)'); });
        [0, 1].forEach(s => { const on = p.t === s, tx = x + (s ? 70 : -70); if (on) glow(tx, 190, 80, 'rgba(255,207,63,.6)'); circ(tx, 190, 38, on ? '#ffcf3f' : '#5c3a40'); circ(tx, 190, 24, on ? '#fff' : '#4a2c32'); circ(tx, 190, 11, on ? '#e23b3b' : '#5c3a40'); });
        text(String(p.n), x, 88, 60 + (p.pop || 0) * 16, c); text((i ? '橘隊' : '藍隊') + (p.ai ? '（電腦）' : ''), x, 134, 19, '#ffe3dd');
      });
    }, hud: () => `${S.p[0].n}：${S.p[1].n}`, end: () => S.p[0].n === S.p[1].n ? '平手！' : (S.p[0].n > S.p[1].n ? '藍隊' : '橘隊') + `獲勝，${S.p[0].n} 比 ${S.p[1].n}`
  },

  /* 5. 腳踩競速 */
  'pedal-runner': {
    name: '腳踩競速', how: '左右交替踩，踩越快跑越快，先跑完 100 公尺獲勝。最多 4 個人一起玩。', note: '1P 按 A S，2P 按 F G，3P 按 J K，4P 按左右方向鍵。沒人按的跑道由電腦跑。',
    pads: [['KeyA', '左腳', 'A', '#b98900'], ['KeyS', '右腳', 'S', '#b98900']],
    keys: { KeyF: 2, KeyG: 3, KeyJ: 4, KeyK: 5, ArrowLeft: 6, ArrowRight: 7 },
    init() { S.p = P4.map((c, i) => ({ c, x: 0, v: 0, side: -1, max: 14, t: 0, n: 0, ai: i ? rnd(5.6, 7.6) : 0 })); },
    press(i) { const p = S.p[i >> 1]; if (p.done) return; if (p.ai) { p.ai = 0; } if (alt(p, i & 1, 1.25)) { p.n++; tone(170 + (i & 1) * 40 + (i >> 1) * 60, .05, 'square', .05); } },
    step(dt) { S.p.forEach(p => { if (p.done) { p.v *= .95; return; } p.v = p.ai ? p.ai * (1 + .15 * Math.sin(T * 2 + p.ai)) : p.v * Math.exp(-dt * 1.15); p.x += p.v * dt; p.t += p.v * dt; if (p.x >= 100) { p.x = 100; p.done = T; good(); } }); if (S.p[0].done || S.p.filter(p => p.done).length > 2) { S.w = (S.w || 0) + dt; if (S.w > .6) { const w = S.p.findIndex(p => p.done && p.done === Math.min(...S.p.filter(q => q.done).map(q => q.done))); finish(w ? `${w + 1} 號跑道先到終點！` : `第 1 名！${S.p[0].done.toFixed(1)} 秒`); } } },
    draw() {
      sky('#6cc3ee', '#c9ecf8'); for (let i = 0; i < 24; i++) circ(i * 42, 128 + (i % 3) * 8, 18, ['#ff8f8f', '#ffd76b', '#8fc9ff', '#b9e88f'][i % 4]); rect(0, 146, W, 34, '#3c5a78'); text('腳踩競速 100 公尺', W / 2, 163, 19);
      rect(0, 180, W, H, '#c8553d');
      S.p.forEach((p, i) => { const y = 196 + i * 84; rect(0, y + 74, W, 4, '#fff'); for (let a = 0; a < 6; a++) rect(880 + (a % 2) * 10, y + a * 12, 10, 12, '#222'); const x = 60 + p.x * 8.1, k = Math.sin(p.t * 1.7) * 20; ell(x, y + 68, 24, 5, 'rgba(0,0,0,.25)'); line(x, y + 42, x + k, y + 66, '#333', 8); line(x, y + 42, x - k, y + 66, '#333', 8); line(x, y + 24, x + 3, y + 44, p.c, 20); line(x + 2, y + 26, x - k * .8, y + 42, '#f2c79d', 6); line(x + 2, y + 26, x + k * .8, y + 40, '#f2c79d', 6); circ(x + 6, y + 10, 12, '#f2c79d'); rect(x - 7, y - 3, 26, 7, p.c, 3); text(`${i + 1}P${p.ai ? ' 電腦' : ''}`, 10, y + 12, 16, '#fff', 'left'); });
    }, hud: () => `${Math.floor(S.p[0].x)} 公尺`
  },

  /* 6. 雙踏板節奏 */
  'jungle-pedal': {
    name: '雙踏板節奏賽跑', how: '葉子落到鼓上的瞬間踩下去，踩得準就往前衝，連續踩中跑得更快。', note: '現場版是兩個踏板，這裡按 F、J 或下面的按鈕。', time: 40,
    pads: [['KeyF', '左踏板', 'F', '#2e7d32'], ['KeyJ', '右踏板', 'J', '#c26a00']],
    init() { S.n = []; for (let b = 3; b < 78; b++) { if (b % 8 === 7) continue; S.n.push({ t: b * .5, s: b < 20 ? (b >> 1) & 1 : pick([0, 1]) }); if (b > 30 && b % 5 === 0) S.n.push({ t: b * .5 + .25, s: pick([0, 1]) }); } Object.assign(S, { score: 0, combo: 0, dist: 0, msg: '', mt: 0, hit: [0, 0], beat: 0 }); },
    press(s) { S.hit[s] = 1; drum(); const n = S.n.filter(n => !n.d && n.s === s).sort((a, b) => Math.abs(a.t - T) - Math.abs(b.t - T))[0], d = n ? Math.abs(n.t - T) : 9; if (d < .17) { n.d = 1; S.combo++; const ok = d < .075; S.score += (ok ? 100 : 50) + Math.min(S.combo, 20) * 2; S.msg = ok ? '超準！' : '不錯'; S.mt = .5; S.dist += ok ? 3 : 2; tone(s ? 660 : 520, .1, 'triangle'); } },
    step(dt) { if (T >= S.beat) { S.beat = Math.floor(T / .5 + 1.001) * .5; tone(72, .1, 'sine', .12); } S.n.forEach(n => { if (!n.d && T - n.t > .17) { n.d = 2; S.combo = 0; S.msg = '漏掉了'; S.mt = .4; } }); S.hit = S.hit.map(h => Math.max(0, h - dt * 5)); S.mt -= dt; S.show = (S.show || 0) + (S.dist - (S.show || 0)) * dt * 4; },
    draw() {
      sky('#0f3d2e', '#1f6b45'); for (let i = 0; i < 9; i++) { const x = ((i * 150 - (S.show || 0) * 8) % 1300 + 1300) % 1300 - 120; line(x, 0, x + 10, H, '#5b3a22', 26); ell(x - 30, 60, 90, 32, '#2f8f55', .4); ell(x + 60, 40, 90, 32, '#277a48', -.4); } rect(0, 480, W, 60, '#3f2a17');
      const rx = 170, hop = Math.abs(Math.sin((S.show || 0) * 1.2)) * 22, y = 450 - hop; ell(rx, 482, 40, 8, 'rgba(0,0,0,.35)'); circ(rx, y, 32, '#a8693a'); circ(rx + 18, y - 42, 27, '#a8693a'); ell(rx + 26, y - 38, 18, 17, '#f0c594'); circ(rx + 20, y - 45, 3.6, '#222'); circ(rx + 34, y - 45, 3.6, '#222'); circ(rx - 8, y - 46, 9, '#f0c594'); ctx.strokeStyle = '#a8693a'; ctx.lineWidth = 8; ctx.beginPath(); ctx.arc(rx - 46, y - 10, 22, .4, 4.6); ctx.stroke();
      [0, 1].forEach(s => { const x = 480 + s * 190; rect(x - 62, 0, 124, 470, 'rgba(0,0,0,.28)'); const r = 52 + S.hit[s] * 9; ell(x, 432, r, 25 + S.hit[s] * 5, s ? '#f0982c' : '#58b368'); ell(x, 428, r - 11, 17, '#fff3d6'); });
      S.n.forEach(n => { if (n.d) return; const u = 1 - (n.t - T) / 1.6; if (u < 0 || u > 1.15) return; const x = 480 + n.s * 190, ny = u * 428; ell(x, ny, 36, 17, n.s ? '#ffb04a' : '#8be07f', Math.sin(T * 4 + n.t) * .2); line(x - 26, ny, x + 26, ny, 'rgba(255,255,255,.6)', 2); });
      if (S.mt > 0) text(S.msg, 575, 300, 34, '#ffcf3f'); text(`連續 ${S.combo}`, 850, 90, 24); rect(770, 130, 160, 12, 'rgba(255,255,255,.25)', 6); rect(770, 130, clamp((S.show || 0) * .75, 0, 160), 12, '#ffcf3f', 6); text('前進距離', 850, 164, 16, '#dff5df');
    }, hud: () => `${S.score} 分`, end: () => `${S.score} 分，跑了 ${Math.round(S.dist)} 公尺`
  },

  /* 7. 4×4 電子拼圖 */
  'puzzle16': {
    name: '4×4 電子拼圖', how: '點兩塊拼圖互換位置。放對位置，那一格就亮綠燈並發出聲音。', note: '現場版是 16 塊實體拼圖，底板會認出你放的是哪一塊。', pads: [],
    init() { let a; do { a = [...Array(16).keys()].sort(() => Math.random() - .5); } while (a.filter((v, i) => v === i).length > 2); Object.assign(S, { a, sel: -1, moves: 0, fl: Array(16).fill(0) }); if (!this.img) { this.img = new Image(); this.img.src = 'thumbs/jog.webp'; } },
    cell(x, y) { const c = Math.floor((x - 250) / 115), r = Math.floor((y - 40) / 115); return c >= 0 && c < 4 && r >= 0 && r < 4 ? r * 4 + c : -1; },
    point(x, y, t) { if (t !== 'down') return; const i = this.cell(x, y); if (i < 0) return; if (S.sel < 0) { S.sel = i; tone(440, .07); return; } if (S.sel !== i) { [S.a[i], S.a[S.sel]] = [S.a[S.sel], S.a[i]]; S.moves++; const ok = [i, S.sel].filter(k => S.a[k] === k); ok.forEach(k => S.fl[k] = 1); ok.length ? good() : tone(260, .1); if (S.a.every((v, k) => v === k)) { S.sel = -1; setTimeout(() => finish(`完成！用了 ${S.moves} 步`), 700); return; } } S.sel = -1; },
    step(dt) { S.fl = S.fl.map(f => Math.max(0, f - dt * 1.5)); },
    draw() { sky('#20242f', '#3a2730'); rect(232, 22, 496, 496, '#c99a63', 16); const m = this.img; S.a.forEach((v, i) => { const x = 250 + (i % 4) * 115, y = 40 + (i >> 2) * 115, ok = v === i; if (m && m.complete && m.naturalWidth) { const q = m.naturalHeight / 4, ox = (m.naturalWidth - m.naturalHeight) / 2; ctx.drawImage(m, ox + (v % 4) * q, (v >> 2) * q, q, q, x + 3, y + 3, 109, 109); } ctx.lineWidth = 5; ctx.strokeStyle = S.sel === i ? '#ffcf3f' : ok ? '#4be08a' : '#6b4a2c'; ctx.strokeRect(x + 3, y + 3, 109, 109); circ(x + 98, y + 16, 7, ok ? '#4be08a' : '#5a2a2a'); if (S.fl[i]) { ctx.globalAlpha = S.fl[i] * .6; rect(x + 3, y + 3, 109, 109, '#b8ffd4'); ctx.globalAlpha = 1; } }); text('放對', 844, 210, 20, '#ffe3dd'); text(`${S.a.filter((v, i) => v === i).length} / 16`, 844, 254, 40, '#4be08a'); },
    hud: () => `${S.moves} 步`
  },

  /* 8. 文物感應播放機 */
  'relic-player': {
    name: '文物感應播放機', how: '把下面的文物卡片拖到感應區，螢幕就會介紹它。點卡片也可以。', note: '現場版用感應卡和影片，這裡的文物是示意圖。', pads: [],
    R: [['陶罐', '用黏土捏塑、火燒製成，用來裝水和煮食物。'], ['石斧', '磨利石頭做成的工具，可以砍樹、整地。'], ['玉玦', '有一道缺口的環形玉飾，戴在耳朵上。'], ['骨針', '用動物骨頭磨成，用來縫製衣物。'], ['青銅刀', '銅加上錫熔煉鑄造，比純銅更堅硬。'], ['玻璃珠', '彩色的小珠子，穿孔後串成項鍊。']],
    init() { Object.assign(S, { on: -1, drag: -1, t: 0, seen: new Set() }); },
    pos: i => [130 + i * 140, 462],
    art(i, x, y, k) {
      ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
      if (i === 0) { ell(0, 8, 34, 30, '#b9693b'); rect(-16, -36, 32, 20, '#b9693b', 3); ell(0, -36, 21, 6, '#7f4322'); [-6, 6, 18].forEach(v => line(-27, v, 27, v, '#8d4d29', 2.5)); }
      if (i === 1) { ctx.fillStyle = '#7d8a86'; ctx.beginPath(); ctx.moveTo(-15, -38); ctx.lineTo(15, -38); ctx.lineTo(27, 26); ctx.quadraticCurveTo(0, 46, -27, 26); ctx.fill(); line(-20, 24, 20, 24, '#b8c4c0', 5); }
      if (i === 2) { ctx.strokeStyle = '#6fc39a'; ctx.lineWidth = 18; ctx.beginPath(); ctx.arc(0, 0, 25, Math.PI / 2 + .22, Math.PI * 2.5 - .22); ctx.stroke(); ctx.strokeStyle = 'rgba(255,255,255,.5)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(0, 0, 29, 3.6, 5); ctx.stroke(); }
      if (i === 3) { ctx.rotate(.6); ctx.fillStyle = '#c9a56a'; ctx.beginPath(); ctx.moveTo(-7, -40); ctx.lineTo(7, -40); ctx.lineTo(0, 44); ctx.fill(); circ(0, -32, 2.4, '#6b5a3a'); }
      if (i === 4) { ctx.rotate(.5); ctx.fillStyle = '#5f9a86'; ctx.beginPath(); ctx.moveTo(-8, 8); ctx.lineTo(-8, -32); ctx.quadraticCurveTo(4, -46, 13, -34); ctx.lineTo(8, 8); ctx.fill(); rect(-5, 8, 10, 32, '#8a6a3a', 3); ctx.strokeStyle = '#8a6a3a'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(0, 45, 7, 0, TAU); ctx.stroke(); }
      if (i === 5) for (let a = 0; a < 9; a++) { const t = Math.PI * (.05 + a * .112); circ(Math.cos(t) * 36, Math.sin(t) * 36 - 12, 8, ['#3f8fe6', '#f0b62c', '#e2574c'][a % 3]); circ(Math.cos(t) * 36 - 2, Math.sin(t) * 36 - 15, 2.4, '#fff'); }
      ctx.restore();
    },
    play(i) { S.on = i; S.t = 0; S.seen.add(i); tone(988, .1, 'square', .06); setTimeout(good, 120); },
    point(x, y, t) { if (t === 'down') S.drag = this.R.findIndex((_, i) => Math.abs(x - this.pos(i)[0]) < 60 && Math.abs(y - 462) < 66); S.mx = x; S.my = y; if (t === 'up' && S.drag >= 0) { const [cx] = this.pos(S.drag); if ((x > 690 && y < 380) || Math.hypot(x - cx, y - 462) < 30) this.play(S.drag); S.drag = -1; } },
    step(dt) { S.t += dt; },
    draw() {
      sky('#2b1a12', '#4a2d1c'); rect(40, 24, 620, 350, '#111', 14); rect(54, 38, 592, 322, S.on < 0 ? '#1c2b33' : '#274552', 6);
      if (S.on < 0) text('等待感應文物卡', 350, 200, 28, '#9fc3cf'); else { const [n, d] = this.R[S.on], k = Math.min(1, S.t * 1.6); glow(200, 190, 170, 'rgba(255,220,140,.4)'); ctx.save(); ctx.translate(200, 190); ctx.scale(Math.cos(S.t * 1.2) * .25 + .85, 1); this.art(S.on, 0, 0, 2.5 * k); ctx.restore(); text(n, 360, 140, 38, '#ffcf3f', 'left'); const s = d.slice(0, Math.floor(S.t * 14)); for (let r = 0; r < 4; r++) text(s.slice(r * 12, r * 12 + 12), 360, 192 + r * 32, 21, '#fff', 'left'); }
      const near = S.drag >= 0 && S.mx > 690 && S.my < 380; rect(706, 90, 214, 214, '#3a2417', 24); glow(813, 197, 100, near ? 'rgba(75,224,138,.8)' : `rgba(255,207,63,${.3 + .2 * Math.sin(T * 4)})`); [30, 50, 70].forEach(r => { ctx.strokeStyle = near ? '#4be08a' : '#ffcf3f'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(813, 197, r, 0, TAU); ctx.stroke(); }); text('卡片放這裡', 813, 338, 19, '#ffe3dd');
      this.R.forEach(([n], i) => { let [x, y] = this.pos(i); if (S.drag === i) { x = S.mx; y = S.my; } rect(x - 56, y - 60, 112, 122, S.seen.has(i) ? '#fff3d6' : '#f3e4cf', 12); this.art(i, x, y - 14, .75); text(n, x, y + 42, 18, '#4a2d1c'); });
    }, hud: () => `看過 ${S.seen.size} / 6`
  },

  /* 9. 觸控音效樂器 */
  'touch-music': {
    name: '觸控音效樂器', how: '摸一下圓點就會發聲，手指滑過去可以連續彈。右上角切換三種聲音。', note: '現場版是 12 個觸控電極。鍵盤可按 Q 到 ]，數字鍵 1、2、3 換聲音。', pads: [],
    keys: Object.fromEntries(['KeyQ', 'KeyW', 'KeyE', 'KeyR', 'KeyT', 'KeyY', 'KeyU', 'KeyI', 'KeyO', 'KeyP', 'BracketLeft', 'BracketRight', 'Digit1', 'Digit2', 'Digit3'].map((k, i) => [k, i])),
    M: ['音階', '森林音景', '煙火'], N: [262, 294, 330, 392, 440, 523, 587, 659, 784, 880, 1047, 1175],
    init() { Object.assign(S, { m: 0, w: Array(12).fill(0), fx: [], n: 0, over: -1 }); },
    pos: i => [150 + (i % 6) * 132, 240 + (i > 5 ? 160 : 0)],
    hit(i) {
      S.w[i] = 1; S.n++; const f = this.N[i], [x, y] = this.pos(i), col = `hsl(${i * 30},85%,65%)`;
      if (S.m === 0) { tone(f, 1.1, 'triangle', .22); tone(f * 2, .6, 'sine', .07); S.fx.push({ x, y, t: 0, k: 0, col }); }
      if (S.m === 1) { if (i % 3 === 0) { tone(f * 2, .12, 'sine', .15, f * 2.7); setTimeout(() => tone(f * 2.4, .16, 'sine', .15, f * 1.8), 140); } else if (i % 3 === 1) noise(1.2, .16, 500 + i * 90); else { tone(f, .09, 'sine', .25, f * 1.9); } S.fx.push({ x, y, t: 0, k: 1, col: ['#8be07f', '#7fd0e0', '#ffe08a'][i % 3] }); }
      if (S.m === 2) { tone(300, .45, 'sine', .08, 1500); setTimeout(() => noise(.7, .35, 700 + i * 160), 430); S.fx.push({ x, y, t: 0, k: 2, col, a: [...Array(26)].map(() => [rnd(0, TAU), rnd(40, 130)]) }); }
    },
    press(i) { i > 11 ? S.m = i - 12 : this.hit(i); },
    point(x, y, t) { if (t === 'down') { const m = [0, 1, 2].findIndex(k => x > 500 + k * 145 && x < 638 + k * 145 && y > 20 && y < 74); if (m >= 0) { S.m = m; tone(600, .06); return; } } if (t === 'up') { S.over = -1; S.dn = 0; return; } if (t === 'down') S.dn = 1; if (!S.dn) return; const i = S.w.findIndex((_, k) => Math.hypot(x - this.pos(k)[0], y - this.pos(k)[1]) < 58); if (i >= 0 && i !== S.over) this.hit(i); S.over = i; },
    step(dt) { S.w = S.w.map(w => Math.max(0, w - dt * 1.8)); S.fx.forEach(f => f.t += dt); S.fx = S.fx.filter(f => f.t < 1.8); },
    draw() {
      sky(...[['#241446', '#4d1f5e'], ['#0f3326', '#1d5540'], ['#090d24', '#2a1030']][S.m]);
      this.M.forEach((n, k) => { rect(500 + k * 145, 22, 136, 50, S.m === k ? '#ffcf3f' : 'rgba(255,255,255,.16)', 25); text(n, 568 + k * 145, 48, 19, S.m === k ? '#3a0a0d' : '#fff'); });
      S.fx.forEach(f => { ctx.globalAlpha = Math.max(0, 1 - f.t / 1.8); if (f.k === 2) { const u = Math.min(1, f.t / .43), ty = 130; if (u < 1) circ(f.x, f.y + (ty - f.y) * u, 5, '#fff'); else f.a.forEach(([a, r]) => { const q = 1 - Math.exp(-(f.t - .43) * 3.5); circ(f.x + Math.cos(a) * r * q, ty + Math.sin(a) * r * q + (f.t - .43) ** 2 * 45, 3.5, f.col); }); } else { ctx.strokeStyle = f.col; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(f.x, f.y, 52 + f.t * (f.k ? 60 : 110), 0, TAU); ctx.stroke(); } ctx.globalAlpha = 1; });
      S.w.forEach((w, i) => { const [x, y] = this.pos(i); if (w) glow(x, y, 110, `hsla(${i * 30},90%,65%,${w * .7})`); circ(x, y, 50 + w * 6, '#c98a4b'); circ(x, y, 41 + w * 6, `hsl(${i * 30},70%,${42 + w * 30}%)`); text(String(i + 1), x, y, 26); });
      line(60, 500, 900, 500, 'rgba(255,255,255,.2)', 3);
    }, hud: () => `彈了 ${S.n} 下`
  },

  /* 10. 腳踏搖頭燈 */
  'moving-lights': {
    name: '腳踏搖頭燈', how: '踩 8 個踏板指揮 12 台舞台燈。自由模式隨便踩；記憶模式先看燈亮的順序，再照順序踩一次。', note: '現場版是真的搖頭燈和踏板。鍵盤按 1 到 8，按 M 切換模式。',
    pads: [...Array(8)].map((_, i) => ['Digit' + (i + 1), String(i + 1), '', `hsl(${i * 45},65%,42%)`]), keys: { KeyM: 8 },
    init() { Object.assign(S, { a: Array(12).fill(0), ta: Array(12).fill(0), hue: Array(12).fill(45), lum: Array(12).fill(.35), mode: 'free', seq: [], in: 0, show: 0, lv: 0, msg: '自由模式' }); },
    light(i) { S.hue = S.hue.map((_, k) => i * 45 + (i % 2 ? k * 4 : 0)); S.lum = S.lum.map(() => 1); const c = i / 7; S.ta = S.ta.map((_, k) => i % 4 === 0 ? (c - .5) * 1.1 + (5.5 - k) * .02 : i % 4 === 1 ? (k - 5.5) * .13 : i % 4 === 2 ? (5.5 - k) * .13 : (k % 2 ? .45 : -.45)); tone([262, 294, 330, 349, 392, 440, 494, 523][i], .35, 'triangle', .22); S.last = i; S.lt = .4; },
    next() { S.seq.push(Math.floor(Math.random() * 8)); S.in = 0; S.show = 1; S.si = 0; S.sw = .7; S.lv = S.seq.length; S.msg = '看清楚順序'; },
    press(i) { if (i === 8) return this.toggle(); if (S.show) return; this.light(i); if (S.mode !== 'mem') return; if (S.seq[S.in] === i) { if (++S.in === S.seq.length) { S.msg = '答對了！'; S.show = 1; setTimeout(() => running && S.mode === 'mem' && this.next(), 900); } } else { bad(); S.msg = `記住了 ${S.seq.length - 1} 個，再來一次`; S.seq = []; S.show = 1; setTimeout(() => running && S.mode === 'mem' && this.next(), 1500); } },
    toggle() { S.mode = S.mode === 'free' ? 'mem' : 'free'; S.seq = []; S.show = 0; S.si = null; S.msg = '自由模式'; if (S.mode === 'mem') this.next(); },
    point(x, y, t) { if (t === 'down' && x > 370 && x < 590 && y > 16 && y < 66) this.toggle(); },
    step(dt) { S.a = S.a.map((a, k) => a + (S.ta[k] - a) * Math.min(1, dt * 6)); S.lum = S.lum.map(l => Math.max(.35, l - dt * .5)); S.lt = Math.max(0, (S.lt || 0) - dt); if (S.show && S.si != null && (S.sw -= dt) < 0) { if (S.si < S.seq.length) { this.light(S.seq[S.si++]); S.sw = .6; } else { S.si = null; S.show = 0; S.msg = '換你踩'; } } },
    draw() {
      ctx.fillStyle = '#08060f'; ctx.fillRect(0, 0, W, H); rect(0, 440, W, 100, '#17111f'); rect(30, 78, 900, 12, '#4a4654'); ctx.globalCompositeOperation = 'lighter';
      S.a.forEach((a, k) => { const x = 80 + k * 72.7, L = 430, g = ctx.createLinearGradient(x, 100, x + Math.sin(a) * L, 100 + Math.cos(a) * L); g.addColorStop(0, `hsla(${S.hue[k]},95%,65%,${S.lum[k] * .75})`); g.addColorStop(1, `hsla(${S.hue[k]},95%,55%,0)`); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(x - 5, 102); ctx.lineTo(x + Math.sin(a - .09) * L, 100 + Math.cos(a - .09) * L); ctx.lineTo(x + Math.sin(a + .09) * L, 100 + Math.cos(a + .09) * L); ctx.lineTo(x + 5, 102); ctx.fill(); ell(x + Math.tan(a) * 350, 462, 42, 11, `hsla(${S.hue[k]},95%,60%,${S.lum[k] * .5})`); });
      ctx.globalCompositeOperation = 'source-over'; S.a.forEach((a, k) => { const x = 80 + k * 72.7; ctx.save(); ctx.translate(x, 98); ctx.rotate(-a); rect(-12, -12, 24, 34, '#2b2733', 6); circ(0, 20, 9, `hsl(${S.hue[k]},95%,75%)`); ctx.restore(); });
      rect(370, 16, 220, 48, '#ffcf3f', 24); text(S.mode === 'free' ? '換成記憶模式' : '換成自由模式', 480, 41, 19, '#3a0a0d'); text(S.msg, 480, 500, 28); if (S.lt > 0) text(String(S.last + 1), 480, 270, 120 * (.7 + S.lt), 'rgba(255,255,255,.35)');
    }, hud: () => S.mode === 'mem' ? `記憶 ${S.lv} 個` : '自由玩'
  },

  /* 11. 攝影機體感 */
  'webcam-mini': {
    name: '攝影機體感小遊戲', how: '照著畫面做動作：拍手、跳躍、頭上比愛心。60 秒內看你能完成幾個。', note: '按「打開攝影機」用身體玩，畫面只在你的裝置上辨識。沒有攝影機可以按按鈕。', time: 60,
    pads: [['KeyC', '拍手', 'C', '#b5480f'], ['Space', '跳躍', '空白鍵', '#1f7a5c'], ['KeyH', '比愛心', 'H', '#b0275a'], ['KeyV', '打開攝影機', 'V', '#4a4654']],
    A: [['拍手', '#ffb04a'], ['跳一下', '#6fe0b4'], ['頭上比愛心', '#ff8fb3']], E: { clap: 0, jump: 1, heart: 2 },
    init() { Object.assign(S, { t: pick([0, 1, 2]), n: 0, ok: 0, by: [0, 0, 0] }); },
    async cam() {
      if (this.busy) return; this.busy = true; S.tip = '正在開攝影機…';
      try {
        if (!window.MotionKit) await load('motion-kit.js');
        if (!this.kit) { this.kit = MotionKit.create({ id: 'mini', preset: 'quick', video: $('vid'), canvas: $('camc'), lanes: 1 }); this.kit.on('gesture', e => { if (running && e.name in this.E) this.act(this.E[e.name]); }); }
        const r = await this.kit.start(); $('cam').hidden = !r.ok; S.tip = r.ok ? '往後站，讓上半身和膝蓋入鏡' : r.message || '攝影機打不開，用按鈕玩';
      } catch (e) { S.tip = '攝影機打不開，用按鈕玩'; } this.busy = false;
    },
    act(i) { if (S.ok > 0) return; if (i === S.t) { S.n++; S.by[i]++; S.ok = .7; good(); } },
    press(i) { i === 3 ? this.cam() : this.act(i); },
    step(dt) { if (this.busy) left += dt; /* 開鏡頭時不扣時間 */ if (S.ok > 0 && (S.ok -= dt) <= 0) { const o = S.t; do S.t = pick([0, 1, 2]); while (S.t === o); } },
    draw() {
      const [n, c] = this.A[S.t], ok = S.ok > 0; sky('#3a1030', '#7a1f3a'); glow(480, 260, 330, ok ? 'rgba(120,255,180,.35)' : 'rgba(255,220,150,.22)'); const k = Math.sin(T * 6), jy = S.t === 1 ? -Math.abs(Math.sin(T * 4)) * 60 : 0, y = 300 + jy, sk = '#f7cfa5';
      ell(480, 478, 90, 14, 'rgba(0,0,0,.3)'); line(460, y + 60, 446, y + 160, '#2b3a67', 24); line(500, y + 60, 514, y + 160, '#2b3a67', 24); rect(434, y - 50, 92, 124, c, 28);
      if (S.t === 0) { const g = 14 + (k + 1) * 34; line(442, y - 20, 480 - g, y - 6, sk, 19); line(518, y - 20, 480 + g, y - 6, sk, 19); if (k < -.7) [-1, 0, 1].forEach(a => line(480 + a * 20, y - 40, 480 + a * 34, y - 62, '#ffcf3f', 5)); } else if (S.t === 1) { line(442, y - 20, 398, y - 70, sk, 19); line(518, y - 20, 562, y - 70, sk, 19); } else { [-1, 1].forEach(q => { line(480 + q * 38, y - 22, 480 + q * 92, y - 110, sk, 19); line(480 + q * 92, y - 110, 480 + q * 8, y - 162, sk, 19); }); text('♥', 480, y - 205, 50 + k * 6, '#ff5b8a'); }
      circ(480, y - 88, 40, sk); ctx.fillStyle = '#5a3422'; ctx.beginPath(); ctx.arc(480, y - 94, 41, Math.PI, 0); ctx.fill(); circ(466, y - 86, 4.5, '#222'); circ(494, y - 86, 4.5, '#222'); ctx.strokeStyle = '#a8483a'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(480, y - 78, 13, .3, 2.85); ctx.stroke();
      text(ok ? '做到了！' : n, 210, 200, 48, ok ? '#7dffb0' : c); text(S.tip || '', 480, 516, 18, '#ffe3dd'); this.A.forEach(([a, b], i) => text(`${a}　${S.by[i]}`, 210, 280 + i * 36, 21, b));
    }, hud: () => `完成 ${S.n} 個`, end: () => `完成 ${S.n} 個動作！`
  }
};

/* ── 接元寶的 3D 場景 ── */
const S3 = { items: [], lamps: [] };
function build3D() {
  const T3 = THREE, sc = S3.scene = new T3.Scene(); const night = new T3.Color(0x3a0f3c).convertSRGBToLinear(); sc.background = new T3.Color(0x3a0f3c); sc.fog = new T3.Fog(night, 16, 46);
  const r = S3.renderer = new T3.WebGLRenderer({ canvas: cv, antialias: true }); r.outputEncoding = T3.sRGBEncoding; const cam = S3.camera = new T3.PerspectiveCamera(48, W / H, .1, 80); cam.position.set(0, 4.6, 12.5); cam.lookAt(0, 3.6, 0);
  sc.add(new T3.HemisphereLight(0xffe9d0, 0x6a2038, 1.05)); const d = new T3.DirectionalLight(0xfff0d0, 1.15); d.position.set(4, 9, 8); sc.add(d);
  const M = (c, o) => new T3.MeshStandardMaterial(Object.assign({ color: new T3.Color(c).convertSRGBToLinear(), roughness: .55 }, o)), add = (g, geo, m, x, y, z, sx = 1, sy = sx, sz = sx) => { const e = new T3.Mesh(geo, m); e.position.set(x, y, z); e.scale.set(sx, sy, sz); g.add(e); return e; };
  const sph = new T3.SphereGeometry(1, 20, 14), box = new T3.BoxGeometry(1, 1, 1), cyl = new T3.CylinderGeometry(1, 1, 1, 24), cone = new T3.ConeGeometry(1, 1, 18);
  add(sc, new T3.CircleGeometry(24, 48), M(0xa3202c), 0, 0, 0).rotation.x = -Math.PI / 2; const ring = add(sc, new T3.RingGeometry(6.2, 6.6, 64), M(0xffc83d, { emissive: 0x5a3a00 }), 0, .02, 0); ring.rotation.x = -Math.PI / 2;
  add(sc, sph, new T3.MeshBasicMaterial({ color: 0xfff0b8, fog: false }), -9, 13, -20, 2.4);
  for (let i = 0; i < 9; i++) add(sc, cone, M(0x4a1638), -20 + i * 5, 1.5, -13 - (i % 3) * 2, 4, 6 + (i % 4) * 1.6, 4);
  for (const x of [-7.2, 7.2]) { add(sc, cyl, M(0xc22630), x, 4, -2, .35, 8, .35); add(sc, box, M(0xffc83d), x, 8, -2, 1.4, .3, 1.4); }
  add(sc, box, M(0xc22630), 0, 8.4, -2, 17, .45, .6);
  for (let i = 0; i < 6; i++) { const g = new T3.Group(); g.position.set(-5.5 + i * 2.2, 8.2, -2); add(g, sph, M(0xff4433, { emissive: 0xb52010 }), 0, -.95, 0, .55, .48, .55); add(g, cyl, M(0xffc83d), 0, -.48, 0, .24, .1, .24); add(g, cyl, M(0xffc83d), 0, -1.42, 0, .24, .1, .24); sc.add(g); S3.lamps.push(g); }
  const s = S3.sheep = new T3.Group(), wool = M(0xfff8ee, { roughness: 1 }), skin = M(0xf1c9a4), horn = M(0xd79b3c); sc.add(s);
  [[0, .95, 0, .72], [-.5, 1, .1, .5], [.5, 1, .1, .5], [0, 1.02, .45, .52], [-.3, .72, .35, .45], [.3, .72, .35, .45]].forEach(a => add(s, sph, wool, ...a)); [-.35, .35].forEach(x => add(s, cyl, M(0x4a2c22), x, .2, .15, .13, .4, .13));
  add(s, sph, skin, 0, 1.5, .62, .42, .4, .36); add(s, sph, wool, 0, 1.84, .5, .4, .26, .36); [-.15, .15].forEach(x => add(s, sph, M(0x20140f), x, 1.55, .96, .05)); add(s, sph, M(0xe58a7a), 0, 1.42, .97, .06, .04, .04);
  [-1, 1].forEach(q => { const h = add(s, new T3.TorusGeometry(.24, .1, 10, 22, 4.6), horn, q * .52, 1.62, .5); h.rotation.set(0, q * 1.1, q > 0 ? -.6 : 3.7); }); add(s, new T3.TorusGeometry(.42, .08, 8, 24), M(0xd02a34), 0, 1.13, .62).rotation.x = 1.3; add(s, sph, M(0xffc83d, { metalness: .5 }), 0, 1, 1.02, .11);
  add(s, new T3.CylinderGeometry(.95, .68, .5, 24, 1, true), M(0xd99a45, { side: 2 }), 0, 2.3, .3); add(s, new T3.TorusGeometry(.95, .07, 8, 28), M(0xb9772c), 0, 2.55, .3).rotation.x = Math.PI / 2;
  const gold = M(0xffc021, { metalness: .55, roughness: .28, emissive: 0x7a4a00 });
  S3.make = k => { const g = new T3.Group(); if (k === 'gold') { add(g, sph, gold, 0, 0, 0, .62, .3, .36); add(g, sph, gold, 0, .2, 0, .3, .28, .27); [-1, 1].forEach(q => { add(g, cone, gold, q * .52, .22, 0, .2, .52, .24).rotation.z = -q * .5; }); } else if (k === 'red') { add(g, box, M(0xe02430, { emissive: 0x500008 }), 0, 0, 0, .66, .95, .08); add(g, cyl, gold, 0, .1, 0, .17, .12, .17).rotation.x = Math.PI / 2; } else { [-.2, .2].forEach(x => { add(g, cyl, M(0x50222c), x, 0, 0, .17, .8, .17); add(g, sph, new T3.MeshBasicMaterial({ color: 0xffe066 }), x, .55, 0, .08); }); } return g; };
}

/* ── 外殼：載入、開始、結束、輸入、主迴圈 ── */
function load(src) { return new Promise((ok, no) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = () => no(new Error('載入失敗')); document.head.appendChild(s); }); }
function overlay(t, p, b, n) { $('ot').textContent = t; $('op').textContent = p; $('go').textContent = b; $('on').textContent = n || ''; $('ov').hidden = false; $('go').focus({ preventScroll: true }); }
function start() { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); AC.resume(); S = {}; T = 0; left = G.time || 0; G.init(); running = true; $('ov').hidden = true; $('go').blur(); }
function finish(msg) { if (!running) return; running = false; held.clear(); [523, 659, 784, 1047].forEach((f, i) => setTimeout(() => tone(f, .25, 'triangle'), i * 110)); overlay(msg, '', '再玩一次'); }
const held = new Set();
function down(i) { if (running && !held.has(i)) { held.add(i); G.press && G.press(i); const b = $('pads').children[i]; b && b.classList.add('on'); } }
function up(i) { if (held.delete(i) && running && G.release) G.release(i); const b = $('pads').children[i]; b && b.classList.remove('on'); }
function fit() { const r = $('wrap').getBoundingClientRect(), k = Math.min(r.width / W, r.height / H), dpr = Math.min(devicePixelRatio || 1, 2); cv.style.width = W * k + 'px'; cv.style.height = H * k + 'px'; if (G.three) { if (S3.renderer) { S3.renderer.setPixelRatio(dpr); S3.renderer.setSize(W * k, H * k); } } else { cv.width = Math.round(W * k * dpr); cv.height = Math.round(H * k * dpr); ctx.setTransform(cv.width / W, 0, 0, cv.height / H, 0, 0); } }
function loop(t) { const dt = Math.min(.05, (t - last) / 1000 || 0); last = t; if (running) { T += dt; G.step(dt); if (running && G.time && (left -= dt) <= 0) finish(G.end()); } G.draw(); $('score').textContent = (G.hud ? G.hud() : '') + (G.time ? `　剩 ${Math.max(0, Math.ceil(left))} 秒` : ''); requestAnimationFrame(loop); }

(async () => {
  G = GAMES[new URLSearchParams(location.search).get('g')];
  if (!G) { $('hud').hidden = true; overlay('找不到這個試玩版', '請回作品集重新選一件作品。', '回作品集'); $('go').onclick = () => { location.href = 'index.html'; }; return; }
  document.title = G.name + '　試玩版'; $('name').textContent = self === top ? G.name : '';
  $('pads').innerHTML = G.pads.map((p, i) => `<button type="button" data-i="${i}" style="${p[3] ? '--c:' + p[3] : ''}">${p[1]}${p[2] ? `<small>${p[2]}</small>` : ''}</button>`).join('');
  overlay(G.name, G.how, '開始', G.note);
  if (G.three) { $('go').disabled = true; $('go').textContent = '載入中…'; try { await load('https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js'); build3D(); } catch (e) { overlay('3D 場景打不開', '請確認網路連線，或換一個支援 WebGL 的瀏覽器。', '重新整理'); $('go').disabled = false; $('go').onclick = () => location.reload(); return; } $('go').disabled = false; $('go').textContent = '開始'; $('go').focus({ preventScroll: true }); } else ctx = cv.getContext('2d');
  const K = Object.assign(Object.fromEntries(G.pads.map((p, i) => [p[0], i])), G.keys || {});
  $('go').onclick = start;
  addEventListener('keydown', e => { if (e.altKey || e.ctrlKey || e.metaKey || !(e.code in K)) return; if (running) { e.preventDefault(); if (!e.repeat) down(K[e.code]); } });
  addEventListener('keyup', e => { if (e.code in K) up(K[e.code]); }); addEventListener('blur', () => [...held].forEach(up));
  for (const b of $('pads').children) { const i = +b.dataset.i; b.onpointerdown = e => { e.preventDefault(); b.setPointerCapture(e.pointerId); down(i); }; b.onpointerup = b.onpointercancel = () => up(i); b.onclick = e => { if (e.detail === 0) { down(i); up(i); } }; }
  const pt = t => e => { if (!running || !G.point) return; const r = cv.getBoundingClientRect(); G.point((e.clientX - r.left) / r.width * W, (e.clientY - r.top) / r.height * H, t); };
  cv.onpointerdown = e => { cv.setPointerCapture(e.pointerId); pt('down')(e); }; cv.onpointermove = pt('move'); cv.onpointerup = cv.onpointercancel = pt('up');
  G.init(); left = G.time || 0; fit(); new ResizeObserver(fit).observe($('wrap')); requestAnimationFrame(loop);
})();
