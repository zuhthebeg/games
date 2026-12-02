import { copyFor } from './strings.js?v=33949a';
import { connect, request, readKey, writeKey } from './transport.js?v=33949a';

export function mount(lang, snapshot) {
  const T = copyFor(lang), panel = document.querySelector('#watchPanel');
  const status = panel.querySelector('[role=status]'), qr = panel.querySelector('canvas');
  const stopButton = panel.querySelector('#watchStop');
  const input = panel.querySelector('input'), share = panel.querySelector('#watchDetails');
  const buttons = [...document.querySelectorAll('.watch-launch')];
  let session = null, timer = 0, pending = false, attempt = 0;
  for (const node of panel.querySelectorAll('[data-watch]')) node.textContent = T[node.dataset.watch];
  qr.setAttribute('aria-label', T.share + ' QR');
  input.setAttribute('aria-label', T.copy);
  function update() {
    for (const btn of buttons) {
      btn.textContent = btn.id === 'watchLive' ? (session ? '●' : '◉') : T[session ? 'share' : 'create'];
      btn.setAttribute('aria-label', T[session ? 'share' : 'create']);
      btn.classList.toggle('live', !!session);
      btn.hidden = false;
    }
  }
  function clear(message) {
    ++attempt;
    clearTimeout(timer);
    session?.socket?.close();
    session = null; pending = false; stopButton.hidden = true; share.hidden = true; input.hidden = true; input.value = ''; qr.hidden = true;
    qr.getContext('2d').clearRect(0, 0, qr.width, qr.height);
    status.textContent = message || '';
    update();
  }
  // Coalesce visual transitions; velocity/bounce is rendered locally by the viewer.
  // Between transitions, resample motion or transmit a one-byte idle heartbeat.
  function send(s, force) {
    if (s !== session) return;
    clearTimeout(timer);
    const wait = Math.max(0, s.sent + 350 - Date.now());
    if (wait) { timer = setTimeout(() => send(s, force), wait); return; }
    const frame = snapshot();
    const data = !force && !s.dirty && frame.state !== 'play' ? 'h' : JSON.stringify(frame);
    if (!s.socket.send(data)) return;
    s.sent = Date.now(); s.dirty = false;
    timer = setTimeout(() => send(s, false), 7000);
  }
  async function showLink(s) {
    s.url = new URL(`/stackeye/watch/#${lang}.${s.read}`, location.origin).href;
    share.hidden = false;
    // Local vendored QR encoder; no URL is sent to a QR service.
    try {
      const { default: qrcode } = await import('./qrcode.js?v=1.4.4');
      if (session !== s) return;
      const code = qrcode(0, 'M');
      code.addData(s.url); code.make();
      const n = code.getModuleCount(), px = 5;
      qr.width = qr.height = (n + 8) * px;
      const ctx = qr.getContext('2d');
      ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, qr.width, qr.height); ctx.fillStyle = '#000';
      for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
        if (code.isDark(y, x)) ctx.fillRect((x + 4) * px, (y + 4) * px, px, px);
      }
      qr.hidden = false;
    } catch (_) { if (session === s) qr.hidden = true; }
  }
  async function open() {
    if (!panel.open) panel.showModal();
    if (session || pending) return;
    pending = true; status.textContent = T.joining;
    const id = ++attempt, start = Date.now();
    try {
      const r = await request('POST');
      if (!r.ok) throw Error();
      const s = await r.json();
      if (!readKey.test(s.read) || !writeKey.test(s.write)) throw Error();
      if (id !== attempt) { void request('DELETE', s).catch(() => {}); return; }
      session = s; pending = false; update();
      // Stop remains available even if the first snapshot is not delivered.
      stopButton.hidden = false;
      s.sent = 0;
      s.socket = connect(s, {
        opened: () => { s.dirty = true; send(s, true); },
        received: data => {
          if (data !== 'a') return false;
          if (status.textContent === T.retry || status.textContent === T.joining) status.textContent = '';
          if (!s.url) void showLink(s);
          return true;
        },
        retrying: () => { clearTimeout(timer); status.textContent = T.retry; },
        ended: () => { if (s === session) clear(T.ended); }
      }, start);
    } catch (_) { if (id === attempt) clear(T.failed); }
  }
  async function stop() {
    const old = session;
    if (!old) return;
    clear(T.ended);
    const id = attempt;
    try {
      const r = await request('DELETE', old);
      if (!r.ok && r.status !== 410) throw Error();
    } catch (_) { if (id === attempt) status.textContent = T.stoppedOffline; }
  }
  for (const btn of buttons) btn.onclick = open;
  panel.querySelector('#watchClose').onclick = () => panel.close();
  panel.addEventListener('close', () => { if (pending) clear(); });
  stopButton.onclick = stop;
  panel.querySelector('#watchCopy').onclick = async () => {
    const s = session;
    if (!s?.url) return;
    try { await navigator.clipboard.writeText(s.url); }
    catch (_) {
      if (session === s) {
        input.hidden = false; input.value = s.url;
        input.focus(); input.select(); status.textContent = T.manual;
      }
      return;
    }
    if (session === s) status.textContent = T.copied;
  };
  // Page departure stops publishing even if the keepalive cannot reach the relay.
  window.addEventListener('pagehide', () => { if (session) void stop(); else if (pending) clear(); });
  update();
  return () => { if (session) { session.dirty = true; send(session, false); } };
}
