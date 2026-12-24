import { column, detach, reunite, pursuit, ambush } from '../prairie.mjs'
import { deploy, encounter, power } from '../river.mjs'
import { total, gain, attrition } from '../rules.mjs'
export function routes(p, direction, slip = false, k = 7) {
  const b = deploy(p, k),
    rows = b.stage[5]
  let best = null,
    count = [0, 0, 0, 0]
  for (let mask = 0; mask < 2 ** rows.length; mask++) {
    let a = [...b.army],
      c = column(),
      way = '',
      chased = 0,
      joined = 0
    for (const [i, r] of rows.entries()) {
      if (i === 1) {
        const d = detach(a, direction)
        a = d.army
        c = d.column
      }
      const re = reunite(a, c, i, b)
      a = re.army
      c = re.column
      joined += re.joined
      const side = (mask >> i) & 1
      way += side ? 'R' : 'L'
      a = gain(a, r[3 + side])
      if (slip && i === 1) a = attrition(a, Math.max(5, Math.ceil(total(a) * 0.22)))
      const e = encounter(b, i, a, true, ambush(c, i, b))
      a = attrition(a, e.lost)
      const n = pursuit(a, i)
      chased += n
      a = attrition(a, n)
      if (!total(a)) break
      a[0] += e.saved
    }
    const v = [power(b, a, false), power(b, a, true)]
    const index = Number(v[0] >= b.stage[4]) + 2 * Number(v[1] >= b.stage[4])
    count[index]++
    if (index && (!best || Math.max(...v) > best.power))
      best = {
        way,
        flank: v[0] > v[1] ? 'L' : 'R',
        n: total(a),
        power: Math.max(...v),
        chased,
        joined,
      }
  }
  return { count, best }
}
