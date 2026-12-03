export const root = '/v1/mahjong-tv';
export const readKey = k => typeof k === 'string' && /^[a-f0-9]{32}$/.test(k);
export const writeKey = k => typeof k === 'string' && /^[a-f0-9]{64}$/.test(k);
// Keys in subprotocol (not URL/query); only the protocol identifier is echoed.
export function openSocket(read, write) {
  const url = new URL(root+'/socket', location.href);
  url.protocol = location.protocol === 'https:' ? 'wss:' : 'ws:';
  return new WebSocket(url, write ? ['mahjong-tv-v1',read,write] : ['mahjong-tv-v1',read]);
}
