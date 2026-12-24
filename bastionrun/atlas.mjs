import {
  sites,
  rescues,
  skills,
  allowed,
  medals,
  restore,
  conquer,
  formation,
  prairieSkills,
  prairieTactic,
} from "./river.mjs?v=7";
const $ = (id) => document.getElementById(id);
let stored = true,
  p = restore(null),
  selected = 0;
try {
  p = restore(localStorage.brRiver1);
} catch {
  stored = false;
}
export const profile = () => p;
function save() {
  try {
    const raw = localStorage.brRiver1;
    let old;
    try {
      old = JSON.parse(raw);
    } catch {}
    if (
      raw &&
      old?.v === 1 &&
      old?.best?.length === 12 &&
      !localStorage.brRiver1BeforeTwin
    )
      localStorage.brRiver1BeforeTwin = raw;
    if (raw && !localStorage.brRiver1BeforePrairie && old?.best?.length === 8)
      localStorage.brRiver1BeforePrairie = raw;
    if (
      raw &&
      old?.v === 1 &&
      old?.best?.length === 10 &&
      !localStorage.brRiver1BeforeForks
    )
      localStorage.brRiver1BeforeForks = raw;
    if (
      raw &&
      old?.v === 1 &&
      !old.support &&
      !localStorage.brRiver1BeforeFormation
    )
      localStorage.brRiver1BeforeFormation = raw;
    localStorage.brRiver1 = JSON.stringify(p);
    stored = true;
  } catch {
    stored = false;
  }
}
export function win(k, flank, n, rescue) {
  const first = k === 7 ? !p.prairie : !p.best[k];
  p = conquer(p, k, flank, n, rescue);
  save();
  return (
    (first ? sites[k].gift + "  ·  군표 +3" : "최고 생존 " + p.best[k] + "명") +
    (rescue ? "\n" + rescues[k][2] + " 구조 · 군표 +1" : "") +
    "\n다음 출정  ·  " +
    (flank
      ? "망루 지원 사격"
      : formation(p).includes(1)
        ? "방패병 +7"
        : "예비 검병 +7") +
    (stored ? "" : "\n기기 저장 불가")
  );
}
const xy = [
  [50, 88],
  [21, 68],
  [79, 68],
  [21, 46],
  [79, 46],
  [50, 29],
  [50, 10],
  [83, 12],
];
const roads = [
  [0, 1],
  [0, 2],
  [1, 3],
  [2, 4],
  [1, 4],
  [2, 3],
  [3, 5],
  [4, 5],
  [5, 6],
  [6, 7],
];
function landscape() {
  let trees = "";
  for (let i = 0; i < 117; i++) {
    const x = (i * 163 + 27) % 400,
      y = (i * 67 + 12) % 500;
    if (
      Math.abs(x - 200) < 49 ||
      xy.some(([a, b]) => Math.abs(x - 4 * a) < 48 && Math.abs(y - 5 * b) < 38)
    )
      continue;
    trees +=
      '<use href="#fir" transform="translate(' +
      x +
      " " +
      y +
      ") scale(" +
      (0.5 + (i % 5) * 0.14) +
      ')"/>';
  }
  let paths = "";
  for (const [a, b] of roads) {
    if (b === 7 && !p.best[6]) continue;
    const [x, y] = xy[a],
      [u, v] = xy[b];
    const d = "M" + 4 * x + " " + 5 * y + " L" + 4 * u + " " + 5 * v;
    paths +=
      '<path d="' +
      d +
      '" stroke="#594a34" stroke-width="10" opacity=".55"/><path d="' +
      d +
      '" stroke="' +
      (p.best[a] ? (p.best[b] ? "#7decf7" : "#ffe09c") : "#dbc497") +
      '" stroke-width="6" ' +
      (p.best[a] ? "" : 'stroke-dasharray="6 7"') +
      "/>";
  }
  return `<svg viewBox="0 0 400 500" preserveAspectRatio="none" aria-hidden="true">
 <defs><linearGradient id="field" x2="0" y2="1"><stop stop-color="#394963"/><stop offset=".35" stop-color="#6b9e78"/><stop offset="1" stop-color="#9bb95e"/></linearGradient>
 <g id="fir"><ellipse cy="2" rx="9" ry="4" fill="#183f3c" opacity=".4"/><path fill="#174f47" d="M0 -23 -9 0 9 0Z"/><path fill="#39895d" d="M0 -23 -9 -3 0 -5Z"/></g>
 <g id="peak"><path fill="#48657a" d="M0 0 46 -74 100 0Z"/><path fill="#7792a0" d="M0 0 46 -74 35 0Z"/><path fill="#e0f0e3" d="M26 -42 46 -74 69 -42 49 -50 43 -40 39 -49Z"/></g>
 </defs>
 <rect width="400" height="500" fill="url(#field)"/>
 <path fill="#bbce7d" opacity=".46" d="M0 200 Q110 120 205 225 T400 180 V420 Q250 480 105 360 T0 320Z"/>
 <path fill="#427c57" opacity=".55" d="M0 450 Q100 310 210 430T400 350V500H0Z"/>
 ${[0, 1, 2, 3, 4, 5, 6].map((i) => '<use href="#peak" x="' + (i * 63 - 44) + '" y="' + (69 + (i % 3) * 16) + '"/>').join("")}
 ${[52, 42, 29].map((w, i) => '<path d="M228 -12 C280 89 136 115 205 203 S132 296 163 351 S360 423 301 530" fill="none" stroke="' + ["#454838", "#64ced2", "#2188ae"][i] + '" stroke-width="' + w + '"/>').join("")}
 ${trees}${paths}
 </svg>`;
}
const motifs = [
  "M18 42V21H25V25H30V21H36V42Z M40 42V21H46V25H51V21H58V42Z",
  "M9 32H66L54 45H21Z M34 7V30H14Z M39 12V30H57Z",
  "M27 45L31 20H45L50 45Z M24 20H52V14H24Z M32 13Q25 6 38 -3L39 6 44 1Q52 12 43 13Z",
  "M10 42V26H34V42Z M7 26L22 13 38 26Z M36 42V20H63V42Z M31 20L49 4 67 20Z",
  "M13 44V24H24V16L39 25V17L55 27V6H63V44Z M31 44V34Q38 26 45 34V44Z",
  "M5 38V23H71V38H59Q38 8 17 38Z M12 23V12H18V23Z M58 23V12H64V23Z",
  "M9 44V18H23V30H30V8H46V30H53V18H67V44Z M6 18L16 5 26 18Z M50 18L60 5 70 18Z M26 8L38 -7 50 8Z",
  "M7 43V32H67V43Z M13 32H61L51 44H23Z M35 1V29H11Z M40 8V29H58Z",
];
function icon(i) {
  const blue = p.best[i] || i === 7,
    color = p.rescued.includes(i) ? "#ffce2a" : blue ? "#52ceff" : "#ff7155";
  return `<svg viewBox="0 -9 76 62" aria-hidden="true"><ellipse cx="38" cy="42" rx="37" ry="10" fill="#333d44"/><ellipse cx="38" cy="39" rx="36" ry="9" fill="${blue ? "#85d6ec" : "#dfad62"}"/>
 <g stroke-linejoin="round" stroke="#283342" stroke-width="2.6"><path fill="#ffdc97" d="${motifs[i]}"/>
 <path d="M54 36V-4" fill="none"/><path fill="${color}" d="M54 -5L74 -1 68 4 74 9 54 8Z"/></g></svg>`;
}
const troopNames = ["", "방패병", "공병", "기병"];
function armyKit(refresh) {
  $("formation").hidden = true;
  $("atlas").inert = false;
  $("armyKit").hidden = !p.best[8];
  $("armyKit").textContent =
    "편성 · 검병 / " +
    formation(p)
      .map((i) => troopNames[i])
      .join(" / ");
  $("armyKit").onclick = () => {
    $("formation").hidden = false;
    $("atlas").inert = true;
    $("formations").replaceChildren();
    for (const pair of [
      [1, 2],
      [1, 3],
      [2, 3],
    ]) {
      const button = document.createElement("button");
      button.id = "support" + pair.join("");
      button.textContent = pair.map((i) => troopNames[i]).join(" + ");
      button.setAttribute("aria-pressed", pair.join() === formation(p).join());
      button.onclick = () => {
        p.support = formation(p, pair);
        save();
        refresh();
        $("armyKit").focus();
      };
      $("formations").append(button);
    }
    $("closeFormation").onclick = () => {
      $("formation").hidden = true;
      $("atlas").inert = false;
      $("armyKit").focus();
    };
    $("formation").onkeydown = (e) => {
      if (e.key === "Escape") $("closeFormation").click();
      if (e.key === "Tab") {
        const buttons = [...$("formation").querySelectorAll("button")];
        const index = buttons.indexOf(document.activeElement);
        e.preventDefault();
        buttons[
          (index + (e.shiftKey ? buttons.length - 1 : 1)) % buttons.length
        ].focus();
      }
    };
    $("closeFormation").focus();
  };
}
function prairieView(k, launch, justWon = -1) {
  $("kit").classList.add("prairie-kit");
  armyKit(() => prairieView(k, launch));
  $("atlas").hidden = false;
  $("area").textContent = "붉은 초원";
  $("progress").textContent =
    "점령 " +
    (Number(p.prairie) + p.best.slice(8).filter(Boolean).length) +
    "/6 · 군표 " +
    medals(p);
  const points = [
    [7, 50, 88],
    [8, 23, 64],
    [9, 77, 64],
    [10, 23, 38],
    [11, 77, 38],
    [12, 50, 12],
  ];
  $("chart").innerHTML =
    '<svg viewBox="0 0 400 500" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="redfield" x2="0" y2="1"><stop stop-color="#4c3145"/><stop offset="1" stop-color="#bc7042"/></linearGradient></defs><rect width="400" height="500" fill="url(#redfield)"/><path d="M0 170Q100 60 210 150T400 110V280Q270 180 140 290T0 260Z" fill="#ce9960"/><path d="M0 350Q130 200 250 340T400 320V500H0Z" fill="#854a38"/>' +
    Array.from(
      { length: 30 },
      (_, i) =>
        '<path d="M' +
        ((i * 137) % 400) +
        " " +
        ((i * 97) % 500) +
        'l-4 -13m4 13l7 -10" stroke="#f4bd74" opacity=".4"/>',
    ).join("") +
    '<path d="M200 440L92 320M200 440L308 320M92 320L92 190M92 320L308 190M308 320L92 190M308 320L308 190M92 190L200 60M308 190L200 60" fill="none" stroke="#f5cc8e" stroke-width="5" stroke-dasharray="10 7"/></svg>' +
    points
      .map(([i, x, y]) => {
        const taken = i === 7 ? p.prairie : p.best[i],
          open = allowed(p, i);
        const motif =
          i === 12
            ? "M4 44L24 6 42 44Z M34 44L55 6 73 44Z"
            : i === 8 || i === 11
              ? "M10 35H66M14 20V44M30 20V44M46 20V44M62 20V44M12 27H64"
              : motifs[i === 9 ? 2 : i === 10 ? 3 : 0];
        return (
          '<button id="fort' +
          i +
          '" class="' +
          (taken ? "taken " : "") +
          (justWon === i ? "new" : "") +
          '" style="left:' +
          x +
          "%;top:" +
          y +
          '%" aria-pressed="' +
          (i === k) +
          '" ' +
          (open ? "" : "disabled") +
          '><svg viewBox="0 -9 76 62" aria-hidden="true"><ellipse cx="38" cy="43" rx="35" ry="9" fill="#59372f"/><path d="' +
          motif +
          '" fill="#ffd797" stroke="#352f38" stroke-width="3"/><path d="M54 33V-4" stroke="#352f38" stroke-width="3"/><path d="M54 -4L74 0 66 6 54 7Z" fill="' +
          (taken ? "#52ceff" : "#ff7155") +
          '"/></svg><b>' +
          (taken ? "⚑ " : "") +
          sites[i].name +
          "</b></button>"
        );
      })
      .join("");
  points.forEach(
    ([i]) => ($("fort" + i).onclick = () => prairieView(i, launch)),
  );
  $("site").textContent =
    sites[k].name + (p.best[k] ? " · 최고 " + p.best[k] + "명" : "");
  $("boon").textContent = !stored
    ? "저장 불가 · 현재 창에서만 유지"
    : (p.supply === "tower"
        ? "망루 지원"
        : p.supply
          ? formation(p).includes(1)
            ? "방패병 +7"
            : "예비 검병 +7"
          : "검병 출정") +
      " · " +
      ["뗏목", "구조선", "쾌속선"][p.ship];
  $("reward").textContent =
    p.best[k] && (k !== 7 || p.prairie)
      ? k === 7
        ? "교두보 확보"
        : k === 8
          ? "귀환 나팔 · 분견대 조기 합류"
          : sites[k].gift
      : sites[k].gift + " · 군표 +3";
  $("kit").replaceChildren();
  const dock = document.createElement("button");
  dock.id = "dock";
  dock.textContent = "⚓ 수도 부두";
  dock.onclick = () => mapView(7, launch);
  $("kit").append(dock);
  for (const i of [8, 9, 10, 11, 12].filter((i) => p.best[i])) {
    const el = document.createElement("button");
    el.id = "prairieSkill" + i;
    el.textContent = prairieSkills[i];
    el.disabled = !prairieTactic(k, i);
    if (el.disabled)
      el.title =
        k === 10
          ? "피난촌은 주민 호위 작전"
          : k === 11
            ? "군마장은 추격대 유인 작전"
            : "쌍둥이 언덕은 동시 협공 작전";
    el.setAttribute("aria-pressed", !el.disabled && p.prairieSlot === i);
    el.onclick = () => {
      p.prairieSlot = p.prairieSlot === i ? 0 : i;
      save();
      prairieView(k, launch);
    };
    $("kit").append(el);
  }
  $("launch").textContent = (p.best[k] ? "다시 출정" : "출정하기") + "  ▶";
  $("launch").disabled = !allowed(p, k);
  $("launch").onclick = () => {
    if (allowed(p, k)) launch(k);
  };
}
export function nextSite() {
  if (p.prairie)
    return [12, 10, 11, 8, 9].find((i) => allowed(p, i) && !p.best[i]) ?? 10;
  return (
    [0, 1, 2, 3, 4, 5, 6, 7]
      .filter((i) => allowed(p, i) && !p.best[i])
      .sort((a, b) => b - a)[0] ?? 7
  );
}
export function mapView(k, launch, justWon = -1) {
  if (k >= 8) return prairieView(k, launch, justWon);
  $("kit").classList.remove("prairie-kit");
  selected = k;
  $("launch").disabled = false;
  $("atlas").hidden = false;
  $("area").textContent = "강변 개척지";
  $("progress").textContent =
    "점령 " +
    p.best.slice(0, 7).filter(Boolean).length +
    "/7  ·  ★ " +
    p.rescued.length +
    "/7  ·  군표 " +
    medals(p);
  $("chart").innerHTML =
    landscape() +
    sites
      .slice(0, 8)
      .map(({ name }, i) => {
        if (i === 7 && !p.best[6]) return "";
        const taken = p.best[i],
          open = allowed(p, i);
        return `<button id="fort${i}" class="${taken ? "taken" : ""} ${justWon === i ? "new" : ""}" style="left:${xy[i][0]}%;top:${xy[i][1]}%" aria-pressed="${i === k}" ${open ? "" : "disabled"}>${icon(i)}<b>${i === 7 ? "⚓ 수도 부두" : (p.rescued.includes(i) ? "★ " : taken ? "⚑ " : open ? "" : "· ") + name}</b></button>`;
      })
      .join("");
  sites.forEach((_, i) => {
    const el = $("fort" + i);
    if (el) el.onclick = () => mapView(i, launch);
  });
  function details() {
    armyKit(details);
    $("progress").textContent =
      "점령 " +
      p.best.slice(0, 7).filter(Boolean).length +
      "/7  ·  ★ " +
      p.rescued.length +
      "/7  ·  군표 " +
      medals(p);
    const dock = k === 7,
      all = [1, 2, 3, 4].filter((i) => p.best[i]);
    const info =
      p.supply === "tower"
        ? "망루 · 첫 적 −16"
        : p.supply
          ? formation(p).includes(1)
            ? "방패병 +7"
            : "예비 검병 +7"
          : "첫 출정 · 검병 36";
    $("boon").textContent = !stored
      ? "저장 불가 · 현재 창에서만 유지"
      : dock
        ? "수도 부두 · " + info
        : info + (all.length ? "  ｜  작전 " + p.slots.length + "/2" : "");
    $("site").textContent =
      sites[k].name +
      (dock && p.prairie
        ? " · 교두보 확보"
        : p.best[k]
          ? "  ·  최고 " + p.best[k] + "명"
          : "");
    $("reward").textContent = dock
      ? [
          "분견·합류로 기병 추격 돌파 · 뗏목",
          "분견·합류 · 구조선은 목책 우회 +15명",
          "분견·합류 · 쾌속선은 측면 공격 +38",
        ][p.ship]
      : p.best[k]
        ? p.rescued.includes(k)
          ? "★ " + rescues[k][2] + " 구조 완료"
          : "남은 목표 · " + rescues[k][2] + " 구조 시 군표 +1"
        : sites[k].gift;
    const kit = $("kit");
    kit.replaceChildren();
    function chip(id, label, hint, on, fn) {
      const el = document.createElement("button");
      el.id = id;
      el.innerHTML = (on ? "✓ " : "") + label + "<span>" + hint + "</span>";
      el.setAttribute("aria-pressed", on);
      el.onclick = () => {
        fn();
        save();
        details();
      };
      kit.append(el);
    }
    if (dock) {
      ["뗏목", "구조선", "쾌속선"].forEach((label, i) =>
        chip(
          "ship" + i,
          label,
          i === 0
            ? p.ship
              ? "6 환급"
              : "기본"
            : p.ship === i
              ? "장착"
              : p.ship
                ? "교체"
                : "군표 6",
          p.ship === i,
          () => (p.ship = i),
        ),
      );
      chip(
        "captain",
        "해솔",
        "첫 회피 보호",
        p.captain,
        () => (p.captain = !p.captain),
      );
    } else
      for (const i of all)
        chip(
          "skill" + i,
          skills[i],
          ["", "목책 우회", "증원 차단", "첫 전투 회복", "성문 −20%"][i],
          p.slots.includes(i),
          () => {
            if (p.slots.includes(i)) p.slots = p.slots.filter((n) => n !== i);
            else p.slots = [...p.slots.slice(-1), i];
          },
        );
    $("launch").textContent = dock
      ? "붉은 초원으로  ▶"
      : p.best[k]
        ? "다시 출정  ▶"
        : k === 0
          ? "백명돌파  ·  출정하기  ▶"
          : "출정하기  ▶";
    $("launch").onclick = () =>
      dock ? prairieView(7, launch) : launch(selected);
  }
  details();
}
