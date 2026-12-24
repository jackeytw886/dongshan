/* 作品集首頁：卡片清單、頁內播放器、點燈紀錄、3D 展場。資料在 works.js。
 * 網址 #play-代號 可以直接打開某一件作品；#play-代號.1 是它的第一個其他版本。 */
'use strict';
{
  const CATS = {
    game3d: ['3D 遊戲', '有立體場景的遊戲，大多可以用身體玩。'],
    show3d: ['燈光秀', '燈會燈組的燈光模擬，可以自己轉視角、開關燈。'],
    play: ['互動裝置', '展場裝置的網頁版，用點的就能體驗玩法。'],
    learn: ['學習遊戲', '上課用的數學與英文遊戲。'],
    real: ['實體裝置試玩版', '這些作品大多要接踏板、感應器或燈具。這裡重新寫成網頁小遊戲，讓你試試玩法。']
  };
  const $ = s => document.getElementById(s);
  const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
  const ic = n => `<i data-ic="${esc(n)}"></i>`;
  const byId = Object.fromEntries(WORKS.map(w => [w.id, w]));
  const st = { cat: 'all', cam: false, q: '' };

  /* ── 點燈紀錄：玩過一件就點亮一盞燈，只存在這台裝置 ── */
  let lit = new Set();
  try { lit = new Set(JSON.parse(localStorage.getItem('mg-lit') || '[]').filter(i => byId[i])); } catch (_) { }
  function showLit() { $('lit').textContent = lit.size === WORKS.length ? `${WORKS.length} 盞燈全部點亮了！` : lit.size ? `已點亮 ${lit.size} / ${WORKS.length} 盞燈` : '玩一件，點亮一盞燈'; }
  function light(id) { if (lit.has(id)) return; lit.add(id); try { localStorage.setItem('mg-lit', JSON.stringify([...lit])); } catch (_) { } showLit(); draw(); hall && hall.light(id); }

  /* ── 卡片清單 ── */
  const card = w => `<article id="${esc(w.id)}">
      <a class="shot" href="#play-${esc(w.id)}" tabindex="-1" aria-hidden="true">${w.img ? `<img src="thumbs/${esc(w.img)}.webp" alt="" width="800" height="500" loading="lazy">` : `<span class="ph">${ic(w.icon || 'gamepad')}</span>`}</a>
      <h3><a href="#play-${esc(w.id)}">${esc(w.name)}</a></h3>
      <div class="tags"><span>${esc(w.date)}</span>${w.is3d ? '<span>3D</span>' : ''}${w.cam ? `<span>${ic('camera')}攝影機體感</span>` : ''}${w.demo ? '<span>試玩版</span>' : ''}${lit.has(w.id) ? `<span class="done">${ic('lantern')}玩過了</span>` : ''}</div>
      <p>${esc(w.desc)}</p>
      <p class="how">玩法：${esc(w.how)}</p>
      <div class="act"><a class="play" href="#play-${esc(w.id)}" aria-label="打開${esc(w.name)}">${w.cat === 'show3d' ? '看燈光秀' : '開始玩'}</a>${(w.more || []).map((m, i) => `<a href="#play-${esc(w.id)}.${i + 1}">${esc(m[0])}</a>`).join('')}</div>
    </article>`;
  const hit = w => (!st.cam || w.cam) && (!st.q || [w.name, w.desc, w.how, w.date].join(' ').toLowerCase().includes(st.q));
  function draw() {
    const n = c => WORKS.filter(w => (c === 'all' || w.cat === c) && hit(w)).length;
    $('tabs').innerHTML = [['all', '全部'], ...Object.entries(CATS).map(([k, v]) => [k, v[0].replace('試玩版', '')])]
      .map(([k, t]) => `<button type="button" data-c="${k}" aria-pressed="${st.cat === k}">${t} ${n(k)}</button>`).join('');
    $('main').innerHTML = Object.entries(CATS).filter(([k]) => st.cat === 'all' || st.cat === k).map(([k, v]) => {
      const list = WORKS.filter(w => w.cat === k && hit(w));
      return list.length ? `<section id="${k}"><h2>${v[0]}</h2><p>${v[1]}</p><div class="grid${list.length % 3 === 1 && list.length > 1 ? ' lead' : ''}">${list.map(card).join('')}</div></section>` : '';
    }).join('') || '<p class="empty">找不到符合的作品，換個字或取消「攝影機體感」試試。</p>';
  }
  $('tabs').onclick = e => { const b = e.target.closest('button'); if (!b) return; st.cat = b.dataset.c; draw(); $('tabs').querySelector(`[data-c="${st.cat}"]`).focus({ preventScroll: true }); };
  $('cam').onclick = () => { st.cam = !st.cam; $('cam').setAttribute('aria-pressed', st.cam); draw(); };
  $('q').oninput = () => { st.q = $('q').value.trim().toLowerCase(); draw(); };

  /* ── 頁內播放器：開關都跟著網址 # 走，所以上一頁可以關閉，連結也能分享 ── */
  const dlg = $('player'); let cur = null, back = null;
  const parse = () => { const m = /^#play-([\w-]+)(?:\.(\d+))?$/.exec(location.hash); return m && byId[m[1]] ? [byId[m[1]], +(m[2] || 0)] : null; };
  function route() {
    const r = parse();
    if (!r) { if (dlg.open) dlg.close(); $('pb').textContent = ''; cur = null; document.title = 'Jackey 互動作品集'; hall && hall.wake(); if (back && back.isConnected) back.focus({ preventScroll: true }); back = null; return; }
    const [w, v] = r, more = w.more || [], url = v && more[v - 1] ? more[v - 1][1] : w.url; cur = w;
    if (!dlg.open) { back = document.activeElement; dlg.showModal(); }
    document.title = w.name + '｜Jackey 互動作品集'; $('pt').textContent = w.name; $('po').href = url;
    $('pi').textContent = (w.demo ? '網頁試玩版。' : '') + w.desc + ' 玩法：' + w.how + '。';
    $('pv').innerHTML = more.length ? [['主要版本'], ...more].map((m, i) => i === v ? '' : `<button type="button" data-v="${i}">${esc(m[0])}</button>`).join(' ') : '';
    $('pf').hidden = w.embed === false || !document.fullscreenEnabled;
    $('pb').textContent = '';
    if (w.embed === false) $('pb').innerHTML = `<div class="out"><p>這件作品放在 Claude 的網頁上，要另開分頁才能玩。</p><a class="go" id="outgo" href="${esc(url)}" target="_blank" rel="noopener">打開${esc(w.name)}</a></div>`;
    else {
      const p = document.createElement('p'), f = document.createElement('iframe'); p.textContent = '載入中…'; f.title = w.name;
      f.allow = 'camera; microphone; fullscreen; autoplay; gamepad; window-management; accelerometer; gyroscope'; f.allowFullscreen = true; f.src = url; f.onload = () => { p.remove(); f.focus(); }; $('pb').append(p, f); light(w.id);
    }
  }
  const go = (id, v) => { const h = '#play-' + id + (v ? '.' + v : ''); if (dlg.open) { history.replaceState(null, '', h); route(); } else location.hash = h; };
  function close() { history.replaceState(null, '', location.pathname + location.search); route(); }
  const near = d => WORKS[(WORKS.indexOf(cur) + d + WORKS.length) % WORKS.length].id;
  addEventListener('hashchange', route);
  $('px').onclick = close; dlg.addEventListener('cancel', e => { e.preventDefault(); close(); });
  $('pp').onclick = () => go(near(-1)); $('pn').onclick = () => go(near(1));
  $('pv').onclick = e => { const b = e.target.closest('button'); if (b) go(cur.id, +b.dataset.v); };
  $('pb').onclick = e => { if (e.target.id === 'outgo') light(cur.id); };
  $('pf').onclick = () => { const f = $('pb').querySelector('iframe'); if (f) f.requestFullscreen().then(() => f.focus()).catch(() => { }); };
  $('rand').onclick = () => { const left = WORKS.filter(w => !lit.has(w.id)), a = left.length ? left : WORKS; go(a[Math.floor(Math.random() * a.length)].id); };

  /* ── 3D 展場：28 塊看板圍成一圈，上面各掛一盞燈籠 ── */
  let hall = null, at = 0; const N = WORKS.length, calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  function label() { const w = WORKS[at]; $('nowname').textContent = w.name; $('nowgo').href = '#play-' + w.id; $('nowgo').textContent = w.cat === 'show3d' ? '看燈光秀' : '開始玩'; }
  function turn(d) { at = (at + d + N) % N; label(); hall && hall.turn(d); }
  $('hp').onclick = () => { touched = true; turn(-1); }; $('hn').onclick = () => { touched = true; turn(1); };
  let touched = false;
  function build() {
    const T = THREE, cv = $('hall'), R = N * 4.15 / (Math.PI * 2), step = Math.PI * 2 / N;
    const r = new T.WebGLRenderer({ canvas: cv, antialias: true }); r.outputEncoding = T.sRGBEncoding; r.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
    const C = h => new T.Color(h).convertSRGBToLinear(), sc = new T.Scene(); sc.background = new T.Color(0x4a0812); sc.fog = new T.Fog(C(0x4a0812), 9, 27);
    const cam = new T.PerspectiveCamera(42, 1, .1, 90), ring = new T.Group(); ring.position.z = -R; sc.add(ring);
    sc.add(new T.HemisphereLight(0xffe6cf, 0x6b0a14, .9)); const key = new T.DirectionalLight(0xfff0d0, .9); key.position.set(3, 8, 10); sc.add(key);
    const floor = new T.Mesh(new T.CircleGeometry(60, 64), new T.MeshStandardMaterial({ color: C(0x8c111c), roughness: .8 })); floor.rotation.x = -Math.PI / 2; floor.position.y = -1.75; sc.add(floor);
    [[R + .9, R + 1.02], [R + 1.5, R + 1.56]].forEach(a => { const m = new T.Mesh(new T.RingGeometry(a[0], a[1], 180), new T.MeshBasicMaterial({ color: C(0xe0a52c) })); m.rotation.x = -Math.PI / 2; m.position.set(0, -1.74, -R); sc.add(m); });
    /* 柔光貼圖：燈籠點亮後的光暈 */
    const gc = document.createElement('canvas'); gc.width = gc.height = 128; const gx = gc.getContext('2d'), gg = gx.createRadialGradient(64, 64, 0, 64, 64, 64); gg.addColorStop(0, 'rgba(255,190,80,.95)'); gg.addColorStop(1, 'rgba(255,120,30,0)'); gx.fillStyle = gg; gx.fillRect(0, 0, 128, 128); const gt = new T.CanvasTexture(gc);
    const pic = new T.PlaneGeometry(3.52, 2.2), frame = new T.BoxGeometry(3.76, 2.44, .12), sph = new T.SphereGeometry(.34, 20, 14), cap = new T.CylinderGeometry(.16, .16, .08, 16), post = new T.BoxGeometry(.1, .7, .1);
    const gold = new T.MeshStandardMaterial({ color: C(0xd9a02e), roughness: .4, metalness: .25 }), wood = new T.MeshStandardMaterial({ color: C(0x5a0a12), roughness: .7 });
    const boards = [], lamps = {}, off = C(0x7a2a20), offE = C(0x1a0404), on = C(0xff5a30), onE = C(0xd8401a), tl = new T.TextureLoader();
    WORKS.forEach((w, i) => {
      const g = new T.Group(), a = i * step; g.position.set(Math.sin(a) * R, 0, Math.cos(a) * R); g.rotation.y = a; ring.add(g);
      const f = new T.Mesh(frame, gold); f.position.z = -.08; g.add(f); [-1.5, 1.5].forEach(x => { const m = new T.Mesh(post, wood); m.position.set(x, -1.5, -.08); g.add(m); });
      const m = new T.MeshBasicMaterial({ color: 0xffffff }), p = new T.Mesh(pic, m); p.userData.i = i; g.add(p); boards.push(p);
      const c = document.createElement('canvas'); c.width = 640; c.height = 400; const x = c.getContext('2d'); x.fillStyle = '#ffcf3f'; x.fillRect(0, 0, 640, 400); x.fillStyle = '#6b0a14'; x.textAlign = 'center'; x.textBaseline = 'middle'; let z = 76; do x.font = `900 ${z -= 4}px "Noto Sans TC","PingFang TC","Microsoft JhengHei",sans-serif`; while (x.measureText(w.name).width > 560); x.fillText(w.name, 320, 200);
      m.map = new T.CanvasTexture(c); m.map.encoding = T.sRGBEncoding;
      m.userData = { src: w.img && 'thumbs/' + w.img + '.webp' };
      const L = new T.Group(); L.position.set(0, 2.92, .1); const s = new T.Mesh(sph, new T.MeshStandardMaterial({ color: off, emissive: offE })); s.scale.y = .86; s.position.y = -1.42; const k1 = new T.Mesh(cap, gold), k2 = new T.Mesh(cap, gold); k1.position.y = -1.12; k2.position.y = -1.72; const h = new T.Sprite(new T.SpriteMaterial({ map: gt, transparent: true, depthWrite: false, opacity: 0, blending: T.AdditiveBlending })); h.scale.set(2.4, 2.4, 1); h.position.set(0, -1.42, .05); L.scale.setScalar(.84); L.add(s, k1, k2, h); g.add(L); lamps[w.id] = { L, s, h, v: 0 };
    });
    /* 只載入靠近正面的圖，轉過去再載 */
    const need = () => { for (let d = -4; d <= 4; d++) { const m = boards[(at + d + N) % N].material, src = m.userData.src; if (!src) continue; m.userData.src = null; tl.load(src, t => { t.encoding = T.sRGBEncoding; t.anisotropy = 4; m.map = t; m.needsUpdate = true; ask(); }, undefined, () => { }); } };
    let ang = 0, goal = 0, raf = 0, seen = true, lastT = 0, auto = 0, drag = null;
    const size = () => { const w = cv.clientWidth, h = cv.clientHeight; r.setSize(w, h, false); cam.aspect = w / h; const z = w / h < .9 ? 10.2 : 7.8; cam.position.set(0, .75, z); cam.lookAt(0, .32, 0); cam.updateProjectionMatrix(); ask(); };
    const active = () => seen && !dlg.open && !document.hidden;
    function frameFn(t) {
      raf = 0; const dt = Math.min(.05, (t - lastT) / 1000); lastT = t;
      if (!touched && !calm && (auto += dt) > 3.5) { auto = 0; turn(1); }
      ang += (goal - ang) * (calm ? 1 : Math.min(1, dt * 6)); ring.rotation.y = ang;
      WORKS.forEach((w, i) => { const l = lamps[w.id], want = lit.has(w.id) ? 1 : 0; l.v += (want - l.v) * Math.min(1, dt * 3); l.s.material.color.copy(off).lerp(on, l.v); l.s.material.emissive.copy(offE).lerp(onE, l.v); l.h.material.opacity = l.v * .8; if (!calm) l.L.rotation.z = Math.sin(t / 900 + i) * .05; });
      r.render(sc, cam); if (active() && (!calm || Math.abs(goal - ang) > .001)) ask();
    }
    function ask() { if (!raf) raf = requestAnimationFrame(frameFn); }
    const ray = new T.Raycaster();
    cv.addEventListener('pointerdown', e => { touched = true; drag = { x: e.clientX, g: goal, m: 0, at }; cv.setPointerCapture(e.pointerId); });
    cv.addEventListener('pointermove', e => { if (!drag) return; const d = e.clientX - drag.x; drag.m = Math.max(drag.m, Math.abs(d)); goal = drag.g + d / cv.clientWidth * 1.5 * (cv.clientWidth < 700 ? .5 : 1); const n = Math.round(-goal / step); at = ((n % N) + N) % N; label(); need(); ask(); });
    const end = e => {
      if (!drag) return; const d = drag; drag = null; goal = Math.round(goal / step) * step;
      if (e.type === 'pointerup' && d.m < 8) { const b = cv.getBoundingClientRect(); ray.setFromCamera({ x: (e.clientX - b.left) / b.width * 2 - 1, y: 1 - (e.clientY - b.top) / b.height * 2 }, cam); const h = ray.intersectObjects(boards)[0]; if (h) { let k = h.object.userData.i - at; if (k > N / 2) k -= N; if (k < -N / 2) k += N; k ? turn(k) : go(WORKS[at].id); } } ask();
    };
    cv.addEventListener('pointerup', end); cv.addEventListener('pointercancel', end);
    cv.addEventListener('keydown', e => { const k = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (k) { e.preventDefault(); touched = true; turn(k); } else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(WORKS[at].id); } });
    hall = { turn(d) { goal -= d * step; need(); ask(); }, light: ask, wake() { lastT = performance.now(); ask(); } };
    new ResizeObserver(size).observe(cv); new IntersectionObserver(a => { seen = a[0].isIntersecting; if (seen) hall.wake(); }).observe(cv); document.addEventListener('visibilitychange', () => active() && hall.wake());
    $('hero').classList.add('on'); need(); size();
  }

  $('sum').textContent = `${N} 件作品`; showLit(); label(); draw(); route();
  const s = document.createElement('script'); s.src = 'https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js';
  s.onload = () => { try { build(); } catch (e) { hall = null; $('hall').remove(); } }; s.onerror = () => $('hall').remove(); /* 沒有 3D 時顯示背景圖，左右鍵和清單照常能用 */
  document.head.appendChild(s);
}
