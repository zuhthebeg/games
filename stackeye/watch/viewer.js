import { copyFor, languages } from './strings.js?v=33949a';
import { connect, readKey } from './transport.js?v=33949a';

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
let perfectTimer = 0, frame = null, changed = 0, cam = 0, raf = 0;
function message(text) { if (status.textContent !== text) status.textContent = text; }
function render(now) {
  const dpr = Math.min(2, devicePixelRatio || 1), w = canvas.clientWidth, h = canvas.clientHeight;
  if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
    canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
  }
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  const bg = ctx.createLinearGradient(0, 0, 0, h);
  bg.addColorStop(0, '#0e1a3a'); bg.addColorStop(1, '#29456b');
  ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);
  if (!frame) return;
  const s = Math.min(w / 350, h / 365), ox = (w - 300 * s) / 2;
  const target = Math.max(0, (frame.floor + 2) * 22 - h * .44 / s);
  cam = reduced.matches ? target : cam + (target - cam) * .22;
  function block([x, width], level, active = false) {
    const y = h * .84 - ((level + 1) * 22 - cam) * s, hue = (196 + level * 9) % 360;
    ctx.fillStyle = `hsl(${hue}, 81%, ${active ? '69%' : '58%'})`;
    ctx.fillRect(ox + x * s, y, width * s, 21 * s);
    ctx.fillStyle = 'rgba(255,255,255,.32)';
    ctx.fillRect(ox + x * s, y, width * s, 2 * s);
  }
  for (let i = 0; i < frame.blocks.length; i++) block(frame.blocks[i], frame.floor + 1 - frame.blocks.length + i);
  if (frame.moving) {
    const [x, width, dir] = frame.moving;
    const [topX] = frame.blocks.at(-1);
    const lo = Math.min(-40, topX - width - 24), hi = Math.max(340 - width, topX + width + 24);
    const span = hi - lo, period = 2 * span;
    const speed = Math.min(430, 150 + 8 * frame.floor);
    const elapsed = reduced.matches ? 0 : Math.min(12, (now - changed) / 1000);
    const phase = (((dir > 0 ? x - lo : period - (x - lo)) + elapsed * speed) % period + period) % period;
    block([reduced.matches ? x : lo + Math.min(phase, period - phase), width], frame.floor + 1, true);
  }
  raf = requestAnimationFrame(render);
}
function display(next) {
  const newPerfect = next.perfect && (next.floor !== frame?.floor || frame?.state !== 'play');
  changed = performance.now();
  frame = next;
  const count = format.format(next.floor);
  if (score.textContent !== count) score.textContent = count;
  score.hidden = next.state === 'ready';
  if (newPerfect || status.textContent !== T.perfect || next.state !== 'play') {
    clearTimeout(perfectTimer);
    message(next.state === 'over' ? T.over : next.state === 'ready' ? T.waiting : newPerfect ? T.perfect : T.live);
    if (newPerfect) perfectTimer = setTimeout(() => message(T.live), 700);
  }
  if (!raf) raf = requestAnimationFrame(render);
}
function erase() {
  clearTimeout(perfectTimer);
  frame = null; cam = 0;
  cancelAnimationFrame(raf); raf = 0;
  score.hidden = true;
  render(performance.now());
}
window.addEventListener('resize', () => { if (!raf) render(performance.now()); });
render(performance.now());
if (!extra && readKey.test(key || '') && languages.includes(lang)) {
  message(T.joining);
  const connection = connect({ read: key }, {
    received: data => {
      if (data === 'h') return Boolean(frame);
      try { display(JSON.parse(data)); return true; } catch (_) { return false; }
    },
    retrying: () => { erase(); message(T.retry); },
    ended: () => { erase(); message(T.ended); }
  });
  window.addEventListener('pagehide', () => { connection.close(); erase(); message(T.ended); });
} else message(T.ended);
