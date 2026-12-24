import { total } from './rules.mjs?v=1'
export const column = () => ({ reserve: [0, 0, 0], side: 0, joined: false })
// Left: early rendezvous at the barricade. Right: late rear attack. Center: stay together.
export function detach(a, x) {
  const side = x < -0.34 ? -1 : x > 0.34 ? 1 : 0
  const reserve = a.map(n => side ? Math.floor(n / 3) : 0)
  return { army: a.map((n, i) => n - reserve[i]), column: { reserve, side, joined: false } }
}
export function reunite(a, c, round) {
  const due = c.side < 0 ? 3 : 4
  if (!c.side || c.joined || round !== due) return { army: a, column: c, joined: 0 }
  return { army: a.map((n, i) => n + c.reserve[i]), column: { ...c, joined: true }, joined: total(c.reserve) }
}
export function pursuit(a, round) {
  return round === 2 ? Math.min(total(a), Math.ceil(Math.max(0, total(a) - 64) * 0.55)) : 0
}
export function ambush(c, round) {
  return c?.joined && round === (c.side < 0 ? 3 : 4) ? Math.min(28, total(c.reserve)) : 0
}
