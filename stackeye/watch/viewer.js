import { copyFor, languages } from './strings.js?v=33949a';
import { connect, readKey } from './transport.js?v=33949a';

import { playback } from './playback.mjs?v=33985';

// No game runtime, account, analytics, or ranking assets are loaded here.
const [lang, key, extra] = location.hash.slice(1).split('.');
const chosen = languages.includes(lang) ? lang : (languages.includes(navigator.language) ? navigator.language : 'en');
const T = copyFor(chosen);
document.documentElement.lang = chosen === 'zh-TW' ? 'zh-Hant' : chosen;
document.title = `Stack Eye · ${T.live}`;
const status = document.querySelector('#status'), score = document.querySelector('#score');
const full = document.querySelector('#full'), canvas = document.querySelector('canvas');
const ctx = canvas.getContext('2d', { alpha: false });
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
full.textContent = T.full;
if (document.fullscreenEnabled) {
  full.hidden = false;
  full.onclick = async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await document.querySelector('main').requestFullscreen();
    } catch (_) {} // Viewport view remains usable where true fullscreen is unavailable.
  };
  document.addEventListener('fullscreenchange', () => full.setAttribute('aria-pressed', Boolean(document.fullscreenElement)));
}
const format = new Intl.NumberFormat(chosen);
const stream = playback();
let frame = null, received = false, cam = null, raf = 0, last = 0, effects = [], perfectUntil = 0;
function message(text) { if (status.textContent !== text) status.textContent = text; }
function display(next, effect, at) {
  if (next.state === 'ready' || (next.state === 'play' && frame?.state !== 'play') || next.floor < frame?.floor) {
    cam = null; effects = []; perfectUntil = 0;
  }
  frame = next;
  if (effect) {
    if (effect.kind === 'perfect') perfectUntil = at + 700;
    if (effect.kind === 'perfect' || !reduced.matches) effects.push({ ...effect, at });
  }
  const count = format.format(next.floor);
  if (score.textContent !== count) score.textContent = count;
  score.hidden = next.state === 'ready';
}
function animate() { if (!raf && !document.hidden) raf = requestAnimationFrame(render); }
function render(now) {
  raf = 0;
  stream.advance(now, false, display);
  const dpr = Math.min(2, devicePixelRatio || 1), w = canvas.clientWidth, h = canvas.clientHeight;
  if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
    canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
  }
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  const bg = ctx.createLinearGradient(0, 0, 0, h);
  bg.addColorStop(0, '#0e1a3a'); bg.addColorStop(1, '#29456b');
  ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);
  if (!frame) { if (stream.pending) animate(); return; }
  const still = reduced.matches, dt = Math.min(Math.max(0, now - last), 50) / 1000;
  last = now;
  const s = Math.min(w / 350, h / 365), ox = (w - 300 * s) / 2;
  const target = frame.state === 'ready' ? 0 : Math.max(0, (frame.floor + 2) * 22 - h * .46 / s);
  cam = still || cam == null ? target : cam + (target - cam) * (1 - Math.exp(-7 * dt));
  const yAt = level => h * .84 - ((level + 1) * 22 - cam) * s;
  const xAt = x => ox + x * s;
  function block(x, y, width, level, active = false) {
    const hue = (196 + level * 9) % 360;
    ctx.fillStyle = `hsl(${hue}, 81%, ${active ? '69%' : '58%'})`;
    ctx.fillRect(x, y, width * s, 21 * s);
    ctx.fillStyle = 'rgba(255,255,255,.32)';
    ctx.fillRect(x, y, width * s, 2 * s);
  }
  effects = effects.filter(f => now - f.at < (f.kind === 'perfect' ? 700 : 1250));
  const impact = effects.findLast(f => f.kind !== 'perfect');
  ctx.save();
  if (!still && impact) {
    const age = (now - impact.at) / 1000, shake = (impact.kind === 'miss' ? 8 : 3) * Math.exp(-11 * age);
    if (shake > .1) ctx.translate(Math.sin(age * 109) * shake / 2, Math.cos(age * 83) * shake / 2);
  }
  for (const [i, [x, width]] of frame.blocks.entries()) {
    const level = frame.floor + 1 - frame.blocks.length + i;
    block(xAt(x), yAt(level), width, level);
  }
  if (frame.moving) block(xAt(stream.movingX(now, still)), yAt(frame.floor + 1), frame.moving[1], frame.floor + 1, true);
  for (const f of effects) {
    const t = Math.max(0, now - f.at) / 1000, y = yAt(f.level);
    if (f.kind === 'perfect') {
      if (!still && t < .35) {
        const grow = 3 + t / .35 * 12;
        ctx.strokeStyle = `rgba(255,240,180,${1 - t / .35})`;
        ctx.lineWidth = 2; ctx.strokeRect(xAt(f.x) - grow, y - grow, f.w * s + 2 * grow, 22 * s + 2 * grow);
      }
      ctx.globalAlpha = still ? 1 : 1 - t / .7;
      ctx.fillStyle = '#fff3b8'; ctx.textAlign = 'center'; ctx.textBaseline = 'bottom';
      ctx.font = '800 16px system-ui,sans-serif';
      const label = f.combo >= 2 ? `${T.perfect} ×${format.format(f.combo)}` : T.perfect;
      ctx.fillText(label, xAt(f.x + f.w / 2), y - 6 - (still ? 0 : t / .7 * 22));
      ctx.globalAlpha = 1;
    } else if (!still) {
      const dx = xAt(f.x + 50 * f.dir * t), dy = y + (450 * t * t - 40 * t) * s;
      if (dy > h + 80) continue;
      const cx = dx + f.w * s / 2, cy = dy + 11 * s;
      ctx.save(); ctx.translate(cx, cy); ctx.rotate(2.6 * f.dir * t); ctx.translate(-cx, -cy);
      ctx.globalAlpha = .92; block(dx, dy, f.w, f.level); ctx.restore();
    }
  }
  ctx.restore();
  message(frame.state === 'over' ? T.over : frame.state === 'ready' ? T.waiting : now < perfectUntil ? T.perfect : T.live);
  if (stream.pending || frame.moving || effects.length || Math.abs(target - cam) > .05) animate();
}
function erase() {
  stream.reset(); received = false;
  frame = cam = null; effects = []; perfectUntil = 0;
  cancelAnimationFrame(raf); raf = 0;
  score.hidden = true;
  render(performance.now());
}
window.addEventListener('resize', animate);
reduced.addEventListener('change', () => {
  if (reduced.matches) effects = effects.filter(f => f.kind === 'perfect');
  animate();
});
document.addEventListener('visibilitychange', () => {
  cam = null; effects = []; perfectUntil = 0;
  stream.advance(performance.now(), true, display);
  animate();
});
render(performance.now());
if (!extra && readKey.test(key || '') && languages.includes(lang)) {
  message(T.joining);
  const connection = connect({ read: key }, {
    received: data => {
      if (data === 'h') return received;
      try {
        stream.push(JSON.parse(data), performance.now()); received = true;
        if (document.hidden) stream.advance(performance.now(), true, display);
        else animate();
        return true;
      } catch (_) { return false; }
    },
    retrying: () => { erase(); message(T.retry); },
    ended: () => { erase(); message(T.ended); }
  });
  window.addEventListener('pagehide', () => { connection.close(); erase(); message(T.ended); });
} else message(T.ended);
