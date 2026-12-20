// Cloud save for signed-in cocy.io accounts only (2026-12-20).
// Uses the portal's existing account store (SharedWallet -> relay.cocy.io
// /api/user/data, one JSON blob per user shared by all games); the save goes in
// under its own key. Guests keep playing on the local save alone.
export const CLOUD_KEY = 'beasthunt', META_KEY = 'beasthunt_cloud_meta', MAX_BYTES = 200 * 1024;

// A save with no progress worth keeping (a new device, a cleared browser).
export function isBlank(save) {
  if (!save || typeof save !== 'object') return true;
  return !Object.keys(save.clears || {}).length && !(save.shards > 0) && !Object.values(save.mats || {}).some((n) => n > 0);
}
const valid = (c) => !!c && c.v === 1 && Number.isFinite(c.at) && c.save && typeof c.save === 'object' && c.save.v === 1;
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);

// What to do when a signed-in account is seen. meta: { uid, at (last local change), cloudAt (cloud copy we last wrote or read) }.
//   push: upload this device's save · adopt: replace this device's save with the cloud one
//   ask: both have progress and differ, let the player choose · askUp: device save came from another account · none
export function decide({ local, meta = {}, uid, cloud }) {
  if (!uid) return 'none';
  if (!valid(cloud)) return isBlank(local) ? 'none' : meta.uid && meta.uid !== uid ? 'askUp' : 'push';
  if (same(cloud.save, local)) return 'synced';
  if (isBlank(local)) return 'adopt';
  if (meta.uid === uid && cloud.at <= (meta.cloudAt || 0)) return (meta.at || 0) > (meta.cloudAt || 0) ? 'push' : 'none';
  return 'ask';
}

function tokenUid(storage) {
  try {
    const t = storage.getItem('cocy_auth_token'), p = JSON.parse(atob(t.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')));
    return p.isAnonymous ? null : String(p.sub || p.userId || '') || null;
  } catch (_) { return null; }
}

export class CloudSave {
  // wallet(): SharedWallet or null · getSave(): current save · onChoice(kind, cloud): show a choice · onAdopt(save): load it
  constructor({ wallet, getSave, onChoice, onAdopt, onStatus = () => {}, storage = globalThis.localStorage, fetchFn = (...a) => fetch(...a), now = () => Date.now(), delay = 3000 }) {
    Object.assign(this, { wallet, getSave, onChoice, onAdopt, onStatus, storage, fetchFn, now, delay });
    this.state = 'guest'; this.timer = null; this.uid = null; this.lastAt = 0;
  }
  meta() { try { return JSON.parse(this.storage.getItem(META_KEY) || '{}') || {}; } catch (_) { return {}; } }
  setMeta(m) { try { this.storage.setItem(META_KEY, JSON.stringify({ ...this.meta(), ...m })); } catch (_) { /* full */ } }
  member() { const w = this.wallet(); return w && w.isLoggedIn ? tokenUid(this.storage) : null; }
  status(s) { this.state = s; this.onStatus(s); }
  // The account blob, read straight from the store (the wallet may still be loading its copy).
  async remote() {
    const w = this.wallet(), token = this.storage.getItem('cocy_auth_token');
    const r = await this.fetchFn(w.DATA_API + '?_t=' + this.now(), { headers: { Authorization: 'Bearer ' + token }, cache: 'no-store' });
    if (!r.ok) throw new Error('cloud read ' + r.status);
    return r.json();
  }
  // Watch for a signed-in account (the wallet signs in after the page loads).
  start(poll = 1000, tries = 20) {
    let n = 0;
    const tick = () => { const uid = this.member(); if (uid) return this.check(uid); if (++n < tries) this.poll = setTimeout(tick, poll); };
    tick();
    this.wallet()?.onChange?.(() => { const uid = this.member(); if (uid && uid !== this.uid) this.check(uid); if (!uid && this.uid) { this.uid = null; this.status('guest'); } });
  }
  async check(uid) {
    this.uid = uid; this.status('checking');
    let blob;
    try { blob = await this.remote(); } catch (_) { this.status('error'); return; }
    const cloud = blob?.[CLOUD_KEY], local = this.getSave(), what = decide({ local, meta: this.meta(), uid, cloud });
    this.blob = blob;
    if (what === 'adopt') return this.adopt(cloud);
    if (what === 'synced') { this.setMeta({ uid, cloudAt: cloud.at }); return this.status('on'); }
    if (what === 'push') return this.push();
    if (what === 'ask' || what === 'askUp') { this.status('choice'); return this.onChoice(what, cloud); }
    this.setMeta({ uid }); this.status('on');
  }
  // Until the page reloads with the cloud save, nothing is uploaded (the old device save must not overwrite it).
  adopt(cloud) { this.setMeta({ uid: this.uid, cloudAt: cloud.at, at: cloud.at }); this.status('adopting'); this.onAdopt(structuredClone(cloud.save)); }
  // The player's answer to a choice: 'cloud' loads the cloud save, 'device' uploads this one, null waits.
  choose(pick, cloud) { if (pick === 'cloud' && cloud) return this.adopt(cloud); if (pick === 'device') return this.push(); this.status('paused'); }
  // Called on every local save.
  queue() {
    this.setMeta({ at: this.now() });
    if (this.state !== 'on' || !this.member()) return;
    clearTimeout(this.timer); this.timer = setTimeout(() => this.push(), this.delay);
  }
  flush() { if (this.timer) { clearTimeout(this.timer); this.timer = null; return this.push(); } }
  async push() {
    clearTimeout(this.timer); this.timer = null;
    const uid = this.member(), w = this.wallet(); if (!uid || uid !== this.uid || !w) return;
    const save = this.getSave(), entry = { v: 1, at: this.now(), save: structuredClone(save) };
    if (JSON.stringify(entry).length > MAX_BYTES) return this.status('toobig');
    this.status('saving');
    try {
      // Fill in other games' data the wallet has not loaded yet, so one PUT never drops them.
      const blob = this.blob || (this.blob = await this.remote()), gd = w._gameData || (w._gameData = {});
      for (const [k, v] of Object.entries(blob || {})) if (k !== 'gold' && !(k in gd)) gd[k] = v;
      gd[CLOUD_KEY] = entry; await w._save();
      this.setMeta({ uid, cloudAt: entry.at }); this.lastAt = entry.at; this.status('on');
    } catch (_) { this.status('error'); }
  }
}
