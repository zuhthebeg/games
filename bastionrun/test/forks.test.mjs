import { test } from "node:test";
import assert from "node:assert/strict";
import {
  restore,
  conquer,
  allowed,
  deploy,
  medals,
  sites,
  prairieTactic,
} from "../river.mjs";
import { detach, rally, reunite, pursuit } from "../prairie.mjs";
import { total } from "../rules.mjs";
import { paths } from "./formation-routes.mjs";
const seed = (branch = 8) => {
  let p = restore(null);
  for (const k of [0, 1, 3, 5, 6, 7, branch]) p = conquer(p, k, true, 100);
  p.supply = "";
  p.captain = false;
  p.prairieSlot = 0;
  return p;
};
test("second fork unlocks through either first branch; orphan saves are discarded", () => {
  for (const branch of [8, 9]) {
    const p = seed(branch);
    for (const k of [10, 11]) assert.equal(allowed(p, k), true);
    const old = { ...p, best: p.best.slice(0, 10) };
    const back = restore(JSON.stringify(old));
    assert.deepEqual(back.best.slice(0, 10), old.best);
    assert.deepEqual(back.best.slice(10), [0, 0, 0]);
    assert.equal(medals(back), medals(p));
    assert.deepEqual(back.support, p.support);
  }
  const p = seed();
  p.best[8] = 0;
  p.best[10] = 100;
  p.best[11] = 100;
  p.prairieSlot = 10;
  const clean = restore(JSON.stringify(p));
  assert.deepEqual(clean.best.slice(10), [0, 0, 0]);
  assert.equal(clean.prairieSlot, 0);
  assert.equal(conquer(clean, 10, true, 100), clean);
});
test("each new conquest grants exactly three medals once and persists its tactic", () => {
  for (const k of [10, 11]) {
    let p = seed(),
      n = medals(p);
    p = conquer(p, k, true, 123);
    assert.equal(medals(p), n + 3);
    p.prairieSlot = k;
    p.support = [1, 3];
    assert.deepEqual(restore(JSON.stringify(p)), p);
    assert.equal(medals(conquer(p, k, false, 122)), n + 3);
    for (const bad of [0, -1, 1.5, NaN, Infinity, 10001])
      assert.equal(conquer(p, k, false, bad), p);
    assert.equal(deploy(p, 7).route, k === 10 ? "rescue" : "lure");
    assert.equal(deploy(p, 0).route, null);
  }
  assert.equal(prairieTactic(10, 11), false);
  assert.equal(prairieTactic(11, 10), false);
});
test("rescue requires same-side movement, returns twelve volunteers once, no phantom squad", () => {
  const b = { route: "rescue", meet: [4, 3] };
  for (const side of [-1, 1]) {
    const d = detach([60, 12, 6, 9], side),
      before = JSON.stringify(d);
    for (const x of [-side, 0]) {
      const c = rally(d.column, x, b);
      assert.equal(c.rescued, false);
      assert.deepEqual(
        reunite(d.army, c, side < 0 ? 4 : 3, b).army,
        [60, 12, 6, 9],
      );
    }
    const c = rally(d.column, side, b);
    assert.equal(c.rescued, true);
    assert.equal(rally(c, -side, b), c);
    const r = reunite(d.army, c, side < 0 ? 4 : 3, b);
    assert.deepEqual(r.army, [72, 12, 6, 9]);
    assert.deepEqual(
      reunite(r.army, r.column, side < 0 ? 4 : 3, b).army,
      r.army,
    );
    assert.equal(rally(r.column, side, b), r.column);
    assert.equal(JSON.stringify(d), before);
  }
  for (const a of [
    [0, 0, 0],
    [1, 1, 1],
  ]) {
    const d = detach(a, -1);
    assert.equal(rally(d.column, -1, b), d.column);
  }
});
test("decoy needs opposite-side movement and only removes cavalry pursuit", () => {
  const b = { route: "lure" },
    d = detach([120, 12, 3], -1);
  const good = rally(d.column, 1, b),
    bad = rally(d.column, -1, b);
  assert.equal(good.lured, true);
  assert.equal(good.rescued, false);
  assert.equal(bad.lured, false);
  assert.ok(pursuit([100, 0, 0], 2, bad) > 0);
  assert.equal(pursuit([100, 0, 0], 2, good), 0);
  assert.equal(total(reunite(d.army, good, 3).army), 135);
});
test("new forks: every formation, split, signal outcome and one-error recovery has a win", () => {
  let checked = 0;
  for (const branch of [8, 9])
    for (const support of branch === 9
      ? [[1, 2]]
      : [
          [1, 2],
          [1, 3],
          [2, 3],
        ])
      for (const k of [10, 11])
        for (const side of [-1, 0, 1])
          for (const signal of [false, true])
            for (const slip of [false, true]) {
              const p = { ...seed(branch), support },
                r = paths(p, k, side, slip, false, signal);
              assert.ok(
                r.best,
                JSON.stringify({
                  branch,
                  support,
                  k,
                  side,
                  signal,
                  slip,
                  count: r.count,
                }),
              );
              assert.equal(
                r.count.reduce((a, b) => a + b),
                2 ** sites[k].rows.length,
              );
              if (side && signal)
                assert.ok(
                  k === 10 ? r.best.column.rescued : r.best.column.lured,
                );
              checked += 2 ** sites[k].rows.length;
            }
  assert.equal(checked, 6144);
});
test("all five sites remain viable with new tactics, ships, supplies and formations", () => {
  const p = seed();
  p.best[9] = p.best[10] = p.best[11] = 100;
  for (const support of [
    [1, 2],
    [1, 3],
    [2, 3],
  ])
    for (const k of [7, 8, 9, 10, 11])
      for (const ship of [0, 1, 2])
        for (const supply of ["", "shield", "tower"])
          for (const prairieSlot of [0, 8, 9, 10, 11])
            for (const side of [-1, 0, 1]) {
              const r = paths(
                { ...p, support, ship, supply, prairieSlot },
                k,
                side,
              );
              assert.ok(
                r.best,
                JSON.stringify({ support, k, ship, supply, prairieSlot, side }),
              );
            }
});
