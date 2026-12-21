// Hunt rank (2026-12-20, content round). Every won hunt gets a letter, S to C, from three things
// the hunter controls: how fast (against the time limit), how few faints, and how many of the
// beast's breakable parts were broken. S pays a fifth more of the quest's reward, A a tenth, every
// time; the best letter per quest stays on the save (clears[q].r) and shows on the quest board.
// A quicker hunt scores higher, so it never asks for a longer one. Pure rules, no sim data.
import { TIME_LIMIT } from './data.js?v=20261221bh189';
export const RANK = Object.freeze({ grades: Object.freeze(['C', 'B', 'A', 'S']), cut: Object.freeze([50, 70, 90]),
  time: Object.freeze([[.35, 40], [.55, 30], [.75, 20]]), slow: 10, faint: Object.freeze([30, 15, 0]), parts: 30,
  bonus: Object.freeze({ S: .2, A: .1 }) });
const PARTS = ['head', 'arms', 'tail'];
// Score and letter of a won hunt; null for a loss.
export function huntRank(q, def, res) {
  if (!res?.win) return null;
  const f = (res.time || 0) / TIME_LIMIT, time = (RANK.time.find(([k]) => f <= k) || [0, RANK.slow])[1];
  const faint = RANK.faint[Math.min(RANK.faint.length - 1, Math.max(0, res.carts | 0))];
  const can = PARTS.filter((k) => def?.brk?.[k] != null), got = can.filter((k) => res.broke?.[k]).length;
  const parts = can.length ? Math.round(RANK.parts * got / can.length) : RANK.parts;
  const score = time + faint + parts, i = RANK.cut.filter((c) => score >= c).length, grade = RANK.grades[i];
  return { score, grade, i, time, faint, parts, got, of: can.length, bonus: Math.round((q?.shards || 0) * (RANK.bonus[grade] || 0)) };
}
// Keep the best letter on the quest's clear entry; true when it is a new best.
export function recordRank(c, r) {
  if (!c || !r) return false;
  const best = Number.isInteger(c.r) ? c.r : -1; if (r.i <= best) return false;
  c.r = r.i; return true;
}
export const rankLetter = (c) => Number.isInteger(c?.r) && c.r >= 0 && c.r < RANK.grades.length ? RANK.grades[c.r] : '';
