// Hunt music, monster voice files and the split sound settings (2026-12-15).
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {fileURLToPath} from 'node:url';
import {sanitize, DEFAULTS} from '../js/settings.js';

function stub() {
  const sources = [], gains = [];
  const param = () => ({value: 1, events: [], setValueAtTime(v, t) { this.events.push(['set', v, t]); }, linearRampToValueAtTime(v, t) { this.events.push(['ramp', v, t]); },
    exponentialRampToValueAtTime() {}, cancelScheduledValues() { this.events.push(['cancel']); }, setTargetAtTime(v) { this.value = v; }});
  const node = () => ({gain: param(), frequency: param(), Q: param(), playbackRate: param(), connect() {}, disconnect() {}, start(at, off) { this.at = at; this.off = off; }, stop(when) { this.stopped = when ?? 0; }});
  class AC {
    constructor() { this.currentTime = 0; this.state = 'running'; this.sampleRate = 24000; this.destination = {}; }
    createGain() { const n = node(); gains.push(n); return n; }
    createOscillator() { return node(); }
    createBuffer() { return {getChannelData: () => new Float32Array(24000)}; }
    createBufferSource() { const n = node(); sources.push(n); return n; }
    createBiquadFilter() { return node(); }
    async decodeAudioData() { return {duration: 25}; }
  }
  return {AC, sources, gains};
}
const settle = () => new Promise(r => setTimeout(r, 5));
let id = 0;
async function fresh() {
  const st = stub(), urls = [];
  globalThis.window = {AudioContext: st.AC};
  const manifest = JSON.parse(fs.readFileSync(new URL('../assets/audio/bgm/manifest.json', import.meta.url), 'utf8'));
  globalThis.fetch = async (url) => { urls.push(String(url)); return {ok: true, json: async () => manifest, arrayBuffer: async () => new ArrayBuffer(4)}; };
  const a = await import('../js/audio.js?music=' + id++);
  return {a, st, urls};
}

test('monster voice files: every listed file exists and plays only after it loaded', async () => {
  const {a, st, urls} = await fresh();
  for (const [mon, kinds] of Object.entries(a.MONSTER_SAMPLES)) for (const pool of Object.values(kinds)) for (const url of pool) {
    assert.ok(fs.existsSync(fileURLToPath(new URL(url))), mon + ' ' + url);
  }
  assert.deepEqual(Object.keys(a.MONSTER_SAMPLES).sort(), ['crab', 'ember', 'hydra', 'lantern', 'mammoth', 'pangolin', 'reaper', 'toad', 'wyrm']);
  assert.equal(a.MONSTER_SAMPLES.wyrm.roar.length, 2);
  a.initAudio(); assert.equal(urls.length, 0, 'nothing fetched at boot');
  assert.equal(a.monsterSfx('boar', 'roar'), 'none', 'monsters without files keep the synthesized roar');
  assert.equal(a.monsterSfx('toad', 'roar'), 'none', 'not loaded yet: synthesized roar this time');
  await settle(); await a.preloadMonster('toad');
  const before = st.sources.length;
  assert.equal(a.monsterSfx('toad', 'roar'), 'sample'); assert.equal(st.sources.length, before + 1);
  a.setSfxOn(false); assert.equal(a.monsterSfx('toad', 'roar'), 'inactive'); assert.equal(a.sfx('roar'), 'synth');
  a.setSfxOn(true); a.setMuted(true); assert.equal(a.monsterSfx('toad', 'roar'), 'inactive'); a.setMuted(false);
});

test('hunt music: lazy load, rage crossfade, loop hand-over, stop and switches', async () => {
  const {a, st, urls} = await fresh();
  a.initAudio(); await a.loadBgmManifest();
  assert.deepEqual(Object.keys(a.BGM).sort(), ['hub', 'hunt', 'hunt-2', 'rage']);
  for (const t of Object.values(a.BGM)) { assert.ok(fs.existsSync(fileURLToPath(new URL(t.url)))); assert.ok(t.b - t.a > 12 && t.b < (t.kind === 'rage' ? 24.7 : 119) && t.a >= 0); }
  a.setBgm('hunt'); assert.equal(a.bgmDebug().playing, null, 'waits for the file');
  await settle();
  assert.equal(urls.filter(u => u.includes('/bgm/hunt.ogg')).length, 1);
  assert.equal(a.bgmDebug().playing, 'hunt'); const first = st.sources.at(-1); assert.equal(first.off, a.BGM.hunt.lead);
  // The first copy hands over at the loop end and stops just after its crossfade.
  assert.ok(Math.abs(first.stopped - (first.at + a.BGM.hunt.b - a.BGM.hunt.lead + .6 + .05)) < 1e-6);
  a.setBgm('hunt'); assert.equal(st.sources.length, 1, 'repeat calls are free');
  a.setBgm('rage'); await settle();
  assert.equal(a.bgmDebug().playing, 'rage'); assert.equal(st.sources.at(-1).off, a.BGM.rage.lead);
  assert.ok(first.stopped < 2, 'hunt fades out over the switch');
  a.setBgm('hunt'); assert.equal(st.sources.at(-1).off, a.BGM.hunt.a, 'back from rage drops in at the loop start');
  a.setMusic(false); assert.equal(a.bgmDebug().playing, null);
  a.setMusic(true, .3); assert.equal(a.bgmDebug().playing, 'hunt', 'music back on resumes the wanted track');
  a.setMuted(true); assert.equal(a.bgmDebug().playing, null); a.setMuted(false); assert.equal(a.bgmDebug().playing, 'hunt');
  a.setBgm(null); assert.equal(a.bgmDebug().playing, null);
  a.setBgm('nope'); assert.equal(a.bgmDebug().want, null);
});

test('settings: effects and music each keep their own switch and level', () => {
  assert.equal(DEFAULTS.sfxOn, true); assert.equal(DEFAULTS.musicOn, true); assert.equal(DEFAULTS.music, .6);
  const old = sanitize({volume: .7, muted: true});
  assert.deepEqual([old.volume, old.muted, old.sfxOn, old.music, old.musicOn], [.7, true, true, .6, true], 'old saves keep their volume and gain music defaults');
  const s = sanitize({sfxOn: false, music: 1.7, musicOn: false});
  assert.deepEqual([s.sfxOn, s.music, s.musicOn], [false, 1, false]);
  const main = fs.readFileSync(new URL('../js/main.js', import.meta.url), 'utf8'), game = fs.readFileSync(new URL('../js/game.js', import.meta.url), 'utf8');
  for (const id of ['sAll', 'sSfxOn', 'sVol', 'sMusOn', 'sMus']) assert.ok(main.includes(`id="${id}"`), id);
  assert.ok(game.includes("monsterSfx(this.q?.mon,'roar')"));
  assert.ok(game.includes("this.m?.enr ? this.bgm.rage : this.bgm.hunt")); assert.ok(main.includes('hunt.musicCue?.()'));
});

test('music pick: own track first, otherwise shared tracks take turns per hunt', async () => {
  const {a} = await fresh(); await a.loadBgmManifest();
  const mem = new Map(), storage = {getItem: k => mem.get(k) ?? null, setItem: (k, v) => mem.set(k, v)};
  const seq = [1, 2, 3, 4].map(() => a.pickBgm('boar', storage).hunt);
  assert.deepEqual(seq, ['hunt', 'hunt-2', 'hunt', 'hunt-2'], 'no hunt repeats the previous one');
  assert.equal(a.pickBgm('boar', storage).rage, 'rage');
  a.BGM['hunt-수정낫'] = {kind: 'hunt', mon: 'reaper', a: 1, b: 20, lead: 0, gain: 1, url: 'x'};
  a.BGM['rage-수정낫'] = {kind: 'rage', mon: 'reaper', a: 1, b: 20, lead: 0, gain: 1, url: 'y'};
  assert.deepEqual(a.pickBgm('reaper', storage), {hunt: 'hunt-수정낫', rage: 'rage-수정낫'});
  assert.ok(!['hunt-수정낫'].includes(a.pickBgm('boar', storage).hunt), 'own tracks stay out of the shared turn');
  // Every Korean name used for audio files matches the game's own monster names.
  const src = fs.readFileSync(new URL('../js/i18n.js', import.meta.url), 'utf8'), ko = {};
  for (const [, k, n] of src.matchAll(/mon_([a-z_]+): *'([^']+)'/g)) if (/[가-힣]/.test(n) && !ko[k]) ko[k] = n;
  assert.deepEqual({...a.MON_KO}, ko);
});
