import * as THREE from 'three';
// Code-built props for the hammer and lance hunters (2026-12-13). Faceted
// geometry in the same fieldcraft style as the other weapons; no external assets.
// Frames: grip at the origin, handle toward +Y, business end toward -Y (the
// hand-socket convention of every other melee weapon). Hammer faces strike
// along +/-X (the swing direction, like a sword's edge).
const M = (color, o = {}) => new THREE.MeshStandardMaterial({ color, flatShading: true, roughness: .55, metalness: .35, ...o });
const mesh = (g, m, x = 0, y = 0, z = 0) => { const a = new THREE.Mesh(g, m); a.position.set(x, y, z); a.castShadow = true; return a; };
const cyl = (r0, r1, y0, y1, mat, n = 8) => mesh(new THREE.CylinderGeometry(r1, r0, Math.abs(y1 - y0), n), mat, 0, (y0 + y1) / 2, 0);
const ring = (r, tube, y, mat, n = 10) => { const t = mesh(new THREE.TorusGeometry(r, tube, 4, n), mat, 0, y, 0); t.rotation.x = Math.PI / 2; return t; };
const darker = (hex, k) => new THREE.Color(hex).multiplyScalar(k).getHex();

// Lathe-like loft around the local X axis: rings of [x, radius]. Octagonal.
// Winding faces outward (2026-12-27: it was inside out, so the head showed its far inner walls).
function xLoft(rings, n = 8, rot = Math.PI / 8) {
  const p = [], ix = [];
  for (const [x, r] of rings) for (let j = 0; j < n; j++) { const a = rot + j / n * Math.PI * 2; p.push(x, Math.cos(a) * r, Math.sin(a) * r); }
  for (let i = 0; i < rings.length - 1; i++) for (let j = 0; j < n; j++) { const a = i * n + j, b = i * n + (j + 1) % n, c = a + n, d = b + n; ix.push(a, b, c, b, d, c); }
  // Flat end caps (the striking faces).
  for (const [i, flip] of [[0, true], [rings.length - 1, false]]) { const c = p.length / 3; p.push(rings[i][0], 0, 0); for (let j = 0; j < n; j++) { const a = i * n + j, b = i * n + (j + 1) % n; flip ? ix.push(c, b, a) : ix.push(c, a, b); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setIndex(ix); g.computeVertexNormals(); return g;
}

// Hammer: banded steel haft, octagonal drum head with flared striking faces,
// a crown spike past the head, side flanges and a glowing rune band.
export function buildHammer(steelHex = 0xc3c7cf, trimHex = 0xc6a77b) {
  const g = new THREE.Group(); g.name = 'hunter-hammer';
  const grip = M(0x2b1d15, { roughness: .9, metalness: 0 }), trim = M(trimHex, { metalness: .6, roughness: .35 });
  const haft = M(darker(steelHex, .42), { metalness: .55, roughness: .45 }), steel = M(steelHex, { metalness: .7, roughness: .3 });
  const head = M(darker(steelHex, .62), { metalness: .65, roughness: .38 });
  // Pommel spike and grip wraps.
  const pommel = mesh(new THREE.OctahedronGeometry(.07, 0), trim, 0, .22, 0); pommel.scale.set(.85, 1.5, .85); g.add(pommel);
  g.add(cyl(.044, .046, .16, -.38, grip, 7));
  for (const y of [.12, -.02, -.16, -.30]) g.add(ring(.05, .012, y, trim, 8));
  // Haft with three bands and a collar above the head.
  g.add(cyl(.04, .052, -.38, -1.78, haft, 8));
  for (const y of [-.72, -1.08, -1.44]) g.add(cyl(.062, .062, y - .03, y + .03, trim, 8));
  g.add(cyl(.075, .06, -1.62, -1.74, trim, 8));
  // Langets: steel straps running down the haft into the head.
  for (const s of [-1, 1]) { const l = mesh(new THREE.BoxGeometry(.03, .5, .02), steel, 0, -1.6, s * .055); g.add(l); }
  // Head (model pass 2026-12-27): a squared maul block instead of the round drum, flared
  // square rims, a spike on every rim corner and trim frames, so the outline reads at range.
  const H = new THREE.Group(); H.position.y = -2.0; g.add(H);
  const body = mesh(xLoft([[-.52, .37], [-.47, .41], [-.42, .36], [0, .33], [.42, .36], [.47, .41], [.52, .37]], 4, Math.PI / 4), head);
  body.scale.z = .82; body.name = 'hammer-head'; H.add(body);
  // Striking plates (bright steel; they glow with the charge).
  for (const s of [-1, 1]) { const pg = new THREE.CylinderGeometry(.22, .27, .06, 4); pg.rotateY(Math.PI / 4); const f = mesh(pg, steel.clone(), s * .54, 0, 0); f.rotation.z = Math.PI / 2; f.scale.x = .82; f.name = 'hunter-blade'; H.add(f); }
  // Trim frames just inside each rim, and a spike out of every rim corner.
  const frame = (x, r, tube, mat) => { const tg = new THREE.TorusGeometry(r, tube, 4, 4); tg.rotateZ(Math.PI / 4); const t = mesh(tg, mat, x, 0, 0); t.rotation.y = Math.PI / 2; t.scale.x = .82; return t; };
  for (const s of [-1, 1]) {
    H.add(frame(s * .41, .365, .02, trim));
    for (const [y, z] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) {
      const d = new THREE.Vector3(s * .55, y, z * .82).normalize(), sp = mesh(new THREE.ConeGeometry(.05, .17, 4), trim, s * .45 + d.x * .07, y * .27 + d.y * .07, z * .22 + d.z * .07);
      sp.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d); H.add(sp);
    }
  }
  // Rune band around the waist (tier colour; glows while charging).
  const rune = frame(0, .333, .02, M(steelHex, { emissive: steelHex, emissiveIntensity: .25, metalness: .2, roughness: .3 }));
  rune.name = 'hunter-edge'; H.add(rune);
  // Crown spike past the head along the haft.
  const crown = mesh(new THREE.ConeGeometry(.12, .34, 4), trim, 0, -.43, 0); crown.rotation.x = Math.PI; H.add(crown);
  g.userData.weaponColor = steelHex; g.userData.head = H; g.userData.reach = 2.0;
  return g;
}

// Lance: butt cap, wrapped grip, funnel vamplate guarding the hand, then a long
// fluted octagonal cone to a hardened point, with rune rings along it.
export function buildLance(steelHex = 0xc3c7cf, trimHex = 0xc6a77b) {
  const g = new THREE.Group(); g.name = 'hunter-lance';
  const grip = M(0x2b1d15, { roughness: .9, metalness: 0 }), trim = M(trimHex, { metalness: .6, roughness: .35 });
  const body = M(darker(steelHex, .7), { metalness: .65, roughness: .35 }), steel = M(steelHex, { metalness: .75, roughness: .25 });
  const cap = mesh(new THREE.ConeGeometry(.07, .16, 6), trim, 0, .62, 0); g.add(cap);
  g.add(cyl(.05, .05, .54, .24, body, 8));
  g.add(cyl(.043, .043, .24, -.16, grip, 7));
  for (const y of [.2, .04, -.12]) g.add(ring(.048, .011, y, trim, 8));
  // Vamplate: a funnel opening toward the hand.
  const vamp = mesh(new THREE.CylinderGeometry(.22, .06, .34, 12, 1, true), trim, 0, -.34, 0); vamp.material = trim.clone(); vamp.material.side = THREE.DoubleSide; g.add(vamp);
  g.add(ring(.22, .018, -.17, steel, 12));
  // Fluted cone (octagonal) to the point.
  // The steel shaft stops where the muzzle leaves take over the point.
  const shaft = mesh(new THREE.CylinderGeometry(.1, .046, 1.55, 8), body, 0, -.51 - .775, 0); shaft.name = 'hunter-blade'; g.add(shaft);
  for (let i = 0; i < 4; i++) { // raised fluting strips
    const a = i / 4 * Math.PI * 2 + Math.PI / 8, s = mesh(new THREE.BoxGeometry(.018, 1.4, .018), steel, Math.cos(a) * .07, -1.3, Math.sin(a) * .07);
    s.rotation.z = Math.cos(a) * .036; s.rotation.x = -Math.sin(a) * .036; g.add(s);
  }
  const rune = M(steelHex, { emissive: steelHex, emissiveIntensity: .25, metalness: .2, roughness: .3 });
  for (const [y, r] of [[-.62, .095], [-1.15, .075], [-1.68, .055]]) { const t = ring(r, .014, y, rune, 8); t.name = 'hunter-edge'; t.material = rune.clone(); g.add(t); }
  const tip = mesh(new THREE.ConeGeometry(.03, .34, 6), steel, 0, -2.86, 0); tip.rotation.x = Math.PI; tip.name = 'hunter-lance-tip'; g.add(tip);
  // Cannon muzzle (2026-12-21): four armour leaves sheathe the front of the
  // point. A shell shot swings them open on hinges and lights the bore.
  // userData.muzzle.set(open 0..1, flash 0..1) drives it (lance-motion.js).
  const leaf = M(darker(steelHex, .8), { metalness: .7, roughness: .3, side: THREE.DoubleSide }), hinges = [];
  const bore = mesh(new THREE.CylinderGeometry(.05, .05, .05, 10), M(0xff7a2a, { emissive: 0xff5a10, emissiveIntensity: 0, roughness: .4, metalness: 0 }), 0, -2.1, 0); bore.name = 'hunter-lance-bore'; g.add(bore);
  const flare = new THREE.Mesh(new THREE.ConeGeometry(.24, .9, 10, 1, true), new THREE.MeshBasicMaterial({ color: 0xffb25a, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide }));
  flare.position.y = -2.62; flare.visible = false; flare.name = 'hunter-lance-flare'; g.add(flare);
  for (let i = 0; i < 4; i++) {
    const turn = new THREE.Group(); turn.position.y = -2.06; turn.rotation.y = i * Math.PI / 2 + Math.PI / 4; g.add(turn);
    const hinge = new THREE.Group(); hinge.position.x = .085; turn.add(hinge);
    const shell = mesh(new THREE.CylinderGeometry(.085, .03, .74, 5, 1, false, Math.PI / 4, Math.PI / 2), leaf, -.085, -.37, 0); shell.name = 'hunter-lance-leaf'; hinge.add(shell);
    hinges.push(hinge);
  }
  // A collar where the barrel housing meets the shaft.
  g.add(ring(.088, .016, -2.06, trim, 10));
  g.userData.muzzle = { hinges, tip, bore, flare, set(open = 0, flash = 0) {
    for (const h of hinges) h.rotation.z = open * .62;
    tip.scale.setScalar(1 - .9 * open); tip.position.y = -2.86 + .7 * open;
    bore.material.emissiveIntensity = open * .9 + flash * 5; bore.scale.set(1 + flash * .8, 1, 1 + flash * .8);
    flare.visible = flash > .02; flare.material.opacity = flash * .85; flare.scale.set(.6 + flash * .6, .5 + flash * 1.1, .6 + flash * .6);
  } };
  g.userData.weaponColor = steelHex; g.userData.reach = 3.03;
  return g;
}

// Tower shield: a curved kite-tower face with a trim rim, a central boss and a
// tier-coloured crest. Frame: origin at the hand grip, face normal +Z, up +Y.
export function buildShield(steelHex = 0xc3c7cf, trimHex = 0xc6a77b, armorHex = 0x8b7355) {
  const g = new THREE.Group(); g.name = 'hunter-shield';
  const face = M(darker(armorHex, .8), { metalness: .45, roughness: .5 }), trim = M(trimHex, { metalness: .65, roughness: .3 });
  const shape = (w, h, bulge, depth) => {
    const geo = new THREE.BoxGeometry(w, h, depth, 8, 6, 1), pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      let x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
      if (y < -h * .22) x *= 1 - ((-h * .22 - y) / (h * .28)) * .62; // tapering lower point
      if (y > h * .42) x *= 1 - ((y - h * .42) / (h * .08)) * .12;  // softened top corners
      z += bulge * (1 - Math.pow(x / (w / 2), 2));                    // convex face
      pos.setXYZ(i, x, y, z);
    }
    geo.computeVertexNormals(); return geo;
  };
  const S = new THREE.Group(); S.position.set(0, -.06, .09); g.add(S);
  S.add(mesh(shape(.74, 1.16, .1, .07), trim, 0, 0, -.015));
  S.add(mesh(shape(.66, 1.06, .1, .07), face, 0, 0, .01));
  const boss = mesh(new THREE.SphereGeometry(.1, 8, 5, 0, Math.PI * 2, 0, Math.PI / 2), trim, 0, .02, .14); boss.rotation.x = Math.PI / 2; S.add(boss);
  // Cross bands and the crest.
  S.add(mesh(new THREE.BoxGeometry(.06, .96, .03), trim, 0, -.02, .135));
  S.add(mesh(new THREE.BoxGeometry(.6, .06, .03), trim, 0, .22, .125));
  const crest = mesh(new THREE.OctahedronGeometry(.11, 0), M(steelHex, { emissive: steelHex, emissiveIntensity: .3, metalness: .3, roughness: .3 }), 0, .26, .16);
  crest.scale.set(1, 1.3, .35); crest.name = 'hunter-edge'; S.add(crest);
  // Back (model pass 2026-12-27; the side the camera sees): a dark wooden board inset
  // inside the metal rim, iron battens bent to the curve, leather arm straps with
  // buckles, and rivets round the rim, instead of one flat slab of rim colour.
  const leather = M(0x2b1d15, { roughness: .9, metalness: 0 }), iron = M(0x9aa3ad, { metalness: .7, roughness: .35 });
  const curve = .7305; // the face's bulge, z = .1 * (1 - (2x / .74)^2), as a per-x^2 term
  const bent = (w, h, d, x, y, z, mat) => { const geo = new THREE.BoxGeometry(w, h, d, 8, 1, 1), pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) { const gx = pos.getX(i) + x; pos.setZ(i, pos.getZ(i) - curve * gx * gx); }
    geo.computeVertexNormals(); return mesh(geo, mat, x, y, z); };
  S.add(mesh(shape(.64, 1.04, .1 * (.64 / .74) ** 2, .02), M(darker(armorHex, .36), { metalness: .05, roughness: .85 }), 0, 0, -.0368));
  S.add(mesh(new THREE.BoxGeometry(.05, .9, .022), iron, 0, -.03, .015));
  for (const [y, w] of [[.3, .52], [-.16, .5]]) S.add(bent(w, .05, .022, 0, y, .015, iron));
  for (const y of [.17, -.05]) {
    S.add(bent(.3, .05, .02, 0, y, -.002, leather));
    S.add(mesh(new THREE.BoxGeometry(.05, .065, .018), trim, -.1, y, -.019));
  }
  for (const [x, y] of [[0, .555], [-.2, .545], [.2, .545], [-.34, .38], [.34, .38], [-.345, .14], [.345, .14], [-.345, -.1], [.345, -.1], [-.31, -.3], [.31, -.3], [-.2, -.45], [.2, -.45], [0, -.56]]) {
    S.add(mesh(new THREE.OctahedronGeometry(.022, 0), trim, x, y, .05 - curve * x * x - .012));
  }
  // Grip bar on the back.
  S.add(mesh(new THREE.BoxGeometry(.05, .26, .05), leather, 0, .06, -.07));
  g.userData.face = S;
  return g;
}

// Emissive charge glow over every 'hunter-blade'/'hunter-edge' material.
export function chargeGlow(mats, level, color, clock = 0, pulse = 0) {
  for (const m of mats) { if (level < 0) { m.emissive.setHex(m.userData.baseE ?? 0); m.emissiveIntensity = m.userData.baseI ?? 0; continue; } m.emissive.setHex(color); m.emissiveIntensity = .3 + level * .6 + (level >= 2 ? Math.sin(clock * 24) * .08 : 0) + pulse * .4; }
}
export function glowMats(root) { const out = []; root.traverse(o => { if (o.isMesh && ['hunter-blade', 'hunter-edge'].includes(o.name)) { const m = o.material; m.userData.baseE ??= m.emissive.getHex(); m.userData.baseI ??= m.emissiveIntensity; out.push(m); } }); return out; }
