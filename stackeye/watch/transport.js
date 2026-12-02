// Fixed dedicated relay address. Loopback is for local integration only.
export const relay = /^(127\.0\.0\.1|localhost)$/.test(location.hostname)
  ? `${location.protocol}//${location.hostname}:19343/v1/stackeye`
  : 'https://stackeye-watch.cocy.io/v1/stackeye';
export const readKey = /^[a-f0-9]{32}$/;
export const writeKey = /^[a-f0-9]{64}$/;
export function request(method, session, payload) {
  const headers = {};
  if (session) headers['X-Watch-Key'] = session.read;
  if (session?.write) headers['X-Watch-Publisher'] = session.write;
  if (payload) headers['Content-Type'] = 'application/json';
  return fetch(relay, { method, headers, body: payload && JSON.stringify(payload), credentials: 'omit', cache: 'no-store',
    referrerPolicy: 'no-referrer', redirect: 'error', keepalive: method === 'DELETE', signal: AbortSignal.timeout(3000) });
}
