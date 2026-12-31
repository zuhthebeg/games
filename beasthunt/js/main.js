import { improvedTime } from './feel.js?v=20270101bh409';
import { fittingRoom } from './tryon.js?v=20270101bh409';
import {PAIR,pairOpen} from 'bh/data';
import {storyRows, dailyRows} from './quest-board.js?v=20270101bh409';
import {Training,deliverHuntResult,clearPracticeInput} from './training.js?v=20270101bh409';
import { attachBowChargePresentation } from './bow-charge.js?v=20261117mt1';
// Presentation entry generation: 20261115vf (R17 visual candidate; acceptance gated).
import { Coop } from './net/coop.js?v=20270101bh409';
// Beast Hunt — hub UI, save data, preview scene, glue.
import * as THREE from 'three';
import { MONSTERS, QUESTS, ATK, ARMOR, potionHeal, TIERS, UPG, WTYPES, questStars, lootTable, migrateClears, questOpen, questGate, questRec, topWeaponRank, keptOpen, sizeRules, sizeClass, rollSize, FORGE, ELEMS, ELEM_WEAK, nodesAt, migrateForge, huntWeapon, weaponLook, monsterElems, elemMult, migrateMats, ELEM_EFFECT, ELEM_COL, elemGrade, ELITE_QUESTS, questById, eliteOpen, eliteUnlocked, ELITE_OPEN, STONE, PLUS, PLUS_MAX, plusGrade, plusStrikes, bigChance, plusCost, plusChance, weaponPlus, armorPlus, plusAtk, PREFIX , plusCap, plusCapNext, carryPlus, plusCoreGrade } from 'bh/data';
import { CloudSave } from './cloud-save.js?v=20270101bh409';
import { loadSettings, saveSettings, viewOf, qualityHref } from './settings.js?v=20270101bh409';
import { Hunt } from 'bh/game';
import { questGoals, goalsMet, goalsMask, earned, recordGoals } from './challenges.js?v=20270101bh409';
import { huntRank, recordRank, rankLetter } from './rank.js?v=20270101bh409';
import { noteRecords } from './records.js?v=20270101bh409';
import { tradeQuote, buyQuote } from './trade.js?v=20270101bh409';
import { coreDrop, forgeDrops, forgeCost, coverCores, payCost, richElem, reachedRank, isCore, coreKey, forgeGrade, stepCores } from './forge-materials.js?v=20270101bh409';
import { monElem } from './mon-elem.js?v=20270101bh409';
import { RESIST, resistCap, resistOf, resistCost, resistPct, cleanResist } from './armor-res.js?v=20270101bh409';
import { startForgeShow } from './forge-show.js?v=20270101bh409';
import { salvagePlan, salvage, addMats } from './salvage.js?v=20270101bh409';
import { matSources } from './mat-source.js?v=20270101bh409';
import { BOUNTY, dayKey, bountyBoard, paidMask, payBounties } from './bounty.js?v=20270101bh409';
import { ECLIPSE, MOON_COST, weaveMoon, canWeave, DYES, NO_SCARF, medalCount, dyeOpen, wornDye, newlyOpen, dyeById } from './dye.js?v=20270101bh409';
import { CHARMS, NO_CHARM, ownedCharms, wornCharm, charmOpen, canMakeCharm, makeCharm, wearCharm } from './charms.js?v=20270101bh409';
import { MEAL_IDS, MEAL_COST, mealOfSave, pickMeal, eatMeal } from './meals.js?v=20270101bh409';
import { TRAP, trapOfSave, pickTrap, takeTrap } from './trap.js?v=20270101bh409';
import { FLASH, flashOfSave, pickFlash, takeFlash } from './flash.js?v=20270101bh409';
import { OIL, oilOfSave, pickOil, takeOil } from './oil.js?v=20270101bh409';
import { BOMB, bombOfSave, pickBomb, takeBomb } from './bomb.js?v=20270101bh409';
import { CAPTURE, tranqOfSave, pickTranq, takeTranq, captureBonus } from './capture.js?v=20270101bh409';
import { MEGA, megaOfSave, pickMega, takeMega } from './mega.js?v=20270101bh409';
import { fieldPay } from './field-goal.js?v=20270101bh409';
import { STREAK, streakOf, streakShare, noteStreak } from './streak.js?v=20270101bh409';
import { MAX_MASTERY, masteryWins, masteryLevel, noteMastery } from './mastery.js?v=20270101bh409';
import { TROPHIES, NO_TROPHY, trophyById, ownedTrophies, wornTrophy, trophyOpen, canMakeTrophy, makeTrophy, wearTrophy } from './trophy.js?v=20270101bh409';
import { attachHuntDebug } from './hunt-debug.js?v=20270101bh409';
import { PETS, PET_KINDS, PET_CAP, PET_MAX, petVoice, petMv, migratePets, petUnlocked, petLevel, petOf, petGain, petSkills, PET, ctlEvery, ctlPara, healEvery, healAmt } from './pets.js?v=20270101bh409';
import { attachHubShell, buildAmbience } from './hub-shell.js?v=20270101bh409';
import { attachGSChargePresentation } from './gs-charge.js?v=20261117mt1';
import { attachKtChargePresentation } from './kt-charge.js?v=20270101bh409';
import { attachHmChargePresentation } from './hm-charge.js?v=20270101bh409';
import { Input } from 'bh/input';
import { buildMonster, buildHunter, BIOMES, syncHunterGS, syncHunterBow, syncHunterDb, syncHunterHammer, syncHunterLance, loadHunterBow, loadHunterDb, loadHunterGS, loadWarrok, disposeHunterActors } from 'bh/models';
import { initAudio, sfx, setMuted, isMuted, setVolume, setSfxOn, setMusic, preloadGS, preloadWeapon, preloadMonster, bgmDebug, setHubBgm, setBgmDuck, setAudioHidden, preloadPet } from 'bh/audio';
import { t, tx, getLang, nextLang, matName, partName, LANG_LABEL } from 'bh/i18n';

const $ = (id) => document.getElementById(id);
const SAVE_KEY = 'beasthunt_save_v1';
const fresh = () => ({ v: 1, shards: 0, mats: {}, w: { gs: 1, db: 1, bow: 1, hm: 1, ln: 1, kt: 1 }, armor: 1, weapon: 'gs', clears: {}, open: [] });
function load() {
  try {
    const s = JSON.parse(localStorage.getItem(SAVE_KEY) || 'null');
    if (s && s.v === 1 && s.w && WTYPES[s.weapon]) {
      // Preserve the save key and migrate the legacy currency field once.
      const migrated = Object.assign(fresh(), s);
      // Weapons added later (hammer, lance 2026-12-13) start at the save's best weapon tier,
      // so trying one never means re-grinding the forge from iron.
      const best = Math.max(1, ...Object.values(s.w).filter(Number.isInteger));
      migrated.w = { ...fresh().w };
      for (const k of Object.keys(WTYPES)) migrated.w[k] = Number.isInteger(s.w[k]) ? s.w[k] : Math.min(best, ATK.length);
      migrated.shards = Number.isFinite(s.shards) ? s.shards : (Number.isFinite(s.z) ? s.z : 0);
      delete migrated.z;
      // Story reorder (2026-12-13): retired dusk clears fold into their dawn quest.
      migrated.clears = migrated.clears && typeof migrated.clears === 'object' ? migrated.clears : {};
      migrateClears(migrated.clears);
      // New monsters slot in between old quests: keep what this save already had open.
      if (!Array.isArray(s.open)) migrated.open = keptOpen(migrated.clears);
      recordOpen(migrated);
      // Maw, Mutant and Pumpkinhulk now drop their own materials (2026-12-13).
      migrated.mats = migrateMats(migrated.mats && typeof migrated.mats === 'object' ? migrated.mats : {});
      // Weapon tree (2026-12-13): each weapon keeps the line it was forged on.
      migrateForge(migrated, Object.keys(WTYPES));
      // Plus upgrades (2026-12-14): wp[type][node] and ap hold the plus, pf the failed tries.
      // Added on first use only, so saves that never touch them keep their exact bytes.
      for (const k of ['wp', 'pf', 'recs', 'mast']) if (k in migrated && (!migrated[k] || typeof migrated[k] !== 'object')) delete migrated[k];
      if ('ap' in migrated && !Number.isInteger(migrated.ap)) delete migrated.ap;
      // Element resistance (2026-12-25): res = { element: level }, written once one is bought.
      if ('res' in migrated && !(migrated.res = cleanResist(migrated.res))) delete migrated.res;
      // Pets (2026-12-15): pet is the one taken along, pets the experience per kind; both
      // only appear once a pet was first taken along.
      if ('pet' in migrated && !PETS[migrated.pet]) delete migrated.pet;
      if ('pets' in migrated && (!migrated.pets || typeof migrated.pets !== 'object')) delete migrated.pets;
      migratePets(migrated);
      // Daily bounties: bty = { d: day, m: paid mask, pool: optional story quest ids }.
      // Hunt trophies: tro = { own: [trophy ids], on: worn id or '' }.
      // Hunt charms: chm = { own: [charm ids], on: worn id or '' }.
      // Pre-hunt meal: meal = a paid meal id, eaten by the next hunt.
      if ('meal' in migrated && !mealOfSave(migrated)) delete migrated.meal;
      if ('trap' in migrated && !trapOfSave(migrated)) delete migrated.trap;
      if ('flash' in migrated && !flashOfSave(migrated)) delete migrated.flash;
      if ('oil' in migrated && !oilOfSave(migrated)) delete migrated.oil;
      if ('bomb' in migrated && !bombOfSave(migrated)) delete migrated.bomb;
      if ('chm' in migrated && (!migrated.chm || !Array.isArray(migrated.chm.own) || typeof migrated.chm.on !== 'string')) delete migrated.chm;
      if ('tro' in migrated && (!migrated.tro || !Array.isArray(migrated.tro.own) || typeof migrated.tro.on !== 'string')) delete migrated.tro;
      if ('bty' in migrated && (!migrated.bty || typeof migrated.bty.d !== 'string' || !Number.isInteger(migrated.bty.m))) delete migrated.bty;
      localStorage.setItem(SAVE_KEY, JSON.stringify(migrated));
      return migrated;
    }
  } catch (_) { /* fall through */ }
  return migrateForge(fresh(), Object.keys(WTYPES));
}
// Quests stay open once opened, so a monster added mid-story never locks a save out.
function recordOpen(sv) { const top = topWeaponRank(sv); for (const q of QUESTS) if (!sv.open.includes(q.id) && questOpen(q, sv.clears, sv.open, top)) sv.open.push(q.id); }
const save = load();
let cloud = null, pendingAdopt = null;
const persist = () => { recordOpen(save); try { localStorage.setItem(SAVE_KEY, JSON.stringify(save)); } catch (_) { /* ignore */ } cloud?.queue(); };
const fmtT = (s) => Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0');

let settings = loadSettings(), huntView = viewOf(settings); setVolume(settings.volume); setSfxOn(settings.sfxOn); setMusic(settings.musicOn, settings.music); setMuted(settings.muted);
const LOWFX = /[?&]lowfx=1/.test(location.search);

const canvas = $('cv'), stage = $('stage');
const coarse = matchMedia('(pointer:coarse)').matches;
const renderer = new THREE.WebGLRenderer({ canvas, antialias: !coarse, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, LOWFX ? 1 : coarse ? 1.5 : 2));
renderer.shadowMap.enabled = !coarse && !/[?&]lowfx=1/.test(location.search); renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const input = new Input(canvas, $('touch'));

let coop = null, practice = null, loadGeneration = 0;
let petGreeting = 0;
let hunt = null, sel = QUESTS[0].id, tab = 'quest', preview = null;
// Hub tabs (2026-12-15): pets and the material bag moved out of the forge into their own tabs.
const HUB_TABS = [['quest', 'Quest'], ['prep', 'Prep'], ['forge', 'Forge'], ['pet', 'Pet'], ['bag', 'Bag']];
const DEBUG = new URLSearchParams(location.search).get('debug') === '1';
const unlocked = (q) => DEBUG || (q.elite ? eliteOpen(q, save.clears) : questOpen(q, save.clears, save.open, topWeaponRank(save)));
// Why a locked card is locked: what to beat, or the weapon rank that opens it.
function lockHint(q) {
  if (q.elite) return [
    !eliteUnlocked(save.clears) && q.base !== ELITE_OPEN && t('lock_beat').replace('{m}', t('mon_' + questById(ELITE_OPEN).mon)),
    !(save.clears[q.base]?.n > 0) && t('lock_elite'),
  ].filter(Boolean).join(' · ');
  const g = questGate(q), rank = t('lock_rank').replace('{n}', g.rank);
  return g.quest ? t('lock_beat').replace('{m}', t('mon_' + g.quest.mon)) + ' ' + rank : rank;
}
const ALLQ = [...QUESTS, ...ELITE_QUESTS];
let boardMode = 'recent', dailySlot = -1;
const storyView = mode => storyRows(mode, QUESTS.filter(unlocked), save.clears, questStars);
sel = storyView('recent')[0].id;

// ---------- preview scene (hub backdrop) ----------
function makePreview() {
  const q = questById(sel), d = MONSTERS[q.mon], B = BIOMES[d.biome];
  if (preview) { preview.amb?.dispose(); disposeHunterActors(preview.scene); preview.G.dispose?.(); preview.scene.traverse((o) => {o.geometry?.dispose();for(const m of Array.isArray(o.material)?o.material:[o.material])m?.dispose();}); }
  const scene = new THREE.Scene(); scene.background = new THREE.Color(B.sky).multiplyScalar(.55); scene.fog = new THREE.Fog(scene.background, 20, 60);
  scene.add(new THREE.HemisphereLight(B.amb[0], B.amb[1], 1.1));
  const sun = new THREE.DirectionalLight(B.sun, 2.2); sun.position.set(8, 14, 10); scene.add(sun);
  const rim = new THREE.DirectionalLight(0x88aaff, .9); rim.position.set(-10, 6, -10); scene.add(rim);
  const disc = new THREE.Mesh(new THREE.CylinderGeometry(9, 10, .6, 28), new THREE.MeshStandardMaterial({ color: B.g[0], flatShading: true, roughness: 1 })); disc.position.y = -.3; scene.add(disc);
  const G = buildMonster(q.mon); scene.add(G.root);
  const H = buildHunter(save.weapon, weaponLook(save, save.weapon), save.armor, wornDye(save, medals()), wornTrophy(save)); H.root.position.set(4.6, 0, 4.2); H.root.rotation.y = -2.2; H.armR.rotation.x = -.5; scene.add(H.root);
  const amb = buildAmbience(scene, d.biome, B);
  const cam = new THREE.PerspectiveCamera(42, 1, .2, 200);
  preview = { scene, cam, G, H, d, amb, t: 0 }; resize();
}
function framePreview(dt) {
  const p = preview; p.t += dt; const f = previewFocus(), wide = f.wide;
  // Title framing (k=0): wider, lower, centred. Hub framing (k=1): beside the panels. Pointer parallax on top.
  const k = shell ? shell.k : 1, ease = k * k * (3 - 2 * k), px = shell ? shell.px : 0, py = shell ? shell.py : 0;
  const a = p.t * (.1 + .12 * ease) + .9 + px * .12, r = ((wide ? 15 : 21) * f.zoom * (1.32 - .32 * ease)) * p.d.scale, look = (wide ? 2.2 : 3.4) * ease + 2.8 * (1 - ease);
  p.cam.position.set(Math.sin(a) * r, 5.2 - 1.6 * (1 - ease) - py * .7, Math.cos(a) * r); p.cam.lookAt(0, look, 0);
  const ox = Math.round(f.x * ease), oy = Math.round(f.y * ease);
  if (ox || oy) p.cam.setViewOffset(f.w, f.h, ox, oy, f.w, f.h); else p.cam.clearViewOffset();
  p.amb?.update(dt);
  if (p.G.status) {p.G.motion?.sync({state:'idle',t:p.t},dt);}
  else if (p.G.warrok !== undefined) {
    if (p.G.warrok) p.G.warrok.sync({ state: 'idle', t: p.t, dur: 0, enr: false, moving: 0, atk: null, ak: null }, dt, false);
  } else {
    p.G.tail.forEach((s, i) => { s.rotation.y = Math.sin(p.t * 1.5 + i * .6) * .14; });
    p.G.head.rotation.x = Math.sin(p.t * .9) * .1; p.G.body.position.y = p.d.dims.h + Math.sin(p.t * 1.6) * .04; p.G.jaw.rotation.x = .1 + Math.max(0, Math.sin(p.t * .5)) * .25;
  }
  const pose={ weapon:save.weapon,state:'idle',t:p.t,x:4.6,z:4.2,yaw:-2.2,spin:0,inv:0,moving:0 };
  if (save.weapon === 'hm') syncHunterHammer(pose, p.H, dt, p.t); else if (save.weapon === 'ln') syncHunterLance(pose, p.H, dt, p.t); else if (save.weapon === 'gs') syncHunterGS(pose, p.H, dt, p.t); else if (save.weapon === 'bow') syncHunterBow(pose, p.H, dt, p.t); else if (save.weapon === 'db' || save.weapon === 'kt') syncHunterDb(pose, p.H, dt, p.t);
  renderer.render(p.scene, p.cam);
}

// The hub panels cover part of the canvas: centre the monster in the open area between them.
// Same breakpoint as the wide layout in index.html.
const wideHub = matchMedia('(min-width:761px) and (min-aspect-ratio:23/20)');
let focus = null;
function previewFocus() {
  const w = stage.clientWidth, h = stage.clientHeight;
  if (focus && focus.w === w && focus.h === h) return focus;
  const wide = wideHub.matches, box = (id) => $(id)?.getBoundingClientRect?.(), st = stage.getBoundingClientRect?.() || { left: 0, top: 0 };
  let x = 0, y = 0, zoom = 1;
  const top = box('top'), side = box('side'), panel = box('hunt');
  if (!$('hub').hidden && top && side && panel) {
    if (wide) { const cx = (side.right + panel.left) / 2 - st.left; x = w / 2 - cx; }
    else { const free = Math.min(side.top, panel.top) - top.bottom, cy = top.bottom + free * .42 - st.top; y = Math.max(0, h / 2 - cy); zoom = Math.min(1.3, Math.max(1, Math.sqrt(h / Math.max(160, free)) * .78)); }
  }
  focus = { w, h, x: Math.round(x), y: Math.round(y), zoom, wide };
  return focus;
}
const ICON = {
  gs: '<svg viewBox="0 0 24 24"><path d="M5 19 16.5 7.5l1-4 2.9-1.4-1.4 2.9-4 1L3.5 17.5"/><path d="m3 15 6 6M5.5 18.5 3 21"/></svg>',
  db: '<svg viewBox="0 0 24 24"><path d="M4 4l11 11M20 4 9 15"/><path d="m13 17 4 4M11 17l-4 4M15 13l2 2M9 13l-2 2"/></svg>',
  bow: '<svg viewBox="0 0 24 24"><path d="M6 3c9 2 13 9 13 18"/><path d="M6 3l13 18"/><path d="M3 21 15 9M15 9l-3.5.5M15 9l-.5 3.5"/></svg>',
  hm: '<svg viewBox="0 0 24 24"><path d="M14.5 9.5 4 20"/><path d="m11 4.5 8.5 8.5 2-2L13 2.5z"/><path d="M15.2 8.8l-2 2"/></svg>',
  kt: '<svg viewBox="0 0 24 24"><path d="M3 21l5-5M5 13l6 6M8 15Q19 7 21 2q0 7-11 15"/></svg>',
  ln: '<svg viewBox="0 0 24 24"><path d="M21 3 9 15"/><path d="M21 3l-5.5 1.5L19.5 8.5z"/><path d="M7 11a6 6 0 0 0 6 6l-4 4-6-6z"/></svg>',
  armor: '<svg viewBox="0 0 24 24"><path d="M12 3 4.5 6v5.5c0 4.6 3.1 8 7.5 9.5 4.4-1.5 7.5-4.9 7.5-9.5V6z"/><path d="M12 7v10M8.5 10.5h7"/></svg>',
  pet: '<svg viewBox="0 0 24 24"><circle cx="12" cy="15.5" r="4.2"/><circle cx="5.5" cy="10" r="2"/><circle cx="9.5" cy="5.5" r="2"/><circle cx="14.5" cy="5.5" r="2"/><circle cx="18.5" cy="10" r="2"/></svg>',
};
let moreOpen = false;

// ---------- hub ----------
const need = (cost) => Object.entries(cost).map(([k, n]) => ({ k, n, have: save.mats[k] || 0 }));
const canPay = (u, kind) => save.shards >= u.shards && need(u[kind]).every((x) => x.have >= x.n);
// ---------- weapon tree (2026-12-13) ----------
const EL_ICON = { none: '⚙️', raw: '⚔️', poison: '☠️', ice: '❄️', thunder: '⚡', fire: '🔥', crystal: '💎' };
const rankN = (n) => t('rank_n').replace('{n}', n);
const elName = (e) => t('el_' + e);
const weaknessLabels = mon => monsterElems(mon).weak.map(e => EL_ICON[e] + ' ' + elName(e));
const nodeName = (id, k) => { const n = FORGE[id]; return n ? (n.src ? t('m_' + n.src) : t('t_iron')) + ' ' + t('w_' + k) + plusTag(save.wp?.[k]?.[id] | 0) : ''; };
const payable = (n) => save.shards >= n.shards && coverCores(n.mats, save.mats).ok;
// Cost chips (weapon, plus, resistance): green = in the bag, amber = other crystals fill in, red = short.
function costChips(cost, extra = '') {
  const c = coverCores(cost.mats, save.mats);
  return extra + need(cost.mats).map((x) => { const st = x.have >= x.n ? 'ok' : isCore(x.k) && !c.miss[x.k] ? 'swp' : 'no';
    return `<span class="${st}"${srcAt(x.k, st !== 'no')}>${matName(x.k)}: ${x.have}/${x.n}</span>`; }).join('')
    + `<span class="${save.shards >= cost.shards ? 'ok' : 'no'}">${cost.shards.toLocaleString()} ${t('currency')}</span>`;
}
// Which crystals would stand in, said before the button spends them.
function swapLine(cost) {
  const c = coverCores(cost.mats, save.mats), l = Object.entries(c.swaps);
  if (!l.length) return Object.keys(cost.mats).some((k) => c.miss[k] && isCore(k)) ? `<small class="pnote">${t('core_hint')}</small>` : '';
  return `<small class="pnote swp">${t('core_swap').replace('{n}', c.filled).replace('{m}', l.map(([k, n]) => `${matName(k)} ${n}`).join(', '))}</small>`;
}
const topRank = (k) => Math.max(...save.wo[k].map((id) => FORGE[id].rank));
// Monsters, in story order, an element bites (weak > 1).
function strongVs(e) { const seen = new Set(); return QUESTS.map((q) => q.mon).filter((m) => (ELEM_WEAK[m]?.[e] || 0) > 1 && !seen.has(m) && seen.add(m)); }
function shortOf(n) {
  const l = Object.entries(coverCores(n.mats, save.mats).miss).map(([k, c]) => `${matName(k)} ${c}`);
  if (save.shards < n.shards) l.push(`${t('currency')} ${(n.shards - save.shards).toLocaleString()}`);
  return l;
}
// Trade offer under a cost the hunter can't pay yet: buy the missing materials, then forge.
function tradeOffer(mats, shards, attr, key = 'tr_btn') {
  if (shards == null) return '';
  if (Object.keys(mats).some(isCore)) return '';
  const q = tradeQuote(mats, save.mats, save.clears, key==='tr_btn'?'weapon':'armor'); if (!q.items.length && !q.locked.length) return '';
  if (q.hunt) return `<div class="trd lk">${t('tr_hunt')}</div>`;
  if (!q.ok) return `<div class="trd lk">${t('tr_lock').replace('{m}', q.locked.map(matName).join(', '))}</div>`;
  const all = q.total + shards, can = save.shards >= all;
  return `<div class="trd"><button ${attr} ${can ? '' : 'disabled'} title="${q.items.map((x) => `${matName(x.k)} ×${x.n}: ${x.price}`).join(' · ')}">${t(key).replace('{n}', q.total.toLocaleString())}</button>`
    + `<small>${q.items.map((x) => `${matName(x.k)} ${x.n}`).join(', ')}${can ? '' : ' · ' + t('tr_short').replace('{n}', (all - save.shards).toLocaleString())}</small></div>`;
}
let forgeKind = null, forgeSel = null, forgePage = 'weapon', accessoryPage = 0, petRole = null;
const forgePages = ['weapon','armor','charm','trophy','dye'];
function forgeTabs() {
  return '<div class="benchTabs">' + forgePages.map(key =>
    `<button data-bench="${key}" aria-pressed="${forgePage === key}">${t('bench_'+key)}</button>`
  ).join('') + '</div>';
}
// Keep both independent slots in the same workshop. Page controls stay above the cards.
function accessories(items, current, own, open, make, card, hint) {
  const priority = item => item.id === current ? 0 : own.includes(item.id) ? 1 : make(save,item) ? 2 : open(item,save.clears) ? 3 : 4;
  const sorted = [...items].sort((a,b)=>priority(a)-priority(b));
  const pages = Math.ceil(items.length / 2);
  accessoryPage = Math.max(0,Math.min(pages-1,accessoryPage));
  const jump = `<select data-access-page aria-label="${t('bench_'+forgePage)}">${Array.from({length:pages},(_,i)=>{
    const ids = sorted.slice(i*2,i*2+2).map(a=>t((forgePage==='charm'?'chm_':'tro_')+a.id));
    return `<option value="${i}" ${i===accessoryPage?'selected':''}>${i+1}/${pages} · ${ids.join(' / ')}</option>`;
  }).join('')}</select>`;
  return `<div class="slotHint">${hint}</div><div class="slotNav"><button data-page="-1" aria-label="‹" ${!accessoryPage?'disabled':''}>‹</button>${jump}<button data-page="1" aria-label="›" ${accessoryPage>=pages-1?'disabled':''}>›</button></div><div class="trs">${sorted.slice(accessoryPage*2,accessoryPage*2+2).map(card).join('')}</div>`;
}
let recipePick = null; // { id, p }: the monster whose parts a first-time rank is priced with
const costOf = (k, id) => forgeCost(save, k, id, recipePick?.id === id ? recipePick.p : null);
// Ranks several monsters share: pick whose parts to pay with.
const recipeTabs = (id, c) => c?.alts.length > 1 ? '<div class="recipes">' + c.alts.map((p) =>
  `<button data-recipe="${p}" data-id="${id}" aria-pressed="${p === c.alt}">${t('m_' + p)}</button>`).join('') + '</div>' : '';
function forgeTree(k) {
  const own = save.wo[k], eq = save.we[k], sel = FORGE[forgeSel] ? forgeSel : eq;
  const head = `<div class="tr-r tr-h"><span class="rk"></span>${ELEMS.map((e) => `<span class="nd e-${e}" title="${elName(e)}">${EL_ICON[e]}<i>${elName(e)}</i></span>`).join('')}</div>`;
  let rows = '';
  for (let r = 1; r <= ATK.length; r++) {
    rows += `<div class="tr-r"><span class="rk">${r}</span>` + ELEMS.map((e) => {
      const id = r === 1 && e === 'raw' ? 'iron1' : e + r, n = FORGE[id];
      if (!n) return '<span class="nd none"></span>';
      const c = costOf(k, id), st = own.includes(id) ? 'own' : c ? (payable(c) ? 'can' : 'next') : 'lock';
      const cn = FORGE[e === 'raw' && r === 2 ? 'iron1' : e + (r - 1)] ? ' cn' : '';
      return `<button class="nd e-${n.elem} ${st} g${elemGrade(r)}${id === eq ? ' eq' : ''}${id === sel ? ' sel' : ''}${cn}" data-node="${id}" title="${nodeName(id, k)} · ${rankN(r)}">${EL_ICON[n.elem]}</button>`;
    }).join('') + '</div>';
  }
  return `<div class="tree">${head}${rows}</div>` + nodeDetail(k, sel) + `<p class="fhint">${t('f_tree_hint')}</p>`;
}
// Element effect of a node and its grade; top grade names its sky strike.
function fxLine(n, plus = 0) {
  if (!ELEM_EFFECT[n.elem]) return '';
  // Everyday effect by grade; the big one (meteor, bolt, ...) is a chance per proc.
  const g = plusGrade(n.rank, plus), x = plusStrikes(plus), p = Math.round(bigChance(n.rank, plus) * 100);
  return `<br><span class="fxl g${g}">${t('fx')} · ${t('g_' + g)}: ${t('fx_' + n.elem)}</span><br><small class="fx3">${t('fx_big').replace('{p}', p)}: ${t('fx3_' + n.elem)}${x > 1 ? ' · ' + t('plus_strikes').replace('{n}', x) : ''}</small>`;
}
// Before forging: the plus the new weapon would carry over from the rank below.
function carryLine(k, id) {
  const r = FORGE[id]?.rank, cost = costOf(k, id); if (!cost) return '';
  if (cost.from) return `<p class="pcarry">${t('f_jump').replace('{a}', cost.from).replace('{b}', r)}</p>`;
  const c = carryPlus(save, k, id), cap = plusCap(r);
  return `<p class="pcarry">${c ? t('plus_carry').replace('{n}', c) : t('plus_carry_none')} · ${t('plus_capline').replace('{n}', cap)}</p>`;
}
const partsOf = (mats) => Object.fromEntries(Object.entries(mats).filter(([m]) => !isCore(m)));
// The newest five and a count: the full list pushed the cost off a phone's screen.
const shortList = (l, max = 5) => l.slice(-max).reverse().join(', ') + (l.length > max ? ` +${l.length - max}` : '');
function nodeDetail(k, id) {
  const n = FORGE[id], c = costOf(k, id), own = save.wo[k], owned = own.includes(id), eq = save.we[k] === id;
  const vs = n.elem === 'none' ? t('f_iron') : n.elem === 'raw' ? t('f_raw_all').replace('{n}',Math.round((elemMult('', 'raw', n.rank)-1)*100)) : shortList(strongVs(n.elem).map((m) => t('mon_' + m))) || t('none');
  // Not forgeable yet: still say what this rank will want.
  const want = c || { shards: n.shards, mats: { [coreKey(n.elem, forgeGrade(n.rank))]: stepCores(n.rank, true), ...n.mats } }, cost = owned ? '' : costChips(want);
  const act = eq ? `<span class="mx">${t('equipped')}</span>` : owned ? `<button class="up" data-equip="${id}">${t('equip')}</button>`
    : c ? `<button class="up" data-forge="${id}" ${payable(c) ? '' : 'disabled'}>${t('f_forge')}</button>` : `<span class="mx lk">${t('f_need_prev').replace('{n}', n.rank - 1)}</span>`;
  const trade = c?.first && !payable(c) ? tradeOffer(partsOf(c.mats), c.shards, `data-tradenode="${id}"`) : '';
  return `<div class="fr nd-d"><div class="fh"><b>${EL_ICON[n.elem]} ${nodeName(id, k)}</b><span class="tier">${rankN(n.rank)} · ${elName(n.elem)}</span></div>
    <div class="fs">${t('atk')} ${plusAtk(n.rank, owned ? plusOf(k, id) : carryPlus(save, k, id))}${eq ? '' : ` (${t('f_now')} ${plusAtk(save.w[k], weaponPlus(save, k))})`}<br>${t('f_strong')}: ${vs}${fxLine(n, plusOf(k, id))}</div>${recipeTabs(id, c)}${owned ? '' : carryLine(k, id)}${c && !c.first && !c.from ? `<p class="pcarry">${t('f_again')}</p>` : ''}<div class="fc">${cost}</div>${c ? swapLine(c) : ''}${trade}${act}</div>`
    + (owned ? plusPanel(k, id) : '');
}
function nextWeapon(k) {
  const own = save.wo[k], top = topRank(k), name = t('w_' + k);
  if (top >= ATK.length) return FORGE[save.we[k]].rank === ATK.length ? plusNext(k, save.we[k], name) : { name, ready: false, text: t('r_maxed') };
  const opts = nodesAt(top + 1).map((n) => ({ id: n.id, elem: n.elem, ...costOf(k, n.id) })).filter((n) => n.mats), ready = opts.filter(payable);
  if (ready.length) return { name, ready: true, text: t('r_ready') + ' → ' + ready.map((n) => EL_ICON[n.elem] + ' ' + nodeName(n.id, k)).join(', ') };
  const gap = (n) => Object.values(coverCores(n.mats, save.mats).miss).reduce((a, x) => a + x, 0) + Math.max(0, n.shards - save.shards) / 1000;
  const best = opts.sort((a, b) => gap(a) - gap(b))[0], miss = Object.keys(coverCores(best.mats, save.mats).miss);
  const tq = miss.some(isCore) ? { ok: false } : tradeQuote(partsOf(best.mats), save.mats, save.clears, 'weapon');
  if (tq.ok && save.shards >= tq.total + best.shards) return { name, ready: true, text: `${EL_ICON[best.elem]} ${nodeName(best.id, k)}: ${t('tr_ready').replace('{n}', tq.total.toLocaleString())}` };
  return { name, ready: false, text: `${EL_ICON[best.elem]} ${nodeName(best.id, k)}: ${shortOf(best).join(', ')} ${t('r_short')}` };
}
// Pre-hunt brief: difficulty, weak/breakable parts, main attacks, drops and recommended gear.
function attackName(d, key) {
  if(d===MONSTERS.bramble && key==='bite')return t('a_tuskDig');
  if(d===MONSTERS.bramble && key==='sweep')return t('a_hindKick');
  if (d.atkLabel?.[key]) return t('a_' + d.atkLabel[key]);
  if (key === 'bite' && d.biped) return t('a_swipe');
  if (key === 'spit') return t('a_spit_' + (d.proj || 'fire'));
  return t('a_' + key);
}
// Hunt challenges: three goals per quest (slay, signature break, no faint).
const MEDAL = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 2h10l-2.4 6.2A7 7 0 1 1 9.4 8.2z" opacity=".45"/><circle cx="12" cy="15" r="5.2"/><path d="m12 11.6 1 2.1 2.3.3-1.7 1.6.4 2.3-2-1.1-2 1.1.4-2.3-1.7-1.6 2.3-.3z" fill="#2a1f12"/></svg>';
const goalName = (q, g) => g.id === 'break' ? t('g_break').replace('{p}', partName(q.mon, g.part)) : t('g_' + g.id);
const bits = (n) => { let c = 0; for (; n; n &= n - 1) c++; return c; };
function goalPips(q) {
  const def = MONSTERS[q.mon], all = goalsMask(q, def), have = earned(save.clears[q.id]) & all;
  if (have === all) return `<span class="qmd full" title="${t('medal')}">${MEDAL}</span>`;
  return `<span class="qmd" title="${t('goals')}">${questGoals(q, def).map((g) => `<i class="${have & g.bit ? 'on' : ''}"></i>`).join('')}</span>`;
}
function chapterMedals(ch, list = QUESTS) {
  let have = 0, all = 0;
  for (const q of list) if (q.ch === ch) { const m = goalsMask(q, MONSTERS[q.mon]); all += bits(m); have += bits(earned(save.clears[q.id]) & m); }
  return `<span class="chm">${MEDAL}${have}/${all}</span>`;
}
function heroGoals(q) {
  const have = earned(save.clears[q.id]), bonus = Math.round(q.shards * .5);
  return questGoals(q, MONSTERS[q.mon]).map((g) => `<span class="hg ${have & g.bit ? 'on' : ''}"><i></i>${goalName(q, g)}${g.bit > 1 && !(have & g.bit) ? `<em>+${bonus}</em>` : ''}</span>`).join('') + streakTag() + masteryTag();
}
// Win streak (streak.js): how many clean wins in a row, and what the next one adds.
// The current weapon's mastery on the hub's goal line (mastery.js).
function masteryTag() {
  if (typeof masteryLevel !== 'function') return '';
  const L = masteryLevel(masteryWins(save, save.weapon));
  return `<span class="hg ${L.lv ? 'on' : ''} mst">⚔ ${t('mst_row').replace('{w}', t('w_' + save.weapon))} ${t('mst_lv').replace('{n}', L.lv)}<em>${L.need ? t('mst_need').replace('{n}', L.need) : t('mst_max')}</em></span>`;
}
function streakTag() {
  const n = typeof streakOf === 'function' ? streakOf(save) : 0; if (!n) return '';
  return `<span class="hg on strk">🔥 ${t('strk_now').replace('{n}', n)}<em>${t('strk_next').replace('{p}', Math.round(streakShare(n + 1) * 100))}</em></span>`;
}
// Daily bounties: three story hunts a day, each with a twist, for a bonus.
function bounties(day) {
  const prev = save.bty;
  const list = bountyBoard(save, day, QUESTS.filter((q) => questOpen(q, save.clears, save.open, topWeaponRank(save))));
  if (prev !== save.bty) persist();
  return list;
}
const fmtMin = (s) => Math.round(s / 60);
const btyName = (b) => b.kind === 'fast' ? t('bty_fast').replace('{n}', fmtMin(BOUNTY.fast)) : b.kind === 'topple' ? t('bty_topple').replace('{n}', BOUNTY.topples)
  : b.kind === 'weapon' ? t('bty_weapon').replace('{w}', t('w_' + b.w)) : t('bty_parts').replace('{n}', BOUNTY.parts);
const btyPay = (b) => `+${b.shards} ${t('currency')} · ${matName(b.mat.k)} ×${b.mat.n}`;
function bountyCards(list, m) {
  return list.map((b) => { const done = m >> b.i & 1;
    return `<button data-slot="${b.i}" class="q bq ${b.i === dailySlot ? 'sel' : ''} ${done ? 'done' : ''} b-${MONSTERS[b.q.mon].biome}" data-q="${b.q.id}"><span class="qr"><i>📜</i><span class="qch">${done ? '✓ ' + t('bty_done') : t('bty')}</span></span>`
      + `<span class="qn">${t('mon_' + b.q.mon)}</span><span class="qb">${btyName(b)}</span><span class="qm">${done ? t('bty_done') : btyPay(b)}</span></button>`; }).join('');
}
function heroBounties(q) {
  const day = dayKey(), list = bounties(day), m = paidMask(save, day);
  return list.filter((b) => b.q.id === q.id).map((b) => `<span class="hg bty ${m >> b.i & 1 ? 'on' : ''}"><i></i>📜 ${btyName(b)}${m >> b.i & 1 ? '' : `<em>+${b.shards}</em>`}</span>`).join('');
}
// Scarf dye: four colours are free, the rest open with hunt medals.
const medals = () => medalCount(save.clears, QUESTS, MONSTERS);
const hex = (c) => '#' + c.toString(16).padStart(6, '0');
// Hunt trophies (2026-12-16): head pieces made once from a beaten monster's parts.
function trophyRow() {
  const own = ownedTrophies(save), cur = wornTrophy(save);
  const card = (tr) => {
    const have = own.includes(tr.id), open = trophyOpen(tr, save.clears), ok = canMakeTrophy(save, tr);
    const cost = Object.entries(tr.mats).map(([k, n]) => `<span class="${(save.mats[k] || 0) >= n ? 'ok' : 'no'}"${srcAt(k, (save.mats[k] || 0) >= n)}>${matName(k)} ${save.mats[k] || 0}/${n}</span>`).join('') + `<span class="${save.shards >= tr.shards ? 'ok' : 'no'}">${t('currency')} ${tr.shards.toLocaleString()}</span>`;
    return `<div class="trc ${cur === tr.id ? 'on' : ''} ${have ? 'own' : ''}"><button class="tryBtn" data-try="${tr.id}"><i class="tri tri-${tr.id}"></i><b>${t(tr.id==='plume' && save.weapon==='hm'?'plume_hm':'tro_' + tr.id)}</b><span>${t('try_on')} ›</span></button>`
      + (have ? `<button class="tbtn" data-tro="${cur === tr.id ? 'off' : tr.id}">${cur === tr.id ? t('tro_off') : t('tro_wear')}</button>`
        : !open ? `<small>🔒 ${t('tro_lock').replace('{m}', t('mon_' + tr.mon))}</small>`
        : `<small class="trm">${cost}</small><button class="tbtn" data-trom="${tr.id}" ${ok ? '' : 'disabled'}>${t('tro_make')}</button>`) + '</div>';
  };
  return `<div class="dye tro"><h5>${t('tro')}<em>${cur ? t(cur==='plume' && save.weapon==='hm'?'plume_hm':'tro_' + cur) : t('tro_none')}</em></h5>`
    + accessories(TROPHIES, cur, own, trophyOpen, canMakeTrophy, card, t('slot_look')) + '</div>';
}
function dyeRow() {
  const have = medals(), cur = wornDye(save, have), lance = save.weapon === 'ln';
  const weave = !save.moonSilk && save.clears.q24?.n ? `<div class="fc">${need(MOON_COST).map(x=>`<span class="${x.have>=x.n?'ok':'no'}"${srcAt(x.k, x.have>=x.n)}>${matName(x.k)} ${x.have}/${x.n}</span>`).join('')}</div><button class="up" data-weave="moon" ${canWeave(save)?'':'disabled'}>${t('weave_moon')}</button>` : '';
  const sw = (save.moonSilk ? [...DYES,ECLIPSE] : DYES).map((d) => { const open = d === ECLIPSE || dyeOpen(d, have);
    return `<button class="dyb ${cur === d.id ? 'on' : ''} ${d.aurora ? 'aur' : ''}" data-dye="${d.id}" ${open ? '' : 'disabled'} style="--c:${hex(d.col)}" title="${t('dye_' + d.id)}${open ? '' : ' · ' + t('dye_need').replace('{n}', d.need)}">${open ? '' : `<small>${d.need}</small>`}</button>`; }).join('')
    + `<button class="dyb none ${cur === NO_SCARF ? 'on' : ''}" data-dye="${NO_SCARF}" title="${t('dye_none')}">∅</button>`;
  const next = DYES.find((d) => d.need > have);
  return `<div class="dye"><h5>${t('dye')}<em>${cur === NO_SCARF ? t('dye_none') : t('dye_' + cur)}</em></h5><div class="dys">${sw}</div>${weave}`
    + `<p>${MEDAL}<span>${have}</span>${next ? ' · ' + t('dye_next').replace('{n}', next.need).replace('{c}', t('dye_' + next.id)) : ''}${lance ? '<br>' + t('dye_lance') : ''}</p></div>`;
}
// Elite hunts (2026-12-14): after the story's last quest, every cleared monster can be hunted
// again at endgame strength; only these pay enhancement stones.
function eliteList() {
  if (!eliteUnlocked(save.clears) && !DEBUG) return `<div class="chh">${t('ch6')}</div><div class="elk">🔒 ${t('elite_lock')}</div>`;
  return `<div class="chh">${t('ch6')}${chapterMedals(6, ELITE_QUESTS)}</div>` + ELITE_QUESTS.map((q) => {
    const open = unlocked(q), c = save.clears[q.id];
    return `<button class="q elite ${q.id === sel ? 'sel' : ''} ${open ? '' : 'lock'} b-${MONSTERS[q.mon].biome}" data-q="${q.id}" ${open ? '' : 'disabled'}>
      <span class="qr"><i>${'★'.repeat(5)}</i><span class="qch">${t('elite_tag')}</span></span>
      <span class="qn">${open ? '' : '🔒 '}${t('elite_pre')}${t('mon_' + q.mon)}</span>
      ${open ? `<span class="qm">✦ ${t('n_' + STONE)} · ${q.shards} ${t('currency')}${c ? ' · ' + t('best') + ' ' + fmtT(c.best) : ''}</span>` : `<span class="qlk">${lockHint(q)}</span>`}${open ? goalPips(q) : ''}</button>`;
  }).join('');
}
// ---------- plus upgrades (2026-12-14) ----------
// kind: a weapon type with a rank-15 node id, or 'armor' at the top armor tier.
const plusKey = (kind, id) => kind === 'armor' ? 'armor' : kind + ':' + id;
const plusOf = (kind, id) => { const v = kind === 'armor' ? save.ap : save.wp?.[kind]?.[id]; return Number.isInteger(v) ? Math.max(0, Math.min(PLUS_MAX, v)) : 0; };
const plusRank = (kind, id) => kind === 'armor' ? save.armor : FORGE[id]?.rank;
function plusCostOf(kind, id, n = plusOf(kind, id)) {
  const r = plusRank(kind, id);
  if (n >= plusCap(r)) return null; // below rank 15 the gear's rank caps the plus
  return plusCost(n, kind === 'armor' ? richElem(save.mats, plusCoreGrade(r)) : FORGE[id].elem, r);
}
const plusPayable = (c) => (save.mats[STONE] || 0) >= c.stones && payable(c);
const plusTag = (n) => n ? ` +${n}` : '';
let plusMsg = null;
function plusStats(kind, id, n) {
  if (kind === 'armor') { const a = ARMOR[save.armor - 1]; return { def: a.def + PLUS.def * n, hp: 100 + a.hp + PLUS.hp * n }; }
  const r = FORGE[id].rank; return { atk: plusAtk(r, n), el: Math.round(PLUS.elem * 100 * n), big: Math.round(bigChance(r, n) * 100) };
}
function plusPanel(kind, id) {
  const n = plusOf(kind, id), c = plusCostOf(kind, id, n), key = plusKey(kind, id), a = plusStats(kind, id, n), b = c ? plusStats(kind, id, n + 1) : null;
  const to = (x, y) => b ? `${x} → <b>${y}</b>` : `<b>${x}</b>`;
  const stat = kind === 'armor' ? `${t('def')} ${to(a.def, b?.def)} · ${t('hp')} ${to(a.hp, b?.hp)}`
    : `${t('atk')} ${to(a.atk, b?.atk)}${ELEM_EFFECT[FORGE[id].elem] ? ` · ${t('plus_elem')} ${to('+' + a.el + '%', '+' + b?.el + '%')}<br>${t('fx_bigp')} ${to(a.big + '%', b?.big + '%')}<br><small class="pnote">${t('plus_fxnote')}</small>` : ''}`;
  const pips = `<span class="pps">${Array.from({ length: PLUS_MAX }, (_, i) => `<i class="${i < n ? 'on' : ''}"></i>`).join('')}</span>`;
  const msg = plusMsg?.key === key ? `<p class="pmsg ${plusMsg.ok ? 'ok' : 'no'}">${plusMsg.ok ? t('plus_ok').replace('{n}', plusMsg.n) : t('plus_fail').replace('{p}', plusMsg.p)}</p>` : '';
  let body;
  if (!c) { const r = plusRank(kind, id), nx = n >= plusCap(r) ? plusCapNext(r) : null;
    body = `<span class="mx">${t('max')}</span>` + (nx ? `<small class="pnote">${t(kind === 'armor' ? 'plus_cap_a' : 'plus_cap').replace('{n}', plusCap(r)).replace('{r}', nx).replace('{m}', plusCap(nx))}</small>` : ''); }
  else {
    const st = save.mats[STONE] || 0, fails = save.pf?.[key] | 0, ch = Math.round(plusChance(n, fails) * 100);
    const cost = costChips(c, c.stones ? `<span class="${st >= c.stones ? 'ok' : 'no'}"${srcAt(STONE, st >= c.stones)}>✦ ${matName(STONE)}: ${st}/${c.stones}</span>` : '');
    const where = !c.stones || st >= c.stones ? '' : !st && !eliteUnlocked(save.clears) ? `<small class="pwh">${t('plus_where_locked')}</small>` : !st ? `<small class="pwh">${t('plus_where')}</small>` : '';
    body = `<div class="fc">${cost}</div>${swapLine(c)}<small class="pnote">${fails ? t('plus_pity').replace('{n}', fails) : t('plus_safe')}</small>${where}`
      + `<button class="up pl" data-plus="${kind}" data-pid="${id || ''}" ${plusPayable(c) ? '' : 'disabled'}>${t('plus_try').replace('{n}', n + 1)}<small>${t('plus_rate').replace('{p}', ch)}</small></button>`;
  }
  return `<div class="fr plus"><div class="fh"><b>${t('plus_title')} <em>+${n}</em></b>${pips}</div><div class="fs">${stat}</div>${body}${msg}</div>`;
}
// Guidance line (result card): the next plus for gear already at the top.
function plusNext(kind, id, name) {
  const n = plusOf(kind, id), c = plusCostOf(kind, id, n);
  if (!c) return { name, ready: false, text: t('plus_maxed') };
  if (plusPayable(c)) return { name, ready: true, text: t('plus_ready').replace('{n}', n + 1) };
  const short = Object.entries(coverCores(c.mats, save.mats).miss).map(([k, x]) => `${matName(k)} ${x}`);
  const st = save.mats[STONE] || 0; if (st < c.stones) short.unshift(`${matName(STONE)} ${c.stones - st}`);
  if (save.shards < c.shards) short.push(`${t('currency')} ${(c.shards - save.shards).toLocaleString()}`);
  return { name, ready: false, text: `+${n + 1}: ${short.join(', ')} ${t('r_short')}` };
}
// Element resistance (2026-12-25): six small tiles, the picked one opens its price below.
let resSel = null;
function resistPanel() {
  const cur = ELEMS.includes(resSel) ? resSel : monElem(questById(sel)?.mon) || 'raw', cap = resistCap(save.armor), pct = (x) => x ? '−' + resistPct(x) + '%' : '0%';
  const tiles = ELEMS.map((e) => { const n = resistOf(save, e);
    return `<button class="rs e-${e} ${e === cur ? 'on' : ''}" data-res="${e}" aria-pressed="${e === cur}"><b>${EL_ICON[e]} ${elName(e)}</b><span>${pct(n)}</span><i>${Array.from({ length: RESIST.max }, (_, i) => `<u class="${i < n ? 'on' : i < cap ? '' : 'far'}"></u>`).join('')}</i></button>`; }).join('');
  const n = resistOf(save, cur), c = resistCost(save, cur), foes = [...new Set(QUESTS.filter((q) => unlocked(q)).map((q) => q.mon))].filter((m) => monElem(m) === cur).slice(-4).map((m) => t('mon_' + m)).join(', ');
  const body = c ? `<div class="fc">${costChips(c)}</div>${swapLine(c)}<button class="up" data-resup="${cur}" ${payable(c) ? '' : 'disabled'}>${t('res_up').replace('{e}', elName(cur))}</button>`
    : `<span class="mx">${t('max')}</span>${n < RESIST.max ? `<small class="pnote">${t('res_cap').replace('{r}', cap * 3 + 1).replace('{n}', cap)}</small>` : ''}`;
  return `<div class="fr res"><div class="fh"><b>${t('res_title')}</b></div><small class="pnote">${t('res_note')}</small><div class="rsg">${tiles}</div>
    <div class="fs">${EL_ICON[cur]} ${t('res_line').replace('{e}', elName(cur))} ${pct(n)}${c ? ` → <b>${pct(n + 1)}</b>` : ''}${foes ? `<br><small class="pnote">${foes}</small>` : ''}</div>${body}</div>`;
}
// Parts still wanted: armor tiers to come, weapon ranks no weapon has reached, and every
// charm, trophy and the moon scarf not made yet. The rest may go into crystals.
function reservedMats() {
  const out = {};
  for (const u of UPG.slice(save.armor)) if (u) addMats(out, u.a);
  for (let r = reachedRank(save) + 1; r <= ATK.length; r++) for (const n of nodesAt(r).slice(0, 1)) for (const a of n.alts) addMats(out, a.mats);
  for (const c of CHARMS) if (!ownedCharms(save).includes(c.id)) addMats(out, c.mats);
  for (const x of TROPHIES) if (!ownedTrophies(save).includes(x.id)) addMats(out, x.mats);
  if (!save.moonSilk) addMats(out, MOON_COST);
  return out;
}
function salvagePanel() {
  const p = salvagePlan(save.mats, reservedMats()); if (!p.cores) return '';
  return `<div class="slv"><button class="up" data-salvage="1">${t('slv_btn').replace('{n}', p.parts).replace('{m}', p.cores)}</button><small class="pnote">${Object.entries(p.gain).map(([k, n]) => `${matName(k)} +${n}`).join(', ')}</small><small class="pnote">${t('slv_note')}</small></div>`;
}
function questInfo(q) {
  if (!q) return '';
  const d = MONSTERS[q.mon], rec = questRec(q);
  const weak = Object.entries(d.parts).filter(([, v]) => v >= 1.2).sort((a, b) => b[1] - a[1]).map(([k]) => partName(q.mon, k));
  const brk = ['head', 'arms', 'tail'].filter((k) => d.brk[k] != null).map((k) => partName(q.mon, k));
  const keys = d.briefAttacks || Object.keys(d.atks).sort((a,b)=>d.atks[b]-d.atks[a]).slice(0,3);
  const atks = keys.map(k=>attackName(d,k));
  const low = save.w[save.weapon] < rec || save.armor < rec;
  const el = monsterElems(q.mon), myEl = FORGE[save.we[save.weapon]]?.elem, em = elemMult(q.mon, myEl, save.w[save.weapon]);
  const elTag = el.weak.length ? `<span class="tg el"><em>${t('qi_elem')}</em>${weaknessLabels(q.mon).join(', ')}</span>` : '';
  const fit = myEl && myEl !== 'none' && myEl !== 'raw' ? (em > 1 ? `<span class="tg good">${EL_ICON[myEl]} ${t('qi_el_good')}</span>` : em < 1 ? `<span class="tg lo">${EL_ICON[myEl]} ${t('qi_el_bad')}</span>` : '') : '';
  const drops = forgeDrops(q, lootTable).map((x) => `<span class="mt">${matName(x.k)}${x.n ? ' ×' + x.n : ''}${x.cond ? `<small>${t(x.cond)}</small>` : ''}</span>`).join('');
  return `<details class="qmore" ${moreOpen ? 'open' : ''}><summary><span class="qtags"><span class="tg wk"><em>${t('qi_weak')}</em><b>${weak.join(', ') || t('none')}</b></span><span class="tg"><em>${t('qi_break')}</em>${brk.join(', ') || t('none')}</span>${elTag}${fit}${d.brk.legs != null ? `<span class="tg"><em>${t('qi_down')}</em>${t('part_legs')}</span>` : ''}${low ? `<span class="tg lo">${t('qi_rec_low')}</span>` : ''}<span class="tg more">${t('more_info')}</span></span></summary>
    <div class="row2"><em>${t('qi_atks')}</em><span>${atks.join(', ')}</span></div>
    ${el.resist.length ? `<div class="row2"><em>${t('qi_resist')}</em><span>${el.resist.map((e) => EL_ICON[e] + ' ' + elName(e)).join(', ')}</span></div>` : ''}
    ${monElem(q.mon) ? `<div class="row2"><em>${t('qi_atk_el')}</em><span>${EL_ICON[monElem(q.mon)]} ${elName(monElem(q.mon))}${resistOf(save, monElem(q.mon)) ? ' · ' + t('qi_res').replace('{p}', resistPct(resistOf(save, monElem(q.mon)))) : ''}</span></div>` : ''}
    <div class="row2"><em>${t('qi_rec')}</em><span>${rankN(rec)} ${t('qi_rec_up')}</span></div>
    <div class="row2"><em>${t('qi_drops')}</em></div><div class="drops">${drops}</div></details>`;
}
// Result card guidance: what the equipped weapon and the armor still need for their next tier.
function nextUpgrades() {
  return [nextWeapon(save.weapon), ...[['armor', t('armor'), save.armor, 'a']].map(([, name, tier, kind]) => {
    const u = UPG[tier];
    if (!u) return plusOf('armor') < plusCap(tier) ? plusNext('armor', null, name) : { name, ready: false, text: t('plus_maxed') };
    if (canPay(u, kind)) return { name, ready: true, text: t('r_ready') + ' → ' + t(TIERS[tier]) };
    const short = need(u[kind]).filter((x) => x.have < x.n).map((x) => `${matName(x.k)} ${x.n - x.have}`);
    if (save.shards < u.shards) short.push(`${t('currency')} ${(u.shards - save.shards).toLocaleString()}`);
    return { name, ready: false, text: short.join(', ') + ' ' + t('r_short') };
  })];
}
// ---------- settings ----------
function openSettings() {
  const s = settings, f = $('setForm'), vib = 'vibrate' in navigator;
  $('setTitle').textContent = t('settings'); $('setClose').textContent = t('close'); $('setNote').textContent = '';
  f.innerHTML = `<label>${t('set_sens')}<input type="range" id="sSens" min="0.4" max="2" step="0.1" value="${s.sens}"><output id="sSensV">${s.sens.toFixed(1)}×</output></label>
    <label>${t('set_invert')}<input type="checkbox" id="sInv" ${s.invertY ? 'checked' : ''}></label>
    <label>${t('set_shake')}<select id="sShake">${[[0, 'shake_0'], [.5, 'shake_half'], [1, 'shake_full']].map(([v, k]) => `<option value="${v}" ${s.shake === v ? 'selected' : ''}>${t(k)}</option>`).join('')}</select></label>
    <label>${t('set_sound')}<input type="checkbox" id="sAll" ${s.muted ? '' : 'checked'}></label>
    <label>${t('set_sfx')}<span class="mix"><input type="checkbox" id="sSfxOn" ${s.sfxOn ? 'checked' : ''} aria-label="${t('set_sfx')}"><input type="range" id="sVol" min="0" max="100" step="5" value="${Math.round(s.volume * 100)}" ${s.sfxOn ? '' : 'disabled'}><output id="sVolV">${Math.round(s.volume * 100)}</output></span></label>
    <label>${t('set_music')}<span class="mix"><input type="checkbox" id="sMusOn" ${s.musicOn ? 'checked' : ''} aria-label="${t('set_music')}"><input type="range" id="sMus" min="0" max="100" step="5" value="${Math.round(s.music * 100)}" ${s.musicOn ? '' : 'disabled'}><output id="sMusV">${Math.round(s.music * 100)}</output></span></label>
    <label>${t('set_quality')}<select id="sQ"><option value="auto" ${s.quality !== 'low' ? 'selected' : ''}>${t('q_auto')}</option><option value="low" ${s.quality === 'low' ? 'selected' : ''}>${t('q_low')}</option></select></label>
    <label>${t('set_minimap')}<input type="checkbox" id="sMap" ${s.minimap ? 'checked' : ''}></label>
    ${vib ? `<label>${t('set_vibrate')}<input type="checkbox" id="sVib" ${s.vibrate ? 'checked' : ''}></label>` : ''}
    <div class="cloudrow" id="cloudRow"></div>`;
  renderCloudRow();
  $('settings').hidden = false;
}
function applySettings(next) {
  settings = saveSettings(next); setVolume(settings.volume); setSfxOn(settings.sfxOn); setMusic(settings.musicOn, settings.music); setMuted(settings.muted);
  huntView = viewOf(settings);
}
$('setForm').addEventListener('input', (e) => {
  const id = e.target.id, v = e.target.value;
  if (id === 'sSens') { applySettings({ ...settings, sens: Number(v) }); $('sSensV').textContent = settings.sens.toFixed(1) + '×'; }
  else if (id === 'sVol') { applySettings({ ...settings, volume: Number(v) / 100 }); $('sVolV').textContent = Math.round(settings.volume * 100); }
  else if (id === 'sMus') { applySettings({ ...settings, music: Number(v) / 100 }); $('sMusV').textContent = Math.round(settings.music * 100); }
});
$('setForm').addEventListener('change', (e) => {
  const id = e.target.id;
  if (id === 'sInv') applySettings({ ...settings, invertY: e.target.checked });
  else if (id === 'sShake') applySettings({ ...settings, shake: Number(e.target.value) });
  else if (id === 'sVib') applySettings({ ...settings, vibrate: e.target.checked });
  else if (id === 'sMap') applySettings({ ...settings, minimap: e.target.checked });
  else if (id === 'sAll') { initAudio(); applySettings({ ...settings, muted: !e.target.checked }); sfx('ui'); $('muteBtn').textContent = isMuted() ? '🔇' : '🔊'; }
  else if (id === 'sSfxOn') { initAudio(); applySettings({ ...settings, sfxOn: e.target.checked }); $('sVol').disabled = !settings.sfxOn; sfx('ui'); }
  else if (id === 'sMusOn') { initAudio(); applySettings({ ...settings, musicOn: e.target.checked }); $('sMus').disabled = !settings.musicOn; sfx('ui'); }
  else if (id === 'sVol') sfx('ui');
  else if (id === 'sQ') {
    applySettings({ ...settings, quality: e.target.value });
    const href = qualityHref(location.href, settings.quality);
    if (!href) return;
    if (hunt) { $('setNote').textContent = t('quality_later'); pendingReload = href; return; }
    $('setNote').textContent = t('quality_note'); setTimeout(() => location.replace(href), 350);
  }
});
let pendingReload = null;

// ---------- pets (2026-12-15) ----------
// Skill text with this pet's numbers at its level.
function petSkillText(id, lv, k) {
  const v = { atk_s0: [Math.round(petMv('atk', lv) * 100)], atk_s5: [PETS[k].combo ?? PET.atk.combo.every], atk_s10: [PETS[k].burst ?? PET.atk.burst.every],
    ctl_s0: [ctlPara(lv,k) / (lv >= 10 ? 2 : 1), ctlEvery(lv,k)], ctl_s5: [PET.ctl.topple.dur], ctl_s10: [],
    heal_s0: [Math.round(healAmt(lv,k) * 100), healEvery(lv), (PETS[k].below ?? PET.heal.below)*100], heal_s5: [Math.round(PET.heal.guard.cut * 100)], heal_s10: [Math.round(PET.heal.revive.hp * 100)] }[id] || [];
  return v.reduce((s, x, i) => s.replace('{' + i + '}', x), t('pet_' + id));
}
function petPanel() {
  const role = petRole || PETS[save.pet]?.role || 'atk';
  const tabs = ['atk','heal','ctl'].map(r => `<button data-petrole="${r}" aria-pressed="${r===role}">${t('pet_r_'+r)}${PETS[save.pet]?.role===r?' •':''}</button>`).join('');
  return `<div class="benchTabs">${tabs}</div><div class="pets"><p class="pnote">${t('pet_note')}</p>` + PET_KINDS.filter(k=>PETS[k].role===role).map((k) => {
    const d = PETS[k], open = petUnlocked(k, save.clears), L = petLevel(save.pets?.[k]), on = open && save.pet === k;
    const head = `<div class="ph"><b>${t('pet_' + k)}</b><span class="prole r-${d.role}">${t('pet_r_' + d.role)}</span>${open ? `<span class="plv">Lv ${L.lv}/${PET_MAX}</span>` : ''}</div>`;
    const trait = d.voice ? `<strong class="petTrait">${t('trait_' + k)}</strong>` : '';
    if (!open) return `<div class="pc lock">${head}${trait}<p>${t('pet_lock').replace('{m}', t('mon_' + d.mon))}</p></div>`;
    return `<div class="pc ${on ? 'on' : ''}" style="--c:${hex(d.col)}">${head}${trait}`
      + `<div class="pxp"><i style="width:${L.need ? Math.round(L.xp / L.need * 100) : 100}%"></i></div><small>${L.need ? `${L.xp}/${L.need} XP` : t('max')}</small>`
      + `<ul>${petSkills(k, L.lv).map((s) => `<li class="${s.on ? 'on' : ''}"><em>Lv${s.lv}</em>${petSkillText(s.id, L.lv, k)}</li>`).join('')}</ul>`
      + `<button class="up" data-pet="${on ? 'none' : k}">${t(on ? 'pet_off' : 'pet_on')}</button></div>`;
  }).join('') + '</div>';
}
// Hunt charms (2026-12-16): one equipment slot in the forge, made once from a beaten monster's parts.
function charmPanel() {
  const own = ownedCharms(save), cur = wornCharm(save);
  const card = (c) => {
    const have = own.includes(c.id), open = charmOpen(c, save.clears), ok = canMakeCharm(save, c);
    const cost = Object.entries(c.mats).map(([k, n]) => `<span class="${(save.mats[k] || 0) >= n ? 'ok' : 'no'}"${srcAt(k, (save.mats[k] || 0) >= n)}>${matName(k)} ${save.mats[k] || 0}/${n}</span>`).join('') + `<span class="${save.shards >= c.shards ? 'ok' : 'no'}">${t('currency')} ${c.shards.toLocaleString()}</span>`;
    return `<div class="trc chc ${cur === c.id ? 'on' : ''} ${have ? 'own' : ''}"><i class="chi chi-${c.id}"></i><b>${t('chm_' + c.id)}</b><small class="chd">${t('chd_' + c.id)}</small>`
      + (have ? `<button class="tbtn" data-chm="${cur === c.id ? 'off' : c.id}">${cur === c.id ? t('chm_off') : t('chm_wear')}</button>`
        : !open ? `<small>🔒 ${t('chm_lock').replace('{m}', t('mon_' + c.mon))}</small>`
        : `<small class="trm">${cost}</small><button class="tbtn" data-chmm="${c.id}" ${ok ? '' : 'disabled'}>${t('chm_make')}</button>`) + '</div>';
  };
  return `<div class="dye tro chm"><h5>${t('chm')}<em>${cur ? t('chm_' + cur) : t('chm_none')}</em></h5>`
    + accessories(CHARMS, cur, own, charmOpen, canMakeCharm, card, t('slot_buff') + (cur ? ' · '+t('chd_'+cur) : '')) + '</div>';
}
// ---------- bag (2026-12-15): materials grouped by the monster they come from ----------
const BAG_ORDER = [...new Set(QUESTS.map((q) => q.mon))];
function bagPanel() {
  const have = Object.entries(save.mats).filter(([k, n]) => n > 0 && k !== STONE), byP = {};
  for (const [k, n] of have) (byP[k.split('_')[0]] ||= []).push([k, n]);
  const mons = BAG_ORDER.filter((m) => byP[PREFIX[m]]), known = new Set(mons.map((m) => PREFIX[m]));
  const chips = (list, mon) => list.map(([k, n]) => { const full = matName(k), head = mon ? t('mon_' + mon) + ' ' : '', name = head && full.startsWith(head) ? full.slice(head.length) : full; return `<span class="bi" title="${full}"><i>${name}</i><b>${n}</b></span>`; }).join('');
  const groups = mons.map((m) => `<div class="bg b-${MONSTERS[m].biome}"><h5>${t('mon_' + m)}</h5><div class="bis">${chips(byP[PREFIX[m]], m)}</div></div>`)
    .concat(Object.keys(byP).filter((p) => !known.has(p)).map((p) => `<div class="bg"><h5>${t(p === 'core' ? 'recipe_core' : 'bag_other')}</h5><div class="bis">${chips(byP[p], null)}</div></div>`));
  const st = save.mats[STONE] || 0;
  return `<div class="bag"><div class="btop"><span class="bc"><em>${t('currency')}</em><b>${save.shards.toLocaleString()}</b></span><span class="bc stone"><em>✦ ${matName(STONE)}</em><b>${st}</b></span></div>` + salvagePanel()
    + (groups.length ? groups.join('') : `<p class="pnote">${t('bag_empty')}</p>`) + `<p class="pnote">${t('bag_note')}</p></div>`;
}
function readBoard() {
  const day = dayKey(), list = bounties(day), mask = paidMask(save, day);
  const daily = dailyRows(list, mask), open = QUESTS.filter(unlocked);
  const rowsFor = mode => storyRows(mode, open, save.clears, questStars);
  const rows = boardMode === 'daily' ? daily.map(b => b.q)
    : boardMode === 'pair' ? (pairOpen(save.clears)?[questById(PAIR[0])]:[]) : boardMode === 'elite' ? ELITE_QUESTS.filter(unlocked) : boardMode === 'all' ? open : rowsFor(boardMode);
  if (!rows.length) { boardMode = 'recent'; rows.push(...rowsFor('recent')); }
  let pick = rows.find(q => q.id === sel) || rows[0];
  if (boardMode === 'daily') {
    const entry = daily.find(b => b.i === dailySlot && b.q.id === sel) || daily[0];
    dailySlot = entry.i; pick = entry.q;
  }
  return { pick, rows, rowsFor, daily, mask };
}
function renderBoard({rows, rowsFor, daily, mask}) {
  const nav = $('questNav'), filter = $('questFilter');
  nav.hidden = tab !== 'quest';
  const paid = daily.filter(b => mask >> b.i & 1).length;
  for (const button of nav.querySelectorAll('[data-board]')) {
    const mode = button.dataset.board;
    button.textContent = t('board_' + mode);
    if (mode === 'unhunted') button.insertAdjacentHTML('beforeend', '<small>'+rowsFor(mode).length+'</small>');
    if (mode === 'daily') button.insertAdjacentHTML('beforeend', `<small>${paid}/${daily.length}</small>`);
    button.disabled = mode === 'unhunted' ? !rowsFor(mode).length : mode === 'daily' ? !daily.length : mode === 'farm' && !rowsFor('farm').length;
    button.setAttribute('aria-pressed', String(mode === boardMode));
  }
  const option = (mode, label, enabled) => `<option value="${mode}" ${enabled ? '' : 'disabled'}>${label}</option>`;
  const levels = [1,2,3,4,5];
  filter.setAttribute('aria-label', t('board_filter'));
  filter.innerHTML = option('', t('board_filter'), false)
    + option('all', t('board_all'), true)
    + levels.map(n => option('rank'+n, '★ '+n, rowsFor('rank'+n).length)).join('')
    + levels.map(n => option('ch'+n, t('ch'+n), rowsFor('ch'+n).length)).join('')
    + option('elite', t('ch6'), ELITE_QUESTS.some(unlocked))
    + (pairOpen(save.clears) ? option('pair', t('pair'), true) : '');
  filter.value = /^(rank|ch|elite|all|pair)/.test(boardMode) ? boardMode : '';
  filter.classList.toggle('on', !!filter.value);
  const cards = $('quests');
  if (boardMode === 'daily') { cards.innerHTML = bountyCards(daily, mask); return; }
  if (boardMode === 'pair') {
    cards.innerHTML = PAIR.map((id,i)=>{
      const q=questById(id);
      return `<div class="q ${i?'':'sel'}"><b>${i+1}/2 · ${t('mon_'+q.mon)}</b><span>${t('qi_weak')} · ${elName(i?'ice':'fire')}</span></div>`;
    }).join('');
    return;
  }
  if (boardMode === 'elite') { cards.innerHTML = eliteList(); return; }
  const visible = boardMode === 'all' ? QUESTS : rows;
  cards.innerHTML = visible.map((q, i) => {
    const open = unlocked(q), c = save.clears[q.id];
    const chapter = boardMode === 'all' || boardMode === 'ch'+q.ch;
    const head = chapter && (!i || visible[i-1].ch !== q.ch) ? `<div class="chh">${t('ch'+q.ch)}${chapterMedals(q.ch)}</div>` : '';
    return `${head}<button class="q ${q.id === sel ? 'sel' : ''} ${open ? '' : 'lock'} b-${MONSTERS[q.mon].biome}" data-q="${q.id}" ${open ? '' : 'disabled'}>
      <span class="qr"><i>${'★'.repeat(questStars(q))}</i><span class="qch">${t('ch' + q.ch)}</span></span>
      <span class="qn">${open ? '' : '🔒 '}${t('mon_' + q.mon)}</span>
      ${open ? `<span class="qm">${q.shards} ${t('currency')}${c ? ' · ' + t('best') + ' ' + fmtT(c.best) : ''}${typeof rankLetter === 'function' && rankLetter(c) ? ` <b class="rk g-${rankLetter(c)}">${rankLetter(c)}</b>` : ''}</span>` : `<span class="qlk">${lockHint(q)}</span>`}${open ? goalPips(q) : ''}</button>`;
  }).join('');
}
// Material sources (2026-12-17): a short material in any cost opens where it drops.
const srcAt = (k, ok) => (ok ? '' : ` data-src="${k}" role="button" tabindex="0"`);
const sourceTable = q => forgeDrops(q, lootTable);
function showSources(k) {
  let box = $('matSrc');
  if (!box) {
    box = document.createElement('div'); box.id = 'matSrc'; $('hub').appendChild(box);
    box.setAttribute('role','dialog'); box.setAttribute('aria-labelledby','ms-title');
    box.onkeydown = e => { if (e.key === 'Escape') { e.stopPropagation(); box.hidden = true; } };
  }
  const list = matSources(k, [...QUESTS, ...ELITE_QUESTS], sourceTable, unlocked, Infinity)
    .sort((a,b) => Number(b.open) - Number(a.open));
  const rows = list.map(({ q, cond, open }) => {
    const core = coreDrop(q);
    const how = core?.k === k ? t('src_sure') + ' ×' + core.n :
      cond ? t(cond) : /_(hide|fang)$/.test(k) && !(k.endsWith('_fang') && MONSTERS[q.mon].actor && MONSTERS[q.mon].loot !== 'parts') ? t('src_random') : t('src_sure');
    return `<button class="ms-q ${open ? '' : 'lock'}" ${open ? `data-srcq="${q.id}"` : 'disabled'}><b>${q.elite ? t('elite_pre') : '★'+questStars(q)+' '}${t('mon_' + q.mon)}</b><small>${how}${open ? ' ›' : '<br>🔒 '+lockHint(q)}</small></button>`;
  }).join('');
  box.innerHTML = `<div class="ms-card"><div class="ms-h" id="ms-title">${t('src_title').replace('{m}', matName(k))}</div><div class="ms-list">${rows || `<p>${t('src_none')}</p>`}</div><button class="ms-x" data-srcx="1">${t('back')}</button></div>`;
  box.hidden = false; box.querySelector('button:enabled')?.focus({preventScroll:true}); sfx('ui');
}
function goSource(id) {
  const q = questById(id); if (!q || !unlocked(q)) return;
  $('matSrc').hidden = true; boardMode = q.elite ? 'elite' : 'all'; dailySlot = -1; sel = id; tab = 'quest';
  void preloadMonster(q.mon); sfx('ui'); makePreview(); renderHub();
}
function chooseBoard(mode) {
  if (!mode || mode === boardMode) return;
  boardMode = mode; dailySlot = -1;
  sel = null;
  $('panelQuest').scrollLeft = $('panelQuest').scrollTop = 0;
  sfx('ui'); renderHub();
}
$('questFilter').onchange = e => chooseBoard(e.target.value);
function renderHub() {
  document.documentElement.lang = getLang() === 'zh-TW' ? 'zh-Hant' : getLang();
  $('sub').textContent = t('sub') + (DEBUG ? ' · DEBUG' : ''); $('shards').textContent = save.shards.toLocaleString() + ' ' + t('currency');
  $('langBtn').textContent = t('language') + ' · ' + LANG_LABEL[getLang()]; $('langBtn').dataset.short = { ko: 'KO', en: 'EN', 'zh-TW': '繁' }[getLang()] || ''; $('muteBtn').textContent = isMuted() ? '🔇' : '🔊';
  for (const [k, id] of HUB_TABS) { $('tab' + id).textContent = t('tab_' + k); $('tab' + id).classList.toggle('on', tab === k); $('panel' + id).hidden = tab !== k; }
  $('hub').classList.toggle('forge', tab !== 'quest'); focus = null;
  $('practiceEntry').textContent=t('practice_entry'); $('practiceSkip').textContent=t('practice_skip');$('practiceRetry').textContent=t('practice_retry');$('loadRetry').textContent=t('practice_retry');$('loadLeave').textContent=t('back');
  $('depart').textContent = t('depart'); $('coop').textContent = t('coop'); $('setBtn').title = t('settings'); $('pauseSet').textContent = t('settings');
  const board = readBoard();
  if (board.pick.id !== sel) { sel = board.pick.id; makePreview(); }
  const cur = questById(sel), curStars = questStars(cur);
  $('qinfo').innerHTML = questInfo(cur);
  $('heroCh').textContent = t('ch' + cur.ch); $('heroName').textContent = (cur.elite ? t('elite_pre') : '') + t('mon_' + cur.mon); $('hero').classList.toggle('elite', !!cur.elite);
  $('heroStars').innerHTML = '★'.repeat(curStars) + '<i>' + '★'.repeat(5 - curStars) + '</i>'; $('heroStars').title = t('qi_diff');
  $('heroStory').textContent = cur.elite ? t('qs_elite').replace('{m}', t('mon_' + cur.mon)) : t('qs_' + cur.id); $('heroGoals').innerHTML = heroGoals(cur) + (cur.elite ? '' : heroBounties(cur));
  $('helpBtn').textContent = t('controls'); $('setBtn').textContent = t('settings'); $('menuBtn').title = t('sys_menu'); shell?.hints(); $('helpTitle').textContent = t('controls'); $('helpClose').textContent = t('close');
  if (boardMode==='pair') {
    $('heroCh').textContent=t('pair')+' · 1/2';
    $('heroStory').textContent=PAIR.map(id=>t('mon_'+questById(id).mon)).join(' → ');
  }
  renderBoard(board);
  $('hero').style.setProperty('--biome', getComputedStyle($('quests').querySelector('.q.sel') || document.body).getPropertyValue('--b').trim() || 'rgba(233,196,106,.35)');
  // Keep the picked quest in view: the newest unlock sits low in a long list.
  // Measured a frame later, once the info panel and fonts have settled.
  { const reveal = () => { const panel = $('panelQuest'), picked = $('quests').querySelector?.('.q.sel');
      if (!picked || !panel || panel.hidden || !picked.getBoundingClientRect || !panel.getBoundingClientRect) return;
      const pr = panel.getBoundingClientRect(), qr = picked.getBoundingClientRect();
      if (qr.bottom > pr.bottom - 4) panel.scrollTop += qr.bottom - pr.bottom + 12; else if (qr.top < pr.top + 4) panel.scrollTop -= pr.top - qr.top + 12;
      if (qr.right > pr.right - 4) panel.scrollLeft += qr.right - pr.right + 12; else if (qr.left < pr.left + 4) panel.scrollLeft -= pr.left - qr.left + 12;
      focus = null;
    };
    if (typeof requestAnimationFrame === 'function') requestAnimationFrame(() => requestAnimationFrame(reveal)); else reveal(); }
  // loadout
  // Inactive slots preview the tap. A selected slot always shows what will depart,
  // including manual forge choices and changes of target without a weapon tap.
  $('loadout').innerHTML = Object.keys(WTYPES).map((k) => {
    const active = save.weapon === k;
    const n = active ? FORGE[save.we[k]] : huntWeapon(save, k, cur.mon);
    const plus = plusOf(k, n.id);
    const title = [nodeName(n.id, k), rankN(n.rank), elName(n.elem), t('atk') + ' ' + plusAtk(n.rank, plus)].join(' · ');
    return `<button class="wp ${active ? 'sel' : ''}" data-w="${k}" aria-pressed="${active}" title="${title}" aria-label="${title}">${ICON[k] || ''}<b>${t('w_' + k)}</b><span>${EL_ICON[n.elem]}${n.rank}${plusTag(plus)}</span></button>`;
  }).join('');
  // pre-hunt meal (2026-12-17): one paid meal, eaten by the next hunt
  { const cur = mealOfSave(save), can = (save.shards | 0) + (cur ? MEAL_COST : 0) >= MEAL_COST;
    let prep = `<div class="mlh">${t('meal_title')} <small>${cur ? t('meal_ready') : t('meal_cost').replace('{n}', MEAL_COST)}</small></div><div class="mlr">` + MEAL_IDS.map((id) => {
      const on = cur === id, tip = t('meal_d_' + id);
      return `<button class="ml ${on ? 'on' : ''}" data-meal="${id}" aria-pressed="${on}" title="${tip}" ${on || can ? '' : 'disabled'}><b>${t('meal_' + id)}</b><small>${tip}</small></button>`;
    }).join('') + '</div>';
    // shock trap (2026-12-18): one paid trap, carried into the next solo hunt
    const tOn = trapOfSave(save), tCan = tOn || (save.shards | 0) >= TRAP.cost;
    prep += `<div class="mlh">${t('trap_title')} <small>${tOn ? t('trap_ready') : t('trap_cost').replace('{n}', TRAP.cost)}</small></div><div class="mlr"><button class="ml ${tOn ? 'on' : ''}" data-trap="1" aria-pressed="${tOn}" title="${t('trap_d')}" ${tCan ? '' : 'disabled'}><b>⚡ ${t('trap_name')}</b><small>${t('trap_d')}</small></button></div>`;
    // flash orb (2026-12-18): up to two paid orbs, carried into the next solo hunt
    const fN = flashOfSave(save), fCan = fN > 0 || (save.shards | 0) >= FLASH.cost;
    prep += `<div class="mlh">${t('flash_title')} <small>${fN ? t('flash_ready').replace('{n}', fN).replace('{m}', FLASH.n) : t('flash_cost').replace('{n}', FLASH.cost)}</small></div><div class="mlr"><button class="ml ${fN ? 'on' : ''}" data-flash="1" aria-pressed="${fN > 0}" title="${t('flash_d')}" ${fCan ? '' : 'disabled'}><b>✨ ${t('flash_name')}${fN ? ' ×' + fN : ''}</b><small>${t('flash_d')}</small></button></div>`;
    // weakness oil (2026-12-20): up to two flasks, carried into the next solo hunt
    const oN = oilOfSave(save), oCan = oN > 0 || (save.shards | 0) >= OIL.cost;
    prep += `<div class="mlh">${t('oil_title')} <small>${oN ? t('flash_ready').replace('{n}', oN).replace('{m}', OIL.n) : t('oil_cost').replace('{n}', OIL.cost)}</small></div><div class="mlr"><button class="ml ${oN ? 'on' : ''}" data-oil="1" aria-pressed="${oN > 0}" title="${t('oil_d')}" ${oCan ? '' : 'disabled'}><b>🧪 ${t('oil_name')}${oN ? ' ×' + oN : ''}</b><small>${t('oil_d')}</small></button></div>`;
    // barrel bomb (2026-12-21): up to two, carried into the next solo hunt
    const bN = bombOfSave(save), bCan = bN > 0 || (save.shards | 0) >= BOMB.cost;
    prep += `<div class="mlh">${t('bomb_title')} <small>${bN ? t('flash_ready').replace('{n}', bN).replace('{m}', BOMB.n) : t('bomb_cost').replace('{n}', BOMB.cost)}</small></div><div class="mlr"><button class="ml ${bN ? 'on' : ''}" data-bomb="1" aria-pressed="${bN > 0}" title="${t('bomb_d')}" ${bCan ? '' : 'disabled'}><b>💣 ${t('bomb_name')}${bN ? ' ×' + bN : ''}</b><small>${t('bomb_d')}</small></button></div>`;
    // capture tranquilliser (2026-12-21): one dose; a weak beast caught in the shock trap is captured
    const qOn = tranqOfSave(save), qCan = qOn || (save.shards | 0) >= CAPTURE.cost;
    prep += `<div class="mlh">${t('tranq_title')} <small>${qOn ? t('trap_ready') : t('tranq_cost').replace('{n}', CAPTURE.cost)}</small></div><div class="mlr"><button class="ml ${qOn ? 'on' : ''}" data-tranq="1" aria-pressed="${qOn}" title="${t('tranq_d')}" ${qCan ? '' : 'disabled'}><b>💤 ${t('tranq_name')}</b><small>${t('tranq_d')}</small></button></div>`;
    // mega potion (2026-12-23): up to two; a drink at half health or below takes one
    const gN = megaOfSave(save), gCan = gN > 0 || (save.shards | 0) >= MEGA.cost;
    prep += `<div class="mlh">${t('mega_title')} <small>${gN ? t('flash_ready').replace('{n}', gN).replace('{m}', MEGA.n) : t('mega_cost').replace('{n}', MEGA.cost)}</small></div><div class="mlr"><button class="ml ${gN ? 'on' : ''}" data-mega="1" aria-pressed="${gN > 0}" title="${t('mega_d')}" ${gCan ? '' : 'disabled'}><b>💗 ${t('mega_name')}${gN ? ' ×' + gN : ''}</b><small>${t('mega_d')}</small></button></div>`;
    // The prep list folds (user 2026-12-21: on a phone it pushed the depart button off the screen).
    // Folded, one line shows what is packed; open, the list scrolls inside its own box.
    const packed = [cur ? '🍲 ' + t('meal_' + cur) : '', tOn ? '⚡' : '', fN ? '✨×' + fN : '', oN ? '🧪×' + oN : '', bN ? '💣×' + bN : '', qOn ? '💤' : '', gN ? '💗×' + gN : ''].filter(Boolean).join(' · ') || t('prep_none');
    // User 2026-12-21: the fold was too short on a phone, so the list has its own hub tab ('prep');
    // the hunt panel keeps one line with what is packed, and a tap opens that tab.
    $('prepList').innerHTML = `<h4 class="prepH">${t('prep_title')}</h4>${prep}`;
    $('meal').innerHTML = `<button id="prepGo" class="prepGo ${tab === 'prep' ? 'on' : ''}" data-prepgo="1"><b>🎒 ${t('prep_title')}</b><span>${packed}</span><i>›</i></button>`; }
  // forge
  const row = (key, name, tier, kind, stat) => {
    const u = UPG[tier], costHtml = u ? need(u[kind]).map((x) => `<span class="${x.have >= x.n ? 'ok' : 'no'}"${srcAt(x.k, x.have >= x.n)}>${matName(x.k)}: ${x.have}/${x.n}</span>`).join('') + `<span class="${save.shards >= u.shards ? 'ok' : 'no'}">${u.shards} ${t('currency')}</span>` : '';
    return `<div class="fr"><div class="fh"><b>${name}</b><span class="tier t${tier}">${t(TIERS[tier - 1])}${u ? ' → ' + t(TIERS[tier]) : plusTag(armorPlus(save))}</span></div>
      <div class="fs">${stat}</div><div class="fc">${costHtml}</div>${u && kind === 'a' && !canPay(u, kind) ? tradeOffer(u[kind], u.shards, `data-tradeup="${key}"`, 'tr_btn_up') : ''}
      ${u ? `<button class="up" data-up="${key}" ${canPay(u, kind) ? '' : 'disabled'}>${t('upgrade')}</button>` : `<span class="mx">${t('max')}</span>`}</div>`;
  };
  const fk = WTYPES[forgeKind] ? forgeKind : save.weapon;
  if (tab === 'forge') {
    let content;
    if (forgePage === 'charm') content = charmPanel();
    else if (forgePage === 'trophy') content = trophyRow();
    else if (forgePage === 'dye') content = dyeRow();
    else if (forgePage === 'armor') content = row('armor', t('armor'), save.armor, 'a', `${t('def')}: ${ARMOR[save.armor - 1].def}${save.armor < ARMOR.length ? ' → ' + ARMOR[save.armor].def : ''} · ${t('hp')}: ${100 + ARMOR[save.armor - 1].hp}${save.armor < ARMOR.length ? ' → ' + (100 + ARMOR[save.armor].hp) : ''} · ${t('potion_heal')}: ${potionHeal(100 + ARMOR[save.armor - 1].hp)}${save.armor < ARMOR.length && potionHeal(100 + ARMOR[save.armor].hp) !== potionHeal(100 + ARMOR[save.armor - 1].hp) ? ' → ' + potionHeal(100 + ARMOR[save.armor].hp) : ''}${save.armor < ARMOR.length ? `<br>${t('look_next')}: ${t('look_' + (save.armor + 1))}` : ''}`) + plusPanel('armor', null) + resistPanel();
    else content = `<div class="fk">${Object.keys(WTYPES).map(k => `<button class="fkb ${fk===k?'on':''}" data-fk="${k}" title="${t('w_'+k)}">${ICON[k]}<b>${t('w_'+k)}</b><span>${EL_ICON[FORGE[save.we[k]].elem]}${save.w[k]}</span></button>`).join('')}</div>` + forgeTree(fk);
    $('forge').innerHTML = forgeTabs() + content;
  }
  if (tab === 'pet') $('pets').innerHTML = petPanel();
  if (tab === 'bag') $('bag').innerHTML = bagPanel();
  // controls
  const C = input.isTouch
    ? [['c_move', t('k_stick')], ['c_sprint', t('k_stickfar')], ['c_cam', t('k_drag')], ['c_atk', '⚔'], ['c_heavy', '✦'], ['c_roll', '➤'], ['c_potion', '✚'], ['c_spirit', '🔥'], ['c_trap', '⚡'], ['c_flash', '✨'], ['c_oil', '🧪'], ['c_bomb', '💣'], ['c_lock', '◎']]
    : [['c_move', 'WASD'], ['c_cam', t('k_mouse')], ['c_atk', t('k_lmb') + ' / J'], ['c_heavy', t('k_rmb') + ' / K'], ['c_roll', 'Space'], ['c_sprint', 'Shift'], ['c_potion', 'E'], ['c_spirit', 'F / R'], ['c_trap', 'G / T'], ['c_flash', 'C / V'], ['c_oil', 'X / B'], ['c_bomb', 'Z / H'], ['c_lock', 'Q']];
  if (['hm','ln','kt','db'].includes(save.weapon)) C.forEach(r => { if (r[0] === 'c_heavy') r[0] = 'c_heavy_' + save.weapon; else if(r[0]==='c_roll' && (save.weapon==='kt'||save.weapon==='ln')) r[0]='c_roll_'+save.weapon; else if (r[0] === 'c_atk' && save.weapon === 'ln') r[0] = 'c_atk_ln'; });
  $('controls').innerHTML = C.map(([k, v]) => `<span><em>${t(k)}</em><b>${v}</b></span>`).join('');
  $('resBack').textContent = t('back'); $('pauseTitle').textContent = t('paused'); $('resume').textContent = t('resume'); $('abandon').textContent = t('abandon');
}
// The enhancement show: anvil, blows and the outcome. False when it can't run, so the panel just updates.
let forgeShow = null, fitting = null;
function tryAccessory(id){
  if(!trophyById(id) || fitting || hunt || forgeShow || coop)return;
  fitting=fittingRoom({
    renderer,id,weapon:save.weapon,look:weaponLook(save,save.weapon),armor:save.armor,
    dye:wornDye(save,medals()),worn:wornTrophy(save),owns:k=>ownedTrophies(save).includes(k),
    onClose(){fitting=null;},
    onWear(k){
      if(!wearTrophy(save,k))return;
      accessoryPage=0;persist();makePreview();refreshPane('Forge');
    }
  });
}
const popPlus = (ok) => { try { document.querySelector('#forge .plus')?.classList.add(ok ? 'pop' : 'shake'); } catch (_) { /* view only */ } };
function playForge(kind, id, n, chance, was, ok) {
  const isA = kind === 'armor', now = plusStats(kind, id, n + 1), f = FORGE[id], look = f && ELEM_COL[f.elem] ? { tier: f.rank, color: ELEM_COL[f.elem], elem: f.elem } : f?.rank || 1;
  const pct = (x) => Math.round(x * 100), next = pct(plusChance(n, save.pf?.[plusKey(kind, id)] | 0)), gear = isA ? `${t(TIERS[save.armor - 1])} ${t('armor')}` : `${EL_ICON[f.elem]} ${(f.src ? t('m_' + f.src) : t('t_iron'))} ${t('w_' + kind)}`;
  const lines = !ok ? [t('fs_keep'), [t('fs_next'), pct(chance) + '%', next + '%']]
    : isA ? [[t('def'), was.def, now.def], [t('hp'), was.hp, now.hp]]
    : [[t('atk'), was.atk, now.atk], ...(ELEM_EFFECT[f.elem] ? [[t('fx_bigp'), was.big + '%', now.big + '%']] : [])];
  const text = { name: gear, step: `+${n} → +${n + 1}`, rate: t('plus_rate').replace('{p}', pct(chance)), skip: t('fs_skip'), close: t('fs_close'),
    big: '+' + (ok ? n + 1 : n), title: t(!ok ? 'fs_fail' : n + 1 >= PLUS_MAX ? 'fs_max' : 'fs_ok'), lines, bar: ok ? null : [pct(chance), next] };
  try {
    $('hub').classList.add('away'); setBgmDuck(true);
    forgeShow = startForgeShow({ renderer, stage, kind, look, armor: save.armor, color: (f && ELEM_COL[f.elem]) || 0xffc56b, n: n + 1, risky: chance < 1, ok, low: LOWFX || coarse && settings.quality === 'low',
      still: matchMedia('(prefers-reduced-motion:reduce)').matches, shake: settings.shake, text, sfx,
      buzz: (p) => { if (settings.vibrate && input.isTouch) try { navigator.vibrate?.(p); } catch (_) { /* unsupported */ } },
      onReveal: renderHub, onEnd() { forgeShow = null; setBgmDuck(false); $('hub').classList.remove('away'); popPlus(ok); } });
    return true;
  } catch (err) { console.error('[beasthunt] forge show', err); forgeShow = null; document.getElementById('forgeShow')?.remove(); setBgmDuck(false); $('hub').classList.remove('away'); return false; }
}
$('hub').addEventListener('keydown', (e) => { const src = (e.key === 'Enter' || e.key === ' ') && e.target.closest?.('[data-src]'); if (src) { e.preventDefault(); showSources(src.dataset.src); } });
function refreshPane(name) {
  sfx('ui'); renderHub(); $('panel'+name).scrollTop = 0;
}
$('hub').addEventListener('change', e => {
  if (e.target.matches('[data-access-page]')) { accessoryPage = +e.target.value; refreshPane('Forge'); }
});
$('hub').addEventListener('click', (e) => {
  const src = e.target.closest('[data-src]'); if (src) { initAudio(); return showSources(src.dataset.src); }
  const b = e.target.closest('button'); if (!b) return; initAudio();
  if (b.dataset.try) return tryAccessory(b.dataset.try);
  if (forgePages.includes(b.dataset.bench)) {
    forgePage = b.dataset.bench; accessoryPage = 0; plusMsg = null; return refreshPane('Forge');
  }
  if (b.dataset.page) { accessoryPage += Number(b.dataset.page); return refreshPane('Forge'); }
  if (b.dataset.petrole) { petRole = b.dataset.petrole; return refreshPane('Pet'); }
  if (b.dataset.recipe) { recipePick = { id: b.dataset.id, p: b.dataset.recipe }; sfx('ui'); renderHub(); return; }
  if (b.dataset.srcq) return goSource(b.dataset.srcq);
  if (b.dataset.srcx) { $('matSrc').hidden = true; sfx('ui'); return; }
  if (b.dataset.board) return chooseBoard(b.dataset.board);
  if (b.dataset.prepgo) { tab = tab === 'prep' ? 'quest' : 'prep'; sfx('ui'); return renderHub(); }
  if (b.dataset.q) { dailySlot = Number(b.dataset.slot ?? -1); sel = b.dataset.q; void preloadMonster(questById(sel)?.mon); if (questById(sel)?.mon==='warrok') void loadWarrok(); sfx('ui'); makePreview(); renderHub(); }
  else if (b.dataset.w && Object.hasOwn(WTYPES, b.dataset.w)) {
    const k = b.dataset.w, n = huntWeapon(save, k, questById(sel).mon);
    save.weapon = k; save.we[k] = n.id; save.w[k] = n.rank;
    forgeKind = k; forgeSel = n.id; plusMsg = null;
    if(save.weapon==='gs'||save.weapon==='hm'){void preloadGS();void loadHunterGS();} else if(save.weapon==='ln')void preloadGS(); else if(save.weapon==='bow'){void preloadWeapon('bow');void loadHunterBow();} else if(save.weapon==='db'||save.weapon==='kt'){void preloadWeapon('db');void loadHunterDb();} persist(); sfx('ui'); makePreview(); renderHub(); }
  else if (b.dataset.pet) { const k = b.dataset.pet, greeting = ++petGreeting; if (k === 'none') delete save.pet; else { if (!petUnlocked(k, save.clears)) return; save.pet = k; save.petCurve = 2; (save.pets ||= {})[k] ??= 0; void preloadPet(petVoice(k)).then(()=>{ if (greeting===petGreeting && save.pet===k && !hunt && !document.hidden) sfx('pet_'+petVoice(k),{volume:.45}); }); } sfx('ui'); persist(); renderHub(); }
  else if (b.dataset.fk) { recipePick = null; forgeKind = b.dataset.fk; forgeSel = null; plusMsg = null; sfx('ui'); renderHub(); }
  else if (b.dataset.trap) { if (!pickTrap(save)) return; sfx(trapOfSave(save) ? 'medal' : 'ui'); persist(); renderHub(); }
  else if (b.dataset.flash) { if (!pickFlash(save)) return; sfx(flashOfSave(save) ? 'medal' : 'ui'); persist(); renderHub(); }
  else if (b.dataset.oil) { if (!pickOil(save)) return; sfx(oilOfSave(save) ? 'medal' : 'ui'); persist(); renderHub(); }
  else if (b.dataset.mega) { if (!pickMega(save)) return; sfx(megaOfSave(save) ? 'medal' : 'ui'); persist(); renderHub(); }
  else if (b.dataset.tranq) { if (!pickTranq(save)) return; sfx(tranqOfSave(save) ? 'medal' : 'ui'); persist(); renderHub(); }
  else if (b.dataset.bomb) { if (!pickBomb(save)) return; sfx(bombOfSave(save) ? 'medal' : 'ui'); persist(); renderHub(); }
  else if (b.dataset.meal) { if (!pickMeal(save, b.dataset.meal)) return; sfx(mealOfSave(save) ? 'medal' : 'ui'); persist(); renderHub(); }
  else if (b.dataset.chmm) { if (!makeCharm(save, b.dataset.chmm)) return; accessoryPage = 0; sfx('medal'); persist(); renderHub(); }
  else if (b.dataset.chm !== undefined) { const id = b.dataset.chm === 'off' ? NO_CHARM : b.dataset.chm; if (!wearCharm(save, id)) return; accessoryPage = 0; sfx('ui'); persist(); renderHub(); }
  else if (b.dataset.trom) { if (!makeTrophy(save, b.dataset.trom)) return; accessoryPage = 0; sfx('medal'); persist(); makePreview(); renderHub(); }
  else if (b.dataset.tro !== undefined) { const id = b.dataset.tro === 'off' ? NO_TROPHY : b.dataset.tro; if (!wearTrophy(save, id)) return; accessoryPage = 0; sfx('ui'); persist(); makePreview(); renderHub(); }
  else if (b.dataset.weave === 'moon') {
    if (!save.clears.q24?.n || !weaveMoon(save)) return;
    persist(); sfx('ui'); makePreview(); renderHub();
  }
  else if (b.dataset.dye) { const id = b.dataset.dye; if (id !== NO_SCARF && !(id === ECLIPSE.id && save.moonSilk) && !dyeOpen(dyeById(id), medals())) return; save.dye = id; sfx('ui'); persist(); makePreview(); renderHub(); }
  else if (b.dataset.node) { recipePick = null; forgeSel = b.dataset.node; plusMsg = null; sfx('ui'); renderHub(); }
  else if (b.dataset.res) { resSel = b.dataset.res; sfx('ui'); renderHub(); }
  else if (b.dataset.resup) {
    const el = b.dataset.resup, c = resistCost(save, el); if (!c || !payCost(save, c)) return;
    (save.res ||= {})[el] = resistOf(save, el) + 1; resSel = el; persist(); sfx('forge'); renderHub();
  }
  else if (b.dataset.salvage) { if (!salvage(save, reservedMats())) return; persist(); sfx('medal'); renderHub(); }
  else if (b.dataset.plus) {
    const kind = b.dataset.plus, isA = kind === 'armor', id = isA ? null : b.dataset.pid;
    if (!isA && !(WTYPES[kind] && save.wo[kind].includes(id) && FORGE[id])) return;
    const key = plusKey(kind, id), n = plusOf(kind, id), c = plusCostOf(kind, id, n);
    if (forgeShow || !c || !plusPayable(c)) return;
    if (!payCost(save, c)) return; if (c.stones) save.mats[STONE] -= c.stones;
    const chance = plusChance(n, (save.pf ||= {})[key] | 0), was = plusStats(kind, id, n), ok = Math.random() < chance;
    if (ok) { delete save.pf[key]; if (isA) save.ap = n + 1; else ((save.wp ||= {})[kind] ||= {})[id] = n + 1; plusMsg = { key, ok, n: n + 1 }; }
    else { save.pf[key] = (save.pf[key] | 0) + 1; plusMsg = { key, ok, p: Math.round(plusChance(n, save.pf[key]) * 100) }; }
    // Paid, rolled and saved here; the show below only plays the outcome (forge-show.js).
    persist();
    if (!playForge(kind, id, n, chance, was, ok)) { sfx(ok ? 'forge' : 'ui'); renderHub(); popPlus(ok); }
  }
  else if (b.dataset.equip || b.dataset.forge || b.dataset.tradenode) {
    const k = forgeKind && WTYPES[forgeKind] ? forgeKind : save.weapon, id = b.dataset.equip || b.dataset.forge || b.dataset.tradenode, n = FORGE[id], c = n && WTYPES[k] ? costOf(k, id) : null;
    if (!n || !WTYPES[k]) return;
    if (b.dataset.tradenode) { if (!c?.first || Object.keys(coverCores(c.mats, save.mats).miss).some(isCore) || !buyQuote(save, tradeQuote(partsOf(c.mats), save.mats, save.clears, 'weapon'), c.shards)) return; sfx('ui'); }
    if (b.dataset.forge || b.dataset.tradenode) {
      if (!c || !payCost(save, c)) return;
      const carry = carryPlus(save, k, id); save.wo[k].push(id); if (carry > plusOf(k, id)) ((save.wp ||= {})[k] ||= {})[id] = carry; sfx('forge');
    } else { if (!save.wo[k].includes(id)) return; sfx('ui'); }
    save.we[k] = id; save.w[k] = n.rank; forgeSel = id;
    persist(); if (k === save.weapon) makePreview(); renderHub();
  }
  else if (b.dataset.up || b.dataset.tradeup) {
    const key = b.dataset.up || b.dataset.tradeup, isA = key === 'armor', tier = isA ? save.armor : save.w[key], u = UPG[tier], kind = isA ? 'a' : 'w';
    if (b.dataset.tradeup && (!isA || !u || !buyQuote(save, tradeQuote(u[kind], save.mats, save.clears), u.shards))) return;
    if (!isA || !u || !canPay(u, kind)) return; // weapons forge on the tree (data-forge)
    save.shards -= u.shards; for (const [k, n] of Object.entries(u[kind])) save.mats[k] -= n;
    if (isA) save.armor++; else save.w[key]++;
    persist(); sfx('forge'); makePreview(); renderHub();
  }
});
$('tabQuest').onclick = () => { tab = 'quest'; sfx('ui'); renderHub(); };
for (const [k, id] of HUB_TABS) if (k !== 'quest') $('tab' + id).onclick = () => { tab = k; sfx('ui'); renderHub(); };
$('langBtn').onclick = () => { nextLang(); renderHub(); };
$('muteBtn').onclick = () => { setMuted(!isMuted()); settings = saveSettings({ ...settings, muted: isMuted() }); if ($('sAll')) $('sAll').checked = !settings.muted; renderHub(); };
$('setBtn').onclick = () => { initAudio(); sfx('ui'); openSettings(); };
$('pauseSet').onclick = () => openSettings();
$('setClose').onclick = () => { $('settings').hidden = true; sfx('ui'); };
$('helpBtn').onclick = () => { initAudio(); sfx('ui'); $('help').hidden = false; };
$('helpClose').onclick = () => { $('help').hidden = true; sfx('ui'); };
$('help').onclick = (e) => { if (e.target.id === 'help') $('help').hidden = true; };
$('heroStory').onclick = () => $('heroStory').classList.toggle('full');
$('qinfo').addEventListener('toggle', (e) => { if (e.target.classList?.contains('qmore')) { moreOpen = e.target.open; focus = null; } }, true);
$('depart').onclick = () => { if (shell) shell.go(() => startHunt(sel,null,null,boardMode==='pair')); else startHunt(sel,null,null,boardMode==='pair'); };
$('practiceEntry').onclick = () => startPractice();
$('practiceSkip').onclick = () => endHunt();
$('practiceRetry').onclick = () => startPractice();
$('loadRetry').onclick = () => {if(practice)startPractice();else if(hunt){const qid=hunt.q.id,session=hunt.session;startHunt(qid,session,null,hunt.paired);}};
$('loadLeave').onclick = () => {if(hunt?.session){coop?.close();return;}endHunt();};
$('coop').onclick = () => { if (coop || practice) return; coop = new Coop({save, weaknessLabels, pair:boardMode==='pair', equip:()=>{persist();makePreview();renderHub();}, quest:()=>sel, start:startHunt, leave:()=>{coop=null;endHunt();}}); };

// ---------- hunt HUD ----------
const ui = {
  el: { map: $('miniMap'), hp: $('hpFill'), hpHeal: $('hpHeal'), hpRed: $('hpRed'), st: $('stFill'), mon: $('monFill'), timer: $('timer'), potions: $('potions'), carts: $('carts'), rage: $('rage'), iv: $('ivHud'), ivFill: $('ivFill'), doom: $('doomTag'), elb: $('elb'), elIco: $('elIco'), elFill: $('elFill'), lock: $('lockBtn'), charge: $('charge'), chargeFill: $('chargeFill') },
  // Arena name and this hunt's weather: a tag beside the monster name and a short banner.
  setWeather(biome, wx, mon) {
    const tag = $('wxTag'), ban = $('wxBanner'); if (!tag || !ban) return;
    if (!biome) { tag.hidden = ban.hidden = true; return; }
    const show = !!wx && wx !== 'clear';
    const icon = { rain: '🌧️', storm: '⛈️', dusk: '🌇', night: '🌙', snowfall: '🌨️', ash: '🌋', sandstorm: '🌪️', mist: '🌫️', surge: '✨' }[wx] || '';
    tag.textContent = show ? icon + ' ' + t('wx_' + wx) : ''; tag.hidden = !show;
    ban.querySelector('b').textContent = t('map_' + biome); ban.querySelector('i').textContent = show ? icon + ' ' + t('wx_' + wx) : '';
    { let u = ban.querySelector('u'); if (!u) { u = document.createElement('u'); ban.appendChild(u); } u.textContent = mon==='boxer' ? t('boxer_hint') : mon==='snail' ? t('snail_hint') : mon==='medusa' ? t('medusa_hint') : '🗿 ' + t('pillar_hint'); }
    ban.querySelector('i').hidden = !show; ban.hidden = false; ban.style.animation = 'none'; void ban.offsetWidth; ban.style.animation = '';
  },
  setMon(mon, hr, size) { $('monName').textContent = (hr === 'elite' ? t('elite_pre') : '') + t('mon_' + mon) + (size ? ' · ' + sizeLabel(size) : ''); $('rage').textContent = t('rage'); },
  toast(key, kind, mon) { const e = $('toast'); e.textContent = mon ? tx(key + '_' + mon, key) : t(key); e.className = ''; void e.offsetWidth; e.className = 'show ' + (kind || '') + (key.endsWith('_hint') || e.textContent.length>15 ? ' guide' : ''); },
  // Intruder lines carry two names: {i} the beast that broke in, {m} the quarry.
  intruder(key, kind, i, m) { const e = $('toast'); e.textContent = t(key).replace('{i}', t('mon_' + i)).replace('{m}', t('mon_' + m)); e.className = ''; void e.offsetWidth; e.className = 'show ' + (kind || '') + (key.endsWith('_hint') || e.textContent.length>15 ? ' guide' : ''); },
  ivBar(k) { const e = $('ivName'); if (e && e.dataset.k !== k) { e.dataset.k = k; e.textContent = t('mon_' + k); } },
  dmg(ndc, n, cls, contact) {
    if (Math.abs(ndc.z) > 1 || Math.abs(ndc.x)>1 || Math.abs(ndc.y)>1) return; const s = document.createElement('span'); s.className = 'dn ' + cls; s.textContent = n;
    const w=stage.clientWidth, h=stage.clientHeight, centre=(ndc.x*.5+.5)*w;
    let dx=(Math.random()-.5)*26;
    if (contact && Math.abs(contact.z)<=1 && Math.abs(contact.x)<1 && Math.abs(contact.y)<1) {
      const weak=cls?.split(' ').includes('weak'), now=performance.now();
      this.hitSide=centre<100?1:centre>w-100?-1:now-this.lastNumber<300?-this.hitSide:1;
      this.lastNumber=now; dx=this.hitSide*(weak?57:42);
      const parent=$('dmg');
      if(now-(this.lastMark??-Infinity)>=64) {
        this.lastMark=now;
        const mark=document.createElement('i');
        mark.className='impact-pin'+(weak?' vital':'');
        mark.style.left=(50+contact.x*50)+'%'; mark.style.top=(50-contact.y*50)+'%';
        parent.appendChild(mark); setTimeout(()=>mark.remove(),145);
      }
    }
    s.style.left = Math.max(36,Math.min(w-36,centre+dx))+'px';
    s.style.top = ((-ndc.y * .5 + .5) * h) + 'px';
    $('dmg').appendChild(s); setTimeout(() => s.remove(), 720);
  },
  flash() { const e = $('flash'); e.className = ''; void e.offsetWidth; e.className = 'on'; if (settings.vibrate && input.isTouch) try { navigator.vibrate?.(45); } catch (_) { /* unsupported */ } },
  pause() { setPaused(true); },
};
function setPaused(p) {
  if (!hunt || hunt.over) return; $('pauseTitle').textContent=t(hunt.session?'menu':'paused'); hunt.paused = p; if(p)hunt?.stopAudio?.(); $('pause').hidden = !p; input.enabled = !p && (!hunt.G.status||hunt.G.status==='ready') && !practice?.done && !document.hidden; input.clear(); hunt.sim?.clearInputs(); hunt.ticker?.reset();
  if(p && practice){clearPracticeInput(input,$('touch'));const actor=hunt.p;actor.state='idle';actor.t=0;actor.cur=null;actor.spin=0;actor.clv=0;}
  if (p && document.pointerLockElement) document.exitPointerLock();
}
$('resume').onclick = () => setPaused(false);
$('abandon').onclick = () => { $('pause').hidden = true; if(hunt?.session){coop?.close();return;} shell ? shell.go(endHunt) : endHunt(); };
$('pauseBtn').onclick = () => setPaused(true);
$('lockBtn').onclick = () => hunt && hunt.toggleLock();
// Someone only watching (a spectator, or a hunter down for the rest of a co-op hunt) has
// nothing to pause, so leaving the tab or the pointer lock does not open the menu for them.
const onlyWatching = () => !!(hunt?.session?.spectator || hunt?.session && hunt.p?.out);
document.addEventListener('visibilitychange', () => { setAudioHidden(document.hidden); if (document.hidden) { hunt?.session?.suspend(performance.now()); if (!onlyWatching()) setPaused(true); } });
document.addEventListener('pointerlockchange', () => { if (!document.pointerLockElement && hunt && !hunt.over && !input.isTouch && hunt.hadLock && !onlyWatching()) setPaused(true); if (document.pointerLockElement && hunt) hunt.hadLock = true; });

function clearCombatUI() {
  $('toast').className = ''; $('toast').textContent = ''; $('dmg').replaceChildren(); $('flash').className = '';
}
function watchMonster(owner) {
 const generation=++loadGeneration;
 if(!owner.G.status){if(owner.session)coop?.modelReady(owner.session);return;}
 input.enabled=false;input.clear();owner.sim.clearInputs();
 $('assetLoad').hidden=false;$('loadLabel').textContent=t('model_loading');$('loadRetry').hidden=true;
 owner.G.ready.then(()=>{if(hunt!==owner||generation!==loadGeneration)return;
  if(owner.G.status==='ready'){$('assetLoad').hidden=true;input.clear();owner.sim.clearInputs();owner.ticker.reset();input.enabled=!owner.paused&&!document.hidden;if(owner.session)coop?.modelReady(owner.session);}
  else {$('loadLabel').textContent=t('model_failed');$('loadRetry').hidden=false;owner.stopAudio();}
 });
}
function startPractice(){
 if(coop)return;
 if(hunt)endHunt();
 const exercise=practice=new Training(save);
 const owner=new Hunt(renderer,exercise.quest,exercise.save,ui,input,res=>deliverHuntResult(hunt,owner,practice,res,onHuntEnd,()=>finishPractice()),null,exercise);
 exercise.owner=owner;hunt=owner;attachGSChargePresentation(owner);attachBowChargePresentation(owner);if(typeof attachKtChargePresentation==='function')attachKtChargePresentation(owner);if(typeof attachHmChargePresentation==='function')attachHmChargePresentation(owner);
 $('hub').hidden=true;$('hud').hidden=false;$('touch').hidden=!input.isTouch;$('result').hidden=true;$('pause').hidden=true;$('practiceHud').hidden=false;
 document.body.classList.add('hunting');input.clear();input.enabled=false;ui.setMon('practice',0);watchMonster(owner);resize();updatePractice();
}
function updatePractice(){if(!practice)return;$('practiceInstruction').textContent=t('practice_'+practice.stage+(practice.stage==='attack'?'_'+practice.save.weapon:''));}
function finishPractice(){if(!practice||hunt!==practice.owner)return;hunt.stopAudio();clearPracticeInput(input,$('touch'));if(document.pointerLockElement)document.exitPointerLock();hunt.sim.clearInputs();input.enabled=false;input.releaseAll?.();$('touch').hidden=true;updatePractice();}
// Size as the hunter reads it: "112%", or "King size 121%" for a crown size.
function sizeLabel(size) { const s = sizeRules(size).size, c = sizeClass(s); return (c ? t('size_' + c) + ' ' : '') + Math.round(s * 100) + '%'; }
function startHunt(qid, session = null, debugOptions = null, paired = false) {
  if(practice && session)return;
  const q = questById(qid); if (!q || (!session && !unlocked(q))) return;
  if (hunt) endHunt();
  ++petGreeting; initAudio(); sfx('ui'); clearCombatUI();
  // Each solo hunt rolls its own monster size; a coop session brings the plan's.
  const owner=new Hunt(renderer,session?q:{...q,size:rollSize(Math.random(),Math.random())},save,ui,input,res=>deliverHuntResult(hunt,owner,practice,res,onHuntEnd,()=>finishPractice()),session);hunt=owner;
  hunt.paired = session ? !!session.paired : paired;
  // The paid meal is eaten by this hunt (the sim has already read it).
  if (typeof eatMeal === 'function' && eatMeal(save)) persist();
  // A bought trap goes into this solo hunt (the sim has already read it); co-op keeps it.
  if (!session && typeof takeTrap === 'function' && takeTrap(save)) persist();
  // Bought flash orbs go into this solo hunt too (the sim has already read them).
  if (!session && typeof takeFlash === 'function' && takeFlash(save)) persist();
  // Bought weakness oil goes into this solo hunt too.
  if (!session && typeof takeOil === 'function' && takeOil(save)) persist();
  // Bought barrel bombs go into this solo hunt too.
  if (!session && typeof takeBomb === 'function' && takeBomb(save)) persist();
  // A bought capture dose goes into this solo hunt too.
  if (!session && typeof takeTranq === 'function' && takeTranq(save)) persist();
  // Bought mega potions go into this solo hunt too.
  if (!session && typeof takeMega === 'function' && takeMega(save)) persist();
  attachGSChargePresentation(hunt);
  attachBowChargePresentation(hunt);
  if (typeof attachKtChargePresentation === 'function') attachKtChargePresentation(hunt);
  if (typeof attachHmChargePresentation === 'function') attachHmChargePresentation(hunt);
  attachHuntDebug(hunt, {search:location.search, mount:$('stage'), initial:debugOptions, restart:options=>startHunt(qid,null,options)});
  if(session)hunt.observeAudioSocket(coop?.ws?._ws,coop?.plan?.roster||{});
  $('hub').hidden = true; $('hud').hidden = false; $('touch').hidden = !input.isTouch; $('result').hidden = true; $('pause').hidden = true;
  document.body.classList.add('hunting'); input.clear(); input.enabled = true; resize();watchMonster(owner);
  if (!DEBUG && window.gtag) window.gtag('event', 'bh_quest_start', { quest: q.id, weapon: save.weapon });
  // First three hunts: say once that attacks go where the camera aims.
  try { const n = +localStorage.getItem('beasthunt_aimhint_v1') || 0; if (n < 3) { localStorage.setItem('beasthunt_aimhint_v1', n + 1); setTimeout(() => { if (hunt === owner && !hunt.over) ui.toast('aim_hint', 'good'); }, 1600); } } catch (_) { /* storage optional */ }
}
const rewarded = new Set();
function onHuntEnd(res) {
  if(practice || !hunt)return;
  let duplicate=false, resultKey=null;
  // A coop spectator only watched: no reward, record or settlement.
  const watched=!!hunt?.session?.spectator;
  if (hunt?.session && !watched) {
    const id=coop.plan.id;resultKey="bh_reward:"+id;
    const stored=sessionStorage.getItem(resultKey);
    duplicate=rewarded.has(id)||!!stored;
    if(stored && stored!=="1") {try {res=JSON.parse(stored).result;} catch (_) { /* legacy marker */ }}
    if(!duplicate){rewarded.add(id);sessionStorage.setItem(resultKey,JSON.stringify({result:res}));}
  }
  hunt?.stopAudio?.(); input.enabled = false; if (document.pointerLockElement) document.exitPointerLock();
  if (hunt?.session) coop?.ended?.();
  const q = res.quest; let rec = false, faster = "";
  // The forge bonus never enters the simulation or changes a peer's RNG.
  const core = res.win && q.mon && !watched ? coreDrop(q) : null;
  if (core) res = { ...res, loot: { ...res.loot, [core.k]: core.n } };
  const trial = DEBUG && !hunt?.session || watched; if (trial) duplicate = true;
  // Size records per monster (wins only): the largest and smallest hunted.
  let sizeRec = '';
  if (res.win && !duplicate && Number.isFinite(q.size)) {
    const all = save.sizes && typeof save.sizes === 'object' ? save.sizes : (save.sizes = {}), r = all[q.mon];
    if (!r || q.size > r.max) sizeRec = 'size_new_max'; else if (q.size < r.min) sizeRec = 'size_new_min';
    all[q.mon] = { min: Math.min(r?.min ?? q.size, q.size), max: Math.max(r?.max ?? q.size, q.size) };
    if (!r) sizeRec = '';
  }
  const day = dayKey(), todays = res.win && !duplicate && !q.elite ? bounties(day) : [];
  let goals = null, bty = [], rankNew = false, strk = null, mst = null;
  // A lost hunt ends the streak too (a win is counted below, with the other rewards).
  if (!res.win && !duplicate && typeof noteStreak === 'function') { strk = noteStreak(save, res, 0); if (strk.was) persist(); }
  // Hunt rank (rank.js): shown for every win; paid and kept only for a real, first-time result.
  const rk = typeof huntRank === 'function' ? huntRank(q, MONSTERS[q.mon], res) : null;
  if (res.win && !duplicate) {
    save.shards += q.shards; for (const [k, n] of Object.entries(res.loot)) save.mats[k] = (save.mats[k] || 0) + n;
    const c = save.clears[q.id] || (save.clears[q.id] = { n: 0, best: 1e9 }); goals = recordGoals(c, q, MONSTERS[q.mon], res); save.shards += goals.bonus;
    c.n++; if (res.time < c.best) {
      if (c.n>1 && typeof improvedTime === 'function') faster=improvedTime(c.best,res.time);
      c.best = res.time; rec = true; }
    if (typeof rk !== 'undefined' && rk) { rankNew = recordRank(c, rk); save.shards += rk.bonus; }
    if (res.captured && typeof captureBonus === 'function') save.shards += captureBonus(q.shards);
    // Field goals met in this hunt (field-goal.js) pay on the win.
    if (typeof fieldPay === 'function' && hunt?.stats?.field?.done) save.shards += fieldPay(q.shards) * hunt.stats.field.done;
    // Win streak (streak.js): clean wins in a row raise the reward.
    if (typeof noteStreak === 'function') { strk = noteStreak(save, res, q.shards); save.shards += strk.pay; }
    // Weapon mastery (mastery.js): every win levels the weapon used; a new level pays once.
    if (typeof noteMastery === 'function') { mst = noteMastery(save, save.weapon, true, q.shards); save.shards += mst?.pay || 0; }
    persist();
    try { if (typeof SharedWallet !== 'undefined' && SharedWallet._initialized) {
      // Result card owns reward feedback; suppress this call's duplicate debug toast only.
      const toast = SharedWallet._debugToast;
      try { SharedWallet._debugToast = () => {}; SharedWallet.addGold(q.gold); }
      finally { SharedWallet._debugToast = toast; }
    } } catch (_) { /* wallet optional */ }
  }
  if (!duplicate && window.gtag) window.gtag('event', 'bh_quest_end', { quest: q.id, win: res.win ? 1 : 0, time: Math.round(res.time) });
  // Daily bounties this hunt met (story quests only; a debug trial or a replayed result pays nothing).
  if (res.win && !duplicate && !q.elite) { bty = payBounties(save, day, todays, res, { weapon: save.weapon, topples: hunt?.stats?.topples | 0 }); if (bty.length) persist(); }
  // The pet taken along grows with every hunt (wins more, strengthened beasts double).
  let petUp = null;
  { const p = petOf(save); if (p && !duplicate && p.lv < PET_MAX) { save.petCurve = 2; const all = (save.pets ||= {}), g = Math.min(PET_CAP - (all[p.kind] | 0), petGain(res.win, !!q.elite)); all[p.kind] = (all[p.kind] | 0) + g; const L = petLevel(all[p.kind]); petUp = { kind: p.kind, g, lv: L.lv, up: L.lv > p.lv }; persist(); } }
  $('resTitle').textContent = (watched ? t('watch_end') + ' · ' : '') + t(res.win ? 'res_win' : 'res_fail'); $('result').className = 'overlay ' + (res.win ? 'win' : 'fail');
  const st = hunt?.stats || { damage: 0, hits: 0, weak: 0, topples: 0 }, broken = Object.keys(res.broke || {}).filter((k) => res.broke[k]);
  const rows = [[t('time'), fmtT(res.time) + (rec ? ' · ' + t('record') : '') + (trial && !watched ? ' · DEBUG' : '')], [t('faints'), res.carts],
    [t('r_breaks'), broken.length ? broken.map((k) => partName(q.mon, k)).join(', ') : t('none')], [t('r_topples'), st.topples],
    [t('r_damage'), st.damage.toLocaleString() + (st.hits ? ' · ' + t('r_weak') + ' ' + Math.round(st.weak / st.hits * 100) + '%' : '')]];
  if (st.elem) rows.push([t('r_elem'), st.elem + ' · ' + Math.round(st.elem / Math.max(1, st.hits) * 100) + '%']);
  if (st.procs) rows.push([t('r_procs'), st.procs]);
  if (Number.isFinite(q.size)) rows.push([t('r_size'), sizeLabel(q.size) + (sizeRec ? ' · ' + t(sizeRec) : '')]);
  if (res.win && !trial) { rows.push([t('reward'), q.shards + ' ' + t('currency')], [t('gold'), '+' + q.gold]); }
  if (res.win && res.captured) rows.push(['💤 ' + t('r_capture'), typeof captureBonus === 'function' && !trial && !duplicate ? '+' + captureBonus(q.shards) + ' ' + t('currency') : '✓']);
  { const fg = hunt?.stats?.field; if (fg?.tried && typeof fieldPay === 'function') rows.push(['🎯 ' + t('r_field'), fg.done + '/' + fg.tried + (res.win && fg.done && !trial && !duplicate ? ' · +' + fieldPay(q.shards) * fg.done + ' ' + t('currency') : '')]); }
  if (res.win && res.picked && !trial) rows.push(['✨ ' + t('r_picked'), Object.entries(res.picked).map(([k, n]) => matName(k) + (n > 1 ? ' ×' + n : '')).join(', ')]);
  if (res.win && res.shed && !trial) rows.push(['🐾 ' + t(res.felled ? 'r_felled' : 'r_shed').replace('{i}', t('mon_' + res.intruder)), Object.entries(res.shed).map(([k, n]) => matName(k) + (n > 1 ? ' ×' + n : '')).join(', ')]);
  for (const b of bty) rows.push(['📜 ' + t('bty_paid'), `${btyName(b)} · ${btyPay(b)}`]);
  if (strk && (strk.n || strk.broke)) rows.push(['🔥 ' + t('strk_row'), strk.n ? t('strk_now').replace('{n}', strk.n) + (strk.pay ? ' · +' + Math.round(strk.share * 100) + '% (+' + strk.pay + ' ' + t('currency') + ')' : ' · ' + t('strk_next').replace('{p}', Math.round(streakShare(strk.n + 1) * 100))) : t('strk_broke').replace('{n}', strk.was)]);
  if (mst) rows.push(['⚔ ' + t('mst_row').replace('{w}', t('w_' + mst.w)), t('mst_lv').replace('{n}', mst.lv) + (mst.up ? ' · ' + t('mst_up') + (mst.pay ? ' (+' + mst.pay + ' ' + t('currency') + ')' : '') : '') + (mst.need ? ' · ' + t('mst_need').replace('{n}', mst.need) : mst.lv >= MAX_MASTERY ? ' · ' + t('mst_max') : '')]);
  // Hunt records (#62): biggest blow and longest chain, against this weapon's bests.
  { const r = typeof noteRecords === 'function' ? noteRecords(save, save.weapon, st, !duplicate) : null;
    if (r) { if (!duplicate && (r.newHit || r.newChain)) persist();
      const cell = (v, best, nw) => v.toLocaleString() + (nw ? ' · ' + t('rec_new') : best ? ' · ' + t('rec_best').replace('{n}', best.toLocaleString()) : '');
      if (r.hit) rows.push(['💥 ' + t('rec_hit'), cell(r.hit, r.bestHit, r.newHit && r.bestHit > 0)]);
      if (r.chain > 1) rows.push(['🔗 ' + t('rec_chain'), cell(r.chain, r.bestChain, r.newChain && r.bestChain > 0)]); } }
  if (petUp) rows.push([t('pet'), `${t('pet_' + petUp.kind)} +${petUp.g} XP` + (petUp.up ? ' · ' + t('pet_lvup').replace('{n}', petUp.lv) : '')]);
  $('resRows').innerHTML = (rk ? `<div class="rrank g-${rk.grade}"><b>${rk.grade}</b><span>${t('rank_score').replace('{n}', rk.score)}${rankNew ? ' · ' + t('rank_new') : ''}<small>${t('rank_parts').replace('{t}', rk.time).replace('{f}', rk.faint).replace('{p}', rk.parts)}</small>${rk.bonus && !trial && !duplicate ? `<em>+${rk.bonus} ${t('currency')}</em>` : ''}</span></div>` : '') + rows.map(([a, b]) => `<div><span>${a}</span><b>${b}</b></div>`).join('');
  if (faster) {
    const timeRow = $('resRows').querySelector('div:not(.rrank) > b');
    if (timeRow) {
      const badge = document.createElement('small'); badge.className='best-delta';
      badge.textContent=faster; timeRow.appendChild(badge);
    }
  }
  { const met = goalsMet(q, MONSTERS[q.mon], res), fresh = goals?.fresh || 0, per = Math.round(q.shards * .5);
    $('resGoals').innerHTML = `<h4>${t('goals')}${goals?.bonus ? `<em>+${goals.bonus} ${t('currency')}</em>` : ''}</h4>`
      + questGoals(q, MONSTERS[q.mon]).map((g, i) => `<div class="rg ${met & g.bit ? 'on' : ''} ${fresh & g.bit ? 'new' : ''}" style="--d:${.25 + i * .22}s"><i></i><span>${goalName(q, g)}</span>${fresh & g.bit ? `<b>${t('g_new')}${g.bit > 1 ? ' +' + per : ''}</b>` : ''}</div>`).join('')
      + (goals?.medal ? `<div class="rmedal">${MEDAL}<span>${t('medal_get').replace('{m}', t('mon_' + q.mon))}</span></div>` : '')
      + (goals?.medal && !q.elite ? (() => { const n = medals(); return newlyOpen(n - 1, n).map((d) => `<div class="rdye" style="--c:${hex(d.col)}"><i></i><span>${t('dye_new').replace('{c}', t('dye_' + d.id))}</span></div>`).join(''); })() : '');
    if (fresh) [...Array(bits(fresh))].forEach((_, i) => setTimeout(() => sfx('goal'), 700 + i * 260));
    if (bty.length) setTimeout(() => sfx('medal'), 500);
    if (goals?.medal) setTimeout(() => sfx('medal'), 700 + bits(fresh) * 260 + 200); }
  $('resLoot').innerHTML = res.win && !trial ? `<h4>${t('loot')}</h4>` + (res.doom ? `<p class="rdoom">${t('r_doom')}</p>` : '') + Object.entries(res.loot).map(([k, n]) => `<span class="mt${k === STONE ? ' stone' : ''}">${k === STONE ? '✦ ' : ''}${matName(k)}: ${n}</span>`).join('') : '';
  const next = res.win && !trial ? nextUpgrades() : [];
  $('resNext').innerHTML = next.length ? `<h4>${t('r_next')}</h4>` + next.map((x) => `<div><b>${x.name}</b><span class="${x.ready ? 'ok' : 'no'}">${x.text}</span></div>`).join('') : '';
  const forge = !hunt?.session && next.some((x) => x.ready); $('resForge').hidden = !forge; $('resForge').textContent = t('to_forge');
  $('resBack').className = forge ? 'btn alt' : 'btn';
  $('resBack').textContent=t(hunt?.session?'back_lobby':'back');
  // Co-op host: offer the party the same monster again, or go pick another one to offer.
  const offer = !!hunt?.session && !!coop?.isHost?.();
  $('resAgain').hidden = !offer; $('resOther').hidden = !offer; $('resAgain').textContent = t('res_again'); $('resOther').textContent = t('res_other');
  const route = hunt.paired && res.win && q.id===PAIR[0] && (offer||!hunt.session) && pairOpen(save.clears);
  const follow=$('resPair');
  follow.hidden=!route;
  if(route)follow.textContent=t('pair_next')+' · '+t('mon_'+questById(PAIR[1]).mon);
  if(route){ $('resForge').hidden=true; $('resAgain').hidden=true; $('resBack').className='btn alt'; }
  follow.onclick=route?()=>{
    if(follow.hidden)return;
    follow.hidden=true;
    if(offer)coopNext(()=>coop?.choose(PAIR[1]));
    else startHunt(PAIR[1],null,null,true);
  }:null;
  if (offer) $('resBack').className = 'btn alt';
  $('resWait').hidden = !hunt?.session || offer; $('resWait').textContent = t('res_wait');
  $('result').hidden = false; $('touch').hidden = true;
}
function endHunt() {
  ++loadGeneration;if(practice)clearPracticeInput(input,$('touch'));practice?.dispose();practice=null;
  input.releaseAll?.();if(document.pointerLockElement)document.exitPointerLock();
  $('assetLoad').hidden=true;$('practiceHud').hidden=true;$('pause').hidden=true;
  clearCombatUI();
  if (hunt) { hunt.debug?.dispose(); hunt.dispose(); hunt = null; }
  input.enabled = false; input.clear(); document.body.classList.remove('hunting');
  $('hud').hidden = true; $('touch').hidden = true; $('result').hidden = true; $('hub').hidden = false;
  const open = ALLQ.filter(unlocked); if (!open.find((q) => q.id === sel)) sel = QUESTS.filter(unlocked).at(-1).id;
  makePreview(); renderHub();
}
$('resForge').onclick = () => { sfx('ui'); tab = 'forge'; forgePage = 'weapon'; forgeKind = save.weapon; forgeSel = null; shell ? shell.go(endHunt, false) : endHunt(); };
$('resBack').onclick = () => { sfx('ui'); const wasCoop=!!hunt?.session; const back = () => { endHunt(); if(wasCoop)coop?.waiting(); }; shell ? shell.go(back, false) : back(); };
// Co-op host after a hunt: back to the room with the next hunt offered to everyone.
function coopNext(then) { sfx('ui'); const back = () => { endHunt(); coop?.waiting(); then(); }; shell ? shell.go(back, false) : back(); }
$('resAgain').onclick = () => { const q = coop?.plan?.quest; coopNext(() => q && coop?.choose(q)); };
$('resOther').onclick = () => coopNext(() => coop?.pickNext());

function resize() {
  const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return;
  renderer.setSize(w, h, false);
  if (hunt) hunt.resize(w, h); if (preview) { preview.cam.aspect = w / h; preview.cam.updateProjectionMatrix(); }
}
window.addEventListener('resize', resize); window.addEventListener('orientationchange', () => setTimeout(resize, 200));

let last = performance.now();
function loop(now) {
  const dt = Math.min(.1, (now - last) / 1000); last = now;
  // A graphics change made mid-hunt reloads once the player is back in the solo hub.
  // A cloud save picked mid-hunt replaces this device's save once the player is back in the hub.
  if (pendingAdopt && !hunt && !coop) { try { localStorage.setItem(SAVE_KEY, JSON.stringify(pendingAdopt)); } catch (_) { /* full */ } pendingAdopt = null; location.reload(); return; }
  if (pendingReload && !hunt && !coop) { const href = pendingReload; pendingReload = null; location.replace(href); }
  void setHubBgm(!hunt && !document.hidden && $('title').hidden);
  try { if (hunt) {forgeShow?.end(); hunt.view = huntView; hunt.frame(dt); hunt.musicCue?.(); updatePractice();} else if (fitting) { fitting.render(); } else if (forgeShow) { shell?.update(dt, now); if (!forgeShow.hold) forgeShow.frame(dt); } else if (preview) { shell?.update(dt, now); framePreview(dt); } } catch (err) { console.error('[beasthunt]', err); }
  requestAnimationFrame(loop);
}
// Hub shell: title, system menu, key / pad navigation, fades. It drives the hub through its own buttons.
const clickIn = (root, sel) => $(root).querySelector(sel)?.click();
let shell = null;
makePreview(); renderHub();
shell = attachHubShell({ t, sfx, initAudio, renderHub,
  isBusy: () => !!hunt || !!coop || !!fitting || !!forgeShow || !$('result').hidden || !$('assetLoad').hidden,
  select(dir) { if (tab !== 'quest') $('tabQuest').click(); const cards = [...$('quests').querySelectorAll('[data-q]:not(:disabled)')], i = cards.findIndex(el => el.classList.contains('sel')); if (cards.length > 1) cards[(i + dir + cards.length) % cards.length].click(); },
  weapon(dir) { const ks = Object.keys(WTYPES), i = ks.indexOf(save.weapon); clickIn('loadout', `[data-w="${ks[(i + dir + ks.length) % ks.length]}"]`); },
  toggleTab() { const i = HUB_TABS.findIndex(([k]) => k === tab); $('tab' + HUB_TABS[(i + 1) % HUB_TABS.length][1]).click(); },
  depart() { if (tab !== 'quest') $('tabQuest').click(); else $('depart').click(); },
});
// ---------- cloud save (signed-in cocy.io accounts only) ----------
const W = () => (typeof SharedWallet !== 'undefined' && SharedWallet._initialized ? SharedWallet : null);
const fmtWhen = (ms) => new Date(ms).toLocaleString(getLang() === 'zh-TW' ? 'zh-TW' : getLang(), { month: 'numeric', day: 'numeric', hour: '2-digit', minute: '2-digit' });
function renderCloudRow() {
  const row = $('cloudRow'); if (!row || !cloud) return;
  const st = cloud.state, member = !!cloud.member();
  const text = !member ? t('cloud_guest') : st === 'on' ? t('cloud_on') + (cloud.lastAt ? ' · ' + fmtWhen(cloud.lastAt) : '') : t('cloud_' + st);
  row.innerHTML = `<span>☁ ${t('cloud')}</span><em></em>` + (member ? `<button type="button" class="chip" id="cloudNow" ${st === 'on' ? '' : 'disabled'}>${t('cloud_now')}</button>` : `<button type="button" class="chip" id="cloudLogin">${t('login')}</button>`);
  row.querySelector('em').textContent = text;
}
$('setForm').addEventListener('click', (e) => {
  if (e.target.id === 'cloudLogin') { W()?.showLogin?.(); $('settings').hidden = true; }
  else if (e.target.id === 'cloudNow') { sfx('ui'); void cloud.push(); }
});
function cloudChoice(kind, remote) {
  const o = document.createElement('div'); o.className = 'overlay'; o.id = 'cloudPick'; o.style.zIndex = 25;
  const sum = (sv) => `${Object.keys(sv?.clears || {}).length} ${t('cloud_clears')} · ${(sv?.shards || 0).toLocaleString()} ${t('currency')}`;
  o.innerHTML = `<div class="card"><div class="pauseTitleLike"></div><p class="cp1"></p><p class="cp2"></p><button class="btn" data-pick="cloud"></button><button class="btn alt" data-pick="device"></button><button class="btn alt" data-pick=""></button></div>`;
  o.querySelector('.pauseTitleLike').textContent = '☁ ' + t('cloud');
  o.querySelector('.cp1').textContent = t(kind === 'askUp' ? 'cloud_ask_up' : 'cloud_ask');
  o.querySelector('.cp2').textContent = kind === 'askUp' ? t('cloud_this_device') + ': ' + sum(save) : `${t('cloud_saved_at')} ${fmtWhen(remote.at)} · ${sum(remote.save)} / ${t('cloud_this_device')}: ${sum(save)}`;
  const [a, b, c] = o.querySelectorAll('button');
  a.textContent = t('cloud_use_cloud'); b.textContent = t(kind === 'askUp' ? 'cloud_upload' : 'cloud_keep_device'); c.textContent = t('cloud_later');
  if (kind === 'askUp') a.hidden = true;
  o.addEventListener('click', (e) => { const btn = e.target.closest('button'); if (!btn) return; sfx('ui'); o.remove(); cloud.choose(btn.dataset.pick || null, remote); renderCloudRow(); });
  $('stage').appendChild(o);
}
cloud = new CloudSave({
  wallet: W, getSave: () => save, onChoice: cloudChoice, onStatus: () => renderCloudRow(),
  onAdopt(next) { pendingAdopt = next; },
});
cloud.start();
document.addEventListener('visibilitychange', () => { if (document.hidden) void cloud.flush(); });
renderHub(); requestAnimationFrame(loop);
window.__bh = { get hunt() { return hunt; }, get music() { return bgmDebug(); }, save, start: startHunt, end: endHunt, input, get coop() { return coop; }, get forge() { return forgeShow; }, step(dt, n = 1) { if (!hunt) return; hunt.skipRender = true; for (let i = 0; i < n; i++) hunt.frame(dt); hunt.skipRender = false; } };

if (new URLSearchParams(location.search).has("room") || sessionStorage.getItem("bh_room")) $("coop").click();
