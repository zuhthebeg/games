const API = '/v1/stackeye';
export const readKey = /^[a-f0-9]{32}$/;
export const writeKey = /^[a-f0-9]{64}$/;
export const HARD_MS = 30 * 60_000;
export function request(method, session) {
  return fetch(API, { method, headers: session && { 'X-Watch-Key': session.read, 'X-Watch-Publisher': session.write },
    credentials: 'omit', cache: 'no-store', referrerPolicy: 'no-referrer', redirect: 'error',
    keepalive: method === 'DELETE', signal: AbortSignal.timeout(3000) });
}

// Both sides stop without a server response. No retry budget is reset by an open socket;
// only a valid application message can reset the consecutive failure budget.
export function connect(keys, { opened, received, retrying, ended }, start = Date.now()) {
  const url = new URL(API + '/socket', location.origin);
  url.protocol = location.protocol === 'https:' ? 'wss:' : 'ws:';
  const protocols = ['stackeye-v2', keys.read, ...(keys.write ? [keys.write] : [])];
  let socket, retry, watchdog, expiry, stopped = false, tries = 0, failures = 0;
  let deadline = start + HARD_MS, last = Date.now();
  const live = () => !stopped && Date.now() < Math.min(deadline, last + 20_000);
  function finish(notify = true) {
    if (stopped) return;
    stopped = true;
    clearTimeout(retry); clearTimeout(watchdog); clearTimeout(expiry);
    if (socket) { const old = socket; socket = null; old.close(); }
    if (notify) ended();
  }
  function armExpiry() {
    clearTimeout(expiry);
    expiry = setTimeout(() => { if (live()) armExpiry(); else finish(); }, Math.max(0, Math.min(deadline, last + 20_000) - Date.now()));
  }
  function connectOnce() {
    if (!live() || tries >= 6) { finish(); return; }
    tries++;
    let ws;
    function fail() {
      if (stopped || socket !== ws) return;
      socket = null; ws?.close();
      clearTimeout(watchdog);
      failures++;
      if (!live() || tries >= 6 || failures >= 4) { finish(); return; }
      retrying();
      retry = setTimeout(connectOnce, 500 * 2 ** (failures - 1));
    }
    try { ws = new WebSocket(url, protocols); socket = ws; } catch (_) { socket = ws; fail(); return; }
    watchdog = setTimeout(fail, 4000);
    ws.onopen = () => {
      if (socket !== ws) return;
      if (!live()) return finish();
      clearTimeout(watchdog); watchdog = setTimeout(fail, 12_000);
      opened?.();
    };
    ws.onmessage = ({ data }) => {
      if (socket !== ws) return;
      if (!live()) return finish();
      if (typeof data === 'string' && /^t[1-9]\d{0,6}$/.test(data)) {
        deadline = Math.min(deadline, Date.now() + Number(data.slice(1)));
        armExpiry();
        return;
      }
      if (!received(data)) return;
      failures = 0; last = Date.now(); armExpiry();
      clearTimeout(watchdog); watchdog = setTimeout(fail, 12_000);
    };
    ws.onerror = fail;
    ws.onclose = e => { if (socket === ws && (e.code === 4000 || e.code === 4001 || e.code === 1008)) finish(); else fail(); };
  }
  const interval = { send(data) {
    if (!live()) { queueMicrotask(() => finish()); return false; }
    if (socket?.readyState !== WebSocket.OPEN || socket.bufferedAmount > 1024) return false;
    socket.send(data); return true;
  }, close: () => finish(false) };
  armExpiry(); connectOnce();
  return interval;
}
