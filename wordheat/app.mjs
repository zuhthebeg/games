import {rate} from './judge.mjs?v=luna1';
const hintJobs = new WeakSet();
import { observeProfile, displayName, login } from '../lib/party/profile.mjs?v=nick1';
let account = null, canLogin = false;
const guestName = () => lsGet('wh_nick').slice(0,12);
const accountName = () => account ? displayName(account) || '플레이어' : '';
import {prepareWords,lexicon,sample} from './space.mjs?v=assoc1';
import { LEVELS, GOAL, pct, unpct, chooseGuess, planHints, mulberry } from './ai.mjs?v=assoc1';
import { qrSVG } from './qr.mjs?v=4';

const WORKER = 'wss://relay-do-poc.zuhejbeg.workers.dev';
const HTTP = WORKER.replace(/^wss/, 'https');
const GT = 'wordheat';
/* 힌트는 95%가 나올 때까지 하나씩. 5개 안에 못 내면 가장 가까운 연상어가 자동 공개된다(참조 규칙과 같은 상한). */
const MAXP = 4, MINP = 2, MAX_HINTS = 5, MAX_GUESS = 3, GONE_MS = 25000;
const AI_ID = 'ai-rudolph';
/* 중계(관전) 화면 연결은 tv- 로 시작한다. 명단·인원·준비·시작 조건·판 참가자에서 모두 뺀다. */
const TV = 'tv-';
function isTv(u){ return typeof u === 'string' && u.startsWith(TV); }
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
let _uid = '', _tv = '';
function tvId(){
  if (_tv) return _tv;
  try { _tv = sessionStorage.getItem('wh_tv') || ''; } catch(e){}
  if (!_tv){ _tv = TV + rid(8).toLowerCase(); try { sessionStorage.setItem('wh_tv', _tv); } catch(e){} }
  return _tv;
}
function myId(){
  if (S.mode === 'watch') return tvId();
  if (_uid) return _uid;
  try { _uid = sessionStorage.getItem('wh_uid') || ''; } catch(e){}
  if (!_uid){ _uid = 'u-' + rid(8).toLowerCase(); try { sessionStorage.setItem('wh_uid', _uid); } catch(e){} }
  return _uid;
}
function norm(w){ return String(w || '').trim().replace(/\s+/g, '').slice(0, 20); }
function heatColor(s){ if (s>=GOAL) return '#ff6a52'; if (s>=85) return '#ff9a4a'; if (s>=70) return '#f3c969'; if (s>=50) return '#d8de72'; if (s>=28) return '#a3dcb4'; return '#8cc8ff'; }
function heatWord(s){ if (s>=GOAL) return '불타요'; if (s>=85) return '뜨거워요'; if (s>=70) return '따뜻해요'; if (s>=50) return '미지근해요'; if (s>=28) return '서늘해요'; return '꽁꽁 얼었어요'; }
/* 추측 기록: 한 차(t)에 답 1개, 찬스를 쓰면 2개 */
function tries(l){ let n = 0; for (const g of l || []) n = Math.max(n, (g.t|0) + 1); return n; }
function listDone(l){ return !!l && (l.some(g => g.ok) || tries(l) >= MAX_GUESS); }
function gsOf(l){ const h = l.find(g => g.ok); return { n:tries(l), hit:h ? h.t|0 : -1 }; }
function heatOf(row, w){ const i = DATA.idx.get(w); return i === undefined ? 0 : pct(row[i]); }
function record(l, words, scores, secret){ const t = tries(l); for (const w of words) l.push({ w, s:scores[words.indexOf(w)], ok:w === secret, t }); }
function chanceUses(l){ const c = {}; for (const g of l || []) c[g.t|0] = (c[g.t|0] || 0) + 1; return Object.values(c).filter(n => n > 1).length; }
/* 5개 안에 95%를 못 내면 연상표에서 가장 가까운 단어를 대신 공개한다 */
function autoHint(secret, row, hints){
  const have = new Set(hints.map(h => h.w));
  const ok = w => DATA.idx.has(w) && !have.has(w) && w !== secret && !w.includes(secret) && !secret.includes(w);
  let best = (DATA.meta.reveal[secret] || []).filter(ok).map(w => ({ w, s:heatOf(row, w) })).sort((a, b) => b.s - a.s)[0];
  if (!best || best.s < GOAL){ for (let i=0;i<Math.min(20000, DATA.vocab.length);i++){ const w = DATA.vocab[i]; if (row[i] < 100 && ok(w) && (!best || pct(row[i]) > best.s)) best = { w, s:pct(row[i]) }; } }
  return best ? { w:best.w, s:best.s, a:1 } : null;
}
async function addHint(d, secret, row, w){
  const [s] = await rate(secret,[w]);
  const items = [{w,s}];
  let end = s >= GOAL ? 'hit' : '';
  if (!end && d.hints.length+1 >= MAX_HINTS){
    const a = autoHint(secret, row, d.hints.concat(items));
    if (a) items.push({ w:a.w, s:(await rate(secret,[a.w]))[0], a:1 });
    end='auto';
  }
  d.hints.push(...items); if (end) d.hd=true;
  return {s,end};
}
/* ---------- data ---------- */
const DATA = { meta:{reveal:{}}, vocab:null, idx:null, rows:{} };
async function loadData(){
  const db=await prepareWords();
  DATA.idx=db.ids; DATA.vocab=db.words;
}
async function loadRow(word){
  if (DATA.rows[word]) return DATA.rows[word];
  if (Object.keys(DATA.rows).length >= 12) delete DATA.rows[Object.keys(DATA.rows)[0]];
  const db = lexicon(), row = new Uint8Array(DATA.vocab.length);
  if (!db.pool[word]) throw Error('unknown target');
  for (let i=0;i<row.length;i++) row[i] = db.raw(word, DATA.vocab[i]);
  DATA.meta.reveal[word] = db.nearby(word).slice(0,8).map(x=>x.w);
  return DATA.rows[word] = row;
}
function boxes(){
  if (!S.priv.boxes){
    const words = sample(30, 'boxes');
    S.priv.boxes = Array.from({length:6}, (_,i) => words.slice(i*5, i*5+5));
  }
  return S.priv.boxes;
}

/* ---------- state ---------- */
function R(){ return { sc:false, hints:[], hd:false, gs:{}, rv:null, top:null, gl:null }; }
function newBoard(nick){ return { v:0, nick:nick || '', pk:null, gid:null, pl:null, rd:{1:R(),2:R()}, adv:{1:false,2:false}, ch:null }; }
function newPriv(){ return { secret:{1:null,2:null}, used:[], onMe:{1:{},2:{}}, att:{1:{},2:{}}, pend:{}, posted:false }; }
const S = {
  screen:'home', nick: guestName(), level: (lsGet('wh_level') in LEVELS) ? lsGet('wh_level') : 'normal',
  mode:null, room:null, net:null, roster:{ players:[], hostUser:null, connections:0 }, ready:false,
  G:null, boards:{}, bj:{}, frozen:{}, seen:{}, doneG:[], me:newBoard(''), priv:newPriv(),
  msg:'', msgErr:false, tmsg:{}, chat:[], unread:0, openBox:null, rooms:null, lastKey:'', sig:'', rank:null, chOpen:null,
  arch:{}, anim:{}, netState:{ txt:'', cls:'' }, tvOpen:false
};

function players(){ return S.G ? S.G.players.map(p => p.u) : []; }
function boardOf(u){
  if (S.mode === 'watch'){ const A = S.G && S.arch[S.G.gid]; return (A && A[u]) || null; }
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
  if (u === myId() || (S.mode !== 'net' && S.mode !== 'watch') || !S.G) return false;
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
function setNet(txt, cls){ S.netState = { txt:txt || '', cls:cls || '' }; const t = $('tvnet'); if (t){ t.textContent = txt || ''; t.className = 'pill' + (cls ? ' ' + cls : ''); } const n = $('net'); if (!n) return; n.hidden = !txt; n.textContent = txt || ''; n.className = 'pill' + (cls ? ' ' + cls : ''); }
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
  n.onRoster = (d) => { setRoster(d); pushBoard(true); render(); };
  n.onPresence = () => pushBoard(true);
  n.onRt = (from, d) => { if (from === myId() || isTv(from)) return; onNet(from, d); };
  n.onRoomClosed = () => setNet('방이 닫혔어요', 'off');
}
/* 서버 명단에는 중계 화면도 섞여 온다. 참가자만 남기고, 방장이 중계 화면이면 첫 참가자를 방장으로 본다(모든 기기가 같은 명단을 받으므로 결과가 같다). */
function setRoster(d){
  const all = ((d && d.players) || []).filter(p => p && typeof p.user === 'string');
  const ps = all.filter(p => !isTv(p.user));
  let host = (d && d.hostUser) || null;
  if (!host || isTv(host) || !ps.some(p => p.user === host)) host = ps.length ? ps[0].user : null;
  S.roster = { players:ps, hostUser:host, connections:(d && d.connections) || 0, tvs:all.length - ps.length };
  const now = Date.now(); ps.forEach(p => { S.seen[p.user] = now; });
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
  beginGame(gid, pl.filter(p => p && typeof p.u === 'string' && !isTv(p.u)).slice(0, MAXP).map(p => ({ u:p.u, n:String(p.n || '').slice(0,12) })), from);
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
  if (S.mode !== 'watch'){
    let ch = false; for (const r of [1,2]) if (maybeReveal(r)) ch = true;
    if (ch){ bump(); return; }
  }
  const sig = active().join(',') + '|' + curRound() + '|' + phase(curRound()) + '|' + isFinal() + (S.mode === 'watch' ? '|' + watchStage() : '');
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
  if (o.k === 'g') await scoreGuess(from, r, norm(o.w), norm(o.w2));
  else if (o.k === 'res' && Array.isArray(o.list)){
    S.priv.att[r][from] = o.list.slice(0, MAX_GUESS + 1).map(g => ({ w:String(g.w).slice(0,20), s:g.s|0, ok:!!g.ok, t:Math.min(MAX_GUESS - 1, Math.max(0, g.t|0)) }));
    const p = S.priv.pend[from];
    if (p && p.r === r && S.priv.att[r][from].some(g => g.w === p.w)){ delete S.priv.pend[from]; delete S.tmsg[from]; }
    save(); render();
  }
}
/* 찬스는 공격자 보드에 대상·라운드가 먼저 공개된 경우에만, 한 판에 한 번 받아 준다 */
function chanceOk(att, r){
  const b = boardOf(att); const c = b && b.ch;
  if (!c || c.u !== myId() || (c.r|0) !== r) return false;
  return chanceUses(S.priv.onMe[1][att]) + chanceUses(S.priv.onMe[2][att]) === 0;
}
async function scoreGuess(att, r, w, w2){
  const secret = S.priv.secret[r]; if (!secret || !w) return;
  const lists = S.priv.onMe[r]; const list = lists[att] || (lists[att] = []);
  const words = [w]; if (w2 && w2 !== w && chanceOk(att, r)) words.push(w2);
  const fresh = () => !words.some(x => list.some(g => g.w === x)) && !listDone(list);
  if (fresh() && phase(r) === 'guess'){
    const game=S.G;
    let scores;
    try { scores=await rate(secret, words); }
    catch {
      if(game===S.G && att===AI_ID && AI) AI.retryGuess(r);
      return;
    }
    if (game!==S.G) return;
    if (fresh()){
      record(list, words, scores, secret);
      S.me.rd[r].gs[att] = gsOf(list);
      maybeReveal(r); bump();
    }
  }
  if (S.mode === 'ai' && att === AI_ID){ const l = list.slice(); setTimeout(() => { if (AI) AI.onPriv({ k:'res', r, list:l }); }, 150); }
  else seal(att, { k:'res', r, list });
}
function resendPending(){
  for (const [to, p] of Object.entries(S.priv.pend)){
    if (!S.G || p.r !== curRound() || gone(to)) { delete S.priv.pend[to]; continue; }
    seal(to, { k:'g', r:p.r, w:p.w, w2:p.w2 || '' });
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
  if (w.includes(secret)) return flash('숨긴 단어가 그대로 드러나는 힌트예요.', true);
  if (d.hints.some(h => h.w === w)) return flash('이미 낸 힌트예요.', true);
  if (hintJobs.has(d)) return;
  hintJobs.add(d); S.msg=''; render();
  let result;
  try { result = await addHint(d,secret,await loadRow(secret),w); }
  catch { hintJobs.delete(d); if(S.me?.rd[r]===d) flash('채점 연결이 끊겼어요. 횟수는 그대로예요. 다시 내 주세요.',true);return; }
  hintJobs.delete(d);
  if (S.me?.rd[r]!==d) return;
  const {s,end}=result;
  if (end === 'hit') S.msg = s + '% — 95% 도달! 이제 상대가 답을 적어요.';
  else if (end === 'auto') S.msg = '5개 안에 95%를 못 내서 ' + d.hints[d.hints.length - 1].w + '(이)가 자동 공개됐어요.';
  else S.msg = s + '% · ' + heatWord(s) + ' · 95%까지 ' + (MAX_HINTS - d.hints.length) + '번 남았어요';
  S.msgErr = false; bump();
}
function submitGuess(target, w, w2){
  const r = curRound(); w = norm(w); w2 = norm(w2); if (!w) return;
  const mine = S.priv.att[r][target] || [];
  if (listDone(mine)) return;
  const hints = (rd(target, r) || R()).hints || [];
  for (const x of (w2 ? [w, w2] : [w])){
    if (!DATA.idx.has(x)) return flashT(target, x + ' — 단어장에 없는 단어예요.', true);
    if (mine.some(g => g.w === x)) return flashT(target, x + ' — 이미 낸 답이에요.', true);
    if (hints.some(h => h.w === x)) return flashT(target, x + ' — 힌트로 나온 단어는 정답이 아니에요.', true);
  }
  if (w2 && w2 === w) return flashT(target, '서로 다른 답 2개를 적어 주세요.', true);
  if (S.priv.pend[target]) return flashT(target, '앞의 답을 확인하는 중이에요…', false);
  if (w2){
    if (S.me.ch) return flashT(target, '찬스는 이미 썼어요.', true);
    S.me.ch = { u:target, r }; S.chOpen = null; bump();
  }
  S.priv.pend[target] = { r, w, w2:w2 || '' }; save();
  flashT(target, '확인하는 중…', false);
  seal(target, { k:'g', r, w, w2:w2 || '' });
}
function advance(){ const r = curRound(); if (phase(r) !== 'reveal') return; S.me.adv[r] = true; S.msg = ''; bump(); }
function sendChat(m){ m = String(m || '').trim().slice(0,160); if (!m) return; S.chat.push({ n:'나', m }); if (S.chat.length > 40) S.chat.shift(); send({ t:'c', m }); render(); }
function hostStart(){
  const ps = S.roster.players.filter(p => !isTv(p.user));
  if (!canStart()) return;
  const pl = ps.slice(0, MAXP).map(p => ({ u:p.user, n:String(p.nick || '').slice(0,12) }));
  const gid = 'g' + rid(8);
  send({ t:'start', gid, pl });
  beginGame(gid, pl, myId());
}
function canStart(){
  const ps = S.roster.players.filter(p => !isTv(p.user)); const me = myId();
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
  document.documentElement.classList.remove('tv');
  AI = null; S.net = null; S.mode = null; S.room = null; S.G = null; S.boards = {}; S.bj = {}; S.frozen = {}; S.chat = []; S.unread = 0; S.arch = {}; S.doneG = [];
  S.roster = { players:[], hostUser:null, connections:0 }; S.ready = false;
  const pk = S.me.pk; S.me = newBoard(S.nick); S.me.pk = pk; S.priv = newPriv();
  history.replaceState(null, '', location.pathname); setNet('', '');
  S.nick = accountName() || guestName(); S.screen = 'home'; S.msg = ''; render(); loadRooms();
}

/* ---------- AI 루돌프: 자기 단어의 채점 줄만 읽고, 상대 단어는 공개 힌트와 후보별 근사 온도로만 추리한다 ---------- */
let AI = null;
function makeAI(level){
  const L = LEVELS[level] || LEVELS.normal;
  const rnd = mulberry(crypto.getRandomValues(new Uint32Array(1))[0]);
  const candidates = boxes().flat(), db = lexicon();
  const botWords = sample(2, 'bot', candidates);
  // The bot knows the possible choices, not the picked word or its scoring row.
  const estimates = { estimate(ci, wi){
    if (!DATA.vocab[wi]) return null;
    return Math.round(db.estimate(candidates[ci], DATA.vocab[wi]) / 7) * 7;
  }};
  const b = newBoard('루돌프'); b.gid = S.G.gid;
  S.boards[AI_ID] = b;
  let secret = { 1:null, 2:null }; const onMe = { 1:[], 2:[] }, att = { 1:[], 2:[] }, plan = {};
  let waiting = null, next = Date.now() + 900, busy = false, chUsed = false;
  const think = () => L.think[0] + rnd() * (L.think[1] - L.think[0]);
  const changed = () => { b.v++; afterChange(); };
  function guessWord(r, also){
    const hb = S.me; const hints = hb.rd[r].hints || [];
    const prev = r === 2 && hb.rd[1].rv ? [hb.rd[1].rv] : [];
    const tried = new Set(att[r].map(g => g.w)); if (also) tried.add(also); const cands = [];
    candidates.forEach((w, ci) => {
      if (tried.has(w) || prev.includes(w)) return;
      if (hints.some(h => h.w === w || h.w.includes(w))) return;
      cands.push(ci);
    });
    /* 공개 값은 %라서 추정표 척도로 되돌려 비교한다. 95% 힌트는 무리를 정해 주니 가중치를 더 준다 */
    const clues = hints.map(h => ({ wi:DATA.idx.get(h.w), s:unpct(h.s), wt:h.s >= GOAL ? 1.6 : 1 }))
      .concat(att[r].filter(g => !g.ok).map(g => ({ wi:DATA.idx.get(g.w), s:unpct(g.s), wt:1.5 })));
    const ci = chooseGuess(estimates, level, cands, clues, rnd);
    return ci === null ? null : candidates[ci];
  }
  function reveal(r){
    const d = b.rd[r]; if (d.rv || !secret[r]) return;
    const l = onMe[r]; if (!listDone(l)) return;
    d.rv = secret[r]; d.top = (DATA.meta.reveal[secret[r]] || []).slice(0, 8); d.gl = { [myId()]: l.slice() };
  }
  async function act(){
    if (!S.G || S.mode !== 'ai' || isFinal()) return;
    const r = curRound(), ph = phase(r), d = b.rd[r];
    if (ph === 'box' && !d.sc){
      const w = botWords[r-1];
      await loadRow(w); secret[r] = w; d.sc = true; next = Date.now() + think(); changed(); return;
    }
    if (ph === 'hint' && !d.hd){
      const row = await loadRow(secret[r]);
      if (!plan[r]) plan[r] = planHints(level, row, secret[r], DATA.vocab, rnd, { T:estimates, ci:-1, n:candidates.length, indices:db.clues[secret[r]].map(w=>db.ids.get(w)) });
      /* 계획이 바닥나면(95% 단어가 단어장 상위에 없을 때) 가장 가까운 연상어를 직접 낸다 */
      const w = plan[r][d.hints.length] || (autoHint(secret[r], row, d.hints) || {}).w;
      if (w) await addHint(d,secret[r],row,w);
      else d.hd=true;
      if (S.boards[AI_ID]!==b) return;
      next = Date.now() + think(); changed(); return;
    }
    if (ph === 'guess'){
      const mine = att[r];
      if (!listDone(mine) && !waiting){
        const w = guessWord(r); if (!w) return;
        let w2 = '';
        if (!chUsed && tries(mine) >= L.chance){ w2 = guessWord(r, w) || ''; if (w2){ chUsed = true; b.ch = { u:myId(), r }; changed(); } }
        waiting = { r, w }; next = Date.now() + think();
        setTimeout(() => scoreGuess(AI_ID, r, w, w2), 150);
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
    retryGuess(r){ if(waiting?.r===r) { waiting=null; next=Date.now()+4000; } },
    poke(){ setTimeout(() => this.step(), 30); },
    async step(){ if (busy || Date.now() < next) return; busy = true; try { await act(); } catch(e){ next=Date.now()+6000; if(S.boards[AI_ID]===b) flash('상대의 채점을 다시 시도하고 있어요.',false); } finally { busy = false; } },
    async onPriv(o){
      const r = o.r | 0; if (r !== 1 && r !== 2) return;
      if (o.k === 'res'){
        att[r] = (o.list || []).slice(0, MAX_GUESS + 1);
        if (waiting && waiting.r === r && att[r].some(g => g.w === waiting.w)) waiting = null;
        next = Math.max(next, Date.now() + 500); changed(); return;
      }
      if (o.k === 'g'){
        const w = norm(o.w); const l = onMe[r]; const sec = secret[r];
        const words = [w]; const w2 = norm(o.w2);
        const c = S.me.ch; if (w2 && w2 !== w && c && c.u === AI_ID && (c.r|0) === r && chanceUses(onMe[1]) + chanceUses(onMe[2]) === 0) words.push(w2);
        const fresh = () => !words.some(x => l.some(g => g.w === x)) && !listDone(l);
        if (sec && w && phase(r) === 'guess' && fresh()){
          let scores;
          try {scores=await rate(sec,words);} catch {
            if (S.boards[AI_ID]===b && S.priv.pend[AI_ID]?.w===w) {
              delete S.priv.pend[AI_ID]; if(w2) S.me.ch=null;
              flashT(AI_ID,'채점이 지연됐어요. 횟수는 그대로예요. 다시 시도해 주세요.',true);
            }
            return;
          }
          if (S.boards[AI_ID]!==b) return;
          if (fresh()){ record(l, words, scores, sec); b.rd[r].gs[myId()] = gsOf(l); reveal(r); }
        }
        const copy = l.slice(); setTimeout(() => onPriv(AI_ID, { k:'res', r, list:copy }), 200);
        changed();
      }
    }
  };
}
async function startAI(){
  S.msg = ''; S.screen = 'loading'; render();
  try { await loadData(); } catch(e){ S.screen = 'home'; return flash('데이터를 불러오지 못했어요. 새로고침해 주세요.', true); }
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
  return '<ul class="list">' + h.map(x => '<li><span class="w">' + esc(x.w) + (x.a ? ' <span class="tag">자동 공개</span>' : '') + '</span><span class="meter" aria-hidden="true"><i style="width:' + Math.max(4, x.s) + '%;background:' + heatColor(x.s) + '"></i></span><span class="s" style="color:' + heatColor(x.s) + '">' + x.s + '%</span></li>').join('') + '</ul>';
}
function hintTag(x){ if (!x.hd) return '힌트 ' + x.hints.length + '/' + MAX_HINTS; return x.hints.some(h => h.s >= GOAL && !h.a) ? '95% 도달' : '자동 공개로 끝'; }
function guessesHTML(g, empty){
  if (!g || !g.length) return '<p class="wait">' + (empty || '아직 없음') + '</p>';
  const pair = {}; g.forEach(x => { pair[x.t|0] = (pair[x.t|0] || 0) + 1; });
  return '<ul class="list">' + g.map(x => '<li><span class="tag">' + ((x.t|0) + 1) + '차' + (pair[x.t|0] > 1 ? ' · 찬스' : '') + '</span><span class="w">' + esc(x.w) + '</span><span class="s" style="color:' + (x.ok ? 'var(--ok)' : heatColor(x.s)) + '">' + (x.ok ? '정답' : x.s + '%') + '</span></li>').join('') + '</ul>';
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
  if (key !== S.lastKey){
    const first = !S.lastKey; S.lastKey = key; if (!first) window.scrollTo(0, 0);
    if (!first && /guess$/.test(key)){ S.msg = ''; S.chOpen = null; try { if (navigator.vibrate) navigator.vibrate(60); } catch(e){} }
  }
  drawScore();
  if (S.screen === 'watch') return renderWatch();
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
  if (account) { S.me.nick = S.nick = accountName(); return; }
  const el = $('nick');
  S.nick = norm(el ? el.value : '').slice(0, 12) || S.nick || ('산타' + Math.floor(Math.random() * 90 + 10));
  lsSet('wh_nick', S.nick); S.me.nick = S.nick;
}
function renderHome(){
  const q = new URLSearchParams(location.search);
  const pre = norm(q.get('r') || q.get('room') || '').toUpperCase().slice(0, 12);
  const nickInput = account ? '<span class="pill live" id="profileNick">✓ ' + esc(accountName()) + '</span>' :
    '<div class="row"><input data-k="nick" id="nick" maxlength="12" placeholder="내 이름" value="' + esc(S.nick) + '" aria-label="내 이름">' +
    (canLogin ? '<button class="ghost" type="button" id="whLogin" style="flex:0 0 82px">로그인</button>' : '') + '</div>';
  let h = '';
  if (pre) h += '<div class="card hero"><h2>초대받은 방 <span style="color:var(--gold);letter-spacing:.12em">' + esc(pre) + '</span></h2><div class="stack">' + nickInput + '<button class="wide" id="joinPre">입장하기</button></div></div>';
  h += '<div class="card hero"><h2>선물상자 속 단어를 숨기고, 온도로 추리해요</h2>' + (pre ? '' : '<div style="margin-bottom:10px">' + nickInput + '</div>') +
    '<div class="seg" role="group" aria-label="AI 난이도">' + Object.entries(LEVELS).map(([k, v]) => '<button type="button" data-lv="' + k + '" aria-pressed="' + (S.level === k) + '">' + v.name + '</button>').join('') + '</div>' +
    '<button class="wide" id="ai" style="margin-top:8px">AI 루돌프와 한 판</button></div>';
  h += '<div class="card"><h2>모두의 문제</h2><p class="wait">내가 낸 문제를 누구나 나중에 풀 수 있어요.</p>' +
    '<div class="row"><button id="board">문제 풀기</button><button class="ghost" id="publish">문제 내기</button></div></div>';
  h += '<div class="card"><h2>친구와 2~4명</h2><div class="row"><button id="mk">방 만들기</button><button class="ghost" id="qm">빠른 참가</button></div>' +
    '<div class="row" style="margin-top:8px"><input data-k="code" id="code" maxlength="12" placeholder="방 코드" autocapitalize="characters" aria-label="방 코드" style="text-transform:uppercase"><button class="ghost" id="jn" style="flex:0 0 86px">입장</button></div>' +
    roomsHTML() + '</div>' +
    (S.showRank ? '<div class="card"><h2>누적 랭킹</h2><p class="wait">끝난 판의 점수가 쌓여요.</p>' + rankList() + '</div>' : '<button class="ghost wide" id="rk">누적 랭킹 보기</button>') +
    '<div class="card"><h2>큰 화면 중계</h2><p class="wait">TV·모니터에 띄우는 보기 전용 화면이에요. 참가 인원에 들어가지 않아요.</p><div class="row"><input data-k="wcode" id="wcode" maxlength="12" placeholder="중계할 방 코드" autocapitalize="characters" aria-label="중계할 방 코드" style="text-transform:uppercase"><button class="ghost" id="wt" style="flex:0 0 86px">중계</button></div></div>' + msgHTML();
  view.innerHTML = h;
  view.querySelectorAll('[data-lv]').forEach(b => b.onclick = () => { S.level = b.dataset.lv; lsSet('wh_level', S.level); render(); });
  if ($('whLogin')) $('whLogin').onclick = login;
  $('board').onclick = () => location.assign('./board.html');
  $('publish').onclick = () => location.assign('./board.html?new');
  $('ai').onclick = () => { saveNick(); startAI(); };
  $('mk').onclick = () => { saveNick(); enterNet(rid(5)); };
  $('qm').onclick = async () => {
    saveNick(); flash('열린 방을 찾는 중…'); let code = null;
    try { const d = await fetch(HTTP + '/match?g=' + GT).then(r => r.json()); if (d && d.roomId && /^[A-Za-z0-9]{4,12}$/.test(d.roomId)) code = d.roomId; } catch(e){}
    enterNet(code || rid(5));
  };
  $('jn').onclick = () => { const c = norm($('code').value).toUpperCase(); if (c.length < 4) return flash('방 코드를 확인해 주세요.', true); saveNick(); enterNet(c); };
  if ($('joinPre')) $('joinPre').onclick = () => { saveNick(); enterNet(pre); };
  $('wt').onclick = () => { const c = norm($('wcode').value).toUpperCase(); if (c.length < 4) return flash('중계할 방 코드를 확인해 주세요.', true); enterWatch(c); };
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
  S.nick = S.me.nick = accountName() || S.me.nick || S.nick;
  joinRoom(code);
}
function joinLink(){ return location.origin + location.pathname + '?r=' + encodeURIComponent(S.room); }
function watchLink(){ return location.origin + location.pathname + '?w=' + encodeURIComponent(S.room); }
function showQR(){
  const d = $('qrbig'); if (!d || !S.room) return;
  $('qrbigIn').innerHTML = qrSVG(joinLink(), S.room + ' 방 참가 QR 코드') + '<div class="code">' + esc(S.room) + '</div><p>휴대폰 카메라로 찍으면 바로 참가 화면이 열려요</p>';
  try { d.showModal(); } catch(e){}
}
function renderRoom(chatOpen){
  const link = joinLink();
  const me = myId(), host = S.roster.hostUser;
  const ps = S.roster.players.slice().sort((a, b) => (b.user === host) - (a.user === host));
  const running = Object.values(S.boards).find(b => b && b.gid && Array.isArray(b.pl) && !S.doneG.includes(b.gid) && !b.pl.some(p => p.u === me) && b.pl.some(p => inRoster(p.u)));
  let h = '<div class="card hero"><h2>대기실</h2><div class="code" aria-label="방 코드">' + esc(S.room) + '</div>' +
    '<button type="button" class="qrbox" id="qrz" aria-label="참가 QR 코드 크게 보기">' + qrSVG(link, S.room + ' 방 참가 QR 코드') + '<span>카메라로 찍으면 바로 참가 · 탭하면 크게</span></button>' +
    '<div class="row"><button id="cp">초대 링크 복사</button><button class="ghost" id="sh">공유</button></div></div>';
  h += '<div class="card"><h2>참가자 ' + ps.length + '/' + MAXP + '</h2><ul class="players">' +
    (ps.length ? ps.map(p => '<li><span class="dot' + (p.ready || p.user === host ? ' on' : '') + '"></span><b>' + esc(p.nick || '참가자') + (p.user === me ? ' (나)' : '') + '</b>' +
      (p.user === host ? '<span class="tag hot">방장</span>' : '<span class="tag' + (p.ready ? ' ok' : '') + '">' + (p.ready ? '준비 완료' : '준비 중') + '</span>') + '</li>').join('')
      : '<li><span class="dot"></span><b>연결하는 중…</b></li>') + '</ul>';
  if (running) h += '<p class="msg err">이 방은 지금 다른 사람들이 게임 중이에요. 끝나면 함께할 수 있어요.</p>';
  else if (host === me){
    const ok = canStart();
    h += '<button class="wide" id="go"' + (ok ? '' : ' disabled') + '>' + (ps.length < MINP ? '친구를 기다리는 중' : (ps.length > MAXP ? '최대 ' + MAXP + '명까지예요' : (ok ? ps.length + '명으로 시작' : '모두 준비하면 시작할 수 있어요'))) + '</button>';
  } else if (host) h += '<button class="wide' + (S.ready ? ' ghost' : '') + '" id="rd">' + (S.ready ? '준비 취소' : '준비 완료') + '</button>';
  h += '<button class="ghost wide" id="lv" style="margin-top:8px">나가기</button>' + msgHTML() + '</div>';
  h += '<details class="card tvlink"' + (S.tvOpen ? ' open' : '') + '><summary>큰 화면으로 중계하기' + (S.roster.tvs ? ' · 중계 화면 ' + S.roster.tvs + '개 연결됨' : '') + '</summary><p class="wait">TV·모니터·노트북에 띄우는 보기 전용 화면이에요. 참가 인원에 들어가지 않고, 숨긴 단어는 공개되기 전까지 보이지 않아요.</p><div class="row"><button type="button" class="ghost" id="tvo">중계 화면 열기</button><button type="button" class="ghost" id="tvc">중계 링크 복사</button></div></details>';
  h += chatHTML(chatOpen);
  view.innerHTML = h;
  $('qrz').onclick = showQR;
  const tvd = view.querySelector('details.tvlink'); tvd.ontoggle = () => { S.tvOpen = tvd.open; };
  $('tvo').onclick = () => { window.open(watchLink(), '_blank', 'noopener'); };
  $('tvc').onclick = async () => { const w = watchLink(); try { await navigator.clipboard.writeText(w); flash('중계 링크를 복사했어요. 큰 화면에서 열어 주세요.'); } catch(e){ flash(w); } };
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
    h += '<p>매 게임 새 단어 30개! 상자를 열어 숨길 단어를 고르세요.</p><div class="grid">' + boxes().map((e, i) => '<button type="button" class="gift" data-b="' + i + '" aria-pressed="' + (S.openBox === i) + '" style="--box:' + BOX[i][0] + ';--rib:' + BOX[i][1] + '"><span class="lab">상자 ' + (i + 1) + '</span></button>').join('') + '</div>';
    if (S.openBox !== null){
      const ws = boxes()[S.openBox];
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
  let h = '<div class="card"><h2>' + roundTitle(r, '힌트 ' + Math.min(d.hints.length, MAX_HINTS) + '/' + MAX_HINTS) + '</h2><p>내 단어 <span class="secret">' + esc(S.priv.secret[r]) + '</span></p>';
  if (hintJobs.has(d)) h+='<p class="wait" role="status">단어의 뜻을 비교하는 중…</p>';
  else if (!d.hd){
    h += '<p class="wait">95% 이상이 나올 때까지 하나씩 내요. 너무 가까우면 들켜요.</p>';
    h += '<form id="hf" class="row"><input data-k="hint" maxlength="20" placeholder="관련된 단어" autocomplete="off" enterkeyhint="send" aria-label="힌트 단어"><button type="submit" style="flex:0 0 80px">내기</button></form>';
  } else h += '<p class="wait">내 힌트는 끝났어요. ' + waitingFor(u => { const x = rd(u, r); return x && x.hd; }) + '</p>';
  h += msgHTML() + hintsHTML(d.hints) + '</div>';
  for (const u of others()){
    const x = rd(u, r) || R();
    h += '<div class="card"><div class="who"><b>' + esc(nickOf(u)) + '</b><span class="tag' + (x.hd ? ' hot' : '') + '">' + (gone(u) ? '나감' : hintTag(x)) + '</span></div>' + hintsHTML(x.hints) + '</div>';
  }
  view.innerHTML = h + chatHTML(chatOpen);
  const f = $('hf'); if (f) f.onsubmit = (e) => { e.preventDefault(); const i = f.querySelector('input'); const v = i.value; i.value = ''; submitHint(v); };
  wireChat();
}
function renderGuess(r, chatOpen){
  const m = r === 2 ? 2 : 1;
  let h = '<div class="card hero"><h2>' + roundTitle(r, '정답 적기') + '</h2><p class="msg" style="margin-top:0">힌트가 끝났어요! 이제 정답을 적으세요.</p><p class="wait">1차 ' + 6*m + '점 · 2차 ' + 3*m + '점 · 3차 ' + m + '점 · 오답은 유사도 공개 · 찬스(한 판 1번) 답 2개</p></div>';
  for (const u of others()){
    const x = rd(u, r) || R(); const mine = S.priv.att[r][u] || [];
    const hit = mine.some(g => g.ok), done = listDone(mine); const tm = S.tmsg[u]; const two = S.chOpen === u && !S.me.ch;
    h += '<div class="card"><div class="who"><b>' + esc(nickOf(u)) + '의 단어</b><span class="tag' + (hit ? ' ok' : '') + '">' + (hit ? '맞혔어요' : (done ? '기회 끝' : (gone(u) ? '나감' : (tries(mine) + 1) + '차 / ' + MAX_GUESS))) + '</span></div>' +
      hintsHTML(x.hints) + '<h3>내 답</h3>' + guessesHTML(mine);
    if (!done && !gone(u)){
      const ph = esc(nickOf(u)) + '의 단어는?';
      h += '<form data-t="' + esc(u) + '" style="margin-top:6px"><div class="row"><input data-k="g-' + esc(u) + '" maxlength="20" placeholder="' + (two ? '첫 번째 답' : ph) + '" autocomplete="off" enterkeyhint="' + (two ? 'next' : 'send') + '" aria-label="' + esc(nickOf(u)) + '의 단어 추측">' +
        (two ? '<input data-k="g2-' + esc(u) + '" maxlength="20" placeholder="두 번째 답" autocomplete="off" enterkeyhint="send" aria-label="찬스 두 번째 답">' : '<button type="submit" style="flex:0 0 86px">맞히기</button>') + '</div>' +
        (two ? '<div class="row" style="margin-top:6px"><button type="submit">찬스로 2개 내기</button><button type="button" class="ghost" data-cx="1" style="flex:0 0 80px">취소</button></div>'
             : (S.me.ch ? '' : '<button type="button" class="ghost sm" data-ch="' + esc(u) + '" style="margin-top:6px">찬스 쓰기 · 이번 차에 답 2개</button>')) + '</form>';
    }
    h += '<p class="msg' + (tm && tm.err ? ' err' : '') + '" role="status">' + esc(tm ? tm.m : '') + '</p></div>';
  }
  h += '<div class="card"><h2>내 단어 <span class="secret" style="font-size:1.1rem">' + esc(S.priv.secret[r]) + '</span> 추리 현황</h2>';
  for (const u of others()){
    const l = S.priv.onMe[r][u] || []; const done = listDone(l);
    h += '<div class="who" style="margin-top:8px"><b>' + esc(nickOf(u)) + '</b><span class="tag' + (done ? ' ok' : '') + '">' + (done ? (l.some(g => g.ok) ? '뚫렸어요' : '막아냈어요') : tries(l) + '/' + MAX_GUESS) + '</span></div>' + guessesHTML(l, '아직 답 없음');
  }
  h += '</div>';
  view.innerHTML = h + chatHTML(chatOpen);
  view.querySelectorAll('form[data-t]').forEach(f => f.onsubmit = (e) => {
    e.preventDefault(); const [i, j] = f.querySelectorAll('input');
    if (j && (!norm(i.value) || !norm(j.value))) return flashT(f.dataset.t, '찬스는 답 2개를 모두 적어야 해요.', true);
    const v = i.value, v2 = j ? j.value : ''; i.value = ''; if (j) j.value = ''; submitGuess(f.dataset.t, v, v2);
  });
  view.querySelectorAll('[data-ch]').forEach(b => b.onclick = () => { S.chOpen = b.dataset.ch; render(); const el = view.querySelector('input[data-k="g-' + b.dataset.ch + '"]'); if (el) el.focus(); });
  view.querySelectorAll('[data-cx]').forEach(b => b.onclick = () => { S.chOpen = null; render(); });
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
  const logs = others().map(u => { const x = rd(u, r); if (!x || !x.gl) return ''; return '<h3>' + esc(nickOf(u)) + '의 단어 ' + esc(x.rv || '') + '</h3>' + Object.entries(x.gl).map(([a, l]) => '<p class="wait">' + esc(nickOf(a)) + ': ' + (l || []).map(g => esc(g.w) + ' ' + (g.ok ? '정답' : g.s + '%')).join(' · ') + '</p>').join(''); }).join('');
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
  if (account) return String(account.id);
  // Retain existing anonymous ranking history without treating guests as members.
  const tok = lsGet('cocy_auth_token') || lsGet('accessToken');
  if (tok) {
    try {
      const p = JSON.parse(dec.decode(unb64(tok.split('.')[1].replace(/-/g, '+').replace(/_/g, '/'))));
      const id = p.sub || p.userId || p.user_id;
      if (id && p.isAnonymous) return String(id);
    } catch {}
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
  const body = { userId:rankUser(), nickname:accountName() || S.me.nick || S.nick || null, score:t[me].tot, players:ids.length, win: win.length === 1 && win[0] === me };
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

/* ---------- 큰 화면 중계(보기 전용) ----------
 * 방 소켓에 tv- 신분으로 붙어 참가자들이 원래 방 전체에 보내는 공개 보드만 읽는다.
 * 숨긴 단어는 각 수비자가 모든 추리가 끝난 뒤 보드에 rv로 올릴 때에만 존재하고, 추측·결과는 두 사람 사이 암호문(s)이라 여기서는 열 수 없다.
 * 화면에는 참가자 화면과 같은 기준(결과 단계)에서만 정답과 오답 유사도를 보여 준다. 아무것도 보내지 않는다. */
function enterWatch(code){
  code = String(code || '').trim().slice(0, 12);
  if (!/^[A-Za-z0-9]{4,12}$/.test(code)) return flash('방 코드를 확인해 주세요.', true);
  if (S.net){ try { S.net.onPreStartFail = null; S.net.leaveRoom(); } catch(e){} }
  AI = null; S.mode = 'watch'; S.room = code; S.G = null; S.arch = {}; S.boards = {}; S.bj = {}; S.frozen = {}; S.doneG = []; S.seen = {}; S.anim = {};
  S.roster = { players:[], hostUser:null, connections:0, tvs:0 }; S.msg = ''; S.screen = 'watch';
  document.documentElement.classList.add('tv');
  try { $('tut').close(); } catch(e){}
  history.replaceState(null, '', location.pathname + '?w=' + encodeURIComponent(code));
  setNet('연결 중…', ''); openWatchSocket(); render();
}
let _handoff = false, _handoffs = 0;
function openWatchSocket(){
  if (S.net){ try { S.net.onPreStartFail = null; S.net.leaveRoom(); } catch(e){} }
  const n = new MultiplayerWSClient({ workerBase:WORKER, room:S.room, userId:tvId(), nickname:'중계 화면', gameType:GT });
  S.net = n;
  n.onOpen = () => { setNet('연결됨', 'live'); render(); };
  n.onPreStartFail = () => { if (S.net !== n) return; setNet('다시 연결하는 중…', 'off'); if (!_rc) _rc = setTimeout(() => { _rc = null; if (S.mode === 'watch' && S.room && S.net === n) openWatchSocket(); }, 2000); };
  n.onRoster = (d) => {
    setRoster(d);
    /* 중계 화면이 방을 먼저 열면 서버가 이 화면을 방장으로 기억한다. 참가자가 들어오면 잠깐 끊었다 다시 붙어 방장을 참가자에게 넘긴다. */
    if (d && d.hostUser === tvId() && S.roster.players.length && !_handoff && _handoffs < 3){
      _handoff = true; _handoffs++; n.onPreStartFail = null; try { n.leaveRoom(); } catch(e){}
      setNet('방장 자리를 참가자에게 넘기는 중…', '');
      setTimeout(() => { _handoff = false; if (S.mode === 'watch' && S.net === n) openWatchSocket(); }, 1200);
    }
    render();
  };
  n.onRt = (from, d) => { if (isTv(from)) return; onWatch(from, d); };
  n.onRoomClosed = () => setNet('방이 닫혔어요', 'off');
}
function onWatch(from, d){
  if (S.mode !== 'watch' || !d || typeof d !== 'object') return;
  S.seen[from] = Date.now();
  if (d.t === 'b' && d.b && typeof d.b === 'object'){
    const b = d.b; const j = JSON.stringify(b);
    if (S.bj[from] === j) return;
    if (b.gid){
      const A = S.arch[b.gid] || (S.arch[b.gid] = {});
      const old = A[from]; if (old && (b.v|0) < (old.v|0)) return;
      A[from] = b;
    }
    S.bj[from] = j; S.boards[from] = b;
    if (b.gid && Array.isArray(b.pl)) watchStart(from, b.gid, b.pl);
    render();
  } else if (d.t === 'start' && d.gid && Array.isArray(d.pl)){
    watchStart(from, d.gid, d.pl); render();
  }
}
function watchStart(from, gid, pl){
  if (typeof gid !== 'string' || (S.G && S.G.gid === gid) || S.doneG.includes(gid)) return;
  /* 진행 중인 판이 살아 있으면 바꾸지 않는다 */
  if (S.G && !isFinal() && players().some(u => { const b = S.boards[u]; return b && b.gid === S.G.gid && !gone(u); })) return;
  if (S.G) S.doneG.push(S.G.gid);
  const ps = pl.filter(p => p && typeof p.u === 'string' && !isTv(p.u)).slice(0, MAXP).map(p => ({ u:p.u, n:String(p.n || '').slice(0, 12) }));
  if (ps.length < MINP) return;
  S.G = { gid, players:ps, host:from, at:Date.now() };
  if (!S.arch[gid]) S.arch[gid] = {};
}
function watchStage(){
  if (!S.G) return 'lobby';
  const here = players().some(u => { const b = S.boards[u]; return b && b.gid === S.G.gid; });
  if (isFinal()) return here ? 'final' : 'lobby';
  if (!here || !active().length) return 'lobby';
  return 'game';
}
/* 새로 생긴 요소만 한 번 움직인다. 다시 그려도 음수 지연으로 이어서 재생돼 튀지 않는다. */
function anim(key, cls, ms){
  const t = S.anim[key] || (S.anim[key] = Date.now()); const e = Date.now() - t;
  return e < ms ? { c:' ' + cls, s:' style="animation-delay:-' + e + 'ms"' } : { c:'', s:'' };
}
function tvHints(u, hints, small){
  if (!hints || !hints.length) return '<p class="tvempty">아직 힌트 없음</p>';
  return '<ol class="tvhints' + (small ? ' small' : '') + '">' + hints.map((x, i) => {
    const a = anim(S.G.gid + '|h|' + u + '|' + i + '|' + x.w, 'rise', 700);
    return '<li class="' + a.c.trim() + '"' + a.s + '><span class="k">' + (i + 1) + '</span><span class="w">' + esc(x.w) + (x.a ? ' <span class="tag">자동</span>' : '') + '</span><span class="s" style="color:' + heatColor(x.s) + '">' + (x.s|0) + '%</span>' +
      (small ? '' : '<span class="meter" aria-hidden="true"><i style="width:' + Math.max(4, x.s|0) + '%;background:' + heatColor(x.s) + '"></i></span>') + '</li>';
  }).join('') + '</ol>';
}
function attLine(D, A, r){
  const d = rd(D, r); const g = d && d.gs ? d.gs[A] : null;
  if (gone(A)) return '<span class="wait">나감</span>';
  if (!g || !g.n) return '<span class="wait">아직 답 없음</span>';
  if (g.hit >= 0) return '<b class="ok">' + (g.hit + 1) + '차에 맞힘</b>';
  if (g.n >= MAX_GUESS) return '<b class="def">막아냄</b>';
  return '<b>' + g.n + '번 틀림</b>';
}
function tvColumn(u, r, p, t){
  const x = rd(u, r) || R(); const opp = players().filter(a => a !== u);
  let tag = '', cls = '';
  if (gone(u)) tag = '나감';
  else if (p === 'box') tag = x.sc ? '단어 숨김 완료' : '상자 고르는 중…';
  else if (p === 'hint') tag = x.hd ? hintTag(x) : '힌트 ' + x.hints.length + '/' + MAX_HINTS;
  else if (p === 'guess') tag = '추리 받는 중';
  else tag = '+' + (t[u] ? t[u].r[r] : 0) + '점';
  if (p !== 'box' && x.hd) cls = ' hot';
  let h = '<section class="tvcol"><div class="tvwho"><b>' + esc(nickOf(u)) + '</b><span class="tag' + cls + '">' + esc(tag) + '</span></div>';
  if (p === 'box'){
    h += '<div class="tvgift' + (x.sc ? ' on' : '') + '" aria-hidden="true"><i></i></div><p class="tvempty">' + (x.sc ? '선물상자에 단어를 숨겼어요' : '상자를 고르는 중이에요') + '</p>';
  } else if (p === 'hint' || p === 'guess'){
    h += tvHints(u, x.hints, false);
    if (p === 'guess') h += '<ul class="tvatt">' + opp.map(a => '<li><span>' + esc(nickOf(a)) + '</span>' + attLine(u, a, r) + '</li>').join('') + '</ul>';
  } else {
    if (x.rv){
      const a = anim(S.G.gid + '|rv|' + u + '|' + r, 'pop', 1100);
      h += '<div class="tvans' + a.c + '"' + a.s + '><span>숨긴 단어</span><b>' + esc(x.rv) + '</b></div>';
    } else h += '<div class="tvans wait"><span>숨긴 단어</span><b>공개 중…</b></div>';
    h += tvHints(u, x.hints, true);
    const gl = x.rv && x.gl ? Object.entries(x.gl) : [];
    h += '<ul class="tvatt">' + opp.map(a => { const l = (gl.find(e => e[0] === a) || [])[1] || [];
      return '<li><span>' + esc(nickOf(a)) + '</span>' + (l.length ? '<em>' + l.map(g => esc(g.w) + ' ' + (g.ok ? '<b class="ok">정답</b>' : (g.s|0) + '%')).join(' · ') + '</em>' : attLine(u, a, r)) + '</li>'; }).join('') + '</ul>';
  }
  return h + '</section>';
}
function tvGame(){
  const r = curRound(), p = phase(r), t = scores(), ids = players();
  const PH = { box:'선물상자 고르는 중', hint:'힌트 공개', guess:'정답 적기', reveal:'결과 공개' };
  const steps = ['box', 'hint', 'guess', 'reveal'];
  let h = '<div class="tvphase"><span class="tvround">' + r + '라운드</span><b>' + PH[p] + '</b>' + (r === 2 ? '<span class="tag hot">점수 2배</span>' : '') +
    '<span class="tvsteps" aria-hidden="true">' + steps.map(s => '<i class="' + (s === p ? 'on' : (steps.indexOf(s) < steps.indexOf(p) ? 'done' : '')) + '">' + ({ box:'상자', hint:'힌트', guess:'정답', reveal:'결과' })[s] + '</i>').join('') + '</span></div>';
  if (p === 'hint') h += '<p class="tvnote">유사도 95% 이상이 나오면 힌트 끝 · 5개 안에 못 내면 가장 가까운 단어 자동 공개</p>';
  else if (p === 'guess') h += '<p class="tvnote">정답은 참가자끼리만 확인해요 · 1차 ' + 6 * (r === 2 ? 2 : 1) + '점 · 2차 ' + 3 * (r === 2 ? 2 : 1) + '점 · 3차 ' + (r === 2 ? 2 : 1) + '점</p>';
  else h += '<p class="tvnote">' + (p === 'box' ? '각자 선물상자 하나를 열어 단어를 숨겨요' : '모두 다음으로 넘어가면 ' + (r === 1 ? '2라운드가 시작돼요' : '최종 결과가 나와요')) + '</p>';
  h += '<div class="tvscore">' + ids.map(u => '<div><span>' + esc(nickOf(u)) + '</span><b>' + (t[u] ? t[u].tot : 0) + '</b></div>').join('') + '</div>';
  h += '<div class="tvcols" style="--n:' + ids.length + '">' + ids.map(u => tvColumn(u, r, p, t)).join('') + '</div>';
  return h;
}
function finalRows(){
  const t = scores(); const ids = players().slice().sort((a, b) => t[b].tot - t[a].tot);
  return { t, ids, top:ids.length ? t[ids[0]].tot : 0 };
}
function tvFinal(){
  const { t, ids, top } = finalRows(); const win = ids.filter(u => t[u].tot === top);
  const a = anim(S.G.gid + '|final', 'pop', 1100);
  let h = '<section class="tvfinal"><h2>최종 결과</h2><div class="tvwin' + a.c + '"' + a.s + '><span>' + (win.length > 1 ? '공동 우승' : '우승') + '</span><b>' + win.map(u => esc(nickOf(u))).join(' · ') + '</b></div>';
  h += '<table class="tvres"><thead><tr><th>#</th><th>참가자</th><th class="n">맞히기</th><th class="n">막기</th><th class="n">합계</th><th>숨긴 단어</th></tr></thead><tbody>' +
    ids.map(u => '<tr' + (t[u].tot === top ? ' class="top"' : '') + '><td>' + (1 + ids.filter(v => t[v].tot > t[u].tot).length) + '</td><td>' + esc(nickOf(u)) + '</td><td class="n">' + t[u].att + '</td><td class="n">' + t[u].def + '</td><td class="n tot">' + t[u].tot + '</td><td>' + [1, 2].map(r => { const x = rd(u, r); return esc((x && x.rv) || '-'); }).join(' · ') + '</td></tr>').join('') + '</tbody></table>';
  return h + '<p class="tvnote">참가자들이 “이 방에서 한 판 더”를 누르면 대기실 QR이 다시 떠요</p></section>';
}
function tvLobby(){
  const link = joinLink(), host = S.roster.hostUser;
  const ps = S.roster.players.slice().sort((a, b) => (b.user === host) - (a.user === host));
  let last = '';
  if (S.G && isFinal()){ const { t, ids, top } = finalRows(); last = '<p class="tvlast">지난 판 우승 <b>' + ids.filter(u => t[u].tot === top).map(u => esc(nickOf(u))).join(' · ') + '</b> ' + top + '점</p>'; }
  const slots = []; for (let i = 0; i < MAXP; i++) slots.push(ps[i]);
  return '<section class="tvlobby"><div class="tvqr">' + qrSVG(link, S.room + ' 방 참가 QR 코드') + '</div><div class="tvjoin">' +
    '<p class="tvkick">휴대폰 카메라로 QR을 찍으면 바로 참가</p><div class="tvroom">' + esc(S.room) + '</div><p class="tvurl">' + esc(link.replace(/^https?:\/\//, '')) + '</p>' +
    '<h2>참가자 ' + Math.min(ps.length, 99) + '/' + MAXP + '</h2><ul class="tvplayers">' + slots.map(p => p
      ? '<li><span class="dot' + (p.ready || p.user === host ? ' on' : '') + '"></span><b>' + esc(p.nick || '참가자') + '</b><span class="tag' + (p.user === host ? ' hot' : (p.ready ? ' ok' : '')) + '">' + (p.user === host ? '방장' : (p.ready ? '준비 완료' : '준비 중')) + '</span></li>'
      : '<li class="empty"><span class="dot"></span><b>빈 자리</b></li>').join('') + '</ul>' +
    '<p class="tvnote">' + (ps.length > MAXP ? '한 판은 ' + MAXP + '명까지예요' : ps.length < MINP ? '2명부터 시작할 수 있어요' : '모두 준비하고 방장이 시작하면 바로 중계돼요') + '</p>' + last + '</div></section>';
}
function renderWatch(){
  const st = watchStage(), ns = S.netState;
  let h = '<div class="tvwrap"><header class="tvbar"><svg class="tree" viewBox="0 0 24 28" aria-hidden="true"><path d="M12 1l2 3.6 4 .5-3 2.7.8 3.9L12 9.8l-3.8 1.9.8-3.9-3-2.7 4-.5z" fill="#f3c969"/><path d="M12 9l7 8h-3l5 6H3l5-6H5z" fill="#2f8a57"/><rect x="10.5" y="23" width="3" height="4" rx="1" fill="#8a5a33"/></svg>' +
    '<h1>단어 온도 <span>중계</span></h1><span class="tvcode">방 <b>' + esc(S.room) + '</b></span><span class="pill' + (ns.cls ? ' ' + ns.cls : '') + '" id="tvnet">' + esc(ns.txt) + '</span><span class="pill">보기 전용</span>' +
    '<button type="button" class="ghost sm" id="tvfs">전체 화면</button><button type="button" class="ghost sm" id="tvx">나가기</button></header>';
  h += st === 'lobby' ? tvLobby() : st === 'final' ? tvFinal() : tvGame();
  view.innerHTML = h + '</div>';
  $('tvx').onclick = leaveAll;
  $('tvfs').onclick = () => { try { if (document.fullscreenElement) document.exitFullscreen(); else document.documentElement.requestFullscreen(); } catch(e){} };
}

/* ---------- boot ---------- */
$('howto').onclick = () => $('tut').showModal();
$('tutClose').onclick = () => $('tut').close();
if ($('qrbig')) $('qrbig').onclick = () => $('qrbig').close();
const WATCH = new URLSearchParams(location.search).get('w');
if (!WATCH && !lsGet('wh_tut3')){ try { $('tut').showModal(); } catch(e){} lsSet('wh_tut3', '1'); }
setInterval(() => { if (S.mode === 'net' && S.net){ pushBoard(true); resendPending(); } }, 2500);
setInterval(tickRules, 2000);
setInterval(() => { if (AI) AI.step(); }, 350);
{
  const q = new URLSearchParams(location.search);
  const pre = norm(q.get('r') || q.get('room') || '').toUpperCase();
  if (!WATCH) await Promise.race([observeProfile((user, available) => {
    account = user;
    canLogin = available;
    if (S.screen === 'home') {
      S.nick = accountName() || guestName();
      if (view.childElementCount) render();
    }
  }), new Promise(resolve=>setTimeout(resolve,4500))]);
  if (WATCH) enterWatch(WATCH);
  else if (pre && restore(pre)) enterNet(pre); else { render(); loadRooms(); }
}
