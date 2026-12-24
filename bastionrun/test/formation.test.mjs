import { test } from "node:test";
import assert from "node:assert/strict";
import {
  restore,
  conquer,
  formation,
  deploy,
  medals,
  power,
  encounter,
} from "../river.mjs";
import { gain, total, loss, attrition, kind, stages } from "../rules.mjs";
import { detach, reunite } from "../prairie.mjs";
import { paths } from "./formation-routes.mjs";
const seed = () => {
  let p = restore(null);
  for (const k of [0, 1, 3, 5, 6, 7, 8, 9]) p = conquer(p, k, true, 100);
  p.supply = "";
  p.slots = [];
  p.prairieSlot = 0;
  p.captain = false;
  return p;
};
test("cavalry requires the paddock, legacy saves retain default support and rewards", () => {
  const p = seed();
  delete p.support;
  const restored = restore(JSON.stringify(p));
  assert.deepEqual(restored.support, [1, 2]);
  assert.equal(medals(restored), medals(p));
  for (const pair of [
    [1, 2],
    [1, 3],
    [2, 3],
  ]) {
    p.support = pair;
    assert.deepEqual(restore(JSON.stringify(p)).support, pair);
    assert.equal(medals(conquer(p, 8, true, 99)), medals(p));
  }
  for (const value of [null, {}, [3], [3, 3], [0, 3], ["1", 3], [1, 2, 3]])
    assert.deepEqual(formation(p, value), [1, 2]);
  p.support = [2, 3];
  p.best[8] = 0;
  assert.deepEqual(restore(JSON.stringify(p)).support, [1, 2]);
  p.best[8] = 100;
  p.prairie = false;
  assert.deepEqual(restore(JSON.stringify(p)).support, [1, 2]);
});
test("only equipped support appears in gates and supplies, stage templates stay unchanged", () => {
  const p = seed(),
    original = JSON.stringify(stages);
  for (const pair of [
    [1, 2],
    [1, 3],
    [2, 3],
  ])
    for (let k = 0; k < 10; k++) {
      p.support = pair;
      p.supply = "shield";
      const b = deploy(p, k);
      assert.equal(total(b.army), b.stage[3] + 7);
      assert.deepEqual(b.support, pair);
      assert.equal(
        b.army[pair.includes(1) ? 1 : 0],
        pair.includes(1) ? 7 : b.stage[3] + 7,
      );
      for (const row of b.stage[5])
        for (const pick of row.slice(3))
          if (typeof pick === "string" && pick !== "x2")
            assert.ok(pair.includes({ s: 1, e: 2, c: 3 }[pick[0]]));
    }
  assert.equal(JSON.stringify(stages), original);
  assert.equal(kind("c22"), "기병");
});
test("mounted archery counter, pike weakness and flank strength are distinct", () => {
  for (const type of ["A", "P", "W"])
    assert.equal(loss([30, 0, 0, 20], [type, 0]), 0);
  assert.ok(loss([30, 0, 0, 20], ["A", 50]) < loss([30, 0, 0, 0], ["A", 50]));
  assert.ok(loss([30, 0, 0, 20], ["P", 30]) > loss([30, 0, 0, 0], ["P", 30]));
  assert.equal(loss([30, 0, 0, 20], ["W", 50]), loss([30, 0, 0, 0], ["W", 50]));
  assert.ok(
    power({ ship: 0 }, [30, 0, 0, 20], true) >
      power({ ship: 0 }, [30, 0, 0, 20], false),
  );
  assert.deepEqual(gain([30, 0, 0], "c12"), [30, 0, 0, 12]);
  assert.deepEqual(gain([30, 0, 0, 12], "x2"), [60, 0, 0, 24]);
});
test("mounted trail bypasses only barricades and never grants maritime rescue", () => {
  const p = seed();
  p.support = [1, 3];
  const b = deploy(p, 8),
    i = 5,
    a = [20, 5, 0, 10];
  assert.ok(b.bypass.includes(i));
  assert.equal(encounter(b, i, a, true).lost, 0);
  assert.ok(encounter(b, i, a, false).lost > 0);
  b.ship = 1;
  assert.equal(encounter(b, i, a, true).saved, 0);
  assert.ok(encounter(b, 1, a, true).lost > 0);
  assert.deepEqual(deploy({ ...p, support: [2, 3] }, 8).bypass, []);
});
test("four-type losses and detachment preserve counts, reunion happens once", () => {
  for (let n = 0; n < 80; n++) {
    const a = [n, n % 13, n % 7, n % 19];
    for (let damage = 0; damage <= total(a) + 1; damage++) {
      const b = attrition(a, damage);
      assert.equal(b.length, 4);
      assert.equal(total(b), Math.max(0, total(a) - damage));
      assert.ok(b.every((v) => Number.isInteger(v) && v >= 0));
    }
    for (const side of [-1, 0, 1]) {
      const d = detach(a, side);
      assert.equal(total(d.army) + total(d.column.reserve), total(a));
      const r = reunite(d.army, d.column, side < 0 ? 3 : 4);
      assert.deepEqual(r.army, a);
      assert.deepEqual(reunite(r.army, r.column, side < 0 ? 3 : 4).army, a);
    }
  }
});
test("all formations: each site, rescue, one-error recovery and prairie directions", () => {
  const p = seed();
  let checked = 0;
  for (const support of [
    [1, 2],
    [1, 3],
    [2, 3],
  ])
    for (let k = 0; k < 10; k++)
      for (const side of k < 7 ? [0] : [-1, 0, 1])
        for (const [slip, rescue] of [
          [false, false],
          [true, false],
          ...(k < 7 ? [[false, true]] : []),
        ]) {
          const result = paths({ ...p, support }, k, side, slip, rescue);
          assert.ok(
            result.best,
            JSON.stringify({
              support,
              k,
              side,
              slip,
              rescue,
              count: result.count,
            }),
          );
          checked += 2 ** deploy(p, k).stage[5].length;
        }
  assert.equal(checked, 7200);
});
test("all prairie support, ship, supply, tactic and direction combinations stay viable", () => {
  const p = seed();
  for (const support of [
    [1, 2],
    [1, 3],
    [2, 3],
  ])
    for (const k of [7, 8, 9])
      for (const ship of [0, 1, 2])
        for (const supply of ["", "shield", "tower"])
          for (const prairieSlot of [0, 8, 9])
            for (const side of [-1, 0, 1]) {
              assert.ok(
                paths({ ...p, support, ship, supply, prairieSlot }, k, side)
                  .best,
                JSON.stringify({ support, k, ship, supply, prairieSlot, side }),
              );
            }
});
