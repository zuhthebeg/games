import { deploy, encounter, power, escort } from "../river.mjs";
import { gain, attrition, total } from "../rules.mjs";
import {
  column,
  detach,
  reunite,
  pursuit,
  ambush,
  rally,
} from "../prairie.mjs";
export function paths(
  p,
  k,
  side = 0,
  slip = false,
  rescueOnly = false,
  signal = true,
) {
  const b = deploy(p, k),
    count = [0, 0, 0, 0];
  let best = null;
  for (let mask = 0; mask < 2 ** b.stage[5].length; mask++) {
    let a = [...b.army],
      c = column(),
      way = "",
      rescued = false;
    for (const [i, r] of b.stage[5].entries()) {
      if (b.prairie && i === 1) {
        const d = detach(a, side);
        a = d.army;
        c = d.column;
      }
      if (b.prairie) {
        if (i === 2)
          c = rally(c, signal ? side * (b.route === "rescue" ? 1 : -1) : 0, b);
        if (i === 4 && b.route === "twin")
          c = rally(c, signal ? side : 0, b, 4);
        const re = reunite(a, c, i, b);
        a = re.army;
        c = re.column;
      }
      const pick = (mask >> i) & 1;
      way += pick ? "R" : "L";
      a = gain(a, r[3 + pick]);
      if (escort(b, i, pick, a)) {
        a = attrition(a, 8);
        rescued = true;
      }
      if (slip && i === 1)
        a = attrition(a, Math.max(5, Math.ceil(total(a) * 0.22)));
      if (!total(a)) break;
      const e = encounter(b, i, a, true, b.prairie ? ambush(c, i, b) : 0);
      a = attrition(a, e.lost);
      if (b.prairie) a = attrition(a, pursuit(a, i, c));
      if (!total(a)) break;
      a[0] += e.saved;
    }
    if (rescueOnly && !rescued) continue;
    const values = [power(b, a, false), power(b, a, true)];
    const index =
      Number(total(a) > 0 && values[0] >= b.stage[4]) +
      2 * Number(total(a) > 0 && values[1] >= b.stage[4]);
    count[index]++;
    if (index && (!best || Math.max(...values) > best.power))
      best = {
        way,
        flank: values[0] > values[1] ? "L" : "R",
        power: Math.max(...values),
        army: a,
        rescued,
        column: c,
      };
  }
  return { count, best };
}
