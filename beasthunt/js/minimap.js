// Hunt minimap (2026-12-17): a small round map in the hunt HUD showing the whole hunting ground,
// turned so the camera's forward is up. It marks the monster (and which way it faces), the
// hunters, the stone pillars (gone once smashed), the mud pools, the gathering spots (dim while regrowing) and
// the vents (dim while resting). Presentation only: it reads what the sim already holds, so
// co-op, replays and the wire are untouched. Pure rules plus one 2D-canvas painter, no imports.
export const MINIMAP = Object.freeze({ fps: 15, edge: 1.04 });
export const MAP_COL = Object.freeze({ herb: '#7be08a', dew: '#7cc8ff', ore: '#ffb35c', vent: '#ff7b47', pillar: '#c9c2b2', mon: '#ff5a4e', intruder: '#ffb347', me: '#ffffff', ally: '#5fe3d6', edge: '#c9a45c', rock: '#a58a6a', mud: '#7a5c3a', pod: '#ff9a3c', heal: '#ffc35a', swift: '#7ff4ff', vigor: '#9dff6a' });
// World (x, z) to map (u right, v up), radius 1 = the arena edge, forward (sin cy, cos cy) is up.
export function toMap(x, z, cy, R) {
  const s = Math.sin(cy), c = Math.cos(cy), k = 1 / (R || 1);
  const u = (-x * c + z * s) * k, v = (x * s + z * c) * k, d = Math.hypot(u, v);
  return d > MINIMAP.edge ? [u / d * MINIMAP.edge, v / d * MINIMAP.edge] : [u, v];
}
// A heading in the world turned into a map angle (0 = up, clockwise positive).
export const mapYaw = (yaw, cy) => yaw - cy;
// Everything to draw, in draw order (ground marks first, hunters, then the monster on top).
// w: { R, cy, mud:[{x,z}], pillars:[{x,z,up}], gather:[{x,z,k,ready}], vents:[{x,z,ready}],
//      hunters:[{x,z,yaw,me,down}], mon:{x,z,yaw,hidden,dead}, intruder:{x,z,yaw}|null }
export function mapMarks(w) {
  const out = [], P = (o) => toMap(o.x, o.z, w.cy, w.R);
  for (const o of w.mud || []) { const [u, v] = P(o); out.push({ k: 'mud', u, v, r: 4.2 / (w.R || 1) }); }
  for (const o of w.pillars || []) if (o.up) { const [u, v] = P(o); out.push({ k: 'pillar', u, v }); }
  for (const o of w.vents || []) { const [u, v] = P(o); out.push({ k: 'vent', u, v, on: !!o.ready }); }
  for (const o of w.pods || []) { const [u, v] = P(o); out.push({ k: 'pod', u, v, on: !!o.ready }); }
  for (const o of w.swarms || []) { const [u, v] = P(o); out.push({ k: 'sw', c: o.k, u, v, on: true }); }
  if (w.boulder) { const [u, v] = P(w.boulder); out.push({ k: 'rock', u, v, on: !!w.boulder.ready }); }
  for (const o of w.gather || []) { const [u, v] = P(o); out.push({ k: o.k, u, v, on: !!o.ready }); }
  for (const o of w.hunters || []) if (!o.me) { const [u, v] = P(o); out.push({ k: 'ally', u, v, a: mapYaw(o.yaw || 0, w.cy), on: !o.down }); }
  const me = (w.hunters || []).find((o) => o.me);
  if (me) { const [u, v] = P(me); out.push({ k: 'me', u, v, a: mapYaw(me.yaw || 0, w.cy), on: !me.down }); }
  if (w.intruder) { const [u, v] = P(w.intruder); out.push({ k: 'iv', u, v, a: mapYaw(w.intruder.yaw || 0, w.cy), on: true }); }
  if (w.mon && !w.mon.dead) { const [u, v] = P(w.mon); out.push({ k: 'mon', u, v, a: mapYaw(w.mon.yaw || 0, w.cy), on: !w.mon.hidden }); }
  return out;
}
export class MiniMap {
  constructor(canvas) { this.c = canvas; this.g = canvas?.getContext?.('2d') || null; this.acc = 1; this.t = 0; }
  // Draw at most MINIMAP.fps times a second; marks() is only called when a frame is due.
  update(dt, marks) {
    if (!this.g) return; this.t += dt; this.acc += dt; if (this.acc < 1 / MINIMAP.fps) return; this.acc = 0;
    const c = this.c, dpr = Math.min(2, globalThis.devicePixelRatio || 1), css = c.clientWidth || 100, px = Math.round(css * dpr);
    if (c.width !== px) { c.width = c.height = px; }
    this.paint(marks(), px);
  }
  paint(list, px) {
    const g = this.g, h = px / 2, r = h * .9, at = (m) => [h + m.u * r, h - m.v * r], pulse = .65 + .35 * Math.sin(this.t * 5);
    g.clearRect(0, 0, px, px);
    g.beginPath(); g.arc(h, h, r, 0, Math.PI * 2); g.fillStyle = 'rgba(14,18,26,.62)'; g.fill();
    g.lineWidth = Math.max(1, px * .02); g.strokeStyle = MAP_COL.edge; g.globalAlpha = .75; g.stroke(); g.globalAlpha = 1;
    // Faint view cone: the camera looks up the map.
    g.beginPath(); g.moveTo(h, h); g.arc(h, h, r, -Math.PI / 2 - .45, -Math.PI / 2 + .45); g.closePath(); g.fillStyle = 'rgba(255,255,255,.05)'; g.fill();
    const tri = (x, y, a, s, fill) => { g.save(); g.translate(x, y); g.rotate(a); g.beginPath(); g.moveTo(0, -s); g.lineTo(s * .72, s * .7); g.lineTo(0, s * .32); g.lineTo(-s * .72, s * .7); g.closePath(); g.fillStyle = fill; g.fill(); g.restore(); };
    for (const m of list) {
      const [x, y] = at(m);
      if (m.k === 'mud') { g.beginPath(); g.arc(x, y, Math.max(px * .04, m.r * r), 0, Math.PI * 2); g.fillStyle = MAP_COL.mud; g.globalAlpha = .7; g.fill(); g.globalAlpha = 1; }
      else if (m.k === 'pod') { const s = px * .028; g.globalAlpha = m.on ? 1 : .35; g.beginPath(); g.arc(x, y, s, 0, Math.PI * 2); g.fillStyle = MAP_COL.pod; g.fill(); g.lineWidth = Math.max(1, px * .012); g.strokeStyle = '#4a2a10'; g.stroke(); g.globalAlpha = 1; }
      else if (m.k === 'sw') { const s = px * .018; g.beginPath(); g.arc(x, y, s * (.8 + .4 * pulse), 0, Math.PI * 2); g.fillStyle = MAP_COL[m.c] || '#fff'; g.fill(); }
      else if (m.k === 'pillar') { const s = px * .035; g.fillStyle = MAP_COL.pillar; g.fillRect(x - s, y - s, s * 2, s * 2); }
      else if (m.k === 'vent') { const s = px * .03; g.globalAlpha = m.on ? 1 : .35; g.beginPath(); g.moveTo(x, y - s * 1.2); g.lineTo(x + s, y + s * .8); g.lineTo(x - s, y + s * .8); g.closePath(); g.fillStyle = MAP_COL.vent; g.fill(); g.globalAlpha = 1; }
      else if (m.k === 'rock') { const s = px * .042; g.globalAlpha = m.on ? 1 : .55; g.beginPath(); g.arc(x, y, s, 0, Math.PI * 2); g.fillStyle = MAP_COL.rock; g.fill(); g.lineWidth = Math.max(1, px * .012); g.strokeStyle = '#2a2420'; g.stroke(); g.globalAlpha = 1; }
      else if (m.k === 'herb' || m.k === 'dew' || m.k === 'ore') { const s = px * .035; g.beginPath(); g.arc(x, y, m.on ? s * (.9 + .2 * pulse) : s * .8, 0, Math.PI * 2); if (m.on) { g.fillStyle = MAP_COL[m.k]; g.fill(); } else { g.lineWidth = Math.max(1, px * .012); g.strokeStyle = MAP_COL[m.k]; g.globalAlpha = .5; g.stroke(); g.globalAlpha = 1; } }
      else if (m.k === 'ally') { g.globalAlpha = m.on ? 1 : .4; tri(x, y, m.a, px * .045, MAP_COL.ally); g.globalAlpha = 1; }
      else if (m.k === 'me') { g.globalAlpha = m.on ? 1 : .4; tri(x, y, m.a, px * .055, MAP_COL.me); g.globalAlpha = 1; }
      else if (m.k === 'iv') { const s = px * .075; g.beginPath(); g.arc(x, y, s * (.9 + .35 * pulse), 0, Math.PI * 2); g.fillStyle = 'rgba(255,179,71,.28)'; g.fill(); tri(x, y, m.a, s, MAP_COL.intruder); }
      else if (m.k === 'mon') {
        const s = px * .085;
        if (!m.on) { g.setLineDash([px * .02, px * .02]); g.lineWidth = Math.max(1, px * .015); g.strokeStyle = MAP_COL.mon; g.beginPath(); g.arc(x, y, s * .8, 0, Math.PI * 2); g.stroke(); g.setLineDash([]); continue; }
        g.beginPath(); g.arc(x, y, s * 1.05, 0, Math.PI * 2); g.fillStyle = 'rgba(255,90,78,.22)'; g.fill();
        tri(x, y, m.a, s, MAP_COL.mon);
      }
    }
  }
}
