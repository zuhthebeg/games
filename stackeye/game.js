/* 탑쌓기 · Stack Eye — 좌우로 움직이는 블록을 한 번에 떨어뜨려 쌓는 게임 */
(function (root) {
  'use strict';

  // ---- 규칙 상수 (월드 단위: 가로 300) ----
  var FIELD = 300;
  var BH = 22;            // 블록 높이
  var BASE_W = 180;       // 시작 폭(최대 폭)
  var PERFECT_TOL = 5;    // 이 이하 오차는 퍼펙트로 스냅
  var REGROW = 6;         // 3연속 퍼펙트부터 퍼펙트마다 회복되는 폭
  var START_SPEED = 150;  // 단위/초
  var SPEED_STEP = 8;
  var MAX_SPEED = 430;
  var TRAVEL_PAD = 40;    // 화면 밖으로 살짝 나갔다 돌아오는 여유

  function speedFor(floor) {
    return Math.min(MAX_SPEED, START_SPEED + SPEED_STEP * floor);
  }

  // 움직이는 블록의 왼쪽 끝 이동 범위. 폭이 넓어도 아래층을 완전히 벗어날 수 있어야 한다.
  function travelBounds(top) {
    var w = top.w;
    return {
      lo: Math.min(-TRAVEL_PAD, top.x - w - 24),
      hi: Math.max(FIELD + TRAVEL_PAD - w, top.x + w + 24)
    };
  }

  // prev: 아래층 {x,w}, cur: 움직이던 블록 {x,w} (cur.w === prev.w)
  function resolveDrop(prev, cur, combo) {
    var off = cur.x - prev.x;
    var err = Math.abs(off);
    if (err <= PERFECT_TOL) {
      var c = combo + 1;
      var w = prev.w, x = prev.x;
      if (c >= 3 && w < BASE_W) {
        var nw = Math.min(BASE_W, w + REGROW);
        x = x - (nw - w) / 2;
        w = nw;
      }
      return { kind: 'perfect', x: x, w: w, err: err, combo: c, cut: null };
    }
    var overlap = prev.w - err;
    if (overlap <= 0) {
      return { kind: 'miss', x: cur.x, w: 0, err: err, combo: 0, cut: { x: cur.x, w: cur.w } };
    }
    if (off > 0) {
      return { kind: 'cut', x: cur.x, w: overlap, err: err, combo: 0, cut: { x: prev.x + prev.w, w: err } };
    }
    return { kind: 'cut', x: prev.x, w: overlap, err: err, combo: 0, cut: { x: cur.x, w: err } };
  }

  // 결과 지표: drops = [{ms, perfect, landed}]
  function summarize(drops, floors, lastSpeed) {
    var landed = drops.filter(function (d) { return d.landed; });
    var perfects = landed.filter(function (d) { return d.perfect; }).length;
    var avgMs = landed.length ? landed.reduce(function (s, d) { return s + d.ms; }, 0) / landed.length : null;
    var best = 0, run = 0;
    landed.forEach(function (d) { run = d.perfect ? run + 1 : 0; if (run > best) best = run; });
    return {
      floors: floors,
      avgMs: avgMs == null ? null : Math.round(avgMs),
      perfectRate: landed.length ? Math.round((perfects / landed.length) * 100) : 0,
      speedX: Math.round((lastSpeed / START_SPEED) * 10) / 10,
      maxCombo: best
    };
  }

  var Rules = {
    FIELD: FIELD, BH: BH, BASE_W: BASE_W, PERFECT_TOL: PERFECT_TOL, REGROW: REGROW,
    START_SPEED: START_SPEED, MAX_SPEED: MAX_SPEED, TRAVEL_PAD: TRAVEL_PAD,
    speedFor: speedFor, travelBounds: travelBounds, resolveDrop: resolveDrop, summarize: summarize
  };
  if (typeof module !== 'undefined' && module.exports) { module.exports = Rules; return; }
  if (typeof document === 'undefined') return;

  // ===================== 브라우저 =====================
  var I18N = {
    ko: {
      hint: '탭해서 블록을 떨어뜨려 쌓으세요', start: '탭하여 시작', best: '최고', floorUnit: '층',
      perfect: '퍼펙트', avg: '평균 타이밍 오차', rate: '퍼펙트 비율', speed: '도달 속도', combo: '최대 연속 퍼펙트',
      retry: '다시 하기', copy: '결과 복사', copied: '복사했어요', copyFail: '복사하지 못했어요',
      newBest: '최고 기록!', sound: '소리', ms: 'ms',
      share: function (s) { return '탑쌓기 ' + s.floors + '층 🎄 평균 오차 ' + (s.avgMs == null ? '-' : s.avgMs + 'ms') + ' · 퍼펙트 ' + s.perfectRate + '%'; }
    },
    en: {
      hint: 'Tap to drop the block and stack it', start: 'Tap to start', best: 'Best', floorUnit: 'F',
      perfect: 'PERFECT', avg: 'Avg. timing error', rate: 'Perfect rate', speed: 'Top speed', combo: 'Best perfect streak',
      retry: 'Play again', copy: 'Copy result', copied: 'Copied', copyFail: 'Couldn\u2019t copy',
      newBest: 'New best!', sound: 'Sound', ms: 'ms',
      share: function (s) { return 'Stack Eye: ' + s.floors + ' floors 🎄 avg error ' + (s.avgMs == null ? '-' : s.avgMs + 'ms') + ' · ' + s.perfectRate + '% perfect'; }
    },
    'zh-TW': {
      hint: '點擊放下方塊，一層層往上疊', start: '點擊開始', best: '最高', floorUnit: '層',
      perfect: '完美', avg: '平均時機誤差', rate: '完美比例', speed: '最高速度', combo: '最多連續完美',
      retry: '再玩一次', copy: '複製結果', copied: '已複製', copyFail: '無法複製',
      newBest: '新紀錄！', sound: '聲音', ms: 'ms',
      share: function (s) { return '疊疊塔 ' + s.floors + ' 層 🎄 平均誤差 ' + (s.avgMs == null ? '-' : s.avgMs + 'ms') + ' · 完美 ' + s.perfectRate + '%'; }
    }
  };
  var LANG = root.STACKEYE_LANG || 'ko';
  var T = I18N[LANG] || I18N.ko;
  var URL_SHARE = 'https://game.cocy.io/stackeye/';

  var store = {
    get: function (k) { try { return localStorage.getItem(k); } catch (_) { return null; } },
    set: function (k, v) { try { localStorage.setItem(k, v); } catch (_) {} }
  };
  var BEST_KEY = 'stackeye_best';
  var SOUND_KEY = 'stackeye_sound';
  var best = parseInt(store.get(BEST_KEY), 10) || 0;
  var soundOn = store.get(SOUND_KEY) !== '0';

  var mqReduce = root.matchMedia ? root.matchMedia('(prefers-reduced-motion: reduce)') : null;
  function reduced() { return !!(mqReduce && mqReduce.matches); }

  var $ = function (id) { return document.getElementById(id); };
  var stage = $('stage'), canvas = $('cv'), ctx = canvas.getContext('2d', { alpha: false });
  var startEl = $('start'), overEl = $('over'), soundBtn = $('sound');

  // ---- 텍스트 채우기 ----
  document.querySelectorAll('[data-t]').forEach(function (el) {
    var v = T[el.getAttribute('data-t')]; if (typeof v === 'string') el.textContent = v;
  });
  function renderBest() { $('startBest').textContent = best > 0 ? T.best + ' ' + best + T.floorUnit : ''; }
  renderBest();
  function renderSound() {
    soundBtn.setAttribute('aria-pressed', soundOn ? 'true' : 'false');
    soundBtn.setAttribute('aria-label', T.sound);
    soundBtn.textContent = soundOn ? '🔊' : '🔇';
  }
  renderSound();

  // ---- 오디오 (합성음, 외부 파일 없음) ----
  var actx = null;
  function audio() {
    if (!soundOn) return null;
    if (!actx) {
      var AC = root.AudioContext || root.webkitAudioContext;
      if (!AC) return null;
      try { actx = new AC(); } catch (_) { return null; }
    }
    if (actx.state === 'suspended') { try { actx.resume(); } catch (_) {} }
    return actx;
  }
  function tone(freq, dur, type, vol, slideTo) {
    var a = audio(); if (!a) return;
    var t = a.currentTime, o = a.createOscillator(), g = a.createGain();
    o.type = type || 'sine';
    o.frequency.setValueAtTime(freq, t);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol || 0.12, t + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(a.destination);
    o.start(t); o.stop(t + dur + 0.02);
  }
  var SCALE = [523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1174.66, 1318.51];
  function sfxPlace() { tone(190, 0.09, 'triangle', 0.14, 120); }
  function sfxPerfect(c) { var f = SCALE[Math.min(SCALE.length - 1, c - 1)]; tone(f, 0.16, 'sine', 0.12); tone(f * 2, 0.12, 'sine', 0.04); }
  function sfxMiss() { tone(260, 0.4, 'sawtooth', 0.07, 70); }
  function buzz(ms) { if (navigator.vibrate) { try { navigator.vibrate(ms); } catch (_) {} } }

  // ---- 상태 ----
  var S = {
    state: 'ready', // ready | play | over
    stack: [],      // [{x,w,hue}]
    cur: null,      // {x,w,dir,v}
    combo: 0,
    drops: [],
    debris: [],
    fx: [],
    camY: 0,
    shake: 0,
    overAt: 0,
    lastSpeed: START_SPEED,
    summary: null
  };

  function hueFor(i) { return (196 + i * 9) % 360; }

  function reset() {
    S.stack = [{ x: (FIELD - BASE_W) / 2, w: BASE_W, hue: hueFor(0) }];
    S.combo = 0; S.drops = []; S.debris = []; S.fx = []; S.shake = 0;
    S.camY = 0; S.summary = null; S.lastSpeed = START_SPEED;
    spawn();
  }
  function floors() { return S.stack.length - 1; }

  function spawn() {
    var top = S.stack[S.stack.length - 1];
    var n = S.stack.length;
    var fromLeft = n % 2 === 1;
    var v = speedFor(n - 1);
    var b = travelBounds(top);
    S.cur = {
      x: fromLeft ? b.lo : b.hi, lo: b.lo, hi: b.hi,
      w: top.w, dir: fromLeft ? 1 : -1, v: v, hue: hueFor(n)
    };
    S.lastSpeed = v;
  }

  function start() {
    reset();
    S.state = 'play';
    startEl.hidden = true; overEl.hidden = true;
    audio();
    if (typeof root.gtag === 'function') { try { root.gtag('event', 'stackeye_start'); } catch (_) {} }
  }

  function drop() {
    if (S.state !== 'play' || !S.cur) return;
    var top = S.stack[S.stack.length - 1];
    var cur = S.cur;
    var r = resolveDrop(top, cur, S.combo);
    var ms = (r.err / cur.v) * 1000;
    var level = S.stack.length;
    if (r.kind === 'miss') {
      S.drops.push({ ms: ms, perfect: false, landed: false });
      addDebris(cur.x, cur.w, level, cur.hue, cur.dir);
      S.cur = null;
      gameOver();
      return;
    }
    S.drops.push({ ms: ms, perfect: r.kind === 'perfect', landed: true });
    S.combo = r.combo;
    S.stack.push({ x: r.x, w: r.w, hue: cur.hue });
    if (r.kind === 'cut') {
      addDebris(r.cut.x, r.cut.w, level, cur.hue, r.cut.x > r.x ? 1 : -1);
      sfxPlace(); buzz(8);
      if (!reduced()) S.shake = Math.max(S.shake, 3);
    } else {
      S.fx.push({ kind: 'ring', level: level, x: r.x, w: r.w, t: 0 });
      S.fx.push({ kind: 'text', level: level, x: r.x + r.w / 2, t: 0, combo: S.combo });
      sfxPerfect(S.combo); buzz(18);
    }
    spawn();
  }

  function addDebris(x, w, level, hue, dir) {
    S.debris.push({
      x: x, y: level * BH, w: w, hue: hue,
      vx: dir * (30 + Math.random() * 40), vy: 40,
      rot: 0, vr: reduced() ? 0 : dir * (1.5 + Math.random() * 2)
    });
  }

  function gameOver() {
    S.state = 'over';
    S.overAt = performance.now();
    sfxMiss(); buzz([30, 40, 30]);
    if (!reduced()) S.shake = 8;
    var sum = summarize(S.drops, floors(), S.lastSpeed);
    S.summary = sum;
    var isBest = sum.floors > best;
    if (isBest) { best = sum.floors; store.set(BEST_KEY, String(best)); }
    if (typeof root.gtag === 'function') { try { root.gtag('event', 'stackeye_end', { floors: sum.floors }); } catch (_) {} }
    setTimeout(function () { showOver(sum, isBest); }, reduced() ? 250 : 700);
  }

  function showOver(sum, isBest) {
    if (S.state !== 'over') return;
    $('oFloors').textContent = String(sum.floors);
    $('oUnit').textContent = T.floorUnit;
    $('oBest').textContent = isBest && sum.floors > 0 ? T.newBest : T.best + ' ' + best + T.floorUnit;
    $('oBest').className = isBest && sum.floors > 0 ? 'best new' : 'best';
    $('sAvg').textContent = sum.avgMs == null ? '–' : sum.avgMs + T.ms;
    $('sRate').textContent = sum.perfectRate + '%';
    $('sSpeed').textContent = '×' + sum.speedX.toFixed(1);
    $('sCombo').textContent = String(sum.maxCombo);
    $('copyMsg').textContent = '';
    $('copyMsg').className = 'msg';
    overEl.hidden = false;
    renderBest();
    if (lastKeyboard) { try { $('retry').focus({ preventScroll: true }); } catch (_) {} }
  }

  // ---- 복사 (실제 성공 시에만 완료 표시) ----
  function legacyCopy(text) {
    var ta = document.createElement('textarea');
    ta.value = text; ta.setAttribute('readonly', '');
    ta.style.cssText = 'position:fixed;top:0;left:0;opacity:0;pointer-events:none';
    document.body.appendChild(ta);
    ta.select();
    var ok = false;
    try { ok = document.execCommand('copy'); } catch (_) { ok = false; }
    ta.remove();
    return ok;
  }
  function copyResult() {
    if (!S.summary) return;
    var text = T.share(S.summary) + '\n' + URL_SHARE;
    var msg = $('copyMsg');
    var done = function (ok) {
      msg.textContent = ok ? T.copied : T.copyFail;
      msg.className = ok ? 'msg ok' : 'msg err';
    };
    msg.textContent = ''; msg.className = 'msg';
    if (navigator.clipboard && navigator.clipboard.writeText && root.isSecureContext) {
      navigator.clipboard.writeText(text).then(function () { done(true); }, function () { done(legacyCopy(text)); });
    } else {
      done(legacyCopy(text));
    }
  }

  function retry() {
    if (S.state !== 'over') return;
    if (performance.now() - S.overAt < 450) return;
    start();
  }

  // ---- 입력 ----
  var lastKeyboard = false;
  function act() {
    if (S.state === 'ready') start();
    else if (S.state === 'play') drop();
  }
  stage.addEventListener('pointerdown', function (e) {
    if (e.target.closest && e.target.closest('button,a')) return;
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    lastKeyboard = false;
    if (S.state === 'over') return;
    e.preventDefault();
    act();
  }, { passive: false });
  ['touchstart', 'touchend', 'dblclick', 'gesturestart', 'contextmenu'].forEach(function (ev) {
    stage.addEventListener(ev, function (e) {
      if (e.target.closest && e.target.closest('button,a')) return;
      if (e.cancelable) e.preventDefault();
    }, { passive: false });
  });
  root.addEventListener('keydown', function (e) {
    if (e.code !== 'Space' && e.key !== ' ' && e.key !== 'Enter') return;
    lastKeyboard = true;
    var ae = document.activeElement;
    if (ae && ae.tagName === 'BUTTON' && (overEl.contains(ae) || ae === soundBtn)) return; // 버튼 기본 동작
    if (e.repeat) { e.preventDefault(); return; }
    e.preventDefault();
    if (S.state === 'over') retry(); else act();
  });
  $('retry').addEventListener('click', retry);
  $('copy').addEventListener('click', copyResult);
  soundBtn.addEventListener('click', function () {
    soundOn = !soundOn; store.set(SOUND_KEY, soundOn ? '1' : '0'); renderSound();
    if (soundOn) tone(660, 0.08, 'sine', 0.08);
    soundBtn.blur();
  });

  // ---- 렌더링 ----
  var W = 0, H = 0, DPR = 1, scale = 1, ox = 0;
  var stars = [], snow = [];
  function resize() {
    var r = stage.getBoundingClientRect();
    W = Math.max(1, Math.round(r.width)); H = Math.max(1, Math.round(r.height));
    DPR = Math.min(2, root.devicePixelRatio || 1);
    canvas.width = Math.round(W * DPR); canvas.height = Math.round(H * DPR);
    canvas.style.width = W + 'px'; canvas.style.height = H + 'px';
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    scale = Math.min(W, 460) / FIELD;
    ox = (W - FIELD * scale) / 2;
    stars = []; snow = [];
    var seed = 7;
    var rnd = function () { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
    for (var i = 0; i < 70; i++) stars.push({ x: rnd() * W, y: rnd() * H * 2, r: rnd() * 1.3 + 0.3, p: rnd() });
    for (var j = 0; j < 46; j++) snow.push({ x: rnd() * W, y: rnd() * H, r: rnd() * 1.8 + 0.7, v: 14 + rnd() * 26, s: rnd() * 6.28 });
  }
  root.addEventListener('resize', resize);
  resize();

  var GROUND = 70; // 바닥 여백(px)
  function levelTopY(level) { // 해당 층 블록의 윗면 화면 y (px)
    return H - GROUND - (level + 1) * BH * scale + S.camY * scale;
  }
  function sx(x) { return ox + x * scale; }

  function drawBlock(x, y, w, hue, alpha) {
    var px = sx(x), pw = w * scale, ph = BH * scale;
    ctx.globalAlpha = alpha == null ? 1 : alpha;
    ctx.fillStyle = 'hsl(' + hue + ',62%,56%)';
    ctx.fillRect(px, y, pw, ph);
    ctx.fillStyle = 'hsl(' + hue + ',75%,74%)';
    ctx.fillRect(px, y, pw, Math.max(2, ph * 0.18));
    ctx.fillStyle = 'hsl(' + hue + ',55%,40%)';
    ctx.fillRect(px, y + ph * 0.82, pw, ph * 0.18);
    ctx.globalAlpha = 1;
  }

  function drawBg(t) {
    var lift = Math.min(1, S.camY / 1400);
    var g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, 'rgb(' + Math.round(14 - 8 * lift) + ',' + Math.round(26 - 14 * lift) + ',' + Math.round(58 - 18 * lift) + ')');
    g.addColorStop(1, 'rgb(' + Math.round(38 - 22 * lift) + ',' + Math.round(30 - 14 * lift) + ',' + Math.round(72 - 30 * lift) + ')');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    var par = (S.camY * scale * 0.15) % (H * 2);
    for (var i = 0; i < stars.length; i++) {
      var s = stars[i];
      var y = ((s.y + par) % (H * 2)) - H * 0.2;
      if (y < -4 || y > H) continue;
      var tw = reduced() ? 0.7 : 0.45 + 0.4 * Math.sin(t * 0.0015 + s.p * 9);
      ctx.globalAlpha = tw * (0.35 + lift * 0.6);
      ctx.fillStyle = '#fff';
      ctx.fillRect(s.x, y, s.r, s.r);
    }
    ctx.globalAlpha = 1;
  }

  function drawSnow(dt, t) {
    if (reduced()) return;
    ctx.fillStyle = 'rgba(255,255,255,0.75)';
    for (var i = 0; i < snow.length; i++) {
      var f = snow[i];
      f.y += f.v * dt; f.x += Math.sin(t * 0.0008 + f.s) * 8 * dt;
      if (f.y > H + 4) { f.y = -4; f.x = Math.random() * W; }
      ctx.beginPath(); ctx.arc(f.x, f.y, f.r, 0, 6.2832); ctx.fill();
    }
  }

  function drawGround() {
    var y = levelTopY(-1);
    if (y > H) return;
    var g = ctx.createLinearGradient(0, y, 0, H);
    g.addColorStop(0, '#e9f1ff'); g.addColorStop(0.08, '#b9c9e6'); g.addColorStop(1, '#5b6a8f');
    ctx.fillStyle = g;
    ctx.fillRect(0, y, W, H - y + 2);
  }

  function drawHUD() {
    if (S.state === 'ready') return;
    ctx.textAlign = 'center'; ctx.textBaseline = 'top';
    ctx.fillStyle = 'rgba(255,255,255,0.95)';
    ctx.font = '800 54px system-ui,-apple-system,"Apple SD Gothic Neo","Noto Sans KR",sans-serif';
    ctx.fillText(String(floors()), W / 2, 18);
    if (S.combo >= 2 && S.state === 'play') {
      ctx.font = '700 15px system-ui,-apple-system,sans-serif';
      ctx.fillStyle = '#ffe28a';
      ctx.fillText(T.perfect + ' ×' + S.combo, W / 2, 78);
    }
  }

  var last = 0;
  function frame(now) {
    var dt = last ? Math.min(0.05, (now - last) / 1000) : 0;
    last = now;
    // 이동
    if (S.state === 'play' && S.cur) {
      var c = S.cur, lo = c.lo, hi = c.hi;
      c.x += c.dir * c.v * dt;
      if (c.x > hi) { c.x = hi - (c.x - hi); c.dir = -1; }
      if (c.x < lo) { c.x = lo + (lo - c.x); c.dir = 1; }
    }
    // 카메라: 맨 위(움직이는 층)를 화면 38% 높이에
    var lvl = S.stack.length;
    var target = Math.max(0, ((lvl + 1) * BH * scale - H + GROUND + H * 0.38) / scale);
    if (S.state === 'ready') target = 0;
    S.camY += (target - S.camY) * (reduced() ? 1 : Math.min(1, dt * 7));

    drawBg(now);
    ctx.save();
    if (S.shake > 0.1) {
      ctx.translate((Math.random() - 0.5) * S.shake, (Math.random() - 0.5) * S.shake);
      S.shake *= Math.pow(0.001, dt);
    } else S.shake = 0;
    drawGround();
    // 보이는 층만
    for (var i = 0; i < S.stack.length; i++) {
      var y = levelTopY(i);
      if (y > H || y + BH * scale < 0) continue;
      var b = S.stack[i];
      drawBlock(b.x, y, b.w, b.hue);
    }
    // 이펙트
    for (var k = S.fx.length - 1; k >= 0; k--) {
      var f = S.fx[k]; f.t += dt;
      var fy = levelTopY(f.level);
      if (f.kind === 'ring') {
        var p = f.t / 0.35; if (p >= 1) { S.fx.splice(k, 1); continue; }
        var grow = (reduced() ? 2 : 3 + p * 12);
        ctx.strokeStyle = 'rgba(255,240,180,' + (1 - p) + ')';
        ctx.lineWidth = 2;
        ctx.strokeRect(sx(f.x) - grow, fy - grow, f.w * scale + grow * 2, BH * scale + grow * 2);
      } else {
        var q = f.t / 0.7; if (q >= 1) { S.fx.splice(k, 1); continue; }
        ctx.globalAlpha = 1 - q;
        ctx.fillStyle = '#fff3b8';
        ctx.textAlign = 'center'; ctx.textBaseline = 'bottom';
        ctx.font = '800 16px system-ui,-apple-system,sans-serif';
        ctx.fillText(f.combo >= 2 ? T.perfect + ' ×' + f.combo : T.perfect, sx(f.x), fy - 6 - (reduced() ? 0 : q * 22));
        ctx.globalAlpha = 1;
      }
    }
    // 움직이는 블록
    if (S.cur && S.state === 'play') drawBlock(S.cur.x, levelTopY(S.stack.length), S.cur.w, S.cur.hue);
    // 잘린 조각
    for (var d = S.debris.length - 1; d >= 0; d--) {
      var p2 = S.debris[d];
      p2.vy -= 900 * dt; p2.y += p2.vy * dt; p2.x += p2.vx * dt; p2.rot += p2.vr * dt;
      var dy = H - GROUND - (p2.y + BH) * scale + S.camY * scale;
      if (dy > H + 80) { S.debris.splice(d, 1); continue; }
      ctx.save();
      var cx = sx(p2.x) + p2.w * scale / 2, cy = dy + BH * scale / 2;
      ctx.translate(cx, cy); ctx.rotate(p2.rot); ctx.translate(-cx, -cy);
      drawBlock(p2.x, dy, p2.w, p2.hue, 0.92);
      ctx.restore();
    }
    ctx.restore();
    drawSnow(dt, now);
    drawHUD();
    requestAnimationFrame(frame);
  }

  reset();
  requestAnimationFrame(function (t) { last = t; frame(t); });

  // 읽기 전용 상태(자동 검증용)
  root.StackEye = Object.freeze({
    snapshot: function () {
      var top = S.stack[S.stack.length - 1];
      return {
        state: S.state, floors: floors(), combo: S.combo,
        top: top ? { x: top.x, w: top.w } : null,
        cur: S.cur ? { x: S.cur.x, w: S.cur.w, dir: S.cur.dir, v: S.cur.v } : null,
        drops: S.drops.slice(), summary: S.summary, best: best
      };
    },
    rules: Rules
  });
})(typeof window !== 'undefined' ? window : globalThis);
