// One round: choose reinforcements, cross the hazard, then face the revealed guard.
// A: arrows, W: barricade, P: pikes. X: blocked half, B: bridge, F: burning center.
export const stages = [
  [
    "솔바람 성",
    "푸른 능선",
    "바람길을 따라 성문을 부숴라.",
    36,
    146,
    [
      ["P", 8, "-", 28, "x2"],
      ["A", 25, "X", 18, "s16"],
      ["W", 27, "B", "e14", 22],
      ["P", 24, "F", "x2", 36],
      ["A", 34, "X", "s20", 32],
    ],
  ],
  [
    "노을 요새",
    "붉은 강",
    "빗발치는 화살에는 방패병이 앞장선다.",
    32,
    182,
    [
      ["A", 24, "X", "s14", 22],
      ["P", 14, "F", 35, "x2"],
      ["A", 46, "X", 24, "s22"],
      ["W", 35, "B", "e16", 22],
      ["P", 32, "X", "x2", 40],
      ["A", 42, "F", 36, "s18"],
    ],
  ],
  [
    "빙하 관문",
    "겨울 협곡",
    "공병을 모아 두꺼운 방벽을 깨라.",
    30,
    245,
    [
      ["W", 29, "B", 26, "e15"],
      ["A", 26, "F", "s16", 22],
      ["P", 18, "X", 38, "x2"],
      ["W", 48, "B", "e24", 24],
      ["A", 50, "X", "s20", 30],
      ["P", 32, "F", "x2", 46],
    ],
  ],
  [
    "황금 사구",
    "모래 바다",
    "좁은 다리와 불길이 번갈아 온다.",
    33,
    365,
    [
      ["P", 16, "B", "x2", 39],
      ["A", 46, "F", "s22", 28],
      ["W", 42, "X", 30, "e18"],
      ["P", 27, "B", 48, "x2"],
      ["A", 65, "F", 42, "s22"],
      ["W", 61, "X", "e24", 34],
      ["P", 49, "B", "x2", 50],
    ],
  ],
  [
    "잿빛 왕성",
    "마지막 진군",
    "왕의 친위대와 성벽 위 포대를 돌파하라.",
    28,
    491,
    [
      ["A", 28, "F", 25, "s18"],
      ["P", 14, "X", "x2", 40],
      ["W", 42, "B", 26, "e19"],
      ["A", 52, "X", "s22", 30],
      ["P", 32, "F", 48, "x2"],
      ["W", 76, "X", "e28", 40],
      ["A", 78, "B", 48, "s24"],
      ["P", 58, "F", "x2", 62],
    ],
  ],
];
export const enemies = { A: "궁수대", P: "장창대", W: "목책 진지" };
export const total = (a) => a.reduce((sum, n) => sum + n, 0);
export const army = (i) => [stages[i][3], 0, 0];
export function gain(a, pick) {
  const b = a.slice();
  if (pick === "x2") return b.map((n) => 2 * n);
  if (typeof pick === "number") b[0] += pick;
  else {
    const i = pick[0] === "s" ? 1 : pick[0] === "c" ? 3 : 2;
    while (b.length <= i) b.push(0);
    b[i] += Number(pick.slice(1));
  }
  return b;
}
export function attrition(a, n) {
  const sum = total(a);
  if (n >= sum) return a.map(() => 0);
  const b = a.map((x) => Math.round((x * (sum - n)) / sum));
  let difference = sum - n - total(b);
  while (difference) {
    const i = b.indexOf(Math.max(...b));
    const step = Math.sign(difference);
    b[i] += step;
    difference -= step;
  }
  return b;
}
export function loss(a, [type, n]) {
  if (n <= 0) return 0;
  if (type === "P")
    return (
      Math.max(Math.ceil(n * 0.32), n - Math.floor(a[0] * 0.32)) +
      Math.ceil((a[3] || 0) * 0.12)
    );
  return Math.max(
    Math.ceil(n * 0.12),
    n -
      a[type === "A" ? 1 : 2] * 2 -
      (type === "A" ? Math.floor((a[3] || 0) * 2) : 0),
  );
}
export function siege(a, flank) {
  return flank ? total(a) + a[0] * 0.6 : total(a) + a[2] * 2 + a[1] * 0.35;
}
export const safe = (zone, x) =>
  zone === "B"
    ? Math.abs(x) < 0.34
    : zone === "F"
      ? Math.abs(x) > 0.38
      : zone === "L"
        ? x < -0.14
        : zone === "R"
          ? x > 0.14
          : true;
export const zones = {
  L: "왼쪽으로 회피",
  R: "오른쪽으로 회피",
  B: "다리 중앙으로 집결",
  F: "중앙 불길 피하기",
  "-": "돌격 준비",
};
export const label = (p) =>
  p === "x2" ? "×2" : typeof p === "number" ? "+" + p : "+" + p.slice(1);
export const kind = (p) =>
  p === "x2"
    ? "전 병력"
    : typeof p === "number"
      ? "검병"
      : p[0] === "s"
        ? "방패병"
        : p[0] === "c"
          ? "기병"
          : "공병";
