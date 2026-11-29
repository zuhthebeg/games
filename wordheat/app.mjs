import { LEVELS, decodeAI, chooseGuess, chooseHints, mulberry } from './ai.mjs';

const WORKER = 'wss://relay-do-poc.zuhejbeg.workers.dev';
const HTTP = WORKER.replace(/^wss/, 'https');
const GT = 'wordheat';
const MAXP = 4, MINP = 2, MIN_HINTS = 3, MAX_HINTS = 5, MIN_HEAT = 20, MAX_GUESS = 3, GONE_MS = 25000;
const AI_ID = 'ai-rudolph';
const BOX = [['#a8303c','#f3c969'],['#2c7d4f','#f7f3ea'],['#b8892c','#7a1f2a'],['#2b5d8a','#f3c969'],['#d9d2c3','#b8323f'],['#5e3570','#f7f3ea']];
const $ = (id) => document.getElementById(id);
const view = $('view');
const enc = new TextEncoder(), dec = new TextDecoder();

function esc(s){ return String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); }
function b64(buf){ const u = new Uint8Array(buf); let s = ''; for (let i=0;i<u.length;i++) s += String.fromCharCode(u[i]); return btoa(s); }
function unb64(s){ const b = atob(s); const u = new Uint8Array(b.length); for (let i=0;i<b.length;i++) u[i] = b.charCodeAt(i); return u; }
function rid(n){ const A = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; const r = crypto.getRandomValues(new Uint8Array(n)); let s = ''; for (const x of r) s += A[x % A.length]; return s; }
function lsGet(k){ try { return localStorage.getItem(k) || ''; } catch(e){ return ''; } }
function lsSet(k, v){ try { localStorage.setItem(k, v); } catch(e){} }
/* 탭마다 독립 신분. 한 기기에서 여러 탭으로도 한 판이 되고, 새로고침은 같은 신분을 유지한다. */
let _uid = '';
function myId(){
  if (_uid) return _uid;
  try { _uid = sessionStorage.getItem('wh_uid') || ''; } catch(e){}
  if (!_uid){ _uid = 'u-' + rid(8).toLowerCase(); try { sessionStorage.setItem('wh_uid', _uid); } catch(e){} }
  return _uid;
}
function norm(w){ return String(w || '').trim().replace(/\s+/g, '').slice(0, 20); }
function heatColor(s){ if (s>=90) return '#ff6a52'; if (s>=75) return '#ff9a4a'; if (s>=60) return '#f3c969'; if (s>=45) return '#d8de72'; if (s>=25) return '#a3dcb4'; return '#8cc8ff'; }
function heatWord(s){ if (s>=90) return '불타요'; if (s>=75) return '뜨거워요'; if (s>=60) return '따뜻해요'; if (s>=45) return '미지근해요'; if (s>=25) return '서늘해요'; return '꽁꽁 얼었어요'; }

/* ---------- data ---------- */
const DATA = { meta:null, vocab:null, idx:null, rows:{}, names:{}, ai:null };
async function loadData(){
  if (DATA.meta) return;
  const [m, v] = await Promise.all([
    fetch('./ko/meta.json').then(r => { if (!r.ok) throw new Error('meta'); return r.json(); }),
    fetch('./ko/vocab.txt').then(r => { if (!r.ok) throw new Error('vocab'); return r.text(); })
  ]);
  DATA.meta = m;
  DATA.vocab = v.split('\n').filter(Boolean);
  DATA.idx = new Map();
  DATA.vocab.forEach((w,i) => { if (!DATA.idx.has(w)) DATA.idx.set(w, i); });
}
async function rowName(word){
  if (DATA.names[word]) return DATA.names[word];
  const h = new Uint8Array(await crypto.subtle.digest('SHA-256', enc.encode('wordheat-v2|' + word)));
  let hex = ''; for (let i=0;i<8;i++) hex += h[i].toString(16).padStart(2, '0');
  return (DATA.names[word] = hex);
}
async function loadRow(word){
  if (DATA.rows[word]) return DATA.rows[word];
  const n = await rowName(word);
  const r = await fetch('./ko/rows/' + n + '.bin');
  if (!r.ok) throw new Error('row');
  return (DATA.rows[word] = new Uint8Array(await r.arrayBuffer()));
}
async function loadAI(){
  if (DATA.ai) return DATA.ai;
  const r = await fetch('./ko/ai.bin'); if (!r.ok) throw new Error('ai');
  return (DATA.ai = decodeAI(await r.arrayBuffer(), DATA.meta.secrets.length));
}

/* ---------- state ---------- */
function R(){ return { sc:false, hints:[], hd:false, gs:{}, rv:null, top:null, gl:null }; }
function newBoard(nick){ return { v:0, nick:nick || '', pk:null, gid:null, pl:null, rd:{1:R(),2:R()}, adv:{1:false,2:false} }; }
function newPriv(){ return { secret:{1:null,2:null}, used:[], onMe:{1:{},2:{}}, att:{1:{},2:{}}, pend:{}, posted:false }; }
const S = {
  screen:'home', nick: lsGet('wh_nick').slice(0,12), level: (lsGet('wh_level') in LEVELS) ? lsGet('wh_level') : 'normal',
  mode:null, room:null, net:null, roster:{ players:[], hostUser:null, connections:0 }, ready:false,
  G:null, boards:{}, bj:{}, frozen:{}, seen:{}, doneG:[], me:newBoard(''), priv:newPriv(),
  msg:'', msgErr:false, tmsg:{}, chat:[], unread:0, openBox:null, rooms:null, lastKey:'', sig:'', rank:null
};

function players(){ return S.G ? S.G.players.map(p => p.u) : []; }
function boardOf(u){
  if (u === myId()) return S.me;
  if (!S.G) return null;
  const b = S.boards[u]; if (b && b.gid === S.G.gid) return b;
  const f = S.frozen[u]; if (f && f.gid === S.G.gid) return f;
  return null;
}
function nickOf(u){
  if (u === myId()) return S.me.nick || '나';
  const b = boardOf(u) || S.boards[u]; if (b && b.nick) return b.nick;
  const p = S.G && S.G.players.find(p => p.u === u); return (p && p.n) || '참가자';
}
function inRoster(u){ return S.roster.players.some(p => p.user === u); }
function gone(u){
  if (u === myId() || S.mode !== 'net' || !S.G) return false;
  if (inRoster(u)) return false;
  return Date.now() - Math.max(S.seen[u] || 0, S.G.at || 0) > GONE_MS;
}
function active(){ return players().filter(u => !gone(u)); }
function rd(u, r){ const b = boardOf(u); return b && b.rd ? b.rd[r] : null; }
function guessDone(D, A, r){ const d = rd(D, r); const g = d && d.gs ? d.gs[A] : null; return !!g && (g.hit >= 0 || g.n >= MAX_GUESS); }
function advOf(u, r){ const b = boardOf(u); return !!(b && b.adv && b.adv[r]); }
function curRound(){ return active().every(u => advOf(u, 1)) ? 2 : 1; }
function isFinal(){ const a = active(); return a.length > 0 && a.every(u => advOf(u, 2)); }
function phase(r){
  const a = active();
  if (!a.every(u => { const d = rd(u, r); return d && d.sc; })) return 'box';
  if (!a.every(u => { const d = rd(u, r); return d && d.hd; })) return 'hint';
  for (const D of a) for (const A of a) if (A !== D && !guessDone(D, A, r)) return 'guess';
  return 'reveal';
}
function scores(){
  const t = {};
  for (const u of players()) t[u] = { att:0, def:0, r:{1:0,2:0}, tot:0 };
  for (const r of [1,2]){
    const m = r === 2 ? 2 : 1;
    for (const D of players()){
      const d = rd(D, r); if (!d || !d.gs) continue;
      for (const A of Object.keys(d.gs)){
        if (!t[A] || A === D) continue;
        const g = d.gs[A]; const n = Math.min(g.n|0, MAX_GUESS);
        if (g.hit >= 0 && g.hit < MAX_GUESS){
          const p = [6,3,1][g.hit] * m; t[A].att += p; t[A].r[r] += p;
          const dp = (g.hit * (g.hit + 1) / 2) * m; t[D].def += dp; t[D].r[r] += dp;
        } else {
          const dp = (n * (n + 1) / 2) * m; t[D].def += dp; t[D].r[r] += dp;
        }
      }
    }
  }
  for (const u in t) t[u].tot = t[u].att + t[u].def;
  return t;
}

/* ---------- pairwise sealing: 추측과 그 결과는 공격자·수비자 두 사람만 열 수 있다 ---------- */
let KP = null; const PKC = {};
async function initKeys(saved){
  if (saved && saved.jwk && saved.pub){
    try {
      const priv = await crypto.subtle.importKey('jwk', saved.jwk, { name:'ECDH', namedCurve:'P-256' }, true, ['deriveKey']);
      KP = { privateKey:priv, jwk:saved.jwk, pub:saved.pub }; S.me.pk = saved.pub; return;
    } catch(e){}
  }
  const kp = await crypto.subtle.generateKey({ name:'ECDH', namedCurve:'P-256' }, true, ['deriveKey']);
  const jwk = await crypto.subtle.exportKey('jwk', kp.privateKey);
  const pub = b64(await crypto.subtle.exportKey('raw', kp.publicKey));
  KP = { privateKey:kp.privateKey, jwk, pub }; S.me.pk = pub;
}
async function pairKey(u){
  const b = S.boards[u] || S.frozen[u]; if (!b || !b.pk || !KP) return null;
  const c = PKC[u]; if (c && c.pk === b.pk) return c.key;
  try {
    const pub = await crypto.subtle.importKey('raw', unb64(b.pk), { name:'ECDH', namedCurve:'P-256' }, false, []);
    const key = await crypto.subtle.deriveKey({ name:'ECDH', public:pub }, KP.privateKey, { name:'AES-GCM', length:256 }, false, ['encrypt','decrypt']);
    PKC[u] = { pk:b.pk, key }; return key;
  } catch(e){ return null; }
}
async function seal(to, obj){
  if (S.mode === 'ai'){
    if (to === AI_ID) setTimeout(() => { if (AI) AI.onPriv(obj); }, 150);
    return true;
  }
  if (!S.G) return false;
  const key = await pairKey(to); if (!key) return false;
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const ad = enc.encode(S.G.gid + '|' + myId() + '|' + to);
  const ct = await crypto.subtle.encrypt({ name:'AES-GCM', iv, additionalData:ad }, key, enc.encode(JSON.stringify(obj)));
  send({ t:'s', g:S.G.gid, to, iv:b64(iv), c:b64(ct) });
  return true;
}
async function unseal(from, d){
  const key = await pairKey(from); if (!key) return null;
  try {
    const ad = enc.encode(d.g + '|' + from + '|' + myId());
    const pt = await crypto.subtle.decrypt({ name:'AES-GCM', iv:unb64(d.iv), additionalData:ad }, key, unb64(d.c));
    return JSON.parse(dec.decode(pt));
  } catch(e){ return null; }
}

/* ---------- net ---------- */
function send(o){ if (S.mode === 'net' && S.net) S.net.sendRt(o); }
let _lastSent = '';
function pushBoard(force){
  if (S.mode !== 'net' || !S.net) return;
  const j = JSON.stringify(S.me);
  if (!force && j === _lastSent) return;
  _lastSent = j; send({ t:'b', b:S.me });
}
function bump(){ S.me.v++; pushBoard(true); save(); render(); if (AI) AI.poke(); }
function setNet(txt, cls){ const n = $('net'); if (!n) return; n.hidden = !txt; n.textContent = txt || ''; n.className = 'pill' + (cls ? ' ' + cls : ''); }
function save(){
  if (S.mode !== 'net' || !S.room) return;
  try { sessionStorage.setItem('wh2:' + S.room, JSON.stringify({ G:S.G, me:S.me, priv:S.priv, key:KP && { jwk:KP.jwk, pub:KP.pub }, ready:S.ready, doneG:S.doneG })); } catch(e){}
}
function restore(room){ try { return JSON.parse(sessionStorage.getItem('wh2:' + room) || 'null'); } catch(e){ return null; } }
function forget(room){ try { sessionStorage.removeItem('wh2:' + room); } catch(e){} }

let _rc = null;
function openSocket(){
  if (S.net){ try { S.net.onPreStartFail = null; S.net.leaveRoom(); } catch(e){} }
  const n = new MultiplayerWSClient({ workerBase:WORKER, room:S.room, userId:myId(), nickname:S.me.nick, gameType:GT });
  S.net = n;
  n.onOpen = () => { setNet('연결됨', 'live'); n.setReady(!!S.ready); pushBoard(true); render(); };
  n.onPreStartFail = () => { if (S.net !== n) return; setNet('다시 연결하는 중…', 'off'); if (!_rc) _rc = setTimeout(() => { _rc = null; if (S.mode === 'net' && S.room && S.net === n) openSocket(); }, 2000); };
  n.onRoster = (d) => {
    S.roster = { players:(d && d.players) || [], hostUser:(d && d.hostUser) || null, connections:(d && d.connections) || 0 };
    const now = Date.now(); S.roster.players.forEach(p => { S.seen[p.user] = now; });
    pushBoard(true); render();
  };
  n.onPresence = () => pushBoard(true);
  n.onRt = (from, d) => { if (from === myId()) return; onNet(from, d); };
  n.onRoomClosed = () => setNet('방이 닫혔어요', 'off');
}
function joinRoom(code, saved){
  S.mode = 'net'; S.room = code; S.screen = S.G ? 'game' : 'room';
  const u = new URL(location.href); u.searchParams.delete('room'); u.searchParams.delete('relay'); u.searchParams.set('r', code);
  history.replaceState(null, '', u.pathname + u.search);
  setNet('연결 중…', '');
  openSocket(); save(); render();
}
async function onNet(from, d){
  if (!d || typeof d !== 'object') return;
  S.seen[from] = Date.now();
  if (d.t === 'b' && d.b && typeof d.b === 'object'){
    const b = d.b, old = S.boards[from];
    if (old && old.gid === b.gid && (b.v|0) < (old.v|0)) return;
    const j = JSON.stringify(b); if (S.bj[from] === j) return;
    if (old && S.G && old.gid === S.G.gid && b.gid !== S.G.gid) S.frozen[from] = old;
    S.bj[from] = j; S.boards[from] = b;
    if (b.gid && Array.isArray(b.pl)) considerStart(from, b.gid, b.pl);
    afterChange();
  } else if (d.t === 'start' && d.gid && Array.isArray(d.pl)){
    considerStart(from, d.gid, d.pl);
  } else if (d.t === 's'){
    if (d.to !== myId() || !S.G || d.g !== S.G.gid) return;
    const o = await unseal(from, d); if (o) onPriv(from, o);
  } else if (d.t === 'c' && typeof d.m === 'string'){
    S.chat.push({ n:nickOf(from), m:d.m.slice(0,160) }); if (S.chat.length > 40) S.chat.shift();
    S.unread++; render();
  }
}
function considerStart(from, gid, pl){
  if (S.mode !== 'net' || S.doneG.includes(gid)) return;
  if (S.G && S.G.gid === gid) return;
  if (S.G && !isFinal()) return;      /* 진행 중인 판은 끊지 않는다 */
  if (S.screen !== 'room') return;
  if (!pl.some(p => p && p.u === myId())) { render(); return; }
  beginGame(gid, pl.filter(p => p && typeof p.u === 'string').slice(0, MAXP).map(p => ({ u:p.u, n:String(p.n || '').slice(0,12) })), from);
}
function beginGame(gid, pl, host){
  S.G = { gid, players:pl, host, at:Date.now() };
  const pk = S.me.pk; S.me = newBoard(S.nick); S.me.pk = pk; S.me.gid = gid;
  if (host === myId()) S.me.pl = pl;
  S.priv = newPriv(); S.openBox = null; S.msg = ''; S.tmsg = {}; S.frozen = {}; S.screen = 'game';
  if (S.net){ S.ready = false; S.net.setReady(false); }
  bump();
}
function afterChange(){
  if (S.G){ let ch = false; for (const r of [1,2]) if (maybeReveal(r)) ch = true; if (ch){ bump(); return; } }
  render();
}
function tickRules(){
  if (!S.G) return;
  let ch = false; for (const r of [1,2]) if (maybeReveal(r)) ch = true;
  if (ch){ bump(); return; }
  const sig = active().join(',') + '|' + curRound() + '|' + phase(curRound()) + '|' + isFinal();
  if (sig !== S.sig){ S.sig = sig; render(); }
}
function maybeReveal(r){
  const d = S.me.rd[r]; const secret = S.priv.secret[r];
  if (!d || d.rv || !secret) return false;
  const others = active().filter(u => u !== myId());
  if (!others.length || !d.hd) return false;
  if (!others.every(A => guessDone(myId(), A, r))) return false;
  d.rv = secret; d.top = (DATA.meta.reveal[secret] || []).slice(0, 8); d.gl = S.priv.onMe[r];
  return true;
}
async function onPriv(from, o){
  if (!S.G || !players().includes(from) || !o) return;
  const r = o.r | 0; if (r !== 1 && r !== 2) return;
  if (o.k === 'g') await scoreGuess(from, r, norm(o.w));
  else if (o.k === 'res' && Array.isArray(o.list)){
    S.priv.att[r][from] = o.list.slice(0, MAX_GUESS).map(g => ({ w:String(g.w).slice(0,20), s:g.s|0, ok:!!g.ok }));
    const p = S.priv.pend[from];
    if (p && p.r === r && S.priv.att[r][from].some(g => g.w === p.w)){ delete S.priv.pend[from]; delete S.tmsg[from]; }
    save(); render();
  }
}
async function scoreGuess(att, r, w){
  const secret = S.priv.secret[r]; if (!secret || !w) return;
  const lists = S.priv.onMe[r]; const list = lists[att] || (lists[att] = []);
  const done = () => list.some(g => g.ok) || list.length >= MAX_GUESS;
  if (!list.some(g => g.w === w) && !done() && phase(r) === 'guess'){
    const row = await loadRow(secret);
    if (!list.some(g => g.w === w) && !done()){
      const i = DATA.idx.get(w); const s = i === undefined ? 0 : row[i]; const ok = w === secret;
      list.push({ w, s, ok });
      S.me.rd[r].gs[att] = { n:list.length, hit:list.findIndex(g => g.ok) };
      maybeReveal(r); bump();
    }
  }
  if (S.mode === 'ai' && att === AI_ID){ const l = list.slice(); setTimeout(() => { if (AI) AI.onPriv({ k:'res', r, list:l }); }, 150); }
  else seal(att, { k:'res', r, list });
}
function resendPending(){
  for (const [to, p] of Object.entries(S.priv.pend)){
    if (!S.G || p.r !== curRound() || gone(to)) { delete S.priv.pend[to]; continue; }
    seal(to, { k:'g', r:p.r, w:p.w });
  }
}

/* ---------- actions ---------- */
function flash(m, err){ S.msg = m; S.msgErr = !!err; render(); }
function flashT(u, m, err){ S.tmsg[u] = { m, err:!!err }; render(); }
async function pickWord(word){
  const r = curRound(); if (S.me.rd[r].sc || S.priv.used.includes(word)) return;
  try { await loadRow(word); } catch(e){ return flash('단어 표를 불러오지 못했어요. 다시 눌러 주세요.', true); }
  if (S.me.rd[r].sc) return;
  S.priv.secret[r] = word; S.priv.used.push(word); S.me.rd[r].sc = true; S.openBox = null; S.msg = ''; bump();
}
async function submitHint(w){
  const r = curRound(); const d = S.me.rd[r]; if (d.hd) return;
  w = norm(w); if (!w) return;
  if (!DATA.idx.has(w)) return flash('단어장에 없는 단어예요. 다른 명사를 써 보세요.', true);
  const secret = S.priv.secret[r];
  if (w === secret) return flash('숨긴 단어 자체는 힌트로 낼 수 없어요.', true);
  if (w.includes(secret) || secret.includes(w)) return flash('숨긴 단어가 그대로 드러나는 힌트예요.', true);
  if (d.hints.some(h => h.w === w)) return flash('이미 낸 힌트예요.', true);
  const row = await loadRow(secret); const s = row[DATA.idx.get(w)];
  if (d.hd || d.hints.some(h => h.w === w)) return;
  if (s < MIN_HEAT) return flash('온도 ' + s + ' — 너무 멀어요. 온도 ' + MIN_HEAT + ' 이상인 단어만 힌트가 돼요.', true);
  d.hints.push({ w, s });
  if (s >= 90){ d.hd = true; S.msg = '온도 ' + s + '. 너무 가까워서 힌트가 끝났어요.'; }
  else if (d.hints.length >= MAX_HINTS){ d.hd = true; S.msg = '힌트 ' + MAX_HINTS + '개를 모두 냈어요.'; }
  else S.msg = '온도 ' + s + ' · ' + heatWord(s) + (d.hints.length < MIN_HINTS ? ' · ' + (MIN_HINTS - d.hints.length) + '개 더 내야 해요' : '');
  S.msgErr = false; bump();
}
function endHints(){ const r = curRound(); const d = S.me.rd[r]; if (d.hints.length < MIN_HINTS) return flash('힌트는 ' + MIN_HINTS + '개 이상 내야 해요.', true); d.hd = true; S.msg = ''; bump(); }
function submitGuess(target, w){
  const r = curRound(); w = norm(w); if (!w) return;
  const mine = S.priv.att[r][target] || [];
  if (mine.some(g => g.ok) || mine.length >= MAX_GUESS) return;
  if (!DATA.idx.has(w)) return flashT(target, '단어장에 없는 단어예요.', true);
  if (mine.some(g => g.w === w)) return flashT(target, '이미 낸 추측이에요.', true);
  if (S.priv.pend[target]) return flashT(target, '앞의 추측을 확인하는 중이에요…', false);
  S.priv.pend[target] = { r, w }; save();
  flashT(target, '확인하는 중…', false);
  seal(target, { k:'g', r, w });
}
function advance(){ const r = curRound(); if (phase(r) !== 'reveal') return; S.me.adv[r] = true; S.msg = ''; bump(); }
function sendChat(m){ m = String(m || '').trim().slice(0,160); if (!m) return; S.chat.push({ n:'나', m }); if (S.chat.length > 40) S.chat.shift(); send({ t:'c', m }); render(); }
function hostStart(){
  const ps = S.roster.players;
  if (!canStart()) return;
  const pl = ps.slice(0, MAXP).map(p => ({ u:p.user, n:String(p.nick || '').slice(0,12) }));
  const gid = 'g' + rid(8);
  send({ t:'start', gid, pl });
  beginGame(gid, pl, myId());
}
function canStart(){
  const ps = S.roster.players; const me = myId();
  return S.roster.hostUser === me && ps.length >= MINP && ps.length <= MAXP && ps.some(p => p.user === me) && ps.filter(p => p.user !== me).every(p => p.ready);
}
function toggleReady(){ S.ready = !S.ready; if (S.net) S.net.setReady(S.ready); save(); render(); }
function backToRoom(){
  if (S.G) S.doneG.push(S.G.gid);
  S.G = null; const pk = S.me.pk; S.me = newBoard(S.nick); S.me.pk = pk; S.priv = newPriv(); S.frozen = {};
  S.screen = 'room'; S.ready = false; if (S.net) S.net.setReady(false); S.msg = ''; bump();
}
function leaveAll(){
  if (S.net){ try { S.net.onPreStartFail = null; S.net.leave(); } catch(e){} }
  if (S.room) forget(S.room);
  AI = null; S.net = null; S.mode = null; S.room = null; S.G = null; S.boards = {}; S.bj = {}; S.frozen = {}; S.chat = []; S.unread = 0;
  S.roster = { players:[], hostUser:null, connections:0 }; S.ready = false;
  const pk = S.me.pk; S.me = newBoard(S.nick); S.me.pk = pk; S.priv = newPriv();
  history.replaceState(null, '', location.pathname); setNet('', '');
  S.screen = 'home'; S.msg = ''; render(); loadRooms();
}

/* ---------- AI 루돌프: 자기 단어의 채점 줄만 읽고, 상대 단어는 공개 힌트와 별도 추정표로만 추리한다 ---------- */
let AI = null;
function makeAI(level){
  const L = LEVELS[level] || LEVELS.normal;
  const rnd = mulberry(crypto.getRandomValues(new Uint32Array(1))[0]);
  const b = newBoard('루돌프'); b.gid = S.G.gid;
  S.boards[AI_ID] = b;
  let secret = { 1:null, 2:null }; const used = [], onMe = { 1:[], 2:[] }, att = { 1:[], 2:[] }, plan = {};
  let waiting = null, next = Date.now() + 900, busy = false;
  const think = () => L.think[0] + rnd() * (L.think[1] - L.think[0]);
  const changed = () => { b.v++; afterChange(); };
  function fallback(row, w0, need, have){
    const out = []; const order = [];
    for (let i=0;i<Math.min(20000, DATA.vocab.length);i++){ const s = row[i]; if (s >= MIN_HEAT && s < 90) order.push(i); }
    order.sort((a,c) => row[c] - row[a]);
    for (const i of order){ const w = DATA.vocab[i]; if (out.length >= need) break; if (w.length < 2 || w.includes(w0) || w0.includes(w) || have.includes(w) || out.includes(w)) continue; out.push(w); }
    return out;
  }
  function guessWord(r){
    const hb = S.me; const hints = hb.rd[r].hints || [];
    const prev = r === 2 && hb.rd[1].rv ? [hb.rd[1].rv] : [];
    const tried = new Set(att[r].map(g => g.w)); const cands = [];
    DATA.meta.secrets.forEach((w, ci) => {
      if (tried.has(w) || prev.includes(w)) return;
      if (hints.some(h => h.w === w || h.w.includes(w) || w.includes(h.w))) return;
      cands.push(ci);
    });
    const clues = hints.map(h => ({ wi:DATA.idx.get(h.w), s:h.s, wt:1 }))
      .concat(att[r].filter(g => !g.ok).map(g => ({ wi:DATA.idx.get(g.w), s:g.s, wt:1.5 })));
    const ci = chooseGuess(DATA.ai, level, cands, clues, rnd);
    return ci === null ? null : DATA.meta.secrets[ci];
  }
  function reveal(r){
    const d = b.rd[r]; if (d.rv || !secret[r]) return;
    const l = onMe[r]; if (!(l.some(g => g.ok) || l.length >= MAX_GUESS)) return;
    d.rv = secret[r]; d.top = (DATA.meta.reveal[secret[r]] || []).slice(0, 8); d.gl = { [myId()]: l.slice() };
  }
  async function act(){
    if (!S.G || S.mode !== 'ai' || isFinal()) return;
    const r = curRound(), ph = phase(r), d = b.rd[r];
    if (ph === 'box' && !d.sc){
      const env = DATA.meta.envelopes[Math.floor(rnd() * DATA.meta.envelopes.length)];
      let opts = env.filter(w => !used.includes(w)); if (!opts.length) opts = DATA.meta.secrets.filter(w => !used.includes(w));
      const w = opts[Math.floor(rnd() * opts.length)];
      await loadRow(w); secret[r] = w; used.push(w); d.sc = true; next = Date.now() + think(); changed(); return;
    }
    if (ph === 'hint' && !d.hd){
      const row = await loadRow(secret[r]);
      if (!plan[r]){ let p = chooseHints(level, row, secret[r], DATA.vocab, rnd); if (p.length < MIN_HINTS) p = p.concat(fallback(row, secret[r], MIN_HINTS - p.length, p)); plan[r] = p; }
      const w = plan[r][d.hints.length];
      if (w){ const s = row[DATA.idx.get(w)]; d.hints.push({ w, s }); if (s >= 90 || d.hints.length >= MAX_HINTS || d.hints.length >= plan[r].length) d.hd = true; }
      else d.hd = true;
      next = Date.now() + think(); changed(); return;
    }
    if (ph === 'guess'){
      const mine = att[r];
      if (!(mine.some(g => g.ok) || mine.length >= MAX_GUESS) && !waiting){
        const w = guessWord(r); if (!w) return;
        waiting = { r, w }; next = Date.now() + think();
        setTimeout(() => scoreGuess(AI_ID, r, w), 150);
      }
      return;
    }
    if (ph === 'reveal'){
      reveal(r);
      if (S.me.adv[r] && !b.adv[r]){ b.adv[r] = true; changed(); }
    }
  }
  return {
    level,
    poke(){ setTimeout(() => this.step(), 30); },
    async step(){ if (busy || Date.now() < next) return; busy = true; try { await act(); } catch(e){} finally { busy = false; } },
    async onPriv(o){
      const r = o.r | 0; if (r !== 1 && r !== 2) return;
      if (o.k === 'res'){
        att[r] = (o.list || []).slice(0, MAX_GUESS);
        if (waiting && waiting.r === r && att[r].some(g => g.w === waiting.w)) waiting = null;
        next = Math.max(next, Date.now() + 500); changed(); return;
      }
      if (o.k === 'g'){
        const w = norm(o.w); const l = onMe[r]; const sec = secret[r];
        if (sec && w && phase(r) === 'guess' && !l.some(g => g.w === w) && !(l.some(g => g.ok) || l.length >= MAX_GUESS)){
          const row = await loadRow(sec); const i = DATA.idx.get(w);
          if (!l.some(g => g.w === w)){ l.push({ w, s: i === undefined ? 0 : row[i], ok: w === sec }); b.rd[r].gs[myId()] = { n:l.length, hit:l.findIndex(g => g.ok) }; reveal(r); }
        }
        const copy = l.slice(); setTimeout(() => onPriv(AI_ID, { k:'res', r, list:copy }), 200);
        changed();
      }
    }
  };
}
async function startAI(){
  S.msg = ''; S.screen = 'loading'; render();
  try { await loadData(); await loadAI(); } catch(e){ S.screen = 'home'; return flash('데이터를 불러오지 못했어요. 새로고침해 주세요.', true); }
  if (!KP) await initKeys(null);
  S.mode = 'ai'; S.room = null; S.boards = {}; S.frozen = {};
  S.G = { gid:'ai-' + rid(6), players:[{ u:myId(), n:S.nick }, { u:AI_ID, n:'루돌프' }], host:myId(), at:Date.now() };
  const pk = S.me.pk; S.me = newBoard(S.nick); S.me.pk = pk; S.me.gid = S.G.gid; S.priv = newPriv();
  S.openBox = null; S.tmsg = {};
  AI = makeAI(S.level); S.screen = 'game'; render();
}

/* ---------- render ---------- */
function others(){ return players().filter(u => u !== myId()); }
function hintsHTML(h){
  if (!h || !h.length) return '<p class="wait">아직 없음</p>';
  return '<ul class="list">' + h.map(x => '<li><span class="w">' + esc(x.w) + '</span><span class="meter" aria-hidden="true"><i style="width:' + Math.max(4, x.s) + '%;background:' + heatColor(x.s) + '"></i></span><span class="s" style="color:' + heatColor(x.s) + '">' + x.s + '</span></li>').join('') + '</ul>';
}
function guessesHTML(g, empty){
  if (!g || !g.length) return '<p class="wait">' + (empty || '아직 없음') + '</p>';
  return '<ul class="list">' + g.map(x => '<li><span class="w">' + esc(x.w) + '</span><span class="s" style="color:' + (x.ok ? 'var(--ok)' : heatColor(x.s)) + '">' + (x.ok ? '정답' : x.s) + '</span></li>').join('') + '</ul>';
}
function msgHTML(){ return '<p class="msg' + (S.msgErr ? ' err' : '') + '" role="status">' + esc(S.msg) + '</p>'; }
function roundTitle(r, what){ return r + '라운드 · ' + what + (r === 2 ? ' <span class="tag hot">점수 2배</span>' : ''); }
function waitingFor(fn){ const w = active().filter(u => u !== myId() && !fn(u)).map(nickOf); return w.length ? w.map(esc).join(', ') + ' 기다리는 중…' : ''; }
function chatHTML(open){
  if (S.mode !== 'net') return '';
  if (open) S.unread = 0;
  return '<details class="chat"' + (open ? ' open' : '') + '><summary>방 안 대화' + (S.unread && !open ? ' · 새 메시지 ' + S.unread : '') + '</summary><div class="chatbox" id="chatBox">' +
    (S.chat.length ? S.chat.map(c => '<p><b>' + esc(c.n) + '</b> ' + esc(c.m) + '</p>').join('') : '<p class="wait">이 방에서만 보이고 저장되지 않아요.</p>') +
    '</div><form id="chatForm" class="row"><input data-k="chat" maxlength="160" placeholder="메시지" autocomplete="off" aria-label="메시지"><button type="submit" style="flex:0 0 72px">전송</button></form></details>';
}
function wireChat(){
  const f = $('chatForm'); if (!f) return;
  f.onsubmit = (e) => { e.preventDefault(); const i = f.querySelector('input'); const v = i.value; i.value = ''; sendChat(v); };
  const d = view.querySelector('details.chat'); if (d) d.ontoggle = () => { if (d.open && S.unread){ S.unread = 0; render(); } };
  const box = $('chatBox'); if (box) box.scrollTop = box.scrollHeight;
}
function render(){
  const kept = {}; let focus = null, ss = null, se = null;
  view.querySelectorAll('input[data-k]').forEach(el => { kept[el.dataset.k] = el.value; });
  const ae = document.activeElement;
  if (ae && ae.dataset && ae.dataset.k){ focus = ae.dataset.k; try { ss = ae.selectionStart; se = ae.selectionEnd; } catch(e){} }
  const chatOpen = !!view.querySelector('details.chat[open]');
  draw(chatOpen);
  view.querySelectorAll('input[data-k]').forEach(el => { const v = kept[el.dataset.k]; if (v !== undefined && v !== '') el.value = v; });
  if (focus){ const el = view.querySelector('input[data-k="' + focus + '"]'); if (el){ el.focus({ preventScroll:true }); try { if (ss !== null) el.setSelectionRange(ss, se); } catch(e){} } }
}
function drawScore(){
  const bar = $('scorebar');
  if (S.screen !== 'game' || !S.G){ bar.hidden = true; return; }
  bar.hidden = false;
  const t = scores(); const ids = [myId()].concat(others());
  bar.innerHTML = ids.map(u => '<div class="' + (u === myId() ? 'me' : '') + '"><b>' + (t[u] ? t[u].tot : 0) + '</b><span>' + esc(nickOf(u)) + (gone(u) ? ' · 나감' : '') + '</span></div>').join('');
}
function draw(chatOpen){
  const key = S.screen + '|' + (S.G && S.screen === 'game' ? (isFinal() ? 'final' : curRound() + phase(curRound())) : '');
  if (key !== S.lastKey){ const first = !S.lastKey; S.lastKey = key; if (!first) window.scrollTo(0, 0); }
  drawScore();
  if (S.screen === 'home') return renderHome();
  if (S.screen === 'loading'){ view.innerHTML = '<div class="card"><p class="wait">단어 꾸러미를 준비하는 중…</p></div>'; return; }
  if (S.screen === 'room' || !S.G) return renderRoom(chatOpen);
  if (isFinal()) return renderFinal(chatOpen);
  const r = curRound(), p = phase(r);
  if (p === 'box') renderBox(r, chatOpen);
  else if (p === 'hint') renderHint(r, chatOpen);
  else if (p === 'guess') renderGuess(r, chatOpen);
  else renderReveal(r, chatOpen);
}

function roomsHTML(){
  const rs = (S.rooms || []).filter(r => r && /^[A-Za-z0-9]{4,12}$/.test(r.roomId)).slice(0, 6);
  if (!rs.length) return '';
  return '<h3>열린 방</h3><div class="rooms">' + rs.map(r => '<button type="button" class="ghost" data-room="' + esc(r.roomId) + '"><span>' + esc(r.roomId) + '</span><span class="tag">' + (r.players|0) + '명 대기</span></button>').join('') + '</div>';
}
async function loadRooms(){
  try {
    const d = await fetch(HTTP + '/rooms?g=' + GT).then(r => r.json());
    S.rooms = (d && d.rooms) || [];
  } catch(e){ S.rooms = []; }
  if (S.screen === 'home') render();
}
function saveNick(){
  const el = $('nick');
  S.nick = norm(el ? el.value : '').slice(0, 12) || S.nick || ('산타' + Math.floor(Math.random() * 90 + 10));
  lsSet('wh_nick', S.nick); S.me.nick = S.nick;
}
function renderHome(){
  const q = new URLSearchParams(location.search);
  const pre = norm(q.get('r') || q.get('room') || '').toUpperCase().slice(0, 12);
  const nickInput = '<input data-k="nick" id="nick" maxlength="12" placeholder="내 이름" value="' + esc(S.nick) + '" aria-label="내 이름">';
  let h = '';
  if (pre) h += '<div class="card hero"><h2>초대받은 방 <span style="color:var(--gold);letter-spacing:.12em">' + esc(pre) + '</span></h2><div class="stack">' + nickInput + '<button class="wide" id="joinPre">입장하기</button></div></div>';
  h += '<div class="card hero"><h2>선물상자 속 단어를 숨기고, 온도로 추리해요</h2>' + (pre ? '' : '<div style="margin-bottom:10px">' + nickInput + '</div>') +
    '<div class="seg" role="group" aria-label="AI 난이도">' + Object.entries(LEVELS).map(([k, v]) => '<button type="button" data-lv="' + k + '" aria-pressed="' + (S.level === k) + '">' + v.name + '</button>').join('') + '</div>' +
    '<button class="wide" id="ai" style="margin-top:8px">AI 루돌프와 한 판</button></div>';
  h += '<div class="card"><h2>친구와 2~4명</h2><div class="row"><button id="mk">방 만들기</button><button class="ghost" id="qm">빠른 참가</button></div>' +
    '<div class="row" style="margin-top:8px"><input data-k="code" id="code" maxlength="12" placeholder="방 코드" autocapitalize="characters" aria-label="방 코드" style="text-transform:uppercase"><button class="ghost" id="jn" style="flex:0 0 86px">입장</button></div>' +
    roomsHTML() + '</div>' +
    (S.showRank ? '<div class="card"><h2>누적 랭킹</h2><p class="wait">끝난 판의 점수가 쌓여요.</p>' + rankList() + '</div>' : '<button class="ghost wide" id="rk">누적 랭킹 보기</button>') + msgHTML();
  view.innerHTML = h;
  view.querySelectorAll('[data-lv]').forEach(b => b.onclick = () => { S.level = b.dataset.lv; lsSet('wh_level', S.level); render(); });
  $('ai').onclick = () => { saveNick(); startAI(); };
  $('mk').onclick = () => { saveNick(); enterNet(rid(5)); };
  $('qm').onclick = async () => {
    saveNick(); flash('열린 방을 찾는 중…'); let code = null;
    try { const d = await fetch(HTTP + '/match?g=' + GT).then(r => r.json()); if (d && d.roomId && /^[A-Za-z0-9]{4,12}$/.test(d.roomId)) code = d.roomId; } catch(e){}
    enterNet(code || rid(5));
  };
  $('jn').onclick = () => { const c = norm($('code').value).toUpperCase(); if (c.length < 4) return flash('방 코드를 확인해 주세요.', true); saveNick(); enterNet(c); };
  if ($('joinPre')) $('joinPre').onclick = () => { saveNick(); enterNet(pre); };
  view.querySelectorAll('[data-room]').forEach(b => b.onclick = () => { saveNick(); enterNet(b.dataset.room); });
  if ($('rk')) $('rk').onclick = () => { S.showRank = true; S.rank = null; render(); loadRank(); };
}
async function enterNet(code){
  S.msg = ''; S.screen = 'loading'; render();
  try { await loadData(); } catch(e){ S.screen = 'home'; return flash('데이터를 불러오지 못했어요. 새로고침해 주세요.', true); }
  const saved = restore(code);
  await initKeys(saved && saved.key);
  AI = null;
  if (saved && saved.me){
    S.G = saved.G || null; S.me = saved.me; S.me.pk = KP.pub; S.priv = saved.priv || newPriv(); S.doneG = saved.doneG || []; S.ready = !!saved.ready;
    if (S.G) S.G.at = Date.now();
  } else {
    S.G = null; S.me = newBoard(S.nick); S.me.pk = KP.pub; S.priv = newPriv(); S.ready = false;
  }
  S.me.nick = S.me.nick || S.nick;
  joinRoom(code);
}
function renderRoom(chatOpen){
  const link = location.origin + location.pathname + '?r=' + S.room;
  const me = myId(), host = S.roster.hostUser;
  const ps = S.roster.players.slice().sort((a, b) => (b.user === host) - (a.user === host));
  const running = Object.values(S.boards).find(b => b && b.gid && Array.isArray(b.pl) && !S.doneG.includes(b.gid) && !b.pl.some(p => p.u === me) && b.pl.some(p => inRoster(p.u)));
  let h = '<div class="card hero"><h2>대기실</h2><div class="code" aria-label="방 코드">' + esc(S.room) + '</div><div class="row"><button id="cp">초대 링크 복사</button><button class="ghost" id="sh">공유</button></div></div>';
  h += '<div class="card"><h2>참가자 ' + ps.length + '/' + MAXP + '</h2><ul class="players">' +
    (ps.length ? ps.map(p => '<li><span class="dot' + (p.ready || p.user === host ? ' on' : '') + '"></span><b>' + esc(p.nick || '참가자') + (p.user === me ? ' (나)' : '') + '</b>' +
      (p.user === host ? '<span class="tag hot">방장</span>' : '<span class="tag' + (p.ready ? ' ok' : '') + '">' + (p.ready ? '준비 완료' : '준비 중') + '</span>') + '</li>').join('')
      : '<li><span class="dot"></span><b>연결하는 중…</b></li>') + '</ul>';
  if (running) h += '<p class="msg err">이 방은 지금 다른 사람들이 게임 중이에요. 끝나면 함께할 수 있어요.</p>';
  else if (host === me){
    const ok = canStart();
    h += '<button class="wide" id="go"' + (ok ? '' : ' disabled') + '>' + (ps.length < MINP ? '친구를 기다리는 중' : (ps.length > MAXP ? '최대 ' + MAXP + '명까지예요' : (ok ? ps.length + '명으로 시작' : '모두 준비하면 시작할 수 있어요'))) + '</button>';
  } else if (host) h += '<button class="wide' + (S.ready ? ' ghost' : '') + '" id="rd">' + (S.ready ? '준비 취소' : '준비 완료') + '</button>';
  h += '<button class="ghost wide" id="lv" style="margin-top:8px">나가기</button>' + msgHTML() + '</div>' + chatHTML(chatOpen);
  view.innerHTML = h;
  $('cp').onclick = async () => { try { await navigator.clipboard.writeText(link); flash('초대 링크를 복사했어요.'); } catch(e){ flash(link); } };
  $('sh').onclick = () => { if (navigator.share) navigator.share({ title:'단어 온도', text:'같이 한 판?', url:link }).catch(() => {}); else $('cp').onclick(); };
  if ($('go')) $('go').onclick = hostStart;
  if ($('rd')) $('rd').onclick = toggleReady;
  $('lv').onclick = leaveAll;
  wireChat();
}
function renderBox(r, chatOpen){
  const d = S.me.rd[r];
  let h = '<div class="card"><h2>' + roundTitle(r, '선물상자') + '</h2>';
  if (!d.sc){
    h += '<p>상자 하나를 열어 숨길 단어를 고르세요.</p><div class="grid">' + DATA.meta.envelopes.map((e, i) => '<button type="button" class="gift" data-b="' + i + '" aria-pressed="' + (S.openBox === i) + '" style="--box:' + BOX[i][0] + ';--rib:' + BOX[i][1] + '"><span class="lab">상자 ' + (i + 1) + '</span></button>').join('') + '</div>';
    if (S.openBox !== null){
      const ws = DATA.meta.envelopes[S.openBox];
      h += '<h3>상자 ' + (S.openBox + 1) + ' 안의 단어</h3><div class="grid two">' + ws.map(w => { const u = S.priv.used.includes(w); return '<button type="button" class="word" data-w="' + esc(w) + '"' + (u ? ' disabled' : '') + '>' + esc(w) + (u ? '<small>이미 썼어요</small>' : '') + '</button>'; }).join('') + '</div>';
    }
  } else {
    h += '<p>숨긴 단어 <span class="secret">' + esc(S.priv.secret[r]) + '</span></p><p class="wait">' + (waitingFor(u => { const x = rd(u, r); return x && x.sc; }) || '곧 시작해요…') + '</p>';
  }
  h += msgHTML() + '</div>' + chatHTML(chatOpen);
  view.innerHTML = h;
  view.querySelectorAll('[data-b]').forEach(b => b.onclick = () => { S.openBox = +b.dataset.b; render(); });
  view.querySelectorAll('[data-w]').forEach(b => b.onclick = () => pickWord(b.dataset.w));
  wireChat();
}
function renderHint(r, chatOpen){
  const d = S.me.rd[r];
  let h = '<div class="card"><h2>' + roundTitle(r, '힌트 ' + d.hints.length + '/' + MAX_HINTS) + '</h2><p>내 단어 <span class="secret">' + esc(S.priv.secret[r]) + '</span></p>';
  if (!d.hd){
    h += '<form id="hf" class="row"><input data-k="hint" maxlength="20" placeholder="관련된 단어" autocomplete="off" enterkeyhint="send" aria-label="힌트 단어"><button type="submit" style="flex:0 0 80px">내기</button></form>';
    h += '<button class="ghost wide" id="he" style="margin-top:8px;min-height:42px"' + (d.hints.length < MIN_HINTS ? ' disabled' : '') + '>' + (d.hints.length < MIN_HINTS ? '힌트는 ' + MIN_HINTS + '개부터 마칠 수 있어요' : '힌트 그만 내기') + '</button>';
  } else h += '<p class="wait">내 힌트는 끝났어요. ' + waitingFor(u => { const x = rd(u, r); return x && x.hd; }) + '</p>';
  h += msgHTML() + hintsHTML(d.hints) + '</div>';
  for (const u of others()){
    const x = rd(u, r) || R();
    h += '<div class="card"><div class="who"><b>' + esc(nickOf(u)) + '</b><span class="tag' + (x.hd ? ' ok' : '') + '">' + (gone(u) ? '나감' : (x.hd ? '힌트 끝' : '힌트 내는 중')) + '</span></div>' + hintsHTML(x.hints) + '</div>';
  }
  view.innerHTML = h + chatHTML(chatOpen);
  const f = $('hf'); if (f) f.onsubmit = (e) => { e.preventDefault(); const i = f.querySelector('input'); const v = i.value; i.value = ''; submitHint(v); };
  const he = $('he'); if (he) he.onclick = endHints;
  wireChat();
}
function renderGuess(r, chatOpen){
  const m = r === 2 ? 2 : 1;
  let h = '<div class="card"><h2>' + roundTitle(r, '추리') + '</h2><p>힌트를 보고 각자의 단어를 맞히세요. 1차 ' + 6*m + '점 · 2차 ' + 3*m + '점 · 3차 ' + m + '점.</p></div>';
  for (const u of others()){
    const x = rd(u, r) || R(); const mine = S.priv.att[r][u] || [];
    const hit = mine.some(g => g.ok), done = hit || mine.length >= MAX_GUESS; const tm = S.tmsg[u];
    h += '<div class="card"><div class="who"><b>' + esc(nickOf(u)) + '의 단어</b><span class="tag' + (hit ? ' ok' : '') + '">' + (hit ? '맞혔어요' : (done ? '기회 끝' : (gone(u) ? '나감' : mine.length + '/' + MAX_GUESS))) + '</span></div>' +
      hintsHTML(x.hints) + '<h3>내 추측</h3>' + guessesHTML(mine);
    if (!done && !gone(u)) h += '<form class="row" data-t="' + esc(u) + '" style="margin-top:6px"><input data-k="g-' + esc(u) + '" maxlength="20" placeholder="' + esc(nickOf(u)) + '의 단어는?" autocomplete="off" enterkeyhint="send" aria-label="' + esc(nickOf(u)) + '의 단어 추측"><button type="submit" style="flex:0 0 86px">맞히기</button></form>';
    h += '<p class="msg' + (tm && tm.err ? ' err' : '') + '" role="status">' + esc(tm ? tm.m : '') + '</p></div>';
  }
  h += '<div class="card"><h2>내 단어 <span class="secret" style="font-size:1.1rem">' + esc(S.priv.secret[r]) + '</span> 추리 현황</h2>';
  for (const u of others()){
    const l = S.priv.onMe[r][u] || []; const done = l.some(g => g.ok) || l.length >= MAX_GUESS;
    h += '<div class="who" style="margin-top:8px"><b>' + esc(nickOf(u)) + '</b><span class="tag' + (done ? ' ok' : '') + '">' + (done ? (l.some(g => g.ok) ? '뚫렸어요' : '막아냈어요') : l.length + '/' + MAX_GUESS) + '</span></div>' + guessesHTML(l, '아직 추측 없음');
  }
  h += '</div>';
  view.innerHTML = h + chatHTML(chatOpen);
  view.querySelectorAll('form[data-t]').forEach(f => f.onsubmit = (e) => { e.preventDefault(); const i = f.querySelector('input'); const v = i.value; i.value = ''; submitGuess(f.dataset.t, v); });
  wireChat();
}
function renderReveal(r, chatOpen){
  const t = scores(); const ids = [myId()].concat(others());
  let h = '<div class="card"><h2>' + r + '라운드 결과</h2><table class="res"><thead><tr><th>참가자</th><th>숨긴 단어</th><th style="text-align:right">점수</th></tr></thead><tbody>' +
    ids.map(u => { const x = rd(u, r); return '<tr' + (u === myId() ? ' class="me"' : '') + '><td>' + esc(nickOf(u)) + '</td><td>' + (x && x.rv ? '<b>' + esc(x.rv) + '</b>' : '<span class="wait">' + (gone(u) ? '나감' : '공개 중…') + '</span>') + '</td><td class="n">+' + (t[u] ? t[u].r[r] : 0) + '</td></tr>'; }).join('') + '</tbody></table>';
  const top = S.me.rd[r].top; if (top && top.length) h += '<p class="wait">내 단어와 가까운 단어: ' + esc(top.join(', ')) + '</p>';
  h += '<button class="wide" id="nx" style="margin-top:8px"' + (S.me.adv[r] ? ' disabled' : '') + '>' + (r === 1 ? '2라운드로' : '최종 결과 보기') + '</button>';
  if (S.me.adv[r]) h += '<p class="wait">' + waitingFor(u => advOf(u, r)) + '</p>';
  h += '</div>';
  const logs = others().map(u => { const x = rd(u, r); if (!x || !x.gl) return ''; return '<h3>' + esc(nickOf(u)) + '의 단어 ' + esc(x.rv || '') + '</h3>' + Object.entries(x.gl).map(([a, l]) => '<p class="wait">' + esc(nickOf(a)) + ': ' + (l || []).map(g => esc(g.w) + ' ' + (g.ok ? '정답' : g.s)).join(' · ') + '</p>').join(''); }).join('');
  if (logs) h += '<details class="card"><summary>추측 기록</summary>' + logs + '</details>';
  view.innerHTML = h + chatHTML(chatOpen);
  $('nx').onclick = advance;
  wireChat();
}
function renderFinal(chatOpen){
  const t = scores(); const ids = players().slice().sort((a, b) => (t[b].tot - t[a].tot));
  const top = t[ids[0]].tot; const winners = ids.filter(u => t[u].tot === top);
  const meRank = 1 + ids.filter(u => t[u].tot > t[myId()].tot).length;
  const tied = ids.filter(u => t[u].tot === t[myId()].tot).length > 1;
  const verdict = winners.includes(myId()) ? (winners.length > 1 ? '공동 1위' : '우승!') : (tied ? '공동 ' : '') + meRank + '위';
  let h = '<div class="card hero"><h2>최종 결과</h2><div class="big">' + verdict + '</div><table class="res"><thead><tr><th>#</th><th>참가자</th><th style="text-align:right">맞히기</th><th style="text-align:right">막기</th><th style="text-align:right">합계</th></tr></thead><tbody>' +
    ids.map(u => '<tr' + (u === myId() ? ' class="me"' : '') + '><td>' + (1 + ids.filter(v => t[v].tot > t[u].tot).length) + '</td><td>' + esc(nickOf(u)) + '</td><td class="n">' + t[u].att + '</td><td class="n">' + t[u].def + '</td><td class="n">' + t[u].tot + '</td></tr>').join('') + '</tbody></table>';
  h += [1, 2].map(r => '<p class="wait">' + r + '라운드 · ' + players().map(u => { const x = rd(u, r); return esc(nickOf(u)) + ' ' + esc((x && x.rv) || '-'); }).join(' · ') + '</p>').join('');
  h += S.mode === 'net'
    ? '<div class="row" style="margin-top:10px"><button id="again">이 방에서 한 판 더</button><button class="ghost" id="out">나가기</button></div>'
    : '<div class="row" style="margin-top:10px"><button id="again">한 판 더</button><button class="ghost" id="out">처음으로</button></div>';
  h += '</div>' + rankHTML() + chatHTML(chatOpen);
  view.innerHTML = h;
  $('again').onclick = () => { if (S.mode === 'net') backToRoom(); else startAI(); };
  $('out').onclick = leaveAll;
  wireRank();
  if (S.rank === null && !S._rankLoading){ S._rankLoading = true; loadRank().finally(() => { S._rankLoading = false; }); }
  wireChat();
}
/* ---------- 누적 랭킹: 끝난 판의 내 점수를 한 번만 보낸다(서버는 범위·60초 간격만 검사) ---------- */
const RANK_API = 'https://relay.cocy.io/api/rankings/wordheat';
function rankUser(){
  const tok = lsGet('cocy_auth_token') || lsGet('accessToken');
  if (tok){
    try {
      const b = tok.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
      const p = JSON.parse(dec.decode(Uint8Array.from(atob(b + '='.repeat((4 - b.length % 4) % 4)), c => c.charCodeAt(0))));
      const id = p.sub || p.userId || p.user_id; if (id) return String(id);
    } catch(e){}
  }
  let g = lsGet('guestId'); if (!g){ g = 'guest_' + rid(8).toLowerCase(); lsSet('guestId', g); }
  return g;
}
async function loadRank(){
  try { const j = await fetch(RANK_API + '?limit=10').then(r => r.json()); S.rank = j && j.success ? (j.rankings || []) : []; }
  catch(e){ S.rank = []; }
  render();
}
async function submitRank(){
  if (!S.G || S.priv.posted) return;
  S.priv.posted = 'sending'; save();
  const t = scores(), ids = players(), me = myId();
  const top = Math.max(...ids.map(u => t[u].tot)); const win = ids.filter(u => t[u].tot === top);
  const body = { userId:rankUser(), nickname:S.nick || S.me.nick || null, score:t[me].tot, players:ids.length, win: win.length === 1 && win[0] === me };
  try {
    const r = await fetch(RANK_API, { method:'POST', headers:{ 'Content-Type':'application/json' }, body:JSON.stringify(body) });
    const j = await r.json().catch(() => ({}));
    S.priv.posted = r.ok && j.success ? 'ok' : (r.status === 429 ? 'soon' : 'fail');
    S.priv.rankTotal = typeof j.total === 'number' ? j.total : null;
  } catch(e){ S.priv.posted = 'fail'; }
  save(); loadRank();
}
function rankList(){
  if (S.rank === null) return '<p class="wait">불러오는 중…</p>';
  if (!S.rank.length) return '<p class="wait">아직 기록이 없어요. 첫 기록의 주인공이 되어 보세요.</p>';
  return '<ul class="list">' + S.rank.map((x, i) => '<li><span class="s" style="min-width:1.6em;text-align:left;color:var(--dim)">' + (i + 1) + '</span><span class="w">' + esc(x.nickname || '익명') + '</span><span class="tag">' + (x.games|0) + '판 · ' + (x.wins|0) + '승</span><span class="s" style="color:var(--gold)">' + (x.best_score|0) + '</span></li>').join('') + '</ul>';
}
function rankHTML(){
  const st = S.priv.posted;
  const line = st === 'ok' ? '이번 판 점수를 랭킹에 더했어요' + (typeof S.priv.rankTotal === 'number' ? ' · 내 누적 ' + S.priv.rankTotal + '점' : '') + '.'
    : st === 'soon' ? '1분 안에 끝난 판은 랭킹에 더하지 않아요.'
    : st === 'fail' ? '랭킹에 기록하지 못했어요. 다음 판에 다시 시도해요.'
    : '랭킹에 기록하는 중…';
  return '<div class="card"><h2>누적 랭킹</h2><p class="wait">' + line + '</p>' + rankList() + '</div>';
}
function wireRank(){ if (!S.priv.posted) setTimeout(submitRank, 0); }

/* ---------- boot ---------- */
$('howto').onclick = () => $('tut').showModal();
$('tutClose').onclick = () => $('tut').close();
if (!lsGet('wh_tut2')){ try { $('tut').showModal(); } catch(e){} lsSet('wh_tut2', '1'); }
setInterval(() => { if (S.mode === 'net' && S.net){ pushBoard(true); resendPending(); } }, 2500);
setInterval(tickRules, 2000);
setInterval(() => { if (AI) AI.step(); }, 350);
{
  const q = new URLSearchParams(location.search);
  const pre = norm(q.get('r') || q.get('room') || '').toUpperCase();
  if (pre && restore(pre)) enterNet(pre); else { render(); loadRooms(); }
}
