// Hunt trophies (2026-12-16): head pieces the hunter makes at the forge from a beaten
// monster's parts and wears on each hunter, including the lance helmet.
// Each one costs that monster's materials once; after that it can be worn or taken off
// freely. View only: no sim data. Co-op partners see each other's trophy through the lobby
// profile, the same way as the scarf colour.
import * as THREE from 'three';

export const TROPHIES = Object.freeze([
  { id: 'tusks', mon: 'bramble', q: 'q9', shards: 200, mats: { b_horn: 1, b_fang: 3 } },
  { id: 'antlers', mon: 'stag', q: 'q23', shards: 300, mats: { j_horn: 2, j_hide: 2 } },
  { id: 'plume', mon: 'gale', q: 'q14', shards: 600, mats: { g_blade: 1, g_hide: 2 } },
  { id: 'crown', mon: 'reaper', q: 'q12', shards: 1200, mats: { c_horn: 2, c_blade: 1 } },
  { id: 'stinger', mon: 'scorp', q: 'q27', shards: 2400, mats: { s_tail: 1, s_hide: 2 } },
  { id: 'magmahorn', mon: 'scarab', q: 'q40', shards: 3200, mats: { cs_horn: 2, cs_blade: 2, cs_tail: 2 } },
  { id: 'fluxhelm', mon: 'rhino', q: 'q71', shards: 3200, mats: { lr_horn: 2, lr_blade: 2, lr_tail: 2 } },
  { id: 'polarbrush', mon: 'glider', q: 'q70', shards: 3200, mats: { ag_horn: 2, ag_blade: 2, ag_tail: 2 } },
  { id: 'pondlotus', mon: 'basin', q: 'q69', shards: 3200, mats: { bh_horn: 2, bh_blade: 2, bh_tail: 2 } },
  { id: 'ashdiadem', mon: 'frill', q: 'q68', shards: 3200, mats: { af_horn: 2, af_blade: 2, af_tail: 2 } },
  { id: 'lurepin', mon: 'eel', q: 'q67', shards: 3200, mats: { ge_horn: 2, ge_blade: 2, ge_tail: 2 } },
  { id: 'skyhorn', mon: 'yak', q: 'q66', shards: 3200, mats: { yk_horn: 2, yk_blade: 2, yk_tail: 2 } },
  { id: 'reedpin', mon: 'darter', q: 'q65', shards: 3200, mats: { rd_horn: 2, rd_blade: 2, rd_tail: 2 } },
  { id: 'rimeveil', mon: 'looper', q: 'q64', shards: 3200, mats: { fl_horn: 2, fl_blade: 2, fl_tail: 2 } },
  { id: 'afterglow', mon: 'pelican', q: 'q63', shards: 3200, mats: { kp_horn: 2, kp_blade: 2, kp_tail: 2 } },
  { id: 'giltfork', mon: 'lacquer', q: 'q62', shards: 3200, mats: { ls_horn: 2, ls_blade: 2, ls_tail: 2 } },
  { id: 'tidalrose', mon: 'dancer', q: 'q61', shards: 3200, mats: { cd_horn: 2, cd_blade: 2, cd_tail: 2 } },
  { id: 'saltdial', mon: 'camel', q: 'q60', shards: 3200, mats: { hc_horn: 2, hc_blade: 2, hc_tail: 2 } },
  { id: 'budcirclet', mon: 'chameleon', q: 'q59', shards: 3200, mats: { pc_horn: 2, pc_blade: 2, pc_tail: 2 } },
  { id: 'inkbrush', mon: 'sepia', q: 'q58', shards: 3200, mats: { is_horn: 2, is_blade: 2, is_tail: 2 } },
  { id: 'windcomb', mon: 'quill', q: 'q57', shards: 3200, mats: { gq_horn: 2, gq_blade: 2, gq_tail: 2 } },
  { id: 'fronds', mon: 'newt', q: 'q56', shards: 3200, mats: { bn_horn: 2, bn_blade: 2, bn_tail: 2 } },
  { id: 'maple', mon: 'weevil', q: 'q55', shards: 3200, mats: { lw_horn: 2, lw_blade: 2, lw_tail: 2 } },
  { id: 'prawn', mon: 'shrimp', q: 'q54', shards: 3200, mats: { ps_horn: 2, ps_blade: 2, ps_tail: 2 } },
  { id: 'austral', mon: 'penguin', q: 'q53', shards: 3200, mats: { rp_horn: 2, rp_blade: 2, rp_tail: 2 } },
  { id: 'sunears', mon: 'fennec', q: 'q52', shards: 3200, mats: { mf_horn: 2, mf_blade: 2, mf_tail: 2 } },
  { id: 'lyre', mon: 'loom', q: 'q51', shards: 3200, mats: { hs_horn: 2, hs_blade: 2, hs_tail: 2 } },
  { id: 'crownfire', mon: 'slag', q: 'q50', shards: 3200, mats: { sl_horn: 2, sl_blade: 2, sl_tail: 2 } },
  { id: 'sundog', mon: 'veil', q: 'q49', shards: 3200, mats: { pv_horn: 2, pv_blade: 2, pv_tail: 2 } },
  { id: 'lodestar', mon: 'mole', q: 'q48', shards: 3200, mats: { st_horn: 2, st_blade: 2, st_tail: 2 } },
  { id: 'tidefin', mon: 'goby', q: 'q47', shards: 3200, mats: { sg_horn: 2, sg_blade: 2, sg_tail: 2 } },
  { id: 'copal', mon: 'eater', q: 'q46', shards: 3200, mats: { ae_horn: 2, ae_blade: 2, ae_tail: 2 } },
  { id: 'snowtuft', mon: 'owl', q: 'q45', shards: 3200, mats: { do_horn: 2, do_blade: 2, do_tail: 2 } },
  { id: 'suneye', mon: 'cobra', q: 'q44', shards: 3200, mats: { sun_horn: 2, sun_blade: 2, sun_tail: 2 } },
  { id: 'smokeglass', mon: 'shark', q: 'q43', shards: 3200, mats: { kh_horn: 2, kh_blade: 2, kh_tail: 2 } },
  { id: 'bracket', mon: 'mandrill', q: 'q42', shards: 3200, mats: { sm_horn: 2, sm_blade: 2, sm_tail: 2 } },
  { id: 'stormfin', mon: 'caiman', q: 'q41', shards: 3200, mats: { vc_horn: 2, vc_blade: 2, vc_tail: 2 } },
  { id: 'frostcomb', mon: 'sickle', q: 'q39', shards: 3200, mats: { sd_horn: 2, sd_blade: 2, sd_tail: 2 } },
  { id: 'echowing', mon: 'chord', q: 'q38', shards: 3200, mats: { cb_horn: 2, cb_blade: 2, cb_tail: 2 } },
  { id: 'reefcrown', mon: 'walrus', q: 'q37', shards: 3200, mats: { rw_horn: 2, rw_blade: 2, rw_tail: 2 } },
  { id: 'dawnseed', mon: 'lotus', q: 'q36', shards: 3200, mats: { ml_horn: 2, ml_blade: 2, ml_tail: 2 } },
  { id: 'windcrest', mon: 'ram', q: 'q35', shards: 3200, mats: { grm_horn: 2, grm_blade: 2, grm_tail: 2 } },
  { id: 'whorl', mon: 'opal', q: 'q34', shards: 3200, mats: { on_horn: 2, on_blade: 2, on_tail: 2 } },
  { id: 'ocelli', mon: 'jade', q: 'q33', shards: 3200, mats: { jp_horn: 2, jp_blade: 2, jp_tail: 2 } },
  { id: 'kiln', mon: 'forge', q: 'q32', shards: 3200, mats: { fb_horn: 2, fb_blade: 2, fb_tail: 2 } },
  { id: 'earfrost', mon: 'rime', q: 'q31', shards: 3200, mats: { rl_horn: 1, rl_blade: 2, rl_tail: 2 } },
  { id: 'lotus', mon: 'orchid', q: 'q30', shards: 3200, mats: { n_horn: 1, n_blade: 2, n_tail: 1 } },
  { id: 'charmbell', mon: 'bell', q: 'q29', shards: 3200, mats: { q_horn: 2, q_tail: 1, q_hide: 2 } },
  { id: 'halo', mon: 'ray', q: 'q28', shards: 3200, mats: { i_blade: 1, i_horn: 2, i_hide: 2 } },
]);
export const NO_TROPHY = '';
export const trophyById = (id) => TROPHIES.find((x) => x.id === id) || null;
// The pieces a save owns, and the one it wears ('' for none, or one it no longer owns).
export const ownedTrophies = (save) => (Array.isArray(save?.tro?.own) ? save.tro.own : []).filter((id) => trophyById(id));
export function wornTrophy(save) {
  const id = save?.tro?.on;
  return id && trophyById(id) && (save.tro.own || []).includes(id) ? id : NO_TROPHY;
}
// A remote profile only sends the id it wears.
export const profileTrophy = (s) => (typeof s?.tro?.on === 'string' && trophyById(s.tro.on) ? s.tro.on : NO_TROPHY);
export const trophyOpen = (tr, clears) => !!clears?.[tr.q];
export function canMakeTrophy(save, tr) {
  return !!tr && !ownedTrophies(save).includes(tr.id) && trophyOpen(tr, save.clears) && (save.shards | 0) >= tr.shards
    && Object.entries(tr.mats).every(([k, n]) => (save.mats?.[k] || 0) >= n);
}
// Pays and wears it. Returns false (and changes nothing) when it can't be made.
export function makeTrophy(save, id) {
  const tr = trophyById(id); if (!canMakeTrophy(save, tr)) return false;
  save.shards -= tr.shards; for (const [k, n] of Object.entries(tr.mats)) save.mats[k] -= n;
  save.tro = { own: [...ownedTrophies(save), tr.id], on: tr.id };
  return true;
}
export function wearTrophy(save, id) {
  if (id !== NO_TROPHY && !ownedTrophies(save).includes(id)) return false;
  save.tro = { own: ownedTrophies(save), on: id }; return true;
}

// ---------- view ----------
// Head ring per skin, in the hunter model's units: [height above the head bone, radius x, radius z, forward].
// Fit to the hair / hood / helmet cross-section above the brow, not the neck pivot.
const FIT = { maria: [.132,.089,.109,0], erika: [.139,.094,.127,.018],
  arissa: [.143,.09,.12,.026], paladin: [.137,.086,.112,.021] };
const bonesOf = (model) => { const b = {}; model.traverse((o) => { if (o.isBone) b[o.name.replace('mixamorig:', '').replace('mixamorig', '')] = o; }); return b; };
function headFrame(model, bone) {
  const g = new THREE.Group(); g.name = 'hunter-trophy';
  const mq = model.getWorldQuaternion(new THREE.Quaternion()), bq = bone.getWorldQuaternion(new THREE.Quaternion());
  g.quaternion.copy(bq.invert().multiply(mq));
  g.scale.setScalar(model.getWorldScale(new THREE.Vector3()).x / bone.getWorldScale(new THREE.Vector3()).x);
  bone.add(g); return g;
}
const mat = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: .6, metalness: .1, flatShading: true, ...o });
// A tapered rod from a to b (model units).
function rod(g, a, b, r0, r1, m, sides = 5) {
  const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), d = B.clone().sub(A), len = d.length();
  const mesh = new THREE.Mesh(new THREE.CylinderGeometry(r1, r0, len, sides), m);
  mesh.position.copy(A).addScaledVector(d, .5); mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize());
  mesh.castShadow = true; mesh.name = 'trophy-piece'; g.add(mesh); return mesh;
}
function dot(g, p, r, m) { const s = new THREE.Mesh(new THREE.IcosahedronGeometry(r, 0), m); s.position.set(...p); s.name = 'trophy-piece'; g.add(s); return s; }

const BUILD = {
  magmahorn(g,[h,rx,rz,dz]) {
    const gold=mat(0xffb347), coal=mat(0x1c1418,{metalness:.35,roughness:.3}), lava=mat(0xff7a1a,{emissive:0xc23a06});
    for(const side of [-1,1]){
      const at=(x,y,z)=>[side*rx*x,h+y,dz+rz*z];
      rod(g,at(0,.012,1),at(.92,.016,.2),.02,.02,gold);
      rod(g,at(.48,.03,.86),at(.66,.17,.98),.035,.004,coal);
    }
    const at=(y,z)=>[0,h+y,dz+rz*z];
    rod(g,at(.02,1.02),at(.16,1.2),.07,.05,coal);
    rod(g,at(.16,1.2),at(.36,1.26),.05,.003,coal);
    dot(g,at(.05,1.06),.042,lava);
  },
  fluxhelm(g,[h,rx,rz,dz]) {
    const ore=mat(0x28384c),gold=mat(0xffaf46),flux=mat(0x79faff);
    const p=[0,h+.083,dz+rz*.86];
    for(const s of [-1,1]){
      const side=[s*rx,h+.036,dz];
      rod(g,side,p,.057,.076,ore);
      rod(g,side,[0,h+.037,dz-rz],.045,.04,ore);
      for(let j=0;j<2;j++)rod(g,side,[s*rx*(1.68-j*.2),h+.274-j*.08,dz-.23*j],.058,.008,flux);
    }
    const base=[0,h+.25,p[2]+.049];
    rod(g,p,base,.11,.062,ore);
    rod(g,base,[0,h+.426,p[2]+.172],.063,.004,gold);
  },
  polarbrush(g,[h,rx,rz,dz]) {
    const ice=mat(0x9affed), night=mat(0x31315a), peach=mat(0xff986a);
    const p=[0,h+.083,dz+rz*.87];
    for(const s of [-1,1]){
      const ear=[s*rx,h+.053,dz];
      rod(g,ear,p,.059,.042,night);
      rod(g,ear,[0,h+.036,dz-rz],.045,.041,night);
      const root=[s*rx*1.23,h+.204,dz-.023];
      rod(g,ear,root,.082,.104,night);
      rod(g,root,[s*rx*1.62,h+.481,dz-.221],.098,.004,ice);
      rod(g,root,[s*rx*1.91,h+.336,dz-.183],.07,.004,peach);
    }
    rod(g,p,[0,h+.21,p[2]+.033],.069,.006,ice);
  },
  pondlotus(g,[h,rx,rz,dz]) {
    const bud=mat(0xff87b2), jade=mat(0x34997b), gold=mat(0xffce65);
    const p=[0,h+.124,dz+rz*.85];
    for(const s of [-1,1]){
      const ear=[s*rx,h+.045,dz];
      rod(g,ear,p,.054,.065,jade);
      rod(g,ear,[0,h+.055,dz-rz],.05,.047,gold);
      rod(g,ear,[s*rx*1.34,h+.286,dz-.114],.079,.005,jade);
    }
    for(let i=-2;i<=2;i++){
      const a=i*.674;
      const petal=k=>[k*.246*Math.sin(a),p[1]+k*.213*Math.cos(a),p[2]+k*.07];
      rod(g,p,petal(.58),.023,.069,bud);
      rod(g,petal(.58),petal(1),.069,.005,bud);
    }
    rod(g,p,[0,p[1]+.06,p[2]+.093],.082,.036,gold);
  },
  ashdiadem(g,[h,rx,rz,dz]) {
    const gold=mat(0xffb444), rock=mat(0x433750), ember=mat(0xf45625);
    const point=(x,y,z)=>[rx*x,h+y,dz+rz*z];
    for(const s of [-1,1]){
      const p=point(1.01*s,.042,0);
      rod(g,p,point(0,.057,1.12),.057,.041,gold);
      rod(g,p,point(0,.057,-1.08),.061,.051,rock);
      for(let i=0;i<5;i++){
        const a=i*.41-.32, r=.304+.057*Math.sin(i*.75);
        const tip=k=>[p[0]+s*r*k*Math.cos(a),p[1]+r*k*Math.sin(a),p[2]-k*.136];
        rod(g,p,tip(.67),.033,.071,ember);
        rod(g,tip(.67),tip(1),.071,.003,rock);
      }
    }
    rod(g,point(0,.055,1.1),point(0,.294,.72),.073,.004,gold);
  },
  lurepin(g,[h,rx,rz,dz]) {
    const gold=mat(0xffab44), teal=mat(0x13527b), light=mat(0x82fffa);
    const point=(x,y,z)=>[rx*x,h+y,dz+rz*z];
    for(const s of [-1,1]){
      const p=point(1.05*s,.065,0);
      rod(g,p,point(0,.057,1.21),.064,.041,gold);
      rod(g,p,point(0,.057,-1.12),.064,.047,teal);
      for(let i=0;i<3;i++)rod(g,p,point(s*(1.18+i*.21),.269-.056*i,-.74+i*.38),.062,.004,teal);
    }
    const a=point(0,.365,.4),b=point(0,.431,1.06),c=point(0,.36,1.48);
    rod(g,point(0,.044,.08),a,.061,.032,teal);
    rod(g,a,b,.032,.027,gold);rod(g,b,c,.027,.018,gold);
    const lamp=point(0,.293,1.48);
    rod(g,c,lamp,.018,.076,light);rod(g,lamp,point(0,.201,1.48),.076,.01,light);
  },
  skyhorn(g,[h,rx,rz,dz]) {
    const gold=mat(0xffbb56), teal=mat(0x146379), ivory=mat(0xfff4ce);
    for(const s of [-1,1]){
      const at=(x,y,z)=>[s*rx*x,h+y,dz+rz*z];
      rod(g,at(0,.055,1.17),at(.99,.042,0),.046,.068,teal);
      rod(g,at(.99,.042,0),at(0,.052,-1.12),.068,.041,gold);
      const p=at(.84,.07,.24),m=at(1.54,.029,.32),b=at(1.94,.137,.31);
      rod(g,p,m,.105,.083,gold);
      rod(g,m,b,.083,.058,teal);
      rod(g,b,at(1.86,.336,-.08),.058,.003,ivory);
    }
    rod(g,[0,h+.06,dz+rz*1.16],[0,h+.289,dz+rz*1.3],.074,.005,ivory);
  },
  reedpin(g,[h,rx,rz,dz]) {
    const gold=mat(0xffad3c), jade=mat(0x19b5a6), silk=mat(0xb7ffe1);
    for(const s of [-1,1]){
      const at=(x,y,z)=>[s*rx*x,h+y,dz+rz*z];
      rod(g,at(0,.054,1.21),at(1.15,.03,.02),.049,.036,gold);
      rod(g,at(1.15,.03,.02),at(0,.029,-1.12),.036,.048,jade);
      rod(g,at(0,.051,1.19),at(.49,.247,1.31),.067,.004,jade);
      for(const i of [0,1]){
        const p=at(.83,.058,.47),m=at(1.41,.148+.099*i,.26-.51*i),t=at(1.99,.193+.211*i,-.17-.961*i);
        rod(g,p,m,.021,.082,jade);
        rod(g,m,t,.082,.012,silk);
        rod(g,t,at(2.11,.231+.214*i,-.24-1.03*i),.034,.004,gold);
      }
    }
  },
  rimeveil(g,[h,rx,rz,dz]) {
    const silk=mat(0xb8fff3),blue=mat(0x354079),fire=mat(0xff8844);
    for(const s of [-1,1]){
      const at=(x,y,z)=>[s*rx*x,h+y,dz+rz*z];
      rod(g,at(0,.056,1.23),at(1.11,.051,.01),.041,.072,blue);
      rod(g,at(1.11,.051,.01),at(0,.048,-1),.072,.052,silk);
      rod(g,at(0,.024,1.31),at(.53,.127,1.17),.021,.041,silk);
      rod(g,at(.53,.127,1.17),at(0,.227,1.13),.041,.019,fire);
      rod(g,at(.86,.057,.45),at(1.51,.34,-.24),.037,.014,fire);
      for(let j=0;j<4;j++){
        const t=j/5;
        rod(g,at(.92+.65*t,.081+.28*t,.39-.69*t),at(1.56+.32*t,.142+.3*t,.43-.72*t),.038,.004,silk);
      }
    }
  },
  afterglow(g,[h,rx,rz,dz]) {
    const soot=mat(0x233754),amber=mat(0xff8225),ash=mat(0xfff1be);
    for(const s of [-1,1]){
      const at=(x,y,z)=>[s*rx*x,h+y,dz+rz*z];
      rod(g,at(0,.06,1.12),at(1.08,.037,.25),.046,.071,amber);
      rod(g,at(1.08,.037,.25),at(0,.049,-1),.068,.053,soot);
      for(let j=0;j<3;j++){
        const bend=at(1.21+.13*j,.17+.053*j,-.12);
        rod(g,at(.89,.046,.61),bend,.028,.079,soot);
        rod(g,bend,at(1.31+.19*j,.24+.12*j,-1.11),.078,.005,j===1?amber:ash);
      }
      rod(g,at(0,.06,1.12),at(.33,.174,1.1),.061,.009,ash);
    }
  },
  giltfork(g,[h,rx,rz,dz]) {
    const black=mat(0x154555), cinnabar=mat(0xb62e11), gold=mat(0xffc460);
    for(const s of [-1,1]){
      const at=(x,y,z)=>[s*rx*x,h+y,dz+rz*z];
      rod(g,at(0,.069,1.1),at(1.08,.013,.31),.056,.067,black);
      rod(g,at(1.08,.013,.31),at(0,.02,-1),.067,.037,black);
      rod(g,at(.33,.062,1.09),at(1.24,.245,.93),.042,.063,cinnabar);
      rod(g,at(1.24,.245,.93),at(.63,.479,1.14),.062,.008,gold);
      rod(g,at(1.17,.239,.96),at(.59,.283,1.28),.04,.006,gold);
      rod(g,at(0,.061,1.12),at(.28,.246,1.21),.049,.005,gold);
    }
  },
  tidalrose(g,[h,rx,rz,dz]) {
    const rose=mat(0xe53552), pearl=mat(0xffdfac), brine=mat(0x55ead9,{emissive:0x126565});
    for(const s of [-1,1]){
      const at=(x,y,z)=>[s*rx*x,h+y,dz+rz*z];
      rod(g,at(0,.068,1),at(1.14,.025,.28),.043,.048,brine);
      rod(g,at(1.14,.025,.28),at(0,.063,-.97),.048,.028,brine);
      for(const t of [-1,0,1]){
        const q=at(1.17+.14*t,.237-.036*t*t,.12+.46*t);
        rod(g,at(.96,.032,.31),q,.027,.078,rose);
        rod(g,q,at(1.43+.23*t,.434-.105*t*t,-.22+.74*t),.076,.009,pearl);
      }
      rod(g,at(0,.029,1.05),at(.29,.181,1.04),.059,.008,rose);
    }
  },
  saltdial(g,[h,rx,rz,dz]) {
    const salt=mat(0x9ef5eb,{emissive:0x177e86}), bronze=mat(0xb35d27), gold=mat(0xffbc44);
    for(const s of [-1,1]){
      const at=(x,y,z)=>[s*rx*x,h+y,dz+rz*z];
      rod(g,at(0,.096,1),at(1.13,.082,.25),.052,.038,bronze);
      rod(g,at(1.13,.082,.25),at(0,.051,-1),.041,.026,bronze);
      rod(g,at(.7,.109,.61),at(1.21,.216,.31),.076,.047,gold);
      rod(g,at(1.21,.216,.31),at(.94,.355,.07),.055,.005,salt);
      rod(g,at(.37,.109,.99),at(.37,.244,.99),.018,.012,gold);
      rod(g,at(0,.244,.99),at(.37,.244,.99),.017,.017,gold);
    }
    for(const y of [.109,.244])rod(g,[0,h+y,dz+rz],[0,h+.176,dz+rz],.064,.009,salt);
  },
  budcirclet(g,[h,rx,rz,dz]) {
    const gold=mat(0xfbd24d),leaf=mat(0x0a977d),petal=mat(0xff405a);
    const base=[0,h+.07,dz+rz];
    for(const s of [-1,1]){
      const side=[s*rx,h+.018,dz];
      rod(g,side,base,.031,.044,leaf);
      rod(g,side,[0,h+.037,dz-rz],.031,.023,gold);
      const mid=[.092*s,h+.167,dz+rz];
      rod(g,base,mid,.034,.062,petal);
      rod(g,mid,[.11*s,h+.271,dz+rz-.044],.062,.004,gold);
    }
    rod(g,base,[0,h+.32,dz+rz-.057],.067,.009,petal);
    dot(g,base,.056,gold);
  },
  inkbrush(g,[h,rx,rz,dz]) {
    const ink=mat(0x16203e),shell=mat(0xffebbd),red=mat(0xe43c0f);
    const dew=mat(0x32efee,{emissive:0x085866});
    for(const s of [-1,1]){
      const at=(x,y,z)=>[rx*s*x,h+y,rz*z+dz];
      rod(g,at(0,.06,1),at(.94,.015,.3),.036,.043,shell);
      rod(g,at(.94,.015,.3),at(1,.157,.02),.038,.06,red);
      rod(g,at(1,.157,.02),at(1.11,.269,-.38),.06,.041,ink);
      rod(g,at(1.11,.269,-.38),at(.92,.31,-.65),.042,.005,dew);
    }
    dot(g,[0,h+.074,dz+rz],.049,dew);
  },
  windcomb(g,[h,rx,rz,dz]) {
    const dark=mat(0x183555),aqua=mat(0x1bdaba),ivory=mat(0xffdc94);
    for(const s of [-1,1]){
      rod(g,[0,h+.093,dz+rz],[s*rx,h+.052,dz],.049,.072,ivory);
      rod(g,[0,h+.1,dz-rz],[s*rx,h+.052,dz],.057,.073,dark);
    }
    for(let j=-3;j<=3;j++){
      const u=j/3,point=t=>[u*(rx*.78+.32*t),h+.086+(.51-.23*u*u)*t,dz-rz*.38-.38*t];
      rod(g,point(0),point(.56),.057,.081,dark);
      rod(g,point(.56),point(.71),.081,.066,aqua);
      rod(g,point(.71),point(1),.066,.002,ivory);
    }
  },
  fronds(g,[h,rx,rz,dz]) {
    const lapis=mat(0x114968),red=mat(0xd52612),amber=mat(0xffb031);
    for(const s of [-1,1]){
      const base=[s*rx,h+.054,dz];
      rod(g,[0,h+.073,dz+rz],base,.06,.074,lapis);
      rod(g,[0,h+.062,dz-rz],base,.04,.06,lapis);
      for(let j=0;j<3;j++){
        const bend=[s*(rx+.093+.052*j),h+.26-.06*j,dz-.09-.06*j];
        rod(g,base,bend,.04,.066,red);
        rod(g,bend,[s*(rx+.122+.094*j),h+.422-.112*j,dz-.23-.08*j],.066,.005,amber);
      }
    }
    rod(g,[0,h+.133,dz+rz],[0,h-.02,dz+rz+.049],.079,.006,amber);
  },
  maple(g,[h,rx,rz,dz]) {
    const red=mat(0xc11b20),gold=mat(0xffb52c),jade=mat(0x016d6c);
    const brow=[0,h+.059,dz+rz];
    for(const s of [-1,1]){
      const hinge=[s*rx,h+.071,dz];
      rod(g,hinge,brow,.043,.053,jade);
      rod(g,hinge,[0,h+.058,dz-rz],.043,.046,jade);
      for(let i=0;i<2;i++){
        const bud=[s*(rx+.056),h+.165+.098*i,dz-.028-i*.11];
        rod(g,hinge,bud,.04,.084,red);
        rod(g,bud,[s*(rx+.16+i*.031),h+.233+.173*i,dz-.251-i*.193],.084,.004,gold);
      }
    }
    rod(g,brow,[0,h+.196,dz+rz+.052],.065,.01,gold);
  },
  prawn(g,[h,rx,rz,dz]) {
    const red=mat(0xd32237),gold=mat(0xffac35),sea=mat(0x006672),pearl=mat(0xaaffef,{emissive:0x0caca4});
    const brow=[0,h+.065,dz+rz];
    for(const s of [-1,1]){
      const hinge=[s*rx,h+.083,dz];
      rod(g,hinge,brow,.045,.058,sea);
      rod(g,hinge,[0,h+.059,dz-rz],.045,.047,sea);
      const root=[s*rx*.83,h+.14,dz+rz*.81],arc=[s*(rx+.159),h+.338,dz+.01];
      rod(g,brow,root,.066,.052,red);
      rod(g,root,arc,.056,.027,gold);
      rod(g,arc,[s*(rx+.24),h+.242,dz-.46],.029,.005,pearl);
    }
    rod(g,brow,[0,h+.257,dz+rz+.105],.078,.009,pearl);
  },
  austral(g,[h,rx,rz,dz]) {
    const gold=mat(0xffba16),red=mat(0xff5620),blue=mat(0x17467d),ice=mat(0x9affff,{emissive:0x087e9e});
    const brow=[0,h+.043,dz+rz*1.09];
    for(const s of [-1,1]){
      const base=[s*rx*.92,h+.088,dz];
      rod(g,base,brow,.049,.053,blue);
      rod(g,base,[0,h+.051,dz-rz],.055,.044,blue);
      for(let j=0;j<3;j++){
        const hinge=[s*(rx+.092+j*.047),h+.158+j*.066,dz-.022];
        rod(g,[s*rx*.41,h+.061,dz+rz],hinge,.027,.059,red);
        rod(g,hinge,[s*(rx+.218+j*.051),h+.076+j*.154,dz-.32],.059,.004,gold);
      }
    }
    rod(g,brow,[0,h+.136,dz+rz*1.21],.084,.004,ice,5);
    rod(g,brow,[0,h-.053,dz+rz*1.24],.084,.003,ice,5);
  },
  sunears(g,[h,rx,rz,dz]) {
    const rust=mat(0xea561e),gold=mat(0xffc25d),night=mat(0x321736),mint=mat(0x92fff4,{emissive:0x168878});
    const brow=[0,h+.059,dz+rz*1.09];
    for(const s of [-1,1]){
      const base=[s*rx*.89,h+.064,dz],mid=[s*(rx+.074),h+.259,dz-.024];
      const tip=[s*(rx+.181),h+.514,dz-.098];
      rod(g,base,brow,.046,.052,gold);
      rod(g,base,[0,h+.051,dz-rz],.045,.038,rust);
      rod(g,base,mid,.06,.138,rust,8);
      rod(g,mid,tip,.138,.004,gold,8);
      const front=([x,y,z],d)=>[x,y,z+d];
      rod(g,front(base,.056),front(mid,.083),.018,.093,night);
      rod(g,front(mid,.083),tip,.093,.002,night);
      rod(g,front(base,.065),front(mid,.168),.012,.024,mint);
      rod(g,front(mid,.168),tip,.024,.002,mint);
    }
    rod(g,brow,[0,h+.162,dz+rz*1.15],.061,.006,mint);
  },
  lyre(g,[h,rx,rz,dz]) {
    const jade=mat(0x278c96),gold=mat(0xffcc6b),chord=mat(0xa5fff1,{emissive:0x116867});
    const bridge=[0,h+.091,dz+rz*1.09];
    for(const s of [-1,1]){
      const ear=[s*rx,h+.061,dz];
      rod(g,ear,bridge,.046,.069,jade);
      rod(g,ear,[0,h+.046,dz-rz],.048,.047,jade);
      const horn=[s*(rx+.17),h+.317,dz+.05];
      rod(g,ear,horn,.057,.029,gold);
      rod(g,horn,[s*(rx+.148),h+.424,dz+.031],.032,.004,jade);
      const peg=[s*(rx-.08),h+.232,dz+.103];
      rod(g,ear,peg,.04,.025,jade);
      rod(g,peg,horn,.019,.014,gold);
      for(const t of [.29,.53,.75]){
        rod(g,ear.map((x,i)=>x+(peg[i]-x)*t),
          ear.map((x,i)=>x+(horn[i]-x)*t),.009,.009,chord);
      }
    }
    rod(g,bridge,[0,h+.228,dz+rz*1.17],.058,.005,gold);
  },
  crownfire(g,[h,rx,rz,dz]) {
    const rock=mat(0x332943),vein=mat(0xff7125,{emissive:0xb92007}),tip=mat(0xffda7b);
    const nose=[0,h+.067,dz+rz*1.09];
    for(const s of [-1,1]){
      const ear=[s*rx,h+.063,dz];
      rod(g,ear,nose,.075,.054,rock);
      rod(g,ear,[0,h+.029,dz-rz],.069,.049,rock);
      for(let j=0;j<3;j++){
        const base=[s*(rx+.012),h+.068,dz+.11-j*.129];
        const ridge=[s*(rx+.108+j*.028),h+.215+j*.044,dz+.031-j*.13];
        const peak=[s*(rx+.137+j*.057),h+.289+j*.068,dz-.134-j*.114];
        rod(g,base,ridge,.047,.091,rock);
        rod(g,ridge,peak,.092,.006,j===2?tip:vein);
        rod(g,base,[ridge[0],ridge[1],ridge[2]+.083],.015,.023,vein);
      }
    }
    rod(g,nose,[0,h+.249,dz+rz*1.14],.064,.009,tip);
  },
  sundog(g,[h,rx,rz,dz]) {
    const jade=mat(0x098984),gold=mat(0xffbf46),sun=mat(0xff634f,{emissive:0x842832});
    const tip=[0,h+.372,dz+rz*.87],brow=[0,h+.072,dz+rz*1.11];
    for(const s of [-1,1]){
      const corner=[s*rx*.78,h+.109,dz+rz*.8],ear=[s*rx,h+.054,dz];
      rod(g,ear,corner,.063,.085,jade);
      rod(g,ear,[0,h+.069,dz-rz],.061,.048,jade);
      rod(g,tip,corner,.023,.037,gold);
      rod(g,corner,brow,.037,.038,gold);
      for(let j=0;j<3;j++)rod(g,ear,[s*rx*(1.53-j*.19),h+.185+.092*j,dz-.213],.064,.008,j?jade:gold);
    }
    dot(g,[0,h+.18,dz+rz*1.02],.094,sun);
  },
  lodestar(g,[h,rx,rz,dz]) {
    const band=mat(0x3a214b), ore=mat(0xf8ad49), quartz=mat(0x43ffde,{emissive:0x0a686f});
    const centre=[0,h+.109,dz+rz*1.04];
    for(const s of [-1,1]){
      const ear=[s*rx,h+.064,dz];
      rod(g,centre,ear,.07,.055,band);
      rod(g,ear,[0,h+.039,dz-rz],.055,.04,band);
      rod(g,ear,[s*rx*1.19,h+.264,dz-.082],.076,.009,quartz);
    }
    for(let i=0;i<9;i++){
      const a=i*Math.PI*2/9,r=i%3===0?.225:.158;
      rod(g,centre,[Math.sin(a)*r,centre[1]+Math.cos(a)*r,centre[2]+.015],.052,.009,ore);
    }
    dot(g,[0,centre[1],centre[2]+.028],.086,quartz);
  },
  tidefin(g,[h,rx,rz,dz]) {
    const reef=mat(0x0b5368), sun=mat(0xff7839), pearl=mat(0x77fff9,{emissive:0x16797f});
    for(const s of [-1,1]){
      const at=(x,y,z)=>[s*rx*x,h+y,dz+rz*z];
      rod(g,at(0,.063,1),at(1,.026,0),.064,.045,reef);
      rod(g,at(1,.026,0),at(0,.04,-1),.045,.034,reef);
      for(let i=0;i<5;i++){
        const end=at(1.25+.045*i,.16+.071*i,-.85+.27*i);
        rod(g,at(.91,.025,.29+.07*i),end,.069,.02,sun);
        dot(g,end,.029,pearl);
      }
    }
    dot(g,[0,h+.084,dz+rz*1.04],.094,pearl);
  },
  copal(g,[h,rx,rz,dz]) {
    const onyx=mat(0x302135), honey=mat(0xffa109,{emissive:0xb53b02}), bone=mat(0xffdda2);
    for(const s of [-1,1]){
      const at=(x,y,z)=>[s*rx*x,h+y,dz+rz*z];
      rod(g,at(0,.055,1),at(1,.04,.02),.037,.058,onyx);
      rod(g,at(1,.04,.02),at(.05,.03,-1),.056,.04,onyx);
      rod(g,at(0,.12,1),at(.97,.145,.48),.024,.039,bone);
      for(let i=0;i<3;i++){
        const y=.055+.067*i;
        rod(g,at(.24+.21*i,y,.94-.189*i),at(.93+.1*i,y+.084,.34-.38*i),.074,.008,i===1?honey:onyx);
      }
      rod(g,at(0,.02,1.08),at(.31,.33,.67),.057,.008,honey);
    }
    dot(g,[0,h+.099,dz+rz*1.12],.075,honey);
  },
  snowtuft(g,[h,rx,rz,dz]) {
    const frost=mat(0xaeeaff), dusk=mat(0x243351), amber=mat(0xffac28,{emissive:0xf89010});
    for(const s of [-1,1]){
      const at=(x,y,z)=>[s*rx*x,h+y,dz+rz*z];
      rod(g,at(0,.04,.99),at(.99,.05,.04),.042,.056,dusk);
      rod(g,at(.99,.05,.04),at(0,.06,-1),.042,.04,frost);
      for(let i=0;i<3;i++)
        rod(g,at(.72,.054,.53-.19*i),at(1.32-.13*i,.52-.091*i,.29-.29*i),.083,.004,i===1?dusk:frost);
      rod(g,at(0,.047,1),at(.78,.19,.6),.036,.018,frost);
      dot(g,at(.38,.065,.89),.044,amber);
    }
  },
  suneye(g,[h,rx,rz,dz]) {
    const gold=mat(0xfabf44), jade=mat(0x106878), sun=mat(0xffdb85,{emissive:0xfe8104});
    for(const s of [-1,1]){
      const at=(x,y,z)=>[s*rx*x,h+y,dz+rz*z];
      rod(g,at(0,.06,1),at(1,.04,0),.047,.035,gold);
      rod(g,at(1,.04,0),at(0,.04,-1),.035,.03,gold);
      rod(g,at(.1,.04,.96),at(.59,.36,.54),.082,.009,jade);
      rod(g,at(0,.08,1),at(.33,.24,.83),.037,.032,gold);
      rod(g,at(.33,.24,.83),at(0,.32,.74),.032,.021,gold);
      dot(g,at(.63,.15,.72),.034,jade);
    }
    dot(g,[0,h+.204,dz+rz*.96],.069,sun);
  },
  smokeglass(g,[h,rx,rz,dz]) {
    const glass=mat(0x202344), edge=mat(0x5daacc), hot=mat(0xff7723,{emissive:0xcb3305});
    for(const s of [-1,1]){
      const at=(x,y,z)=>[s*rx*x,h+y,dz+rz*z];
      rod(g,at(0,.06,1),at(1.39,.08,.77),.061,.043,glass);
      rod(g,at(1.39,.08,.77),at(.91,.05,-.51),.049,.03,edge);
      rod(g,at(.91,.05,-.51),at(0,.03,-1),.03,.024,glass);
      dot(g,at(1.29,.072,.915),.034,hot);
      for(let i=0;i<3;i++){
        rod(g,at(.26+.29*i,.087,.96),at(.46+.35*i,.14+.041*i,.83),.037,.003,hot);
      }
    }
    rod(g,[0,h+.1,dz+rz*.52],[0,h+.37,dz-rz*.47],.089,.005,edge);
  },
  bracket(g,[h,rx,rz,dz]) {
    const jade=mat(0x1b5e4d), lacquer=mat(0xb82219), rim=mat(0xffaf23,{emissive:0x922b03});
    for(const side of [-1,1]){
      const at=(x,y,z)=>[side*rx*x,h+y,dz+rz*z];
      rod(g,at(0,.02,1),at(1,.02,0),.019,.03,jade);
      rod(g,at(1,.02,0),at(0,.01,-1),.03,.017,jade);
      for(let i=0;i<5;i++){
        const x=1.33+.27*Math.sin(i*Math.PI/4), y=.14+.04*i, z=.67-i*.34;
        rod(g,at(.87,.01,.36-i*.18),at(x,y,z),.042,.069,lacquer);
        dot(g,at(x,y,z),.048,rim);
      }
      rod(g,at(.04,.04,1),at(.33,.24,.75),.056,.004,rim);
    }
    dot(g,[0,h+.09,dz+rz],.058,lacquer);
  },
  stormfin(g,[h,rx,rz,dz]) {
    const bronze=mat(0xd19443), dark=mat(0x167968), zap=mat(0xdeff51,{emissive:0x84ae03});
    for(const side of [-1,1]){
      const at=(x,y,z)=>[side*rx*x,h+y,dz+rz*z];
      rod(g,at(0,.02,1),at(1,.01,.24),.016,.022,bronze);
      rod(g,at(1,.01,.24),at(.55,.02,-1),.027,.02,bronze);
      for(let i=0;i<3;i++){
        const tip=at(1.48-i*.17,.245-i*.034,.08-i*.51);
        rod(g,at(.91,.01,.6-i*.51),tip,.058,.004,dark);
      }
      rod(g,at(.84,.06,.76),at(1.4,.16,.41),.023,.019,zap);
      rod(g,at(1.4,.16,.41),at(1.16,.16,.23),.017,.019,zap);
      rod(g,at(1.16,.16,.23),at(1.62,.287,-.26),.019,.001,zap);
    }
    dot(g,[0,h+.02,dz+rz],.032,zap);
  },
  frostcomb(g,[h,rx,rz,dz]) {
    const gold=mat(0xffbe49), red=mat(0xdc301a), ice=mat(0x8beeff,{emissive:0x185994});
    for(const side of [-1,1]){
      const at=(x,y,z)=>[side*rx*x,h+y,dz+rz*z];
      rod(g,at(0,.016,1),at(.95,.019,.14),.02,.02,gold);
      rod(g,at(.95,.019,.14),at(1.18,.118,-.48),.048,.03,ice);
      rod(g,at(1.18,.118,-.48),at(1.07,.192,-1.22),.03,.003,ice);
      rod(g,at(.16,.021,.89),at(.47,.229,-.27),.051,.002,red);
    }
    dot(g,[0,h+.027,dz+rz],.039,ice);
  },
  echowing(g,[h,rx,rz,dz]) {
    const gold=mat(0xffb449), plum=mat(0x931543), echo=mat(0x95ffff,{emissive:0x14648e});
    for(const side of [-1,1]){
      const at=(x,y,z)=>[side*rx*x,h+y,dz+rz*z];
      rod(g,at(0,.014,.9),at(.86,0,.39),.02,.022,gold);
      for(let j=0;j<3;j++){
        const root=at(.86,.006,.39),tip=at(1.52-j*.24,.12+j*.061,.39-j*.34);
        rod(g,root,tip,.045,.005,plum);
        rod(g,at(.84,.017,.51),tip,.012,.003,echo);
      }
    }
    dot(g,[0,h+.034,dz+rz*.9],.046,echo);
  },
  reefcrown(g,[h,rx,rz,dz]) {
    const ruby=mat(0xf72f37), ivory=mat(0xffdda5), tide=mat(0x40edff,{emissive:0x0d7272});
    for (const s of [-1,1]) {
      const at=(x,y,z)=>[s*rx*x,h+y,dz+rz*z];
      rod(g,at(0,.021,.88),at(.86,.01,.29),.023,.031,ivory);
      rod(g,at(.86,.01,.29),at(1,-.087,.44),.031,.003,tide);
      rod(g,at(.41,.025,.64),at(.59,.139,.52),.026,.017,ruby);
      rod(g,at(.59,.139,.52),at(.51,.216,.41),.017,.009,ruby);
      rod(g,at(.54,.102,.55),at(.98,.156,.29),.021,.009,ruby);
    }
    dot(g,[0,h+.035,dz+rz*.88],.045,tide);
  },
  dawnseed(g,[h,rx,rz,dz]) {
    const red=mat(0xf92d48), leaf=mat(0x239674), gold=mat(0xffcb37,{emissive:0x9e4702});
    const at=(x,y,z)=>[rx*x,h+y,dz+rz*z];
    for (const s of [-1,1]) {
      rod(g,at(.53*s,.014,.51),at(.91*s,-.04,-.48),.024,.011,leaf);
      rod(g,at(.17*s,.046,.68),at(.64*s,.025,.45),.025,.018,leaf);
    }
    for (let j=-2;j<=2;j++) {
      const a=j*.64,d=(l)=>at(l*Math.sin(a),.036+l*.123*Math.cos(a),.71-l*.19);
      rod(g,d(0),d(.57),.014,.032,red);
      rod(g,d(.57),d(1),.032,.001,gold);
    }
    dot(g,at(0,.056,.81),.039,gold);
  },
  windcrest(g,[h,rx,rz,dz]) {
    const brass=mat(0xffbf63), teal=mat(0x218095), sky=mat(0x72fff3,{emissive:0x155c80});
    for(const s of [-1,1]){
      const at=(x,y,z)=>[s*(rx*.6+x),h+y,dz+rz*z];
      const arc=[at(0,0,.3),at(.034,.077,.1),at(.077,.101,-.28),
        at(.098,.058,-.68),at(.116,-.013,-.43),at(.117,-.02,.16),at(.097,.036,.54)];
      arc.slice(1).forEach((p,i)=>rod(g,arc[i],p,.029-i*.004,.025-i*.004,i===5?sky:i<2?brass:teal,7));
    }
  },
  whorl(g,[h,rx,rz,dz]) {
    const gold=mat(0xeeb25d), shell=mat(0x65d8d7), gem=mat(0xff6241);
    const path=[];
    for(let i=0;i<=24;i++){
      const r=.014+.0022*i, a=i*.39-.36;
      path.push(new THREE.Vector3(rx*.83,h+.041+r*Math.cos(a),dz+r*Math.sin(a)));
    }
    const curve=new THREE.CatmullRomCurve3(path);
    const m=new THREE.Mesh(new THREE.TubeGeometry(curve,36,.011,5,false),shell);
    m.name='trophy-piece'; m.castShadow=true; g.add(m);
    rod(g,[0,h,dz+rz],path[24].toArray(),.008,.014,gold);
    dot(g,[rx*.88,h+.041,dz],.021,gem);
  },
  ocelli(g,[h,rx,rz,dz]) {
    const gold=mat(0xf5b842), jade=mat(0x14c294), blue=mat(0x1f3783);
    const root=[rx*.87,h,dz+rz*.33];
    rod(g,[rx*.35,h+.013,dz+rz*.89],root,.012,.016,gold);
    for(let i=-1;i<=1;i++){
      const top=[rx*(1.18+.29*i),h+.144-.036*Math.abs(i),dz+.016-i*.041];
      rod(g,root,top,.009,.015,gold);
      dot(g,top,.032,jade).scale.y=1.5;
      dot(g,[top[0],top[1],top[2]+.022],.018,blue).scale.y=1.3;
    }
  },
  kiln(g,[h,rx,rz,dz]) {
    const iron=mat(0x34405b), ore=mat(0xff7821), ivory=mat(0xffdd88);
    const brow=[0,h+.018,dz+rz];
    for (const s of [-1,1]) {
      const root=[s*rx*.84,h,dz+.03], bend=[s*rx*1.38,h+.034,dz+.055];
      rod(g,brow,root,.022,.018,iron);
      rod(g,root,bend,.028,.021,ore);
      rod(g,bend,[s*rx*1.27,h+.125,dz+.014],.021,.001,ivory);
    }
    rod(g,brow,[0,h+.084,dz+rz-.015],.026,.016,ore,4);
  },
  earfrost(g,[h,rx,rz,dz]) {
    const fur=mat(0x25314b), ice=mat(0x7bfbff), lining=mat(0xdde6fa);
    for (const s of [-1,1]) {
      const base=[s*rx*.72,h,dz], point=[s*rx*1.22,h+.108,dz-.026];
      rod(g,[0,h,dz+rz],base,.009,.017,ice);
      rod(g,base,point,.059,.006,fur,3);
      rod(g,[base[0],h+.01,dz+.032],[point[0],h+.09,dz+.008],.032,.001,lining,3);
      rod(g,point,[s*rx*1.37,h+.158,dz-.039],.011,.001,ice);
    }
  },
  lotus(g,[h,rx,rz,dz]) {
    const leaf=mat(0x087d69),pink=mat(0xe32653),peach=mat(0xffb68b);
    for(const s of [-1,1]){
      const stem=[s*rx,h,dz+.42*rz];
      rod(g,[0,h,dz+rz],stem,.011,.016,leaf);
      for(let i=0;i<3;i++){
        const petal=dot(g,stem,.037,i===1?peach:pink);
        petal.scale.set(.67,1.84,.45);
        petal.position.y+=.042-.016*i;petal.position.x+=s*(.006+i*.021);
        petal.rotation.z=-s*(.13+.57*i);
      }
      dot(g,stem,.022,peach);
    }
  },
  charmbell(g,[h,rx,rz,dz]) {
    const brass=mat(0xf9a33c,{metalness:.55}),patina=mat(0x20695f);
    for(const s of [-1,1]){
      const ear=[s*rx*1.4,h+.21,dz];
      rod(g,[s*rx*.55,h,dz],ear,.024,.046,patina);
      rod(g,ear,[s*rx*1.48,h+.245,dz],.048,.012,brass);
      dot(g,[s*rx*1.37,h+.19,dz+.041],.021,brass);
    }
    dot(g,[0,h,dz+rz],.036,brass);
  },
  halo(g,[h,rx,rz,dz]) {
    const band=mat(0x153459,{metalness:.6});
    for(const s of [-1,1]){
      const light=mat(s<0?0x20edff:0xff477c,{emissive:s<0?0x047890:0x920041});
      const eye=[s*rx,h+.02,dz+.48*rz];
      rod(g,[0,h,dz+rz],eye,.008,.013,band);
      dot(g,eye,.022,light);
      for(let i=0;i<3;i++)rod(g,eye,[s*rx*(1.72-.21*i),h+.05+.031*i,dz-.09+.038*i],.016,.001,light);
    }
  },
  // Two bramble-boar tusks curling up at the temples from a leather band.
  tusks(g, [h, rx, rz, dz]) {
    const band = mat(0x5a3a22, { roughness: .9 }), ivory = mat(0xe9dcc0, { roughness: .45 });
    const ring = new THREE.Mesh(new THREE.TorusGeometry(1, .012, 5, 28), band); ring.rotation.x = Math.PI / 2; ring.scale.set(rx * 1.02, rz * 1.02, 1); ring.position.set(0, h - .02, dz); g.add(ring);
    for (const s of [-1, 1]) {
      const x = s * rx * .82, z = dz + rz * .45;
      rod(g, [x, h - .02, z], [x + s * .03, h + .04, z + .025], .016, .011, ivory);
      rod(g, [x + s * .03, h + .04, z + .025], [x + s * .02, h + .085, z - .005], .011, .002, ivory);
    }
  },
  // Mossback antlers: two small branching racks with moss and glowing flowers.
  antlers(g, [h, rx, rz, dz]) {
    const bone = mat(0xcbb48a, { roughness: .7 }), moss = mat(0x4f7a2a, { roughness: 1 }), flower = mat(0xe8ffd0, { emissive: 0x9cff6a, emissiveIntensity: 1.1 });
    for (const s of [-1, 1]) {
      const b0 = [s * rx * .55, h - .01, dz + rz * .15], b1 = [s * rx * 1.05, h + .07, dz - rz * .05], b2 = [s * rx * 1.45, h + .15, dz - rz * .35];
      rod(g, b0, b1, .009, .007, bone); rod(g, b1, b2, .007, .003, bone);
      rod(g, b1, [s * rx * 1.0, h + .13, dz + rz * .2], .005, .002, bone);
      rod(g, [s * rx * 1.25, h + .11, dz - rz * .2], [s * rx * 1.35, h + .19, dz - rz * .1], .004, .0015, bone);
      dot(g, [s * rx * .95, h + .065, dz - rz * .02], .013, moss); dot(g, [s * rx * 1.0, h + .08, dz], .007, flower);
      dot(g, [s * rx * 1.38, h + .15, dz - rz * .3], .005, flower);
    }
  },
  // A storm-wing plume rising at the back of the head, three bladed feathers.
  plume(g, [h, rx, rz, dz]) {
    const steel = mat(0x8fd8ff, { metalness: .5, roughness: .35, emissive: 0x1a4a6a }), clasp = mat(0xd9b24a, { metalness: .7, roughness: .3 });
    dot(g, [0, h, dz - rz * .85], .014, clasp);
    for (const [ax, len] of [[-.35, .1], [0, .14], [.35, .1]]) {
      const f = rod(g, [0, h, dz - rz * .85], [Math.sin(ax) * len * .5, h + len, dz - rz * .85 - len * .55], .012, .001, steel, 4);
      f.scale.z = .3;
    }
  },
  // The Crystal Reaper's crown: a ring of violet shards.
  crown(g, [h, rx, rz, dz]) {
    const gold = mat(0xc9a24a, { metalness: .75, roughness: .3 }), crystal = mat(0xb48cff, { emissive: 0x6b3ad6, emissiveIntensity: .9, roughness: .2, transparent: true, opacity: .92 });
    const ring = new THREE.Mesh(new THREE.TorusGeometry(1, .067, 8, 40), gold); ring.rotation.x = Math.PI / 2; ring.scale.set(rx * 1.04, rz * 1.04, .119); ring.position.set(0, h, dz); g.add(ring);
    for (let i = 0; i < 7; i++) {
      const a = (i / 7) * Math.PI * 2, x = Math.sin(a) * rx * 1.04, z = dz + Math.cos(a) * rz * 1.04, tall = i === 0 ? .075 : .04 + (i % 2) * .015;
      const c = new THREE.Mesh(new THREE.OctahedronGeometry(.014), crystal); c.scale.set(1.22, tall / .028, 1.22); c.position.set(x, h + tall * .5, z); c.name = 'trophy-piece'; g.add(c);
    }
  },
  // Sand-tail sting: a scorpion tail rising from the back of the head and curling forward
  // over it, banded sand plates ending in a glowing amber bulb and a dark barb.
  stinger(g, [h, rx, rz, dz]) {
    const sand = mat(0xc9a56a, { roughness: .55 }), dark = mat(0x3a2414, { roughness: .4, metalness: .2 }), amber = mat(0xffb347, { emissive: 0xff8a1a, emissiveIntensity: 1.2, roughness: .3 });
    const pts = [[0, h - .01, dz - rz * .8], [0, h + .045, dz - rz * 1.25], [0, h + .11, dz - rz * 1.15], [0, h + .15, dz - rz * .55], [0, h + .145, dz + rz * .05]];
    for (let i = 0; i < pts.length - 1; i++) { rod(g, pts[i], pts[i + 1], .016 - i * .0025, .014 - i * .0025, i % 2 ? dark : sand, 6); dot(g, pts[i + 1], .012 - i * .0018, dark); }
    const bulb = dot(g, [0, h + .135, dz + rz * .2], .02, amber); bulb.scale.set(.85, .8, 1.15);
    rod(g, [0, h + .125, dz + rz * .32], [0, h + .095, dz + rz * .5], .007, .001, dark, 5);
  },
};

// Keep the mounting point of the headwear fixed when scaling extravagant crests.
// Reuse the head frame in the fitting room, without cloning a hunter on every tap.
export function dressTrophy(g,id) {
  const fit = FIT[g.userData.skin], build = BUILD[id];
  if (!fit || !build || !trophyById(id)) return false;
  const pieces = new THREE.Group(), [h,rx,rz,dz] = fit;
  build(pieces,fit);
  const bounds = new THREE.Box3().setFromObject(pieces,true);
  const span = bounds.getSize(new THREE.Vector3());
  const factor = Math.min(1,.44/span.x,.37/span.z,.252/span.y,.225/(bounds.max.y-h));
  pieces.scale.setScalar(factor);
  pieces.position.set(0,h*(1-factor),dz*(1-factor));
  if(factor<1 || h-bounds.min.y>.065){
    // Seat oversized decorations above the brows on a slim bronze circlet.
    pieces.position.y += Math.max(0,(h-bounds.min.y)*factor-.028);
    const band=new THREE.Mesh(new THREE.TorusGeometry(1,.039,6,32),mat(0xd49748,{metalness:.55,roughness:.37}));
    band.rotation.x=Math.PI/2;
    band.scale.set(rx/factor,rz/factor,.124/factor);
    band.position.set(0,(h-pieces.position.y)/factor,dz);
    pieces.add(band);
  }
  const materials=new Set();
  g.traverse(o=>{ if(o.isMesh){o.geometry.dispose(); materials.add(o.material);} });
  materials.forEach(m=>m.dispose());
  g.clear(); g.add(pieces); g.userData.id=id;
  return true;
}

export function attachTrophy(model, skin, id) {
  if (!FIT[skin] || !trophyById(id)) return null;
  const head = bonesOf(model).Head;
  if(!head)return null;
  model.updateMatrixWorld(true);
  const g = headFrame(model, head); g.userData.skin=skin;
  dressTrophy(g,id);
  model.userData.trophy = { id, g };
  return g;
}
