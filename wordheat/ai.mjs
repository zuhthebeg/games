/* 단어 온도 AI. 플레이어의 채점 표(rows)는 읽지 않는다.
   공개 정보(힌트·온도, 자기 추측의 온도)와 별도 모델(multilingual-e5-small)로 만든 추정표(ai.bin)만으로 추리한다. */
export const AI_NB = 40000;
export const LEVELS = {
  easy:   { name:'쉬움',   hints:[4,5], band:[55,89], temp:14, pool:8, think:[1600,2600] },
  normal: { name:'보통',   hints:[3,4], band:[40,75], temp:6,  pool:5, think:[1300,2200] },
  hard:   { name:'어려움', hints:[3,3], band:[28,56], temp:0,  pool:1, think:[1000,1800] }
};
export function decodeAI(buf, nSecrets){
  const p = new Uint8Array(buf); const half = AI_NB/2;
  if (p.length !== nSecrets*half) throw new Error('ai table size');
  return { p, half };
}
/* 후보 ci(숨길 단어 목록 번호)와 단어 wi 사이의 추정 온도. 모르는 단어면 null. */
export function est(T, ci, wi){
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
/* 자기 숨긴 단어의 채점 줄(row)에서 난이도별 온도 구간의 흔한 단어를 힌트로 고른다. */
export function chooseHints(level, row, secret, vocab, rnd, forbid){
  const L = LEVELS[level] || LEVELS.normal;
  const [lo, hi] = L.band; const pool = [];
  const lim = Math.min(20000, vocab.length);
  for (let i=0;i<lim;i++){
    const s = row[i]; if (s < lo || s > hi) continue;
    const w = vocab[i];
    if (w.length < 2 || !/^[가-힣]+$/.test(w)) continue;
    if (w === secret || w.includes(secret) || secret.includes(w)) continue;
    if (forbid && forbid.has(w)) continue;
    pool.push({ w, s });
  }
  const n = L.hints[0] + Math.floor(rnd()*(L.hints[1]-L.hints[0]+1));
  const picked = [];
  /* 같은 앞 두 글자 단어는 겹치지 않게, 온도는 고르게 섞는다 */
  pool.sort((a,b)=>b.s-a.s);
  /* 구간 안에서도 가장 관련 깊은 쪽에서 고른다(엉뚱한 단어 방지) */
  pool.length = Math.min(pool.length, 14);
  const tries = pool.length*2;
  for (let k=0; k<tries && picked.length<n && pool.length; k++){
    const j = Math.floor(rnd()*pool.length); const c = pool[j];
    if (picked.some(p => p.w.slice(0,2) === c.w.slice(0,2))) { pool.splice(j,1); continue; }
    picked.push(c); pool.splice(j,1);
  }
  return picked.map(p=>p.w);
}
