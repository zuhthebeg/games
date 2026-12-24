import { test } from "node:test";
import assert from "node:assert/strict";
import {
  restore,
  conquer,
  allowed,
  deploy,
  medals,
  prairieTactic,
} from "../river.mjs";
import { detach, rally, reunite, ambush } from "../prairie.mjs";
import { paths } from "./formation-routes.mjs";
const seed = (branch = 8, fork = 10) => {
  let p = restore(null);
  for (const k of [0, 1, 3, 5, 6, 7, branch, fork])
    p = conquer(p, k, true, 100);
  return { ...p, prairieSlot: 0, supply: "", captain: false };
};
test("twin unlock through either fork; old twelve-slot save and orphan repair", () => {
  for (const branch of [8, 9])
    for (const fork of [10, 11]) {
      let p = seed(branch, fork);
      assert.ok(allowed(p, 12));
      const old = { ...p, best: p.best.slice(0, 12) };
      assert.deepEqual(restore(JSON.stringify(old)), p);
      const before = medals(p);
      p = conquer(p, 12, true, 140);
      assert.equal(medals(p), before + 3);
      p.prairieSlot = 12;
      assert.deepEqual(restore(JSON.stringify(p)), p);
      assert.equal(medals(conquer(p, 12, false, 150)), before + 3);
      p.best[10] = p.best[11] = 0;
      const clean = restore(JSON.stringify(p));
      assert.equal(clean.best[12], 0);
      assert.equal(clean.prairieSlot, 0);
      assert.equal(conquer(clean, 12, true, 100), clean);
    }
});
test("two signals must be in order; no duplicated or phantom ambush", () => {
  const b = { route: "twin", meet: [4, 4], ambushCap: 28 };
  for (const side of [-1, 1])
    for (const first of [false, true])
      for (const second of [false, true]) {
        const d = detach([90, 18, 12], side),
          c = rally(d.column, first ? -side : 0, b, 2);
        assert.equal(rally(c, -side, b, 2), c);
        assert.equal(c.highground, first);
        const ready = rally(c, second ? side : 0, b, 4);
        assert.equal(ready.synced, first && second);
        assert.equal(rally(ready, side, b, 4), ready);
        const re = reunite(d.army, ready, 4, b);
        assert.deepEqual(re.army, [90, 18, 12]);
        assert.equal(ambush(re.column, 4, b), first && second ? 64 : 28);
        assert.equal(ambush(re.column, 5, b), 0);
        assert.equal(rally(re.column, side, b, 4), re.column);
        assert.deepEqual(reunite(re.army, re.column, 4, b).army, re.army);
      }
  const d = detach([90, 0, 0], -1);
  assert.equal(rally(d.column, -1, b, 4), d.column);
  assert.equal(rally(detach([1, 1, 1], -1).column, 1, b).highground, undefined);
});
test("native twin tactic and reusable banner preserve rendezvous and reject conflicts", () => {
  const p = conquer(seed(), 12, true, 100);
  for (const slot of [0, 8, 9, 10, 11, 12]) {
    const b = deploy({ ...p, prairieSlot: slot }, 12);
    assert.equal(b.route, "twin");
    assert.deepEqual(b.meet, [4, 4]);
  }
  for (const k of [7, 8, 9]) {
    const b = deploy({ ...p, prairieSlot: 12 }, k);
    assert.equal(b.route, "twin");
    assert.deepEqual(b.meet, [4, 4]);
  }
  for (const k of [10, 11]) assert.equal(prairieTactic(k, 12), false);
  assert.equal(deploy({ ...p, prairieSlot: 12 }, 0).route, null);
});
test("twin all forks/formations/directions/signals/one-error paths remain winnable", () => {
  let checked = 0;
  for (const branch of [8, 9])
    for (const fork of [10, 11])
      for (const support of branch === 8
        ? [
            [1, 2],
            [1, 3],
            [2, 3],
          ]
        : [[1, 2]])
        for (const side of [-1, 0, 1])
          for (const signal of [false, true])
            for (const slip of [false, true]) {
              const r = paths(
                { ...seed(branch, fork), support },
                12,
                side,
                slip,
                false,
                signal,
              );
              assert.ok(
                r.best,
                JSON.stringify({ branch, fork, support, side, signal, slip }),
              );
              if (side && signal) assert.equal(r.best.column.synced, true);
              checked += 64;
            }
  assert.equal(checked, 6144);
});
test("six prairie sites viable with every tactic, ship, supply and formation", () => {
  let p = seed();
  for (const k of [9, 11, 12]) p = conquer(p, k, true, 100);
  for (const support of [
    [1, 2],
    [1, 3],
    [2, 3],
  ])
    for (const k of [7, 8, 9, 10, 11, 12])
      for (const ship of [0, 1, 2])
        for (const supply of ["", "shield", "tower"])
          for (const prairieSlot of [0, 8, 9, 10, 11, 12])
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
