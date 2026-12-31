// Beast Hunt — the hub's "game shell": title screen, system menu, keyboard/gamepad navigation,
// fades between hub and hunt, ambient particles and parallax for the hub scene.
// View only: nothing here touches save data or the hunt simulation.
import * as THREE from 'three';

const $ = (id) => document.getElementById(id);
const coarse = matchMedia('(pointer:coarse)').matches;

// ---------- ambience: sky dome, far ground, props and drifting motes per biome ----------
const MOTES = {
  forest: { n: 140, size: .16, rise: .12, drift: .25, blink: 1 },   // fireflies
  swamp: { n: 160, size: .13, rise: .08, drift: .2, blink: 1 },     // spores
  crystal: { n: 170, size: .14, rise: .18, drift: .15, blink: 1 },  // sparkles
  snow: { n: 420, size: .13, rise: -1.1, drift: .5, blink: 0 },     // snowfall
  volcano: { n: 260, size: .15, rise: 1.4, drift: .5, blink: .6 },  // embers
  dune: { n: 320, size: .09, rise: .05, drift: 2.6, blink: 0 },     // blown sand
  cliff: { n: 160, size: .08, rise: -.05, drift: 1.8, blink: 0 },   // wind dust
  shore: { n: 150, size: .1, rise: .1, drift: .8, blink: .3 },      // sea spray
  abyss: { n: 220, size: .14, rise: .55, drift: .15, blink: .8 },   // bubbles / glow
};
let dotTex = null;
function dot() {
  if (dotTex) return dotTex;
  const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d');
  const r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(.25, 'rgba(255,255,255,.75)'); r.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = r; g.fillRect(0, 0, 64, 64); dotTex = new THREE.CanvasTexture(c); return dotTex;
}
function rng(seed) { let s = seed >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }

export function buildAmbience(scene, biome, B) {
  const cfg = MOTES[biome] || MOTES.forest, rand = rng(biome.length * 7919 + 13), disposables = [];
  const keep = (o) => { disposables.push(o); return o; };
  // Sky dome: deep colour overhead fading into the fog colour at the horizon, so there is no hard island edge.
  const horizon = scene.background.clone(), zenith = new THREE.Color(B.far ?? B.sky).multiplyScalar(.45);
  const skyG = keep(new THREE.SphereGeometry(90, 24, 12)), col = [], pos = skyG.attributes.position;
  for (let i = 0; i < pos.count; i++) { const k = Math.max(0, Math.min(1, pos.getY(i) / 55)); const c = horizon.clone().lerp(zenith, Math.pow(k, .7)); col.push(c.r, c.g, c.b); }
  skyG.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  scene.add(new THREE.Mesh(skyG, keep(new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide, fog: false, depthWrite: false }))));
  // Far ground the arena sits on, lost in the fog.
  const far = new THREE.Mesh(keep(new THREE.CircleGeometry(80, 40)), keep(new THREE.MeshStandardMaterial({ color: new THREE.Color(B.g[2] ?? B.g[0]).multiplyScalar(.5), roughness: 1 })));
  far.rotation.x = -Math.PI / 2; far.position.y = -.06; far.receiveShadow = true; scene.add(far);
  // Scattered rocks and tufts around the arena and on the far ground.
  const rockG = keep(new THREE.DodecahedronGeometry(1, 0)), rockM = keep(new THREE.MeshStandardMaterial({ color: B.rock ?? new THREE.Color(B.g[0]).multiplyScalar(.6), flatShading: true, roughness: 1 }));
  const tuftG = keep(new THREE.ConeGeometry(.22, .9, 4)), tuftM = keep(new THREE.MeshStandardMaterial({ color: B.tuft ?? B.g[1], flatShading: true, roughness: 1 }));
  const rocks = new THREE.InstancedMesh(rockG, rockM, 46), tufts = new THREE.InstancedMesh(tuftG, tuftM, 120), m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), v = new THREE.Vector3(), s = new THREE.Vector3();
  for (let i = 0; i < 46; i++) { const a = rand() * Math.PI * 2, r = 10.5 + rand() * 26, k = .4 + rand() * (r > 18 ? 2.6 : 1.1); e.set(rand() * 3, rand() * 3, rand() * 3); q.setFromEuler(e); v.set(Math.cos(a) * r, k * .25 - .1, Math.sin(a) * r); s.set(k, k * (.5 + rand() * .5), k); rocks.setMatrixAt(i, m.compose(v, q, s)); }
  for (let i = 0; i < 120; i++) { const a = rand() * Math.PI * 2, r = i < 50 ? 8.6 + rand() * 1.4 : 10.5 + rand() * 18, k = .6 + rand() * .9; e.set((rand() - .5) * .4, rand() * 3, (rand() - .5) * .4); q.setFromEuler(e); v.set(Math.cos(a) * r, (i < 50 ? 0 : -.06) + k * .4, Math.sin(a) * r); s.set(k, k, k); tufts.setMatrixAt(i, m.compose(v, q, s)); }
  rocks.castShadow = true; scene.add(rocks, tufts);
  // Motes.
  const n = LOWFX() ? Math.round(cfg.n * .4) : cfg.n, P = new Float32Array(n * 3), seed = new Float32Array(n);
  for (let i = 0; i < n; i++) { P[i * 3] = (rand() - .5) * 34; P[i * 3 + 1] = rand() * 12; P[i * 3 + 2] = (rand() - .5) * 34; seed[i] = rand() * 100; }
  const mg = keep(new THREE.BufferGeometry()); mg.setAttribute('position', new THREE.BufferAttribute(P, 3));
  const mm = keep(new THREE.PointsMaterial({ color: B.mote ?? 0xffffff, size: cfg.size, map: dot(), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: .9, sizeAttenuation: true }));
  const motes = new THREE.Points(mg, mm); motes.frustumCulled = false; scene.add(motes);
  let time = 0;
  return {
    update(dt) {
      time += dt; const a = mg.attributes.position.array;
      for (let i = 0; i < n; i++) {
        const j = i * 3, sd = seed[i];
        a[j] += (cfg.drift * (.6 + .4 * Math.sin(sd)) + Math.sin(time * .7 + sd) * .25) * dt;
        a[j + 1] += (cfg.rise * (.6 + .4 * Math.cos(sd)) + Math.sin(time * 1.3 + sd * 2) * .12) * dt;
        a[j + 2] += Math.cos(time * .5 + sd) * .2 * dt;
        if (a[j] > 17) a[j] -= 34; else if (a[j] < -17) a[j] += 34;
        if (a[j + 1] > 12) a[j + 1] -= 12; else if (a[j + 1] < 0) a[j + 1] += 12;
      }
      mg.attributes.position.needsUpdate = true;
      if (cfg.blink) mm.opacity = .65 + Math.sin(time * 2.1) * .2 * cfg.blink;
    },
    dispose() { for (const d of disposables) d.dispose?.(); },
  };
}
const LOWFX = () => /[?&]lowfx=1/.test(location.search);

// ---------- shell ----------
// hooks: { t, sfx, initAudio, renderHub, select(dir), weapon(dir), toggleTab(), depart(), openSettings(), isBusy() }
export function attachHubShell(h) {
  const S = { mode: 'hub', k: 1, px: 0, py: 0, tx: 0, ty: 0, pad: null, padPrev: [], axisAt: 0 };
  const params = new URLSearchParams(location.search);
  const skipTitle = params.get('debug') === '1' || params.has('notitle') || params.has('room') || sessionStorage.getItem('bh_room') || sessionStorage.getItem('bh_title_seen');
  const fade = $('fade'), hub = $('hub'), title = $('title'), sys = $('sys');
  const overlays = ['sys', 'help', 'settings'];
  const anyOverlay = () => overlays.some((id) => !$(id).hidden);

  // Title: shown once per tab session; tap or any key goes on to the hub.
  function showTitle() {
    S.mode = 'title'; S.k = 0; title.hidden = false; hub.classList.add('away');
    $('tPress').textContent = h.t(coarse ? 'press_touch' : 'press_key'); $('tTag').textContent = h.t('title_tag');
  }
  function leaveTitle() {
    if (S.mode !== 'title') return;
    h.initAudio(); h.sfx('start');
    if (coarse && document.fullscreenEnabled && !document.fullscreenElement) document.documentElement.requestFullscreen?.({ navigationUI: 'hide' }).catch(() => {});
    S.mode = 'hub'; try { sessionStorage.setItem('bh_title_seen', '1'); } catch (_) { /* private mode */ }
    title.classList.add('out'); setTimeout(() => { title.hidden = true; title.classList.remove('out'); }, 650);
    hub.classList.remove('away'); intro();
  }
  // Finish the gesture on the title; hiding it on pointerdown can tap a board tab underneath.
  title.addEventListener('click', (e) => { e.preventDefault(); leaveTitle(); });

  // Panels slide in; the monster name re-animates whenever it changes.
  function intro() { hub.classList.remove('intro'); void hub.offsetWidth; hub.classList.add('intro'); }
  const name = $('heroName'); let lastName = '';
  new MutationObserver(() => { if (name.textContent !== lastName) { lastName = name.textContent; name.classList.remove('pop'); void name.offsetWidth; name.classList.add('pop'); } }).observe(name, { childList: true, characterData: true, subtree: true });

  // Fade to black, run the switch, fade back.
  let fading = false;
  function go(fn, sound = true) {
    if (fading) return; fading = true; if (sound) h.sfx('whoosh');
    fade.classList.add('on');
    setTimeout(() => { try { fn(); } finally { requestAnimationFrame(() => { fade.classList.remove('on'); fading = false; if (!hub.hidden) intro(); }); } }, 280);
  }

  // System menu.
  const W = () => (typeof SharedWallet !== 'undefined' ? SharedWallet : null);
  function renderSys() {
    $('sysTitle').textContent = h.t('sys_menu'); $('sysResume').textContent = h.t('resume');
    $('sysFull').textContent = h.t(document.fullscreenElement ? 'fullscreen_off' : 'fullscreen'); $('sysFull').hidden = !document.fullscreenEnabled;
    $('sysPortal').textContent = h.t('portal');
    const w = W(), acct = $('sysAcct');
    if (w && w._initialized !== undefined) {
      const nick = w.isLoggedIn ? (w._normalizeNickname?.(w.user?.nickname) || w.user?.nickname || h.t('guest')) : h.t('guest');
      acct.innerHTML = `<span class="who">${h.t('account')} · <b></b></span><span class="gold">${w._fmtGold ? w._fmtGold(w.gold) : (w.gold || 0) + 'G'}</span>`;
      acct.querySelector('b').textContent = nick;
      $('sysLogin').textContent = h.t(w.isLoggedIn ? 'logout' : 'login'); $('sysLogin').hidden = false; acct.hidden = false;
    } else { acct.hidden = true; $('sysLogin').hidden = true; }
  }
  function openSys() { h.initAudio(); h.sfx('ui'); renderSys(); sys.hidden = false; focusFirst(sys); }
  function closeTop() { for (const id of ['settings', 'help', 'sys']) if (!$(id).hidden) { $(id).hidden = true; h.sfx('ui'); return true; } return false; }
  $('menuBtn').onclick = openSys;
  $('sysResume').onclick = () => { sys.hidden = true; h.sfx('ui'); };
  $('sysFull').onclick = () => { if (document.fullscreenElement) document.exitFullscreen?.(); else document.documentElement.requestFullscreen?.({ navigationUI: 'hide' }).catch(() => {}); };
  document.addEventListener('fullscreenchange', () => { if (!sys.hidden) renderSys(); });
  $('sysLogin').onclick = () => { const w = W(); if (!w) return; sys.hidden = true; if (w.isLoggedIn) w.logout?.(); else w.showLogin?.(); };
  $('sysPortal').onclick = () => go(() => { location.href = '/'; });
  sys.addEventListener('click', (e) => { if (e.target === sys) sys.hidden = true; });
  // The settings / help / language buttons moved into the menu: close the menu as they open.
  for (const id of ['setBtn', 'helpBtn']) $(id).addEventListener('click', () => { sys.hidden = true; });
  $('langBtn').addEventListener('click', () => { renderSys(); title.hidden || showTitle(); });

  // Keyboard focus inside overlays, so arrows / Enter / gamepad work there too.
  function focusables(root) { return [...root.querySelectorAll('button:not([hidden]),input,select')].filter((b) => b.offsetParent !== null && !b.disabled); }
  function focusFirst(root) { requestAnimationFrame(() => focusables(root)[0]?.focus({ preventScroll: true })); }
  function moveFocus(root, dir) { const f = focusables(root), i = f.indexOf(document.activeElement); const n = f[(i + dir + f.length) % f.length] || f[0]; n?.focus({ preventScroll: true }); h.sfx('tick'); }
  const topOverlay = () => ['settings', 'help', 'sys'].map($).find((o) => !o.hidden);

  // One action table for keys and gamepad buttons.
  function act(a) {
    if (S.mode === 'title') { leaveTitle(); return; }
    const ov = topOverlay();
    if (ov) {
      if (a === 'back' || a === 'menu') closeTop();
      else if (a === 'up' || a === 'left') moveFocus(ov, -1);
      else if (a === 'down' || a === 'right') moveFocus(ov, 1);
      else if (a === 'ok') { const el = document.activeElement; if (el && ov.contains(el) && el.tagName === 'BUTTON') el.click(); }
      return;
    }
    if (hub.hidden || h.isBusy()) return;
    if (a === 'menu' || a === 'back') openSys();
    else if (a === 'left' || a === 'up') h.select(-1);
    else if (a === 'right' || a === 'down') h.select(1);
    else if (a === 'prevW') h.weapon(-1);
    else if (a === 'nextW') h.weapon(1);
    else if (a === 'tab') h.toggleTab();
    else if (a === 'ok') h.depart();
  }
  const KEYS = { ArrowLeft: 'left', ArrowRight: 'right', ArrowUp: 'up', ArrowDown: 'down', a: 'left', d: 'right', w: 'up', s: 'down', q: 'prevW', e: 'nextW', '[': 'prevW', ']': 'nextW', Tab: 'tab', f: 'tab', Enter: 'ok', ' ': 'ok', Escape: 'menu' };
  window.addEventListener('keydown', (e) => {
    if (document.body.classList.contains('hunting')) return;
    const tag = e.target?.tagName; if (tag === 'INPUT' || tag === 'SELECT' || tag === 'TEXTAREA') { if (e.key === 'Escape') { closeTop(); e.preventDefault(); } return; }
    if (S.mode === 'title') { if (!e.repeat && !['Shift', 'Control', 'Alt', 'Meta', 'F11', 'F12'].includes(e.key)) { e.preventDefault(); leaveTitle(); } return; }
    const a = KEYS[e.key.length === 1 ? e.key.toLowerCase() : e.key]; if (!a) return;
    if (a==='ok' && e.target?.closest?.('#questNav button, #bh-unhunted')) return;
    // Enter / Space on a focused overlay button already clicks it.
    if ((a === 'ok') && topOverlay() && document.activeElement?.tagName === 'BUTTON') return;
    if (!topOverlay() && a === 'ok' && document.activeElement?.tagName === 'BUTTON' && document.activeElement !== $('depart') && hub.contains(document.activeElement)) document.activeElement.blur();
    e.preventDefault(); act(a);
  });

  // Gamepad: polled from the hub loop (the hunt reads its own input).
  const PAD = { 0: 'ok', 1: 'back', 3: 'tab', 4: 'prevW', 5: 'nextW', 9: 'menu', 12: 'up', 13: 'down', 14: 'left', 15: 'right' };
  window.addEventListener('gamepadconnected', () => hints());
  window.addEventListener('gamepaddisconnected', () => hints());
  function pollPad(now) {
    const pads = navigator.getGamepads ? [...navigator.getGamepads()].filter(Boolean) : []; const p = pads[0];
    if (!p) { S.padPrev = []; return; }
    if (!S.pad) { S.pad = p.id; hints(); }
    p.buttons.forEach((b, i) => { const on = b.pressed; if (on && !S.padPrev[i] && PAD[i]) act(PAD[i]); S.padPrev[i] = on; });
    const ax = p.axes[0] || 0, ay = p.axes[1] || 0, big = Math.max(Math.abs(ax), Math.abs(ay));
    if (big > .6) { if (now > S.axisAt) { act(Math.abs(ax) > Math.abs(ay) ? (ax > 0 ? 'right' : 'left') : (ay > 0 ? 'down' : 'up')); S.axisAt = now + (S.axisHeld ? 160 : 380); S.axisHeld = true; } }
    else { S.axisHeld = false; S.axisAt = 0; }
  }

  // Button prompts: keyboard names on desktop, pad glyphs once a gamepad shows up, none on touch.
  function hints() {
    const pad = !!S.pad, el = $('prompts');
    if (coarse && !pad) { el.hidden = true; $('depart').dataset.hint = ''; return; }
    const k = pad ? { sel: '✚', w: 'LB RB', tab: 'Y', go: 'A', menu: '☰' } : { sel: '← →', w: 'Q E', tab: 'Tab', go: 'Enter', menu: 'Esc' };
    el.hidden = false;
    el.innerHTML = [[k.sel, 'pr_quest'], [k.w, 'pr_weapon'], [k.tab, 'pr_tab'], [k.menu, 'pr_menu']].map(([key, label]) => `<span><kbd>${key}</kbd>${h.t(label)}</span>`).join('');
    $('depart').dataset.hint = k.go;
  }

  // Pointer parallax for the hub camera (desktop only).
  if (!coarse) window.addEventListener('pointermove', (e) => { S.tx = e.clientX / innerWidth * 2 - 1; S.ty = e.clientY / innerHeight * 2 - 1; });

  // Hover ticks on hub controls.
  let hoverEl = null;
  if (!coarse) document.addEventListener('pointerover', (e) => { const b = e.target.closest?.('#hub button:not([disabled]), .overlay button'); if (b && b !== hoverEl) { hoverEl = b; h.sfx('tick'); } else if (!b) hoverEl = null; });

  // Web-isms off: no context menu, no image drag.
  document.addEventListener('contextmenu', (e) => { if (!e.target.closest?.('input,textarea,select')) e.preventDefault(); });
  document.addEventListener('dragstart', (e) => e.preventDefault());

  if (!skipTitle) showTitle(); else intro();
  hints();

  return {
    get mode() { return S.mode; },
    get k() { return S.k; },
    get px() { return S.px; }, get py() { return S.py; },
    go, intro, renderSys, hints,
    update(dt, now) {
      S.k += ((S.mode === 'title' ? 0 : 1) - S.k) * Math.min(1, dt * 2.6);
      S.px += (S.tx - S.px) * Math.min(1, dt * 3); S.py += (S.ty - S.py) * Math.min(1, dt * 3);
      pollPad(now);
    },
  };
}
