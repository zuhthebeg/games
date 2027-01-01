/* 단어 온도 AI. 플레이어의 채점 표(rows)는 읽지 않는다.
   공개 정보(힌트·온도, 자기 추측의 온도)와 후보별 근사 온도만으로 추리한다. */
export const AI_NB = 40000;
/* 유사도(%) — 채점 줄의 원래 값(0~100, 연상 강도)을 단조 변환한다.
   원래 값 84 이상(핵심 연상어)이 95% 이상이 되도록 맞췄다. */
import {HOT,GOAL,pct} from './association.mjs?v=assoc1';
export {HOT,GOAL,pct};
export function unpct(p){ if (p >= 100) return 100; if (p >= GOAL) return HOT + (p - GOAL) * (93 - HOT) / 4; return p * (HOT - 1) / (GOAL - 1); }
/* pre: 95% 전에 흘리는 힌트 수, band: 그 힌트의 원래 값 구간, fin: 95% 힌트 고르는 방식, chance: 찬스를 쓰기 시작하는 차(0부터) */
export const LEVELS = {
  easy:   { name:'쉬움',   pre:[2,3], band:[55,83], fin:'near',  temp:14, pool:8, chance:2, think:[1600,2600] },
  normal: { name:'보통',   pre:[1,2], band:[40,80], fin:'any',   temp:6,  pool:5, chance:1, think:[1300,2200] },
  hard:   { name:'어려움', pre:[1,1], band:[25,60], fin:'vague', temp:0,  pool:1, chance:1, think:[1000,1800] }
};
export function decodeAI(buf, nSecrets){
  const p = new Uint8Array(buf); const half = AI_NB/2;
  if (p.length !== nSecrets*half) throw new Error('ai table size');
  return { p, half };
}
/* 후보 ci(숨길 단어 목록 번호)와 단어 wi 사이의 추정 온도. 모르는 단어면 null. */
export function est(T, ci, wi){
  if (T.estimate) return T.estimate(ci, wi);
  if (wi === undefined || wi === null || wi >= AI_NB) return null;
  const b = T.p[ci*T.half + (wi>>1)];
  const q = (wi & 1) ? (b & 15) : (b >> 4);
  return q/15*100;
}
export function mulberry(seed){ let a = seed>>>0; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
/* clues: [{wi, s, wt}] — 단서 단어의 단어장 번호, 공개된 온도, 가중치 */
export function rankCandidates(T, cands, clues){
  const out = [];
  for (const ci of cands){
    let err = 0, used = 0;
    for (const c of clues){
      const e = est(T, ci, c.wi); if (e === null) continue;
      const d = Math.abs(e - c.s);
      err += c.wt * Math.min(d, 60); used += c.wt;
    }
    out.push({ ci, err: used ? err/used : 30 });
  }
  out.sort((a,b)=>a.err-b.err);
  return out;
}
export function chooseGuess(T, level, cands, clues, rnd){
  const L = LEVELS[level] || LEVELS.normal;
  const ranked = rankCandidates(T, cands, clues);
  if (!ranked.length) return null;
  if (!L.temp) return ranked[0].ci;
  const top = ranked.slice(0, L.pool);
  const w = top.map(x => Math.exp(-(x.err - top[0].err)/L.temp));
  let t = rnd()*w.reduce((a,b)=>a+b,0);
  for (let i=0;i<top.length;i++){ t -= w[i]; if (t<=0) return top[i].ci; }
  return top[0].ci;
}
const allowed=(o,w)=>!o.allow || (o.allow instanceof Set ? o.allow.has(w) : !!o.allow[w]);
function okWord(w, secret, forbid, minLen){
  if (w.length < minLen || !/^[가-힣]+$/.test(w)) return false;
  if (w === secret || w.includes(secret) || secret.includes(w)) return false;
  return !(forbid && forbid.has(w));
}
/* 자기 숨긴 단어의 채점 줄(row)만 읽고 힌트 계획을 세운다: 95% 전 힌트 몇 개 + 마지막 95% 힌트 하나.
   어려움은 다른 숨길 단어에도 가깝게 보이는(추정표 기준) 95% 단어를 골라 들키지 않게 한다. */
export function planHints(level, row, secret, vocab, rnd, opt){
  const L = LEVELS[level] || LEVELS.normal; const o = opt || {};
  const lim = Math.min(20000, vocab.length);
  const [lo, hi] = L.band; const pre = [], fin = [];
  for (let j=0;j<(o.indices?.length ?? lim);j++){
    const i=o.indices?.[j] ?? j;
    const v = row[i]; const w = vocab[i];
    if (!allowed(o,w)) continue;
    if (v >= HOT && v < 100){ if (okWord(w, secret, o.forbid, 1)) fin.push({ w, v, i }); }
    else if (v >= lo && v <= hi && okWord(w, secret, o.forbid, 2)) pre.push({ w, v, i });
  }
  if (!fin.length && !o.indices) for (let i=lim;i<vocab.length;i++){ const v = row[i]; if (allowed(o,vocab[i]) && v >= HOT && v < 100 && okWord(vocab[i], secret, o.forbid, 1)) fin.push({ w:vocab[i], v, i }); }
  let last = null;
  if (fin.length){
    if (L.fin === 'near'){ fin.sort((a,b)=>b.v-a.v); last = fin[Math.floor(rnd()*Math.min(3, fin.length))]; }
    else if (L.fin === 'vague' && o.T && o.ci !== undefined){
      /* 다른 숨길 단어들에 대한 추정 온도 중 가장 높은 값이 클수록 애매한 힌트 */
      for (const f of fin){ let m = 0; for (let c=0;c<o.n;c++){ if (c === o.ci) continue; const e = est(o.T, c, f.i); if (e !== null && e > m) m = e; } f.amb = m + rnd(); }
      fin.sort((a,b)=>b.amb-a.amb); last = fin[0];
    } else last = fin[Math.floor(rnd()*fin.length)];
  }
  // For editorial lists also consider weaker clues outside the preferred band.
  if (o.indices && pre.length<L.pre[1]) for(const i of o.indices) {
    const w=vocab[i], v=row[i]
    if(v<HOT && okWord(w,secret,o.forbid,1) && !pre.some(x=>x.i===i))pre.push({w,v,i})
  }
  const n = L.pre[0] + Math.floor(rnd()*(L.pre[1]-L.pre[0]+1));
  pre.sort((a,b)=>b.v-a.v); pre.length = Math.min(pre.length, 14);
  const picked = []; const tries = pre.length*2;
  for (let k=0; k<tries && picked.length<n && pre.length; k++){
    const j = Math.floor(rnd()*pre.length); const c = pre[j]; pre.splice(j,1);
    if (last && (c.w === last.w || c.w.slice(0,2) === last.w.slice(0,2))) continue;
    if (picked.some(p => p.w.slice(0,2) === c.w.slice(0,2))) continue;
    picked.push(c);
  }
  if(o.indices && picked.length < n){
    for(const i of o.indices){
      const v=row[i],w=vocab[i];
      if(v>=HOT || !okWord(w,secret,o.forbid,1) || picked.some(p=>p.i===i))continue;
      if(picked.length && last && w.slice(0,2)===last.w.slice(0,2))continue;
      picked.push({i,w,v});
      if(picked.length===n)break;
    }
  }
  /* 낮은 힌트부터 내고, 95% 힌트는 맨 마지막 */
  picked.sort((a,b)=>a.v-b.v);
  const out = picked.map(p=>p.w); if (last) out.push(last.w);
  return out.slice(-5);
}
