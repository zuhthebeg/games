import { total } from "./rules.mjs?v=2";
export const column = () => ({ reserve: [0, 0, 0], side: 0, joined: false });
// Left: early rendezvous at the barricade. Right: late rear attack. Center: stay together.
export function detach(a, x) {
  const side = x < -0.34 ? -1 : x > 0.34 ? 1 : 0;
  const reserve = a.map((n) => (side ? Math.floor(n / 3) : 0));
  return {
    army: a.map((n, i) => n - reserve[i]),
    column: { reserve, side, joined: false },
  };
}
export function reunite(a, c, round, b) {
  const due = b?.meet?.[c.side < 0 ? 0 : 1] ?? (c.side < 0 ? 3 : 4);
  if (!c.side || c.joined || round !== due)
    return { army: a, column: c, joined: 0 };
  return {
    army: a.map((n, i) => n + c.reserve[i] + (i === 0 && c.rescued ? 12 : 0)),
    column: { ...c, joined: true },
    joined: total(c.reserve) + (c.rescued ? 12 : 0),
  };
}
// Decisions belong to this battle, not the persistent profile.
export function rally(c, x, b, round = 2) {
  if (b?.route === "twin") {
    if (!c.side || c.joined || !total(c.reserve)) return c;
    const side = x < -0.34 ? -1 : x > 0.34 ? 1 : 0;
    if (round === 2 && !c.scouted)
      return { ...c, scouted: true, highground: side === -c.side };
    if (round === 4 && c.scouted && !c.signalled)
      return {
        ...c,
        signalled: true,
        synced: !!c.highground && side === c.side,
      };
    return c;
  }
  if (!b?.route || !c.side || c.joined || c.signalled || !total(c.reserve))
    return c;
  const side = x < -0.34 ? -1 : x > 0.34 ? 1 : 0;
  const success = side === c.side * (b.route === "rescue" ? 1 : -1);
  return {
    ...c,
    signalled: true,
    rescued: success && b.route === "rescue",
    lured: success && b.route === "lure",
  };
}
export function pursuit(a, round, c) {
  return round === 2 && !c?.lured
    ? Math.min(total(a), Math.ceil(Math.max(0, total(a) - 64) * 0.55))
    : 0;
}
export function ambush(c, round, b) {
  const due = b?.meet?.[c?.side < 0 ? 0 : 1] ?? (c?.side < 0 ? 3 : 4);
  return c?.joined && round === due
    ? Math.min(
        (b?.ambushCap ?? 28) + (c.synced ? 36 : 0),
        total(c.reserve) * (c.synced ? 2 : 1),
      )
    : 0;
}
