import { stages, kind, label, total } from "./rules.mjs?v=2";
const canvas = document.getElementById("world"),
  ctx = canvas.getContext("2d", { alpha: false });
let c = ctx,
  t = 0;
const tau = Math.PI * 2;
const clamp = (x) => Math.max(0, Math.min(1, x));
const palettes = [
  ["#59b4df", "#ffe9b6", "#7bb5bf", "#448b84", "#789c53", "#26664e", "#56bec0"],
  ["#c56b78", "#ffda89", "#bd8278", "#864e55", "#c3793f", "#773f3a", "#578a98"],
  ["#6095d7", "#f7fbff", "#9dafcf", "#6488a9", "#dde9f4", "#466a87", "#68bdd9"],
  ["#5bb0cc", "#ffefb4", "#dfab67", "#c37b46", "#e7b361", "#a96746", "#36a6b7"],
  ["#463863", "#ffac69", "#865972", "#5c415c", "#764a47", "#342a42", "#ed622d"],
];
const fills = ["#2693ed", "#13b7a4", "#e88a21", "#d94d48", "#ffcc4e"];
const edges = ["#1150aa", "#076464", "#9e4019", "#921f39", "#c47622"];
function poly(color, ...a) {
  c.fillStyle = color;
  c.beginPath();
  c.moveTo(a[0], a[1]);
  for (let i = 2; i < a.length; i += 2) c.lineTo(a[i], a[i + 1]);
  c.closePath();
  c.fill();
}
function rect(color, x, y, w, h, r = 0) {
  c.fillStyle = color;
  if (r) {
    c.beginPath();
    c.roundRect(x, y, w, h, r);
    c.fill();
  } else c.fillRect(x, y, w, h);
}
function oval(col, x, y, w, h) {
  c.fillStyle = col;
  c.beginPath();
  c.ellipse(x, y, w, h, 0, 0, tau);
  c.fill();
}
function grad(y, b, a, d) {
  const g = c.createLinearGradient(0, y, 0, b);
  g.addColorStop(0, a);
  g.addColorStop(1, d);
  return g;
}
function text(s, x, y, size, color = "#fff", line = 0) {
  c.font = "900 " + size + "px system-ui,sans-serif";
  c.textAlign = "center";
  c.textBaseline = "middle";
  c.lineJoin = "round";
  if (line) {
    c.strokeStyle = "#10213a";
    c.lineWidth = line;
    c.strokeText(s, x, y);
  }
  c.fillStyle = color;
  c.fillText(s, x, y);
}
function at(x, y, z, draw) {
  c.save();
  c.translate(x, y);
  c.scale(z, z);
  draw();
  c.restore();
}
function stamp(w, h, draw) {
  const prev = c,
    im = document.createElement("canvas");
  im.width = w * 2;
  im.height = h * 2;
  c = im.getContext("2d");
  c.scale(2, 2);
  draw();
  c = prev;
  return im;
}
function flag(x, y, col, sz = 1) {
  at(x, y, sz, () => {
    rect("#532d28", -1, -31, 2, 32);
    oval("#ffe595", 0, -32, 2, 2);
    const b = Math.sin(t * 5 + x) * 2;
    poly(
      col,
      1,
      -30,
      12,
      -31,
      26,
      -28 + b,
      19,
      -23 + b,
      26,
      -17 + b,
      12,
      -20,
      1,
      -18,
    );
    poly("#ffe991", 6, -24, 9, -27, 12, -24, 9, -21);
  });
}
function tower(x, y, z, roof) {
  at(x, y, z, () => {
    rect("#566278", -15, -52, 30, 52);
    rect("#e1c7a1", -15, -52, 19, 52);
    rect("#f9e0b1", -15, -52, 5, 52);
    for (let i = 0; i < 5; i++) rect("#b99c81", -15, -6 - 8 * i, 19, 1);
    rect("#39344b", -5, -35, 5, 13, 2);
    rect("#ffb742", -4, -33, 2, 7);
    rect("#51475e", -19, -52, 38, 7, 1);
    rect("#ffe0ac", -19, -51, 25, 4);
    poly("#472847", -21, -53, 0, -88, 21, -53);
    poly(roof, -21, -55, 0, -88, 6, -55);
    poly("#fff1bc", -19, -55, 0, -87, -13, -55);
    flag(0, -86, roof, 0.76);
  });
}
function fort(y, z, hp = 1) {
  at(200, y, z, () => {
    const red = "#ce3845";
    tower(0, -12, 1.22, red);
    tower(-34, -9, 0.86, red);
    tower(34, -9, 0.86, red);
    rect("#8c7481", -73, -43, 146, 44);
    rect("#d6b08f", -73, -42, 120, 39);
    for (let i = 0; i < 5; i++) rect("#b99580", -73, -i * 8, 120, 1);
    for (let j = -7; j <= 7; j++) rect("#ffe1bc", j * 10 - 4, -50, 8, 9);
    rect("#635264", -20, -40, 40, 44, 4);
    rect("#fff3ce", -19, -41, 38, 43, 3);
    rect("#282039", -15, -37, 30, 40, [14, 14, 0, 0]);
    if (hp > 0) {
      rect("#834333", -13, -34, 26, 36, [13, 13, 0, 0]);
      for (let j = -2; j <= 2; j++) rect("#552736", j * 5 - 1, -27, 1, 28);
      for (let i = 0; i < 3; i++) rect("#da8c49", -13, -23 + 9 * i, 26, 3);
      if (hp < 0.7)
        poly("#24192c", -7, -28, 3, -18, 0, -12, 10, -4, -4, -12, -1, -18);
    }
    tower(-58, 3, 1.1, red);
    tower(58, 3, 1.1, red);
  });
}
let land,
  theme = -1,
  trees;
function terrain(i) {
  theme = i;
  const [sky, haze, far, hill, grass, tree, sea] = palettes[i];
  land = stamp(400, 800, () => {
    rect(grad(0, 230, sky, haze), 0, 0, 400, 800);
    oval("#fff7cf66", 303, 140, 57, 57);
    oval("#fffbcc", 303, 140, 39, 39);
    for (const [x, y] of [
      [42, 129],
      [321, 95],
      [138, 60],
      [214, 181],
    ]) {
      for (let j = 0; j < 5; j++)
        oval(
          "#fff8dfb0",
          x + j * 19,
          y,
          22,
          5 + 9 * Math.sin((Math.PI * j) / 5),
        );
    }
    for (let n = 0; n < 2; n++)
      for (let j = -1; j < 7; j++) {
        const x = j * 84 + n * 28,
          y = 140 + Math.sin(j * 17) * 36 + n * 50;
        poly(n ? hill : far, x - 110, 273, x, y, x + 109, 273);
        poly("#32305b29", x, y, x + 109, 273, x + 18, 273);
        if (!n)
          poly(
            "#fff9edcc",
            x,
            y,
            x + 19,
            y + 24,
            x + 5,
            y + 17,
            x - 5,
            y + 24,
            x - 10,
            y + 19,
            x - 22,
            y + 27,
          );
      }
    rect(grad(235, 650, sea, tree), 0, 235, 400, 565);
    for (let j = 0; j < 75; j++)
      rect(
        "#fffccc50",
        (j * 131) % 400,
        236 + ((j * 79) % 500),
        9 + (j % 31),
        1 + (j % 3),
      );
    for (const side of [-1, 1]) {
      c.save();
      c.translate(200, 0);
      c.scale(side, 1);
      poly(hill, 12, 240, 90, 203, 210, 186, 210, 310, 160, 265, 72, 251);
      poly(tree, 200, 328, 149, 377, 158, 428, 122, 514, 177, 800, 210, 800);
      poly(grass, 200, 328, 149, 374, 151, 409, 200, 384);
      c.restore();
    }
  });
  trees = stamp(60, 100, () => {
    rect("#422e37", 27, 61, 6, 39);
    for (let n = 0; n < 3; n++) {
      const y = 86 - n * 21,
        w = 29 - n * 6;
      poly(tree, 30 - w, y, 30, y - 45, 30 + w, y);
      poly(i === 2 ? "#d1f0ff" : "#ffffff30", 30 - w, y, 30, y - 45, 29, y - 6);
      poly("#121f4639", 30, y - 45, 30 + w, y, 35, y - 4);
    }
  });
}
const road = (y) => 53 + (y - 227) * 0.335;
function path(s) {
  const home = s.phase === "home",
    i = s.stage,
    p = palettes[i],
    ground = i === 2 ? "#b8cbdc" : i === 4 ? "#a78073" : "#e6bc83";
  if (theme !== i) terrain(i);
  c.drawImage(land, 0, 0, 400, 800);
  const off = s.travel;
  for (let j = 0; j < 15; j++) {
    const u = ((j + off * 0.003) % 15) / 15,
      y = 253 + u * u * 536,
      z = 0.18 + u;
    for (const side of [-1, 1]) {
      const x = 200 + side * (road(y) + 29 + ((j * 27) % 51));
      c.drawImage(trees, x - 28 * z, y - 93 * z, 56 * z, 93 * z);
    }
  }
  poly("#553c46", 130, 226, 270, 226, 474, 800, -74, 800);
  poly(ground, 147, 226, 253, 226, 445, 800, -45, 800);
  for (let j = 0; j < 17; j++) {
    const f = ((j + off * 0.004) % 17) / 17,
      y = 227 + f * f * 573,
      z = 0.18 + f;
    const r = road(y);
    rect("#63454529", 200 - r, y, 2 * r, 1.7 * z);
    for (let k = -2; k < 3; k++) {
      const x = 200 + (0.4 * k + (j % 2) * 0.17) * r;
      rect("#67444828", x, y, 1.7 * z, 60 * f);
      rect("#fff4c040", x + 9 * z, y + 7 * z, 15 * z, 3 * z);
    }
    for (let d of [-1, 1]) {
      const x = 200 + d * (r + 5 * z);
      rect("#654447", x - 9 * z, y - 11 * z, 18 * z, 13 * z, 2 * z);
      rect("#fff0cb", x - 9 * z, y - 15 * z, 18 * z, 8 * z, 2 * z);
      if (j % 3 === 0)
        flag(x, y - 14 * z, d < 0 ? "#116dd1" : "#da4747", 1.35 * z);
    }
  }
  if (home) {
    fort(332, 1.79);
    return;
  }
  const boss = ["boss", "strike", "finish"].includes(s.phase);
  const z = boss
    ? 1.99
    : s.phase === "plan"
      ? 1.12
      : 0.76 + (0.24 * s.round) / (s.battle?.stage ?? stages[i])[5].length;
  fort(boss ? 411 : s.phase === "plan" ? 308 : 254, z, s.hp);
}
const sprites = Array.from({ length: 5 }, (_, type) =>
  [0, 1].map((step) =>
    stamp(40, 48, () => {
      const col = fills[type],
        dark = edges[type],
        red = type === 3;
      oval("#20203655", 20, 41, 15, 5);
      rect("#312839", 11, 32 + step * 3, 7, 8, 2);
      rect("#312839", 22, 35 - step * 3, 7, 8, 2);
      if (type === 2) {
        rect("#904321", 32, 7, 3, 29);
        rect("#3c5265", 26, 6, 14, 8, 1);
        rect("#d4f3ff", 26, 6, 14, 3);
      } else if (type === 0 || type === 4 || red) {
        rect("#563328", 34, 10, 2, 25);
        poly("#546389", 31, 23, 35, 2, 39, 23);
        poly("#eafcff", 31, 23, 35, 2, 35, 23);
        rect("#ffd578", 30, 22, 10, 3);
      }
      rect("#202943", 8, 18, 24, 19, 5);
      rect(col, 9, 19, 22, 16, 4);
      rect("#cbdbea", 5, 23, 7, 8, 3);
      rect("#637190", 28, 23, 7, 8, 3);
      poly(dark, 12, 22, 27, 22, 31, 39, 18, 37, 8, 39);
      poly(col, 12, 22, 22, 22, 24, 36, 10, 37);
      poly("#ffe6a1", 16, 29, 20, 25, 24, 29, 20, 33);
      rect("#202943", 7, 6, 25, 19, 8);
      rect("#8796b1", 8, 6, 23, 16, 6);
      rect("#c4e2ee", 9, 6, 16, 13, 5);
      rect("#ffffed", 11, 8, 7, 3, 1);
      rect("#536082", 7, 18, 25, 4, 2);
      if (red) {
        rect("#252137", 9, 13, 21, 6, 2);
        rect("#ffda89", 13, 14, 3, 3);
        rect("#ffda89", 22, 14, 3, 3);
      }
      rect(dark, 16, 1, 8, 9, 3);
      rect(col, 17, 0, 5, 7, 2);
      if (type === 1) {
        poly("#403c51", 2, 20, 16, 20, 16, 33, 9, 41, 2, 34);
        poly("#ffc458", 3, 21, 15, 21, 15, 33, 9, 39, 3, 33);
        rect("#116464", 5, 23, 8, 10, 2);
      }
    }),
  ),
);
function rider(x, y, z, j) {
  at(x, y, z, () => {
    oval("#20203655", 0, 1, 20, 7);
    oval("#715040", 0, -10, 16, 8);
    for (const dx of [-11, 9])
      rect("#352d38", dx, -7, 4, 10 + Math.sin(t * 9 + j + dx) * 3);
    oval("#c59c73", 14, -20, 6, 11);
    poly("#47313e", 10, -25, 11, -36, 16, -28, 20, -30, 21, -22);
    rect("#a875dc", -10, -16, 17, 8, 2);
    soldier(-2, -16, 0.65, 0, j);
    rect("#d7b2ff", -6, -38, 7, 5, 2);
  });
}
function soldier(x, y, z, type, j) {
  if (type === 5) return rider(x, y, z, j);
  const step = Math.floor(t * 8 + j * 0.55) % 2;
  c.drawImage(
    sprites[type][step],
    x - 20 * z,
    y - (42 + step * 2) * z,
    40 * z,
    48 * z,
  );
}
function troop(s) {
  const home = s.phase === "home",
    n = home ? 51 : total(s.a);
  if (!n) return;
  const shown = Math.min(n, 220),
    z = home ? 1.03 : Math.min(0.99, Math.sqrt(48 / shown));
  const cols = Math.min(shown, Math.max(3, Math.ceil(Math.sqrt(shown * 1.6))));
  const cx = home ? 200 : 200 + s.x * 110,
    cy = home ? 470 : 579;
  const squeeze = s.zone === "B" && s.phase === "evade" ? 0.52 : 1;
  for (let j = 0; j < shown; j++) {
    const r = Math.floor(j / cols),
      m = Math.min(cols, shown - r * cols);
    const y = cy + (r - (Math.ceil(shown / cols) - 1) / 2) * 17 * z;
    let x = cx + ((j % cols) - (m - 1) / 2) * 22 * z * squeeze;
    if (!home) x = Math.max(15, Math.min(385, x));
    const type = home
      ? j < 11
        ? 1
        : j % 8 === 0
          ? 2
          : 0
      : (j * n) / shown < (s.a[3] || 0)
        ? 5
        : (j * n) / shown < (s.a[3] || 0) + s.a[1]
          ? 1
          : (j * n) / shown >= n - s.a[2]
            ? 2
            : 0;
    soldier(x + Math.sin(t * 5 + j) * 1.5, y, z, type, j);
  }
  if (home) {
    at(200, 533, 1.92, () => {
      flag(-10, -28, "#1869c3", 1.45);
      soldier(0, 0, 1, 4, 0);
    });
  } else {
    rect("#0b214af5", cx - 43, 642, 86, 35, 17);
    rect("#3ca0e9", cx - 33, 655, 8, 8, 3);
    text(n + "명", cx + 5, 659, 19, "#fff");
  }
}
function gate(x, y, col, sel, main, sub, w = 126) {
  const half = w / 2;
  rect("#42294a44", x - half - 7, y - 3, w + 14, 12, 5);
  rect(sel ? "#fff4ad" : "#132e48", x - half - 5, y - 84, w + 10, 87, 10);
  rect(col, x - half, y - 79, w, 78, 7);
  rect("#ffffff33", x - half, y - 77, w, 26, 6);
  for (const d of [-1, 1]) {
    rect("#0c233c", x + d * (half + 1) - 5, y - 86, 10, 90, 3);
    rect(sel ? "#ffdb7a" : "#98c0d0", x + d * (half + 1) - 4, y - 90, 8, 91, 3);
  }
  text(sub, x, y - 61, 14, "#fff", 2);
  text(main, x, y - 27, main.length > 3 ? 23 : 31, "#fff", 3);
  if (sel) poly("#ffffbb", x - 12, y + 24, x, y + 8, x + 12, y + 24);
}
function water(x, y, w, h) {
  rect("#187ba8", x, y, w, h);
  for (let j = 0; j < 20; j++)
    rect(
      "#82f9ff",
      x + 7 + ((j * 31) % (w - 24)),
      y + ((j * 73 + t * 70) % (h - 5)),
      14,
      2,
    );
}
function river(s, u) {
  const b = s.battle;
  if (!b) return;
  if (s.channel && !s.ridingPass && s.phase === "clash")
    water(270, 256, 132, 446);
  if (s.channel && !s.ridingPass && ["clash", "evade"].includes(s.phase)) {
    const x = 312,
      y = 594 + Math.sin(t * 4) * 3;
    for (let j = 0; j < 6; j++) {
      rect("#613836", x - 59, y - 48 + 14 * j, 118, 16, 5);
      rect(
        b.ship === 2 ? "#f79540" : "#edbe71",
        x - 55,
        y - 46 + 14 * j,
        110,
        10,
        4,
      );
    }
    flag(x + 30, y - 50, "#0e63bf", 1.2);
    if (b.ship)
      poly(
        b.ship === 1 ? "#fff6cf" : "#ffac38",
        x + 30,
        y - 106,
        x - 12,
        y - 58,
        x + 30,
        y - 58,
      );
  }
  if (s.phase === "gate") {
    if (!s.round && b.supply === "tower") {
      tower(45, 349, 1.2, "#1475af");
      for (let j = 0; j < 4; j++) {
        let q = (u * 3 + j * 0.05) % 1;
        rect(
          "#ffe571",
          40 + q * 146,
          275 - 47 * Math.sin(q * 3.14) + 44 * q + j * 6,
          16,
          3,
        );
      }
    }
    if (b.wave === s.round) {
      tower(342, 351, 1, "#954533");
      if (!b.perks.includes(2)) {
        for (let j = 0; j < 9; j++)
          soldier(275 + j * 8, 396 - (j % 2) * 11, 0.59, 3, j);
        oval("#ff9035", 342, 286, 9, 18);
      } else text("×", 342, 279, 40, "#8affda", 4);
    }
  }
  if (s.phase === "plan" && b.perks.includes(4)) {
    const q = clamp(u * 2);
    if (q < 1)
      oval(
        "#534655",
        57 + 143 * q,
        551 - 260 * q - 158 * Math.sin(3.14 * q),
        13,
        13,
      );
    else text("투석기 −20%", 200, 334, 18, "#ffe799", 4);
  }
  if (s.phase === "boss" && b.k === 6) {
    for (let j = -1; j <= 1; j++) {
      const x = 200 + 80 * j;
      rect("#3a3544", x - 32, 318, 64, 85, 10);
      for (let i = 0; i < 5; i++)
        rect("#bcb1a6", x - 28 + i * 13, 318, 5, 82, 3);
      if (
        (s.zone === "B" && j !== 0) ||
        (s.zone === "F" && !j) ||
        (s.zone === "L" && j >= 0) ||
        (s.zone === "R" && j <= 0)
      )
        water(x - 31, 401 - 61 * u, 62, 5 + 61 * u);
    }
  }
  if (s.ridingPass && ["evade", "clash"].includes(s.phase)) {
    poly("#caaa75", 13, 690, 102, 690, 156, 320, 106, 320);
    for (let j = 0; j < 3; j++)
      rider(56 + j * 17, 520 - u * 155 + j * 25, 0.65, j);
    text("샛길", 71, 390, 16, "#e0b3ff", 3);
  }
  if (s.guard) text("해솔 ◆", 43, 209, 13, "#97ffdf", 3);
}
function hazards(s, u) {
  const z = s.zone;
  if (z === "-") return;
  const bridge = z === "B";
  let bands =
    z === "F"
      ? [
          [-1, -0.38, true],
          [-0.38, 0.38, false],
          [0.38, 1, true],
        ]
      : bridge
        ? [
            [-1, -0.34, false],
            [-0.34, 0.34, true],
            [0.34, 1, false],
          ]
        : z === "L"
          ? [
              [-1, -0.14, true],
              [-0.14, 1, false],
            ]
          : [
              [-1, 0.14, false],
              [0.14, 1, true],
            ];
  for (const [l, r, ok] of bands) {
    const a = 200 + l * 163,
      b = 200 + r * 163;
    poly(
      ok
        ? "#1bbfad95"
        : bridge
          ? "#19566ed6"
          : "rgba(221,39,45," + (0.47 + 0.15 * Math.sin(27 * u)) + ")",
      a,
      696,
      b,
      696,
      200 + r * 103,
      411,
      200 + l * 103,
      411,
    );
    const x = 200 + (l + r) * 67;
    if (ok && s.channel && !s.ridingPass) {
      water(274, 431, 135, 288);
    } else if (ok && bridge) {
      for (let j = 0; j < 11; j++) {
        const w = 64 + j * 4;
        rect("#a3633b", 200 - w / 2, 412 + j * 25, w, 22);
        rect("#ffda87", 200 - w / 2, 412 + j * 25, w, 4);
      }
    }
    text(
      ok ? "✓" : bridge ? "×" : "!",
      x,
      457,
      34,
      ok ? "#b0ffdb" : "#ffdd8a",
      5,
    );
    if (!ok && s.phase === "boss" && s.battle) {
      if (s.battle.k === 6) {
        for (let j = 0; j < 6; j++) {
          const y = 426 + ((u * 2 + j / 6) % 1) * 254;
          poly(
            "#87e6efbb",
            x - 25,
            y - 32,
            x + 25,
            y - 32,
            x + 26,
            y,
            x,
            y + 10,
            x - 26,
            y,
          );
          oval("#fff4da", x, y + 6, 20, 3);
        }
      } else if (s.flank) {
        poly("#ffe36d88", 200, 318, x - 63, 674, x + 63, 674);
        oval("#fff3a6aa", x, 530 + 110 * u, 49, 26);
      } else
        for (let j = 0; j < 3; j++) {
          const y = 300 + 310 * clamp((u - 0.12 * j) * 1.3) ** 2;
          const q = x + 28 * (j - 1);
          oval("#453846", q, y, 16, 17);
          poly(
            "#92706a",
            q - 14,
            y,
            q - 6,
            y - 15,
            q + 7,
            y - 13,
            q + 11,
            y,
            q - 4,
            y + 8,
          );
        }
    } else if (!ok && !bridge && !s.channel) {
      for (let j = 0; j < 3; j++) {
        const p = clamp((u - 0.07 * j) / 0.86),
          bx = 200 + (x - 200) * p + 24 * (j - 1),
          by =
            (s.phase === "boss" ? 274 : 323) +
            p * (s.phase === "boss" ? 300 : 248) -
            133 * Math.sin(Math.PI * p);
        oval("#ad3726", bx, by, 10, 10);
        oval("#ffa526", bx, by - 3, 8, 10);
        oval("#fff4ae", bx - 2, by - 6, 4, 6);
      }
    }
  }
}
function enemy(s, u) {
  const [type, n] = s.row,
    y = s.phase === "clash" ? 322 + u * (type === "A" ? 42 : 145) : 322;
  if (type === "W") {
    for (let j = -4; j <= 4; j++) {
      let x = 200 + 14 * j;
      rect("#663733", x - 6, y - 27, 13, 30);
      poly(
        "#d38947",
        x - 6,
        y - 28,
        x,
        y - 39,
        x + 6,
        y - 28,
        x,
        y + 1,
        x - 6,
        y + 1,
      );
    }
    rect("#55282a", 136, y - 15, 128, 5);
  } else
    for (let j = 0; j < 18; j++) {
      const x = 200 + ((j % 9) - 4) * 16,
        yy = y + (j < 9 ? -12 : 3);
      soldier(x, yy, 0.69, 3, j);
      if (type === "A") {
        c.beginPath();
        c.arc(x - 6, yy - 10, 8, 1, 5);
        c.strokeStyle = "#4f2127";
        c.lineWidth = 2;
        c.stroke();
      }
    }
  rect("#851f32", 170, y - 62, 60, 22, 11);
  text(n + "", 200, y - 51, 15);
}
function assaults(s, u) {
  const cx = 200 + s.x * 110,
    melee = s.phase === "clash";
  if (melee) {
    const k = s.row[0];
    if (k === "A") {
      if (s.a[3]) {
        for (let j = 0; j < Math.min(5, s.a[3]); j++) {
          const q = clamp(u * 1.4 - j * 0.07);
          rider(
            cx + (200 - cx) * q + Math.sin(q * Math.PI) * 91 + (j - 2) * 17,
            562 - q * 240,
            0.8,
            j,
          );
        }
        text("후열 급습", 302, 369, 15, "#e0b3ff", 3);
      }
      for (let j = 0; j < 14; j++) {
        const f = clamp((u - j * 0.019) / 0.7);
        const x = 200 + (cx - 200) * f + ((j % 7) - 3) * 16,
          y = 295 + f * 243 - 110 * Math.sin(f * Math.PI);
        at(x, y, 1, () => {
          c.rotate(-Math.atan2(cx - 200, 250 - 340 * Math.cos(f * Math.PI)));
          rect("#452636", -1, -15, 2, 17);
          poly("#fffce7", -4, -3, 4, -3, 0, 6);
          rect("#c22536", -2, -16, 4, 5);
        });
      }
    } else {
      const y = 529 - 90 * u;
      for (let j = 0; j < 5; j++)
        soldier(
          cx * (1 - u) + 200 * u + (j - 2) * 21,
          y,
          0.94,
          k === "W" && s.a[2] ? 2 : 0,
          j,
        );
      for (let j = 0; j < 4; j++) {
        const f = clamp((u - 0.52 - j * 0.07) * 5);
        if (f > 0 && f < 1) {
          c.globalAlpha = 1 - f;
          const x = 200 + (j - 1.5) * 23;
          poly("#fff7d6", x - 39, 441, x + 7, 453, x + 36, 487, x - 9, 462);
          c.globalAlpha = 1;
        }
      }
    }
    return;
  }
  const f = s.phase === "strike" ? 1 - u : Math.max(0, u - 0.65) / 0.35;
  if (s.flank) {
    for (let d of [-1, 1])
      for (let j = 0; j < 6; j++) {
        const q = (t * 0.65 + j / 6) % 1;
        const x =
          200 + d * (133 * Math.sin(q * 2.8) + 21) + (1 - q) * (cx - 200);
        soldier(x, 546 - q * 182, 0.8, s.a[3] && j < 3 ? 5 : 0, j);
      }
  } else
    at(200, 477 - f * 62, 1, () => {
      oval("#31223d61", 0, 12, 58, 16);
      for (let d of [-1, 1]) {
        for (let y of [-37, 4]) {
          oval("#4b2834", d * 32, y, 12, 18);
          oval("#a25c33", d * 34, y - 2, 8, 13);
          oval("#ffcc71", d * 34, y - 2, 4, 5);
        }
        rect("#64382f", d * 28 - 5, -66, 10, 80);
        for (let j = 0; j < 2; j++)
          soldier(d * 47, -20 + 27 * j, 0.85, s.a[2] ? 2 : 0, j);
      }
      for (let y of [-49, -5]) rect("#8a502e", -35, y, 70, 12);
      rect("#532934", -18, -88, 36, 103, 10);
      rect("#ab582b", -15, -84, 30, 94, 8);
      rect("#f3ae5f", -10, -81, 6, 86);
      for (let y of [-70, -30, 0]) rect("#182840", -18, y, 36, 8, 2);
      poly("#354967", -21, -74, 0, -103, 21, -74, 21, -64, -21, -64);
      poly("#d7eff5", -19, -75, 0, -103, 0, -72, -19, -67);
      rect("#dda742", -21, -70, 42, 5);
    });
}

function prairie(s, u) {
  if (!s.battle?.prairie) return;
  const col = s.column;
  if (s.phase === "rally") {
    const rescue = s.battle.route === "rescue",
      twin = s.battle.route === "twin",
      direction = col.side * (rescue || (twin && s.round === 4) ? 1 : -1);
    const x = 200 + direction * 109;
    gate(
      x,
      450,
      "#267f72",
      direction * s.x > 0.34,
      twin
        ? s.round === 2
          ? "맞은편 고지"
          : "협공 신호"
        : rescue
          ? "주민 호위"
          : "빈 길",
      "✓ 이쪽으로",
      137,
    );
    const camp = 200 + col.side * 133;
    if (twin) {
      for (const side of [-1, 1]) {
        const h = 200 + side * 130;
        poly("#a86f44", h - 58, 392, h, 310, h + 58, 392);
        rect("#ffe4ab", h, 304, 3, 48);
        poly(
          col.highground || side === col.side ? "#52ceff" : "#ff7155",
          h + 3,
          304,
          h + 32,
          310,
          h + 3,
          320,
        );
      }
      text(
        s.round === 2 ? "두 언덕 확보" : "깃발을 이어라",
        200,
        283,
        15,
        "#ffe9b5",
        3,
      );
    } else if (rescue) {
      poly("#f3d99b", camp - 37, 368, camp, 320, camp + 37, 368);
      poly("#99654d", camp - 13, 368, camp, 340, camp + 13, 368);
      for (let i = 0; i < 5; i++)
        soldier(camp + (i - 2) * 12, 397 + (i % 2) * 12, 0.65, 4, i);
      text("주민 12", camp, 302, 15, "#ffe9b5", 3);
    } else {
      for (let i = 0; i < 4; i++)
        soldier(
          camp + (i % 2) * 15 - 8,
          355 + Math.floor(i / 2) * 24,
          0.65,
          5,
          i,
        );
      text("추격대 유인", camp, 313, 14, "#ffe9b5", 3);
    }
  }
  if (s.phase === "split") {
    for (const side of [-1, 1]) {
      const x = 200 + side * 109;
      gate(
        x,
        450,
        "#9a493c",
        side * s.x > 0.34,
        side < 0 ? "왼 언덕" : "오른 능선",
        s.battle.meet[side < 0 ? 0 : 1] + 1 + "구간 합류",
        119,
      );
    }
    rect(Math.abs(s.x) <= 0.34 ? "#ffe08b" : "#192d45", 145, 478, 110, 31, 12);
    text(
      "중앙 · 본대 유지",
      200,
      494,
      13,
      Math.abs(s.x) <= 0.34 ? "#332b36" : "#fff",
    );
  }
  if (col?.side && !col.joined) {
    const n = total(col.reserve),
      x = col.side < 0 ? 25 : 375;
    for (let j = 0; j < Math.min(12, n); j++)
      soldier(
        x + ((j % 3) - 1) * 9,
        340 + Math.floor(j / 3) * 14,
        0.45,
        col.reserve[3] && j < 3 ? 5 : 0,
        j,
      );
    text("분견 " + n, col.side < 0 ? 43 : 357, 304, 13, "#b2ffdf", 3);
  }
  if (col?.synced) text("양쪽 협공", 200, 283, 15, "#b2ffdf", 3);
  else if (col?.highground && s.phase !== "rally")
    text("맞은편 고지 확보", 200, 283, 14, "#ffe9b5", 3);
  if (col?.rescued && !col.joined && s.phase !== "rally") {
    text("주민 호위 중", col.side < 0 ? 65 : 335, 283, 13, "#ffe9b5", 3);
  }
  if (col?.lured && s.round === 2)
    text("추격대 이탈", 200, 758, 14, "#b2ffdf", 3);
  if (
    !col?.lured &&
    s.round === 2 &&
    ["gate", "evade", "clash"].includes(s.phase)
  ) {
    for (let j = 0; j < 5; j++) {
      const x = 95 + j * 52,
        y = 735 - (s.phase === "clash" ? u * 45 : 0);
      oval("#713b31", x, y, 15, 8);
      for (const dx of [-9, 9])
        rect("#50302e", x + dx, y, 3, 11 + Math.sin(t * 9 + j) * 3);
      oval("#a46b47", x + 12, y - 9, 5, 9);
      soldier(x, y - 1, 0.5, 3, j);
    }
    text("추격대", 200, 768, 14, "#ffd2a3", 3);
  }
}
export function draw(s, clock, fx, reduce) {
  t = clock;
  c.setTransform(canvas.width / 400, 0, 0, canvas.height / 800, 0, 0);
  c.save();
  if (fx.shake && !reduce)
    c.translate(Math.sin(t * 130) * fx.shake, Math.cos(t * 71) * fx.shake);
  path(s);
  const u = clamp(s.elapsed / s.duration || 0),
    phase = s.phase;
  if (["gate", "evade", "clash"].includes(phase)) enemy(s, u);
  river(s, u);
  prairie(s, u);
  if (
    ["clash", "boss", "strike"].includes(phase) &&
    !(phase === "clash" && s.boarded)
  )
    assaults(s, u);
  if (phase === "evade" || phase === "boss") hazards(s, u);
  if (phase === "gate" || phase === "plan") {
    const plan = phase === "plan",
      y = 428 + 78 * u;
    for (let j = 0; j < 2; j++) {
      const p = plan ? null : s.row[3 + j];
      if (!plan && s.task?.[1] === j) {
        const x = 111 + j * 178;
        rect("#3f2918", x - 47, y - 118, 94, 25, 9);
        text("★ 구조", x, y - 105, 15, "#ffdf80");
      }
      gate(
        111 + j * 178,
        y,
        j ? "#167a78" : "#1c65bf",
        s.x > 0 === !!j,
        plan ? (j ? "측면 돌파" : "공성추") : label(p),
        plan
          ? s.battle
            ? j
              ? "승리 · 망루"
              : "승리 · 예비병"
            : j
              ? "검병 우세"
              : "공병 우세"
          : kind(p),
        plan ? 142 : 128,
      );
    }
  }
  if (phase === "boss" || phase === "strike") {
    rect("#16213e", 64, 199, 272, 26, 12);
    rect("#d64443", 68, 203, Math.max(0, 264 * s.hp), 18, 9);
    text(
      "성문  " + Math.ceil(s.hp * (s.battle?.stage ?? stages[s.stage])[4]),
      200,
      212,
      15,
      "#ffefd2",
      3,
    );
  }
  troop(s);
  for (const v of fx.bits) {
    c.globalAlpha = clamp(v.ttl * 2);
    if (v.r) oval(v.col, v.x, v.y, v.r, v.r);
    else rect(v.col, v.x, v.y, 5, 9);
  }
  c.globalAlpha = 1;
  if (fx.msg && fx.time > 0 && phase !== "home") {
    c.globalAlpha = clamp(fx.time * 4);
    text(fx.msg, 200, 388 - 16 * (1 - fx.time), 24, fx.col, 5);
  }
  c.restore();
}
