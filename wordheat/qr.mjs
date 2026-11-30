/* 단어 온도 — 초대 링크용 QR 코드 생성기 (외부 요청 없음)
 * 바이트 모드 · 오류정정 M · 버전 1~10(UTF-8 최대 213바이트).
 * ISO/IEC 18004 절차를 따른 직접 구현이다. 표·알고리즘 구성은 Project Nayuki의
 * QR Code generator(MIT License, Copyright (c) Project Nayuki)를 참고했다.
 * MIT License — 저작권 표시와 이 허가 문구를 유지하면 자유롭게 사용·수정·배포할 수 있다. 보증 없음.
 */
const ECC_M = [-1, 10, 16, 26, 18, 24, 16, 18, 22, 22, 26];   /* 블록당 오류정정 코드워드 */
const BLOCKS_M = [-1, 1, 1, 1, 2, 2, 4, 4, 4, 5, 5];          /* 오류정정 블록 수 */
const FORMAT_M = 0;                                            /* 형식 정보에서 M의 2비트 값 */

function rawModules(v){
  let r = (16 * v + 128) * v + 64;
  if (v >= 2){ const n = Math.floor(v / 7) + 2; r -= (25 * n - 10) * n - 55; if (v >= 7) r -= 36; }
  return r;
}
function dataCodewords(v){ return Math.floor(rawModules(v) / 8) - ECC_M[v] * BLOCKS_M[v]; }
function alignPos(v){
  if (v === 1) return [];
  const n = Math.floor(v / 7) + 2, size = v * 4 + 17;
  const step = Math.ceil((v * 4 + 4) / (n * 2 - 2)) * 2;
  const out = [6];
  for (let p = size - 7; out.length < n; p -= step) out.splice(1, 0, p);
  return out;
}
function gfMul(x, y){ let z = 0; for (let i = 7; i >= 0; i--){ z = (z << 1) ^ ((z >>> 7) * 0x11d); z ^= ((y >>> i) & 1) * x; } return z & 0xff; }
function rsDivisor(deg){
  const r = new Array(deg).fill(0); r[deg - 1] = 1; let root = 1;
  for (let i = 0; i < deg; i++){
    for (let j = 0; j < deg; j++){ r[j] = gfMul(r[j], root); if (j + 1 < deg) r[j] ^= r[j + 1]; }
    root = gfMul(root, 2);
  }
  return r;
}
function rsRemainder(data, div){
  const r = div.map(() => 0);
  for (const b of data){ const f = b ^ r.shift(); r.push(0); div.forEach((c, i) => { r[i] ^= gfMul(c, f); }); }
  return r;
}
const bit = (x, i) => ((x >>> i) & 1) !== 0;

export function qrMatrix(text){
  const bytes = Array.from(new TextEncoder().encode(String(text)));
  let v = 1;
  for (; v <= 10; v++){ const cap = dataCodewords(v) * 8; if (4 + (v < 10 ? 8 : 16) + bytes.length * 8 <= cap) break; }
  if (v > 10) throw new Error('QR: too long');
  /* 비트열: 모드(0100) · 길이 · 데이터 · 종료자 · 바이트 정렬 · 채움 바이트 */
  const bits = [];
  const put = (val, len) => { for (let i = len - 1; i >= 0; i--) bits.push((val >>> i) & 1); };
  put(4, 4); put(bytes.length, v < 10 ? 8 : 16); bytes.forEach(b => put(b, 8));
  const cap = dataCodewords(v) * 8;
  put(0, Math.min(4, cap - bits.length)); put(0, (8 - bits.length % 8) % 8);
  for (let p = 0xec; bits.length < cap; p ^= 0xec ^ 0x11) put(p, 8);
  const data = []; for (let i = 0; i < bits.length; i += 8){ let b = 0; for (let j = 0; j < 8; j++) b = (b << 1) | bits[i + j]; data.push(b); }
  /* 블록 나누기 + 리드-솔로몬 + 인터리브 */
  const nb = BLOCKS_M[v], eccLen = ECC_M[v], raw = Math.floor(rawModules(v) / 8);
  const nShort = nb - raw % nb, shortLen = Math.floor(raw / nb), div = rsDivisor(eccLen);
  const blocks = [];
  for (let i = 0, k = 0; i < nb; i++){
    const dat = data.slice(k, k + shortLen - eccLen + (i < nShort ? 0 : 1)); k += dat.length;
    const ecc = rsRemainder(dat, div);
    if (i < nShort) dat.push(0);
    blocks.push(dat.concat(ecc));
  }
  const cw = [];
  for (let i = 0; i < blocks[0].length; i++) blocks.forEach((b, j) => { if (i !== shortLen - eccLen || j >= nShort) cw.push(b[i]); });

  const size = v * 4 + 17;
  const mod = Array.from({ length:size }, () => new Array(size).fill(false));
  const fn = Array.from({ length:size }, () => new Array(size).fill(false));
  const set = (x, y, d) => { mod[y][x] = d; fn[y][x] = true; };
  for (let i = 0; i < size; i++){ set(6, i, i % 2 === 0); set(i, 6, i % 2 === 0); }
  for (const [cx, cy] of [[3, 3], [size - 4, 3], [3, size - 4]]){
    for (let dy = -4; dy <= 4; dy++) for (let dx = -4; dx <= 4; dx++){
      const x = cx + dx, y = cy + dy; if (x < 0 || y < 0 || x >= size || y >= size) continue;
      const d = Math.max(Math.abs(dx), Math.abs(dy)); set(x, y, d !== 2 && d !== 4);
    }
  }
  const ap = alignPos(v), na = ap.length;
  for (let i = 0; i < na; i++) for (let j = 0; j < na; j++){
    if ((i === 0 && j === 0) || (i === 0 && j === na - 1) || (i === na - 1 && j === 0)) continue;
    for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) set(ap[i] + dx, ap[j] + dy, Math.max(Math.abs(dx), Math.abs(dy)) !== 1);
  }
  const drawFormat = (mask) => {
    const d = (FORMAT_M << 3) | mask; let r = d;
    for (let i = 0; i < 10; i++) r = (r << 1) ^ ((r >>> 9) * 0x537);
    const b = ((d << 10) | r) ^ 0x5412;
    for (let i = 0; i <= 5; i++) set(8, i, bit(b, i));
    set(8, 7, bit(b, 6)); set(8, 8, bit(b, 7)); set(7, 8, bit(b, 8));
    for (let i = 9; i < 15; i++) set(14 - i, 8, bit(b, i));
    for (let i = 0; i < 8; i++) set(size - 1 - i, 8, bit(b, i));
    for (let i = 8; i < 15; i++) set(8, size - 15 + i, bit(b, i));
    set(8, size - 8, true);
  };
  drawFormat(0);
  if (v >= 7){
    let r = v; for (let i = 0; i < 12; i++) r = (r << 1) ^ ((r >>> 11) * 0x1f25);
    const b = (v << 12) | r;
    for (let i = 0; i < 18; i++){ const c = bit(b, i), a = size - 11 + i % 3, q = Math.floor(i / 3); set(a, q, c); set(q, a, c); }
  }
  /* 지그재그로 코드워드 배치 */
  let n = 0;
  for (let right = size - 1; right >= 1; right -= 2){
    if (right === 6) right = 5;
    for (let vert = 0; vert < size; vert++) for (let j = 0; j < 2; j++){
      const x = right - j, up = ((right + 1) & 2) === 0, y = up ? size - 1 - vert : vert;
      if (!fn[y][x] && n < cw.length * 8){ mod[y][x] = bit(cw[n >>> 3], 7 - (n & 7)); n++; }
    }
  }
  const MASKS = [
    (x, y) => (x + y) % 2 === 0, (x, y) => y % 2 === 0, (x) => x % 3 === 0, (x, y) => (x + y) % 3 === 0,
    (x, y) => (Math.floor(x / 3) + Math.floor(y / 2)) % 2 === 0, (x, y) => x * y % 2 + x * y % 3 === 0,
    (x, y) => (x * y % 2 + x * y % 3) % 2 === 0, (x, y) => ((x + y) % 2 + x * y % 3) % 2 === 0
  ];
  const applyMask = (m) => { for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) if (!fn[y][x] && MASKS[m](x, y)) mod[y][x] = !mod[y][x]; };
  let best = 0, bestScore = Infinity;
  for (let m = 0; m < 8; m++){
    applyMask(m); drawFormat(m);
    const s = penalty(mod, size);
    if (s < bestScore){ best = m; bestScore = s; }
    applyMask(m);
  }
  applyMask(best); drawFormat(best);
  return { size, version:v, mask:best, get:(x, y) => x >= 0 && y >= 0 && x < size && y < size && mod[y][x] };
}

function penalty(mod, size){
  let s = 0, dark = 0;
  const lines = [];
  for (let y = 0; y < size; y++){ let r = '', c = ''; for (let x = 0; x < size; x++){ r += mod[y][x] ? '1' : '0'; c += mod[x][y] ? '1' : '0'; if (mod[y][x]) dark++; } lines.push(r, c); }
  for (const l of lines){
    let run = 1;
    for (let i = 1; i <= l.length; i++){
      if (i < l.length && l[i] === l[i - 1]) run++;
      else { if (run >= 5) s += run - 2; run = 1; }
    }
    const pad = '0000' + l + '0000';
    for (let i = 0; i + 11 <= pad.length; i++){ const w = pad.slice(i, i + 11); if (w === '10111010000' || w === '00001011101') s += 40; }
  }
  for (let y = 0; y < size - 1; y++) for (let x = 0; x < size - 1; x++){
    const c = mod[y][x]; if (c === mod[y][x + 1] && c === mod[y + 1][x] && c === mod[y + 1][x + 1]) s += 3;
  }
  const total = size * size;
  s += Math.max(0, Math.ceil(Math.abs(dark * 20 - total * 10) / total) - 1) * 10;
  return s;
}

/* 흰 바탕(조용한 영역 4칸) 위 어두운 모듈 SVG. 크기는 CSS로 정한다. */
export function qrSVG(text, label){
  const q = qrMatrix(text), b = 4, n = q.size + b * 2;
  let d = '';
  for (let y = 0; y < q.size; y++){
    for (let x = 0; x < q.size; x++){
      if (!q.get(x, y)) continue;
      let w = 1; while (x + w < q.size && q.get(x + w, y)) w++;
      d += 'M' + (x + b) + ' ' + (y + b) + 'h' + w + 'v1h-' + w + 'z';
      x += w - 1;
    }
  }
  const t = String(label || '').replace(/[&<>"']/g, c => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' }[c]));
  return '<svg class="qr" viewBox="0 0 ' + n + ' ' + n + '" role="img" aria-label="' + t + '" shape-rendering="crispEdges" xmlns="http://www.w3.org/2000/svg"><rect width="' + n + '" height="' + n + '" fill="#fff"/><path d="' + d + '" fill="#0b1711"/></svg>';
}
