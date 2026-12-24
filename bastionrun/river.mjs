import { stages, total, loss } from "./rules.mjs?v=2";
export const sites = [
  {
    name: "솔바람 성",
    skin: 0,
    n: 36,
    hp: 144,
    gift: "강 건너 두 길 개방",
    rows: stages[0][5],
  },
  {
    name: "조선소",
    skin: 0,
    n: 28,
    hp: 158,
    gift: "뗏목 · 첫 목책 옆 수로 개방",
    rows: [
      ["W", 23, "B", "e11", 24],
      ["P", 21, "X", "x2", 39],
      ["A", 34, "F", "s15", 29],
      ["W", 44, "B", 33, "e20"],
      ["P", 31, "X", 42, "x2"],
    ],
  },
  {
    name: "봉화대",
    skin: 1,
    n: 32,
    hp: 182,
    gift: "봉화 차단 · 적 증원 봉쇄",
    rows: [
      ["A", 29, "X", 23, "s13"],
      ["P", 16, "F", 35, "x2"],
      ["W", 31, "B", "e14", 29],
      ["P", 26, "X", "x2", 45],
      ["A", 48, "X", 34, "s20"],
    ],
  },
  {
    name: "둑길 마을",
    skin: 0,
    n: 29,
    hp: 207,
    gift: "구호대 · 첫 손실 최대 12명 복귀",
    rows: [
      ["P", 17, "F", "x2", 35],
      ["W", 35, "B", "e15", 32],
      ["A", 43, "X", 35, "s18"],
      ["P", 29, "B", 39, "x2"],
      ["W", 49, "F", "e22", 40],
      ["A", 52, "X", "s24", 45],
    ],
  },
  {
    name: "강변 공방",
    skin: 1,
    n: 31,
    hp: 246,
    gift: "투석기 · 성문 내구도 20% 파괴",
    rows: [
      ["W", 31, "X", 30, "e14"],
      ["A", 32, "F", "s15", 32],
      ["P", 22, "B", "x2", 44],
      ["A", 49, "X", 42, "s19"],
      ["W", 58, "B", "e22", 40],
      ["P", 41, "F", 55, "x2"],
    ],
  },
  {
    name: "사슬교",
    skin: 2,
    n: 30,
    hp: 282,
    gift: "철문항 진입 · 왕성 보급로 차단",
    rows: [
      ["A", 32, "B", "s15", 33],
      ["P", 20, "X", 42, "x2"],
      ["W", 42, "B", 36, "e18"],
      ["A", 50, "F", "s22", 39],
      ["P", 42, "B", "x2", 56],
      ["W", 76, "X", "e30", 50],
    ],
  },
  {
    name: "철문항",
    skin: 4,
    n: 32,
    hp: 412,
    gift: "수도 부두 · 선장 해솔 합류",
    rows: [
      ["P", 22, "X", 32, "x2"],
      ["W", 49, "B", "e22", 39],
      ["A", 47, "F", 36, "s19"],
      ["P", 35, "X", "x2", 55],
      ["W", 62, "B", "e26", 50],
      ["A", 79, "F", "s31", 54],
      ["P", 49, "X", 62, "x2"],
    ],
  },
  {
    name: "노을 요새",
    skin: 1,
    n: 32,
    hp: 267,
    gift: "붉은 초원 · 교두보 확보",
    rows: stages[1][5],
  },
];
sites.push(
  {
    name: "말목장",
    skin: 1,
    n: 34,
    hp: 245,
    gift: "기병 합류 · 귀환 나팔",
    meet: [2, 4],
    rows: [
      ["P", 20, "X", 24, "s14"],
      ["A", 32, "F", "x2", "s18"],
      ["W", 48, "B", "e22", 36],
      ["P", 34, "X", 48, "x2"],
      ["A", 50, "F", "s25", 42],
      ["W", 62, "B", "e28", 58],
    ],
  },
  {
    name: "바람탑",
    skin: 1,
    n: 36,
    hp: 265,
    gift: "봉화 협공 · 합류 지점 방어선 약화",
    meet: [3, 5],
    rows: [
      ["W", 25, "B", "e14", 26],
      ["P", 24, "X", 36, "x2"],
      ["A", 48, "F", "s20", 42],
      ["W", 55, "B", "e24", 46],
      ["P", 38, "X", "x2", 54],
      ["A", 74, "F", "s30", 60],
    ],
  },
);
sites.push(
  {
    name: "피난촌",
    skin: 1,
    n: 34,
    hp: 278,
    gift: "구조 깃발 · 주민 호위 후 합류",
    meet: [4, 3],
    route: "rescue",
    rows: [
      ["A", 24, "F", "s16", 30],
      ["P", 23, "X", "x2", 42],
      ["W", 52, "B", "e24", 44],
      ["A", 46, "F", 48, "s26"],
      ["P", 38, "X", "x2", 62],
      ["W", 70, "B", "e32", 56],
    ],
  },
  {
    name: "군마장",
    skin: 1,
    n: 36,
    hp: 284,
    gift: "유인 깃발 · 추격대를 옆길로 유인",
    meet: [3, 4],
    route: "lure",
    rows: [
      ["P", 19, "X", 30, "s16"],
      ["A", 34, "F", "s20", "x2"],
      ["P", 32, "X", "x2", 56],
      ["W", 57, "B", "e26", 46],
      ["A", 64, "F", "s30", 52],
      ["W", 72, "B", 62, "e34"],
    ],
  },
);
sites.push({
  name: "쌍둥이 언덕",
  skin: 1,
  n: 36,
  hp: 288,
  gift: "협공 깃발 · 두 언덕에서 동시 돌입",
  meet: [4, 4],
  route: "twin",
  rows: [
    ["P", 22, "X", 32, "s18"],
    ["A", 36, "F", "x2", "s20"],
    ["W", 54, "B", "e26", 48],
    ["P", 35, "X", 58, "x2"],
    ["A", 86, "F", "s32", 60],
    ["W", 74, "B", "e36", 64],
  ],
});
export const prairieSkills = {
  8: "귀환 나팔",
  9: "봉화 협공",
  10: "구조 깃발",
  11: "유인 깃발",
  12: "협공 깃발",
};
export const prairieTactic = (k, i) =>
  !(
    (k === 10 && [11, 12].includes(i)) ||
    (k === 11 && [10, 12].includes(i)) ||
    (k === 12 && [8, 10, 11].includes(i))
  );
export const skills = ["", "뗏목", "봉화 차단", "구호대", "투석기"];
export function allowed(p, k) {
  const b = p.best;
  if (k === 12) return !!p.prairie && !!(b[10] || b[11]);
  if (k === 8 || k === 9) return !!p.prairie;
  if (k === 10 || k === 11) return !!p.prairie && !!(b[8] || b[9]);
  return !![
    true,
    b[0],
    b[0],
    b[1] || b[2],
    b[1] || b[2],
    b[3] || b[4],
    b[5],
    b[6],
  ][k];
}
export function restore(raw) {
  const p = {
    v: 1,
    rescued: [],
    best: Array(sites.length).fill(0),
    slots: [],
    supply: "",
    captain: false,
    ship: 0,
    prairie: false,
    prairieSlot: 0,
    support: [1, 2],
  };
  try {
    const q = JSON.parse(raw);
    if (q?.v !== 1 || !Array.isArray(q.best)) return p;
    for (let i = 0; i < 8; i++)
      if (
        allowed(p, i) &&
        Number.isSafeInteger(q.best[i]) &&
        q.best[i] > 0 &&
        q.best[i] <= 10000
      )
        p.best[i] = q.best[i];
    if (Array.isArray(q.rescued))
      p.rescued = rescues
        .map((_, i) => i)
        .filter((i) => p.best[i] && q.rescued.includes(i));
    if (Array.isArray(q.slots))
      p.slots = [
        ...new Set(
          q.slots.filter((i) => [1, 2, 3, 4].includes(i) && p.best[i]),
        ),
      ].slice(0, 2);
    if (p.best[0] && ["shield", "tower"].includes(q.supply))
      p.supply = q.supply;
    p.captain = !!p.best[6] && q.captain === true;
    if (p.best[6] && [1, 2].includes(q.ship)) p.ship = q.ship;
    p.prairie = !!p.best[7] && q.prairie === true;
    for (const i of [8, 9, 10, 11, 12])
      if (
        allowed(p, i) &&
        Number.isSafeInteger(q.best[i]) &&
        q.best[i] > 0 &&
        q.best[i] <= 10000
      )
        p.best[i] = q.best[i];
    if ([8, 9, 10, 11, 12].includes(q.prairieSlot) && p.best[q.prairieSlot])
      p.prairieSlot = q.prairieSlot;
    p.support = formation(p, q.support);
  } catch {}
  return p;
}
export function conquer(prev, k, flank, n, rescue = false) {
  if (!allowed(prev, k) || !Number.isSafeInteger(n) || n < 1 || n > 10000)
    return prev;
  const p = restore(JSON.stringify(prev));
  if (!p.best[k]) {
    if (k >= 1 && k <= 4 && p.slots.length < 2) p.slots.push(k);
    if (k === 6) p.captain = true;
    if (k >= 8 && !p.prairieSlot) p.prairieSlot = k;
  }
  p.best[k] = Math.max(p.best[k], n);
  if (k === 7) p.prairie = true;
  if (rescue && k < 7 && !p.rescued.includes(k)) p.rescued.push(k);
  p.rescued.sort((a, b) => a - b);
  p.supply = flank ? "tower" : "shield";
  return p;
}
export const medals = (p) =>
  p.best.slice(0, 7).filter(Boolean).length * 3 +
  p.rescued.length +
  (p.prairie ? 3 : 0) +
  p.best.slice(8).filter(Boolean).length * 3 -
  (p.ship ? 6 : 0);
export function formation(p, value = p.support) {
  if (!p.prairie || !p.best[8] || !Array.isArray(value)) return [1, 2];
  const selected = [
    ...new Set(value.filter((i) => [1, 2, 3].includes(i))),
  ].sort();
  return selected.length === 2 ? selected : [1, 2];
}
export function deploy(p, k) {
  const { name, n, hp, rows, skin } = sites[k];
  const perks =
    k >= 7
      ? [
          1,
          ...([8, 9, 10, 11, 12].includes(p.prairieSlot) &&
          prairieTactic(k, p.prairieSlot)
            ? [p.prairieSlot]
            : []),
        ]
      : p.slots;
  const route =
    sites[k].route ??
    (k >= 7
      ? ({ 10: "rescue", 11: "lure", 12: "twin" }[p.prairieSlot] ?? null)
      : null);
  const wave = k >= 3 ? rows.length - 2 : -1;
  const support = formation(p);
  const army = [n, 0, 0];
  if (support.includes(3)) army.push(0);
  if (p.supply === "shield") army[support.includes(1) ? 1 : 0] += 7;
  const stage = [
    name,
    k >= 7 ? "붉은 초원" : "강변 개척지",
    "",
    n,
    perks.includes(4) ? Math.floor(hp * 0.8) : hp,
    rows.map((r, i) => {
      const row = r.slice();
      for (const j of [3, 4]) {
        const pick = row[j];
        if (
          typeof pick === "string" &&
          pick !== "x2" &&
          !support.includes(pick[0] === "s" ? 1 : 2)
        )
          row[j] = "c" + pick.slice(1);
      }
      if (i === wave && !perks.includes(2)) row[1] += 18;
      if (i === 0 && p.supply === "tower") row[1] = Math.max(1, row[1] - 16);
      return row;
    }),
  ];
  return {
    stage,
    prairie: k >= 7,
    route,
    meet: (route === "twin" ? [4, 4] : (sites[k].meet ?? [3, 4])).map((i) =>
      perks.includes(8) ? Math.max(2, i - 1) : i,
    ),
    ambushCap: perks.includes(9) ? 48 : 28,
    army,
    support,
    bypass:
      support.includes(3) && !support.includes(2)
        ? rows.flatMap((r, i) => (r[0] === "W" ? [i] : []))
        : [],
    k,
    task: p.rescued.includes(k) ? null : rescues[k],
    skin,
    perks,
    ship: k >= 7 ? p.ship : 0,
    supply: p.supply,
    captain: p.captain,
    wave,
    raft: perks.includes(1) ? rows.findIndex((r) => r[0] === "W") : -1,
  };
}
export function encounter(b, i, a, boarded, ambush = 0) {
  const lost =
    (b.raft === i || b.bypass?.includes(i)) && boarded
      ? 0
      : Math.min(
          total(a),
          loss(a, [b.stage[5][i][0], Math.max(0, b.stage[5][i][1] - ambush)]),
        );
  const saved =
    b.ship === 1 && b.raft === i && boarded
      ? 15
      : i === 0 && b.perks.includes(3) && lost < total(a)
        ? Math.min(lost, 12)
        : 0;
  return { lost, saved };
}
export function power(b, a, flank) {
  return Math.floor(
    total(a) +
      (b.ship === 2 && flank ? 38 : 0) +
      (flank ? a[0] * 0.48 + (a[3] || 0) * 2.4 : a[2] * 2.65 + a[1] * 0.48),
  );
}
// round, gate, captives. Escort volunteers leave the attacking column.
export const rescues = [
  [3, 1, "척후대"],
  [3, 0, "뱃사공"],
  [2, 1, "전령"],
  [2, 0, "피난민"],
  [3, 0, "대장장이"],
  [1, 0, "교량지기"],
  [3, 0, "수문지기"],
];
export function escort(b, round, side, a) {
  const task = b.task;
  return task && task[0] === round && task[1] === side && total(a) > 8 ? 8 : 0;
}
