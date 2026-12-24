import {
  column,
  detach,
  reunite,
  pursuit,
  ambush,
  rally,
} from "./prairie.mjs?v=7";
import { draw } from "./art.mjs?v=7";
import { deploy, power, encounter, escort } from "./river.mjs?v=7";
import { mapView, profile, nextSite, win as claim } from "./atlas.mjs?v=7";
import {
  stages,
  army,
  enemies,
  total,
  gain,
  loss,
  attrition,
  siege,
  safe,
  zones,
  kind,
} from "./rules.mjs?v=2";
const $ = (id) => document.getElementById(id);
const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
const canvas = $("world"),
  s = { phase: "home", stage: 0, travel: 0, hp: 1, elapsed: 0, x: 0 },
  fx = { bits: [], time: 0, shake: 0 };
let clock = 0,
  prior = 0,
  paused = false,
  audio,
  sound = true,
  best = [0, 0, 0, 0, 0],
  pointer = null;
try {
  sound = localStorage.brSound !== "0";
  const v = JSON.parse(localStorage.brWins);
  if (Array.isArray(v) && v.length === 5 && v.every(Number.isInteger)) best = v;
} catch {}
function unlock() {
  if (!sound) return;
  try {
    audio ??= new AudioContext();
    if (audio.state === "suspended") audio.resume().catch(() => {});
  } catch {}
}
function tone(hz, end, len = 0.22, type = "sine", vol = 0.09, lag = 0) {
  if (!sound || !audio || audio.state !== "running") return;
  const x = audio.createOscillator(),
    g = audio.createGain(),
    t = audio.currentTime + lag;
  x.type = type;
  x.frequency.setValueAtTime(hz, t);
  x.frequency.exponentialRampToValueAtTime(end, t + len);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + 0.008);
  g.gain.exponentialRampToValueAtTime(0.0001, t + len);
  x.connect(g).connect(audio.destination);
  x.start(t);
  x.stop(t + len + 0.02);
}
function notes(...list) {
  list.forEach((hz, i) => tone(hz, hz, 0.32, "triangle", 0.115, i * 0.095));
}
function boom() {
  tone(148, 33, 0.38, "sine", 0.26);
  tone(830, 60, 0.14, "sawtooth", 0.045);
  tone(1670, 410, 0.095, "triangle", 0.035, 0.04);
}
function setSound() {
  $("sound").setAttribute("aria-label", sound ? "소리 끄기" : "소리 켜기");
  $("sound").innerHTML =
    '<svg viewBox="0 0 24 24"><path fill="white" d="M1 9H6L13 3V21L6 15H1Z"/><path stroke="white" stroke-width="2" stroke-linecap="round" fill="none" d="' +
    (sound
      ? "M16 8Q20 12 16 16 M19 5Q26 12 19 19"
      : "M16 9L22 15 M22 9L16 15") +
    '"/></svg>';
}
$("sound").onclick = () => {
  sound = !sound;
  try {
    localStorage.brSound = sound ? "1" : "0";
  } catch {}
  if (sound) {
    unlock();
    notes(660);
  } else audio?.suspend().catch(() => {});
  setSound();
};
function burst(x, y, col, count = 22) {
  if (reduced) return;
  for (let i = 0; i < count; i++)
    fx.bits.push({
      x,
      y,
      vx: (Math.random() - 0.5) * 240,
      vy: -65 - Math.random() * 180,
      r: i % 3 ? 2 + Math.random() * 4 : 0,
      col: i % 2 ? col : "#ffeda4",
      ttl: 0.46 + Math.random() * 0.45,
    });
}
function pop(msg, col = "#fff3a8", shake = 0) {
  Object.assign(fx, { msg, col, time: 0.89, shake });
}
const stage = () => s.battle?.stage ?? stages[s.stage];
const strength = (flank) =>
  s.battle ? power(s.battle, s.a, flank) : siege(s.a, flank);
function map(k = nextSite(), justWon = -1) {
  paused = false;
  pointer = null;
  s.phase = "map";
  s.battle = null;
  $("hud").hidden = $("home").hidden = $("overlay").hidden = true;
  $("game").dataset.phase = "map";
  mapView(
    k,
    (i) => {
      const b = deploy(profile(), i);
      start(b.skin, b);
    },
    justWon,
  );
}
$("classic").onclick = () => select(0);
$("return").onclick = () => map();

function select(i) {
  s.battle = null;
  $("atlas").hidden = true;
  $("game").dataset.phase = "home";
  $("menu").textContent = "전장 선택";
  pointer = null;
  paused = false;
  Object.assign(s, {
    stage: (i + stages.length) % stages.length,
    phase: "home",
    hp: 1,
    zone: "-",
    round: 0,
    elapsed: 0,
  });
  fx.bits = [];
  fx.time = 0;
  $("home").hidden = false;
  $("overlay").hidden = $("hud").hidden = true;
  $("number").textContent = "0" + (s.stage + 1) + " / 05  ·  " + stage()[1];
  $("title").textContent = stage()[0];
  $("intro").textContent = best[s.stage]
    ? "★ 점령 완료  ·  최고 생존 " + best[s.stage] + "명"
    : stage()[2];
}
function roster() {
  $("roster").innerHTML = (s.battle ? [0, ...s.battle.support] : [0, 1, 2])
    .map(
      (i) =>
        '<span style="color:' +
        ["#91cdff", "#67f0ca", "#ffbf66", "#e0b3ff"][i] +
        '">' +
        ["검병", "방패병", "공병", "기병"][i] +
        "<b>" +
        s.a[i] +
        "</b></span>",
    )
    .join("");
}
function show(phase, duration, title, tip, helper) {
  s.phase = phase;
  s.duration = duration;
  s.elapsed = 0;
  s.warned = false;
  $("order").textContent = title;
  $("tip").textContent = tip;
  $("ticker").textContent = helper;
  $("where").textContent =
    (s.practice ? "연습" : stage()[0]) +
    " · " +
    (s.round < stage()[5].length
      ? s.round + 1 + "/" + stage()[5].length
      : "공성전");
  $("meter").innerHTML = Array.from(
    { length: stage()[5].length + 1 },
    (_, i) => '<i class="' + (i <= s.round ? "on" : "") + '"></i>',
  ).join("");
  $("time").style.background = ["boss", "evade"].includes(phase)
    ? "#ff9a71"
    : "#79ffca";
  $("time").style.transform = "scaleX(1)";
  $("game").dataset.phase = phase;
  roster();
}
const tips = {
  A: "방패병은 화살 피해를 줄여요",
  W: "공병이 목책을 빠르게 부숴요",
  P: "검병이 많을수록 손실이 줄어요",
};
const combatTip = (type) =>
  s.battle?.support.includes(3)
    ? type === "A"
      ? "기병이 궁수 후열을 급습해요"
      : type === "P"
        ? "장창대 주의 · 기병 손실이 늘어요"
        : s.battle.support.includes(2)
          ? tips.W
          : "공병 부재 · 목책 옆길로 우회하세요"
    : tips[type];
function gate() {
  s.row = stage()[5][s.round];
  const b = s.battle;
  if (b?.prairie && !s.practice) {
    const result = reunite(s.a, s.column, s.round, b);
    s.a = result.army;
    s.column = result.column;
    if (result.joined)
      pop(
        (s.column.rescued ? "주민 지원 +12 · " : "분견대 ") +
          result.joined +
          "명 합류!",
        "#a7ffe1",
      );
  }
  s.boarded = false;
  s.task = b?.task?.[0] === s.round ? b.task : null;
  s.ridingPass = !!b?.bypass.includes(s.round) && b.raft !== s.round;
  s.channel = b?.raft === s.round || s.ridingPass;
  if (b)
    s.checkpoint = {
      round: s.round,
      a: [...s.a],
      guard: s.guard,
      column: structuredClone(s.column),
    };
  s.zone = "-";
  if (!s.row) {
    show(
      "plan",
      4.7,
      "성문 돌파 · 내구도 " + stage()[4],
      b
        ? "정문 승리 시 예비병 · 측면 승리 시 망루"
        : "공병은 왼쪽 · 검병은 오른쪽",
      "예상 총공격  " +
        Math.floor(strength(false)) +
        "   ｜   " +
        Math.floor(strength(true)),
    );
    notes(392, 523, 659);
    return;
  }
  const [type, n] = s.row;
  const event = !b
    ? ""
    : s.round === b.wave
      ? b.perks.includes(2)
        ? "봉화 차단 · 증원 없음"
        : "적 증원 +18"
      : s.round === 0
        ? b.supply === "tower"
          ? "망루 사격 −16"
          : b.supply === "shield"
            ? b.support.includes(1)
              ? "방패병 +7"
              : "예비 검병 +7"
            : ""
        : "";
  show(
    "gate",
    s.stage === 0 && s.round === 0 ? 5 : 3.85 - s.stage * 0.18,
    "전방 " + enemies[type] + " " + n,
    b?.prairie && s.round === 2
      ? s.column.lured
        ? "추격대 유인 성공 · 본대 무사 통과"
        : "기병 추격 · 본대 64명 초과 시 추가 손실"
      : ambush(s.column, s.round, b)
        ? "분견대 협공 · 적 방어선 약화"
        : s.channel
          ? s.ridingPass
            ? "문 통과 후 왼쪽 샛길로 우회"
            : "문 통과 후 오른쪽 뗏목으로 우회"
          : event || combatTip(type),
    s.task
      ? s.task[2] + " 구조 시 호위 8명 이탈 · 승리 시 군표 +1"
      : s.round === 0
        ? "◀  화면을 좌우로 끌어 문 선택  ▶"
        : "금빛 문으로 진군 중",
  );
}
function restart() {
  start(s.stage, s.battle);
}
function start(i, battle = null, practice = null) {
  $("atlas").hidden = true;
  $("retry").textContent = "다시 도전";
  $("menu").textContent = battle ? "정복전 지도" : "전장 선택";
  $("practice").hidden = true;
  $("menu").hidden = false;
  unlock();
  paused = false;
  pointer = null;
  Object.assign(s, {
    battle,
    practice,
    rescue: false,
    column: practice?.column ? structuredClone(practice.column) : column(),
    guard: practice?.guard ?? battle?.captain,
    stage: i,
    round: practice?.round ?? 0,
    hp: 1,
    travel: 0,
    x: -0.76,
    target: -0.76,
    a: practice ? [...practice.a] : battle ? [...battle.army] : army(i),
    mistakes: 0,
    worst: 0,
    training: null,
    reason: "",
    boss: 0,
    zone: "-",
    flank: false,
  });
  fx.bits = [];
  fx.time = 0;
  $("home").hidden = $("overlay").hidden = true;
  $("hud").hidden = false;
  notes(294, 440, 587);
  gate();
}
function damage(n, reason) {
  const lost = Math.min(total(s.a), n);
  if (lost > s.worst) {
    s.worst = lost;
    s.reason = reason;
    s.training = s.checkpoint;
  }
  s.a = attrition(s.a, lost);
  roster();
  return lost;
}
function hitZone() {
  if (safe(s.zone, s.x)) {
    if (s.zone !== "-") {
      pop(s.zone === "B" ? "다리 통과!" : "회피 성공!", "#a0ffea");
      notes(523, 783);
    }
    return true;
  }
  if (s.guard) {
    s.guard = false;
    pop("해솔 · 구조 성공", "#94fff6");
    notes(392, 587);
    return false;
  }
  s.mistakes++;
  const n = damage(
    Math.max(5, Math.ceil(total(s.a) * (s.phase === "boss" ? 0.17 : 0.22))),
    s.channel
      ? s.ridingPass
        ? "샛길 이탈"
        : "수로 이탈"
      : s.zone === "B"
        ? "좁은 다리"
        : "화염탄",
  );
  burst(200 + 110 * s.x, 560, "#ff5933", 31);
  pop("−" + n + "명", "#ffac92", 6);
  boom();
  return false;
}
function boss() {
  const x = s.x;
  s.channel = false;
  s.zone = s.boss === 1 ? "F" : x > 0 ? "L" : "R";
  if (s.battle) {
    const seq = s.flank ? ["F", "B", "L", "R"] : ["R", "L", "F", "B"];
    if (s.battle.k === 6)
      seq.splice(
        0,
        4,
        ...(s.flank ? ["B", "R", "B", "L"] : ["L", "F", "R", "B"]),
      );
    s.zone = seq[s.boss];
  }
  show(
    "boss",
    2.15 - s.stage * 0.09,
    zones[s.zone],
    (s.battle
      ? s.battle.k === 6
        ? "수문장 · 급류 "
        : s.flank
          ? "탐조등 "
          : "낙석 "
      : "포격 ") +
      (s.boss + 1) +
      " / 4 · 피한 뒤 자동 공격",
    s.flank ? "측면 돌파 · 검병 돌격" : "공성추 · 공병 돌격",
  );
  tone(210, 90, 0.44, "triangle");
}
function advance() {
  const b = s.battle;
  switch (s.phase) {
    case "rally": {
      s.column = rally(s.column, s.x, b, s.round);
      pop(
        b.route === "twin"
          ? s.round === 2
            ? s.column.highground
              ? "맞은편 고지 확보"
              : "고지 확보 실패"
            : s.column.synced
              ? "양쪽 깃발 연결 · 협공 준비!"
              : "본대 진군 · 협공 신호 실패"
          : s.column.rescued
            ? "주민 호위 성공 · 합류 때 지원"
            : s.column.lured
              ? "추격대 유인 성공!"
              : "본대 진군 · 작전 미달성",
        "#a7ffe1",
      );
      gate();
      break;
    }
    case "split": {
      const result = detach(s.a, s.x);
      s.a = result.army;
      s.column = result.column;
      pop(
        s.column.side
          ? "분견대 " + total(s.column.reserve) + "명 출발"
          : "본대 유지",
        "#a7ffe1",
      );
      gate();
      break;
    }
    case "gate": {
      const pick = s.row[s.x > 0 ? 4 : 3],
        n = total(s.a);
      s.a = gain(s.a, pick);
      if (b && escort(b, s.round, s.x > 0 ? 1 : 0, s.a)) {
        s.rescue = true;
        s.a = attrition(s.a, 8);
      }
      burst(200 + 110 * s.x, 545, "#6bfff1", 28);
      if (s.task && s.rescue) pop(s.task[2] + " 구조 · 호위 −8", "#ffef9a");
      else pop(kind(pick) + " +" + (total(s.a) - n), "#baffdf");
      notes(440, 659, 880);
      const z = s.channel ? (s.ridingPass ? "L" : "R") : s.row[2];
      s.zone = z === "X" ? (s.x > 0 ? "L" : "R") : z;
      show(
        "evade",
        z === "-" ? 1.25 : 2.65 - 0.17 * s.stage,
        s.channel
          ? s.ridingPass
            ? "왼쪽 샛길로 이동"
            : "오른쪽 수로로 이동"
          : zones[s.zone],
        s.channel
          ? s.ridingPass
            ? "기병을 따라 목책 옆길로 진군"
            : "뗏목에 오르면 목책 피해 없음"
          : z === "B"
            ? "부대를 가운데에 맞추세요"
            : z === "-"
              ? "검병이 앞장섭니다"
              : "붉은 지대에서 벗어나세요",
        z === "-" ? "자동 전투" : "✓ 표시로 이동",
      );
      break;
    }
    case "evade": {
      s.boarded = hitZone() && s.channel;
      if (!total(s.a)) return end(false);
      if (s.row[0] === "A") tone(2180, 270, 0.47, "triangle", 0.065);
      else {
        tone(390, 55, 0.25);
        tone(330, 65, 0.26, "triangle", 0.09, 0.32);
      }
      show(
        "clash",
        1.12,
        s.boarded
          ? s.ridingPass
            ? "샛길 진입"
            : "수로 진입"
          : enemies[s.row[0]] + " 격돌",
        s.boarded ? "목책 우회 성공" : combatTip(s.row[0]),
        "전열 유지 · 자동 전투",
      );
      break;
    }
    case "clash": {
      const type = s.row[0],
        result = b
          ? encounter(b, s.round, s.a, s.boarded, ambush(s.column, s.round, b))
          : { lost: loss(s.a, s.row), saved: 0 },
        n = damage(result.lost, enemies[type]);
      const chased = b?.prairie
        ? damage(pursuit(s.a, s.round, s.column), "기병 추격")
        : 0;
      if (result.saved) {
        s.a[0] += result.saved;
        notes(523, 784);
      }
      burst(200 + s.x * 89, 520, "#ff9533", 36);
      if (s.boarded) notes(494, 740);
      else boom();
      if (!total(s.a)) return end(false);
      if (s.boarded || result.saved)
        pop(
          result.saved
            ? (s.boarded ? "구조선" : "구호대") + " +" + result.saved
            : "목책 우회!",
          "#a7ffe1",
        );
      else pop("−" + n + "명", "#ffb496", 4);
      show(
        "report",
        1.04,
        "방어선 돌파",
        enemies[type] +
          " · " +
          n +
          "명 손실" +
          (chased ? " · 추격 −" + chased : "") +
          (result.saved ? " · " + result.saved + "명 복귀" : ""),
        "생존 " + total(s.a) + "명",
      );
      break;
    }
    case "report":
      if (s.practice) return end(true);
      s.round++;
      if (b?.prairie && s.round === 1) {
        s.zone = "-";
        show(
          "split",
          5.5,
          "갈림길 · 부대를 나눌까?",
          "좌우로 보내면 ⅓이 옆길로 진군",
          `왼쪽 ${b.meet[0] + 1}구간 합류 · 오른쪽 ${b.meet[1] + 1}구간 · 중앙 유지`,
        );
      } else if (
        b?.route &&
        (s.round === 2 || (b.route === "twin" && s.round === 4)) &&
        s.column.side &&
        !s.column.joined &&
        total(s.column.reserve)
      ) {
        s.zone = "-";
        const direction =
          s.column.side *
          (b.route === "rescue" || (b.route === "twin" && s.round === 4)
            ? 1
            : -1);
        show(
          "rally",
          4.5,
          b.route === "twin"
            ? s.round === 2
              ? "맞은편 언덕을 잡아라!"
              : "분견대와 협공 신호를!"
            : b.route === "rescue"
              ? "주민을 분견대 쪽으로!"
              : "추격대와 반대편으로!",
          (direction < 0 ? "왼쪽" : "오른쪽") +
            (b.route === "twin"
              ? s.round === 2
                ? " 고지로 이동"
                : " 깃발로 이동"
              : b.route === "rescue"
                ? " 호위 길로 이동"
                : " 빈 길로 이동"),
          b.route === "twin"
            ? s.round === 2
              ? "다음 신호에 분견대 쪽으로 복귀"
              : "두 언덕에서 동시에 돌입"
            : b.route === "rescue"
              ? "주민 지원 · 합류 시 검병 +12"
              : "분견대가 추격대를 유인해요",
        );
      } else gate();
      break;
    case "plan":
      s.flank = s.x > 0;
      boss();
      break;
    case "boss": {
      const ok = hitZone();
      if (!total(s.a)) return end(false);
      const strike = strength(s.flank) / 4;
      s.hp = Math.max(0, s.hp - strike / stage()[4]);
      boom();
      fx.shake = 5;
      burst(200, 380, "#ff9233", 35);
      if (ok) pop("성문 −" + Math.ceil(strike), "#ffefa5", 5);
      s.boss++;
      show(
        "strike",
        0.8,
        s.hp < 1e-6 ? "성문 붕괴!" : "성문 강타!",
        (s.flank ? "측면 돌파" : "공성추 돌격") +
          " · " +
          Math.ceil(strike) +
          " 피해",
        "남은 내구도 " + Math.ceil(s.hp * stage()[4]),
      );
      if (s.hp < 1e-6) {
        s.hp = 0;
        burst(200, 345, "#76cbff", 55);
      }
      break;
    }
    case "strike":
      if (s.hp === 0 || s.boss >= 4) return end(s.hp === 0);
      boss();
      break;
  }
}
function dialog(tag, title, detail, primary, fn, retry) {
  $("practice").hidden = true;
  $("tag").textContent = tag;
  $("resultTitle").textContent = title;
  $("detail").textContent = detail;
  $("primary").textContent = primary;
  $("primary").onclick = fn;
  $("retry").hidden = !retry;
  $("overlay").hidden = false;
}
function end(win) {
  s.phase = "finish";
  s.win = win;
  pointer = null;
  $("game").dataset.phase = s.phase;
  const n = total(s.a),
    last = s.stage === 4;
  let hint = s.reason + "에서 " + s.worst + "명 손실";
  if (n && strength(!s.flank) > strength(s.flank))
    hint += " · " + (s.flank ? "공성추" : "측면 돌파") + "를 써 보세요.";
  else
    hint +=
      "\n" +
      (s.mistakes
        ? "회피 구역의 ✓ 표시를 따라가세요."
        : s.reason === "궁수대"
          ? tips.A
          : s.reason === "목책 진지"
            ? tips.W
            : "검병을 늘린 후 ×2를 노려보세요.");
  if (s.battle) {
    const k = s.battle.k;
    if (win) notes(392, 494, 587, 784, 988);
    else notes(294, 220, 147);
    $("menu").hidden = false;
    if (s.practice) {
      dialog(
        "구간 연습 · 기록 제외",
        win ? "연습 성공" : "연습 실패",
        "생존 " + n + "명",
        "다시 연습",
        () => start(s.stage, s.battle, s.practice),
        true,
      );
      $("retry").textContent = "처음부터";
      return;
    }
    const newly = !profile().best[k];
    const detail = win ? claim(k, s.flank, n, s.rescue) : hint;
    dialog(
      stage()[0] + " · 생존 " + n + "명",
      win
        ? newly && k === 6
          ? "철문항 해방!"
          : k === 7
            ? "초원 교두보 확보!"
            : "점령 성공!"
        : n
          ? "성문 돌파 실패"
          : "진군 실패",
      detail,
      win ? (k === 6 ? "수도 부두로" : "정복전 지도") : "다시 도전",
      win ? () => map(k === 6 ? 7 : nextSite(), newly ? k : -1) : restart,
      win,
    );
    $("menu").hidden = win;
    if (!win && s.training) {
      const cp = s.training;
      $("practice").hidden = false;
      $("practice").textContent =
        (cp.round === stage()[5].length ? "공성전" : cp.round + 1 + "구간") +
        " 연습 · 기록 제외";
      $("practice").onclick = () => start(s.stage, s.battle, cp);
    }
    return;
  }
  if (win) {
    best[s.stage] = Math.max(best[s.stage], n);
    try {
      localStorage.brWins = JSON.stringify(best);
    } catch {}
    notes(392, 494, 587, 784, 988, 1175);
  } else notes(294, 220, 147);
  dialog(
    "0" + (s.stage + 1) + "  /  " + stage()[0],
    win ? "성문 돌파!" : n ? "성문 돌파 실패" : "진군 실패",
    win
      ? "생존 " +
          n +
          "명  ·  회피 실패 " +
          s.mistakes +
          "회\n점령한 성 " +
          best.filter(Boolean).length +
          " / 5"
      : (n ? "성문 내구도 " + Math.ceil(s.hp * stage()[4]) + " 남음\n" : "") +
          hint,
    win ? (last ? "전장 선택" : "다음 전장  ▶") : "다시 도전",
    () => (win ? (last ? select(0) : start(s.stage + 1)) : start(s.stage)),
    win,
  );
  $("menu").hidden = win && last;
}
function pause() {
  if (paused || ["home", "map", "finish"].includes(s.phase)) return;
  paused = true;
  pointer = null;
  $("menu").hidden = false;
  dialog(
    stage()[0],
    "잠시 멈춤",
    "좌우로 끌어 문을 고르고\n위험 구역이 뜨면 ✓ 쪽으로 피하세요.",
    "계속 진군",
    () => {
      unlock();
      paused = false;
      prior = performance.now();
      $("overlay").hidden = true;
    },
    true,
  );
}
$("pause").onclick = pause;
$("menu").onclick = () => (s.battle ? map(s.battle.k) : select(s.stage));
$("retry").onclick = restart;
$("prev").onclick = () => {
  select(s.stage - 1);
  notes(440);
};
$("next").onclick = () => {
  select(s.stage + 1);
  notes(523);
};
$("start").onclick = () => start(s.stage);
function move(x) {
  if (paused || ["home", "map", "finish"].includes(s.phase)) return;
  const old = s.target > 0;
  s.target = Math.max(-1, Math.min(1, x));
  if (s.target > 0 !== old && ["gate", "plan"].includes(s.phase))
    tone(620, 960, 0.09, "sine", 0.045);
}
function drag(e) {
  if (e.pointerId !== pointer) return;
  const r = canvas.getBoundingClientRect();
  move((e.clientX - r.left - r.width * 0.5) / (0.365 * r.width));
}
canvas.onpointerdown = (e) => {
  if (!e.isPrimary) return;
  pointer = e.pointerId;
  canvas.setPointerCapture(pointer);
  drag(e);
};
canvas.onpointermove = drag;
canvas.onlostpointercapture = (e) => {
  if (pointer === e.pointerId) pointer = null;
};
window.addEventListener("keydown", (e) => {
  if (s.phase === "map") return;
  if (e.key === "Escape") return paused ? $("primary").click() : pause();
  if (e.key === " " && !e.repeat && !e.target.closest("button")) {
    e.preventDefault();
    if (s.phase === "home") start(s.stage);
    else if (paused || s.phase === "finish") $("primary").click();
    else pause();
    return;
  }
  const d = {
    ArrowLeft: -0.76,
    ArrowRight: 0.76,
    ArrowDown: 0,
    ArrowUp: 0,
    a: -0.76,
    d: 0.76,
    s: 0,
  }[e.key];
  if (d != null) {
    e.preventDefault();
    if (s.phase === "home") select(s.stage + Math.sign(d));
    else move(d);
  }
});
document.addEventListener("visibilitychange", () => {
  if (document.hidden) pause();
});
function frame(now) {
  const dt = Math.min(0.08, Math.max(0, (now - prior) / 1000));
  prior = now;
  if (!paused && s.phase !== "finish" && s.phase !== "map") {
    clock += dt;
    const home = s.phase === "home";
    if (!home) {
      s.x += (s.target - s.x) * (1 - Math.exp(-dt * 20));
      s.elapsed += dt;
      const stride = Math.floor(clock * 4.2);
      if (s.stride !== stride && !["boss", "strike"].includes(s.phase)) {
        s.stride = stride;
        tone(stride % 2 ? 92 : 108, 40, 0.082, "triangle", 0.033);
      }
      if (
        !s.warned &&
        s.duration - s.elapsed < 0.65 &&
        ["evade", "boss", "plan", "gate"].includes(s.phase)
      ) {
        s.warned = true;
        tone(730, 630, 0.115, "sine", 0.07);
      }
      if (s.elapsed >= s.duration) advance();
      $("time").style.transform =
        "scaleX(" + Math.max(0, 1 - s.elapsed / s.duration) + ")";
    }
    if (!["boss", "strike"].includes(s.phase) && !reduced)
      s.travel += dt * (home ? 62 : 168);
    fx.time -= dt;
    fx.shake *= Math.exp(-dt * 12);
    fx.bits = fx.bits.filter((b) => {
      b.ttl -= dt;
      b.y += dt * b.vy;
      b.vy += 490 * dt;
      b.x += dt * b.vx;
      return b.ttl > 0;
    });
    draw(s, clock, fx, reduced);
  }
  requestAnimationFrame(frame);
}
setSound();
map();
requestAnimationFrame(frame);
