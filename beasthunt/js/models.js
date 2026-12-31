import {fitFox} from './fox-hunter.js?v=20261231bh404';
import {buildMonsterActor} from './monster-actor.js?v=20261231bh404';
// Original faceted fieldcraft: lofted anatomy, articulated joints, no external assets.
import * as THREE from 'three';
import { MONSTERS } from 'bh/data';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { assetUrl } from './asset-opt.js?v=20261231bh404';
import { clone as cloneSkeleton } from 'three/addons/utils/SkeletonUtils.js';
import { createGSMotion, syncHunterGS } from 'bh/gs-motion';
import { createBowMotion, syncHunterBow } from './bow-motion.js?v=20261231bh404';
import { createDbMotion, syncHunterDb } from './db-motion.js?v=20261231bh404';
import { buildDualBlade } from './db-blade.js?v=20261231bh404';
import { buildHammer, buildLance, buildShield } from './heavy-arms.js?v=20261231bh404';
import { syncHunterHammer } from './hammer-motion.js?v=20261231bh404';
import { createLanceMotion, syncHunterLance } from './lance-motion.js?v=20261231bh404';
import { attachArmorKit } from './armor-kit.js?v=20261231bh404';
import { attachScarf } from './dye.js?v=20261231bh404';
import { attachTrophy } from './trophy.js?v=20261231bh404';
import { dressBow } from './bow-look.js?v=20261231bh404';
import { createWarrokMotion } from './warrok-motion.js?v=20261117mt1';
export { syncHunterGS, syncHunterBow, syncHunterDb, syncHunterHammer, syncHunterLance };
function mergeGeometries(gs){const p=[],ix=[];let offset=0;for(const g of gs){p.push(...g.attributes.position.array);const idx=g.index?g.index.array:Array.from({length:g.attributes.position.count},(_,i)=>i);for(const i of idx)ix.push(i+offset);offset+=g.attributes.position.count;}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setIndex(ix);g.computeVertexNormals();return g;}
const M = (color,o={}) => new THREE.MeshStandardMaterial({color,flatShading:true,roughness:.85,...o});
const G=(x=0,y=0,z=0)=>{const g=new THREE.Group();g.position.set(x,y,z);return g;};
const mesh=(g,m,x=0,y=0,z=0)=>{const a=new THREE.Mesh(g,m);a.position.set(x,y,z);a.castShadow=true;return a;};
const cone=(r,h,n=5)=>new THREE.ConeGeometry(r,h,n);
const sph=(r,w=6,h=3)=>new THREE.SphereGeometry(r,w,h);
// Cross sections along Z: [z, centreY, halfWidth, halfHeight]. Ridge-biased rings
// give shoulder planes, a keel and a brow rather than stretched primitive ellipses.
function loft(rings,n=8){if(rings.at(-1)[0]<rings[0][0])rings=[...rings].reverse();const p=[],ix=[];for(const [z,y,w,h] of rings)for(let j=0;j<n;j++){const a=j/n*Math.PI*2;p.push(Math.cos(a)*w,y+Math.sin(a)*h,z);}for(let i=0;i<rings.length-1;i++)for(let j=0;j<n;j++){const a=i*n+j,b=i*n+(j+1)%n,c=a+n,d=b+n;ix.push(a,b,c,b,d,c);}for(let j=1;j<n-1;j++){ix.push(0,j+1,j);const o=(rings.length-1)*n;ix.push(o,o+j,o+j+1);}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setIndex(ix);g.computeVertexNormals();return g;}
function link(g,a,b,r0,r1,mat,n=6){const A=new THREE.Vector3(...a),B=new THREE.Vector3(...b),v=B.clone().sub(A);const m=mesh(new THREE.CylinderGeometry(r1,r0,v.length(),n),mat);m.position.copy(A.add(B).multiplyScalar(.5));m.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),v.normalize());g.add(m);return m;}
function horn(g,points,r,mat){const list=[];for(let i=0;i<points.length-1;i++)list.push(link(g,points[i],points[i+1],r*(1-i/(points.length-1)),r*(1-(i+1)/(points.length-1)),mat,5));return list;}
// Merge only rigid siblings, by shared material. Articulated pivots remain intact.
function batch(root){root.traverse(g=>{if(g.isMesh)return;const bins=new Map();for(const c of [...g.children])if(c.isMesh&&!c.userData.breakable){const a=bins.get(c.material)||[];a.push(c);bins.set(c.material,a);}for(const [mat,items] of bins){if(items.length<2)continue;const gs=items.map(m=>{m.updateMatrix();return m.geometry.clone().applyMatrix4(m.matrix);});const merged=mergeGeometries(gs,false);if(merged){items.forEach(m=>{g.remove(m);m.geometry.dispose();});g.add(mesh(merged,mat));}gs.forEach(x=>x.dispose());}});}
export const ARMOR_COL=[0x8b7355,0x7a4b2c,0x9cc9e3,0xb23a22,0x6b5bd6,0x4b3a78,0xffffff,0xc9a25a,0x8a3a2a,0x2c3f8a,0x5d7a2a,0x3b4f6e,0xd8e6ee,0x3a2622,0x3b3550];
export const WPN_COL=[0xc3c7cf,0xd9b77c,0x9fe4ff,0xff8440,0x5fe0f0,0xc79bff,0xffffff,0xffb84a,0x7ff0e0,0xfff2b0,0xb8f070,0xffe680,0xc8f4ff,0xff7a2a,0xc79bff];
// A weapon look is its tier (old per-tier steel) or { tier, color } for an element line.
export const wcol=(w)=>typeof w==='object'&&w?w.color:WPN_COL[Math.max(0,Math.min(WPN_COL.length-1,(w||1)-1))];
function buildProceduralHunter(wt,wTier,aTier){
 const root=G(),hips=G(0,.92,0),torso=G();root.add(hips);hips.add(torso);
 const am=M(ARMOR_COL[aTier-1]),dark=M(0x283238),trim=M(aTier>=5?0xe8c35a:0xc6a77b,{metalness:.5}),skin=M(0xd6a882),steel=M(wcol(wTier),{metalness:.6,roughness:.3});
 const chest=mesh(loft([[-.22,.36,.23,.25],[0,.4,.34,.33],[.22,.36,.25,.25]]),am);torso.add(chest);
 link(torso,[-.26,.12,0],[.26,.12,0],.09,.09,trim);
 // Split, scalloped field-cloak below the shoulder blades.
 for(const s of [-1,1]){const cloth=mesh(loft([[-.28,.42,.26,.25],[-.4,.12,.3,.27],[-.48,-.22,.34,.12]],6),dark,s*.1,0,0);torso.add(cloth);}
 const head=G(0,.88,0);torso.add(head);head.add(mesh(sph(.19),skin));head.add(mesh(loft([[-.22,.05,.12,.16],[0,.08,.235,.22],[.2,.04,.17,.17]],8),am));
 link(head,[-.16,.02,.19],[.16,.02,.19],.025,.025,dark);link(head,[0,.07,.21],[0,-.14,.2],.035,.02,trim);
 horn(head,[[0,.24,-.1],[0,.38,-.15],[0,.43,-.27]],.065,trim);
 const elbows=[],knees=[];
 const arm=s=>{const a=G(s*.4,.62,0);torso.add(a);a.add(mesh(sph(.18),am));link(a,[0,-.05,0],[0,-.29,0],.11,.085,dark);const elbow=G(0,-.29,0);a.add(elbow);elbow.add(mesh(sph(.095),trim));link(elbow,[0,0,0],[0,-.29,.03],.105,.065,am);const hand=G(0,-.31,.03);elbow.add(hand);hand.add(mesh(sph(.085),dark));elbows.push(elbow);return {a,hand};};
 const R=arm(-1),L=arm(1);
 const leg=s=>{const g=G(s*.17,0,0);hips.add(g);link(g,[0,0,0],[0,-.4,0],.135,.095,dark);const k=G(0,-.4,0);g.add(k);k.add(mesh(sph(.125),trim));link(k,[0,0,0],[0,-.37,0],.12,.085,am);k.add(mesh(loft([[-.12,-.4,.1,.08],[.09,-.4,.12,.08],[.23,-.42,.07,.05]],6),dark));knees.push(k);return g;};
 const legL=leg(1),legR=leg(-1);
 const blade=(h,len,w)=>hunterBlade(h,len,w,dark,trim,steel);
 const trimHex=aTier>=5?0xe8c35a:0xc6a77b;
 if(wt==='hm'){const h=buildHammer(wcol(wTier),trimHex);h.rotation.x=-1.25;R.hand.add(h);}
 else if(wt==='ln'){const l=buildLance(wcol(wTier),trimHex);l.rotation.x=-1.45;R.hand.add(l);const sh=buildShield(wcol(wTier),trimHex,ARMOR_COL[aTier-1]);sh.rotation.y=-.6;sh.position.set(.05,0,.12);L.hand.add(sh);}
 else if(wt==='kt')R.hand.add(katana(wcol(wTier)));
 else if(wt==='gs')hunterBlade(R.hand,2.12,.23,dark,trim,steel,true);else if(wt==='db'){blade(R.hand,.92,.13);blade(L.hand,.92,.13);}else{const pts=[[0,-.55,-.62],[0,-.2,-.8],[0,.2,-.55],[0,.5,0],[0,.2,.55],[0,-.2,.8],[0,-.55,.62]];horn(L.hand,pts,.055,steel);link(L.hand,pts[0],pts.at(-1),.008,.008,trim,3);link(torso,[.18,.14,-.32],[.3,.7,-.32],.12,.14,dark);for(let i=0;i<3;i++)link(torso,[.18+i*.06,.5,-.32],[.18+i*.06,.94,-.32],.012,.012,trim,3);}
 batch(root);return {root,hips,torso,head,armR:R.a,armL:L.a,legL,legR,elbows,knees};
}
function hunterBlade(h,len,w,dark,trim,steel,refined=false){if(refined)return greatswordBlade(h,len,w,dark,trim,steel);const g=G();g.rotation.x=-1.25;h.add(g);link(g,[0,.14,0],[0,-.25,0],.045,.045,dark);horn(g,[[-w*.9,-.25,0],[0,-.31,.03],[w*.9,-.25,0]],.065,trim);const b=mesh(loft([[0,0,w,.045],[len*.75,0,w*.65,.04],[len,0,.005,.005]],4),steel,0,-.31,0);b.name='hunter-blade';b.rotation.x=Math.PI/2;g.add(b);link(g,[0,-.32,.05],[0,-len*.85,.05],.022,.006,trim);return g;}
// Single-edged greatsword (2026-12-14): a thick flat spine on +x, one bevelled
// cutting edge on -x (the side that leads most swings; gs-motion turns it
// for the rest), a broad belly and a clipped point at the centre line (0,0,len).
export const GS_BLADE_STATIONS = len => [
 // [z, spine x, edge x, spine half-thickness, flat half-thickness]
 [0, .17, -.21, .034, .026], [.2, .2, -.27, .036, .028], [len * .5, .2, -.3, .034, .026],
 [len * .72, .195, -.295, .031, .023], [len * .86, .15, -.22, .026, .018], [len * .95, .07, -.09, .018, .012],
 [len, .02, .02, 0, 0],
];
// Model pass 2026-12-27: a long clipped point (above) and a sunken fuller down each flat,
// darker than the face, so the blade reads as a sword and not a slab from behind.
const GS_FULLER = { from: .26, full: .46, end: 1.36, out: 1.6, depth: .013, half: .055 };
function gsStation(st, z) {
 for (let i = 0; i < st.length - 1; i++) if (z <= st[i + 1][0]) { const a = st[i], b = st[i + 1], f = (z - a[0]) / (b[0] - a[0]); return a.map((v, k) => k ? v + (b[k] - v) * f : z); }
 return st.at(-1);
}
function greatswordBlade(h,len,w,dark,trim,steel){
 const g=G();g.rotation.x=-1.25;h.add(g);
 link(g,[0,.14,0],[0,-.25,0],.045,.045,dark);
 for(let i=0;i<5;i++)link(g,[0,.11-i*.075,0],[0,.095-i*.075,0],.05,.05,trim,6);
 // A heavier, squared guard that juts over the edge side.
 horn(g,[[-w*1.45,-.19,-.02],[0,-.29,.035],[w*1.05,-.21,-.02]],.07,trim);
 // Model pass #120 (2026-12-27): a dark tinted flat and a wide bright edge, so the two tones
 // read as a blade from behind; a gold ricasso band under the guard.
 const face=steel.clone();face.color.multiplyScalar(.22);face.roughness=.5;
 const fuller=steel.clone();fuller.color.multiplyScalar(.07);fuller.roughness=.7;fuller.metalness=.2;
 const base=GS_BLADE_STATIONS(len),F=GS_FULLER,bevel=.16;
 const zs=[...new Set([...base.map(r=>r[0]),F.from,F.full,.75,1.05,F.end,1.48,F.out])].sort((a,b)=>a-b);
 const ring=z=>{const [,xs,xe,ts,tb]=gsStation(base,z),xb=Math.min(xs,xe+bevel),wf=xs-xb;
  const k=z<F.from||z>F.out?0:z<F.full?(z-F.from)/(F.full-F.from):z>F.end?(F.out-z)/(F.out-F.end):1;
  const cx=(xs+xb)/2,gw=Math.min(F.half*(.45+.55*k),wf*.25),sh=Math.min(.02,wf*.1),d=F.depth*k;
  const t=x=>wf>0?tb+(ts-tb)*(x-xb)/wf:0;
  const top=[[xs,ts],[cx+gw+sh,t(cx+gw+sh)],[cx+gw,t(cx+gw)-d],[cx-gw,t(cx-gw)-d],[cx-gw-sh,t(cx-gw-sh)],[xb,tb]];
  return [...top,[xe,0],...top.slice().reverse().map(([x,y])=>[x,-y])].map(([x,y])=>[x,y,z]);};
 // Ring: 0 spine top, 1-4 fuller (top), 5 face/bevel, 6 edge, 7 bevel, 8-11 fuller (bottom), 12 spine bottom.
 const body=[],edge=[],groove=[],quad=(out,a,b,c,d)=>out.push(...a,...b,...c,...b,...d,...c);
 for(let i=0;i<zs.length-1;i++){const r0=ring(zs[i]),r1=ring(zs[i+1]),n=r0.length;
  for(let j=0;j<n;j++){const k=(j+1)%n,out=j===5||j===6?edge:(j>=1&&j<=3)||(j>=8&&j<=10)?groove:body;quad(out,r0[j],r0[k],r1[j],r1[k]);}}
 const r=ring(0);for(let j=1;j<r.length-1;j++)body.push(...r[0],...r[j+1],...r[j]);
 const geo=v=>{const e=new THREE.BufferGeometry();e.setAttribute('position',new THREE.Float32BufferAttribute(v,3));e.computeVertexNormals();e.computeBoundingBox();return e;};
 const b=mesh(geo(body),face,0,-.31,0);b.material.side=THREE.DoubleSide;
 b.name='hunter-blade';b.rotation.x=Math.PI/2;g.add(b);
 const edgeMat=steel.clone();edgeMat.color.lerp(new THREE.Color(0xffffff),.6);edgeMat.roughness=.15;edgeMat.metalness=.75;
 const edgeMesh=mesh(geo(edge),edgeMat);edgeMesh.name='hunter-edge';edgeMesh.material.side=THREE.DoubleSide;b.add(edgeMesh);
 const grooveMesh=mesh(geo(groove),fuller);grooveMesh.name='hunter-fuller';grooveMesh.material.side=THREE.DoubleSide;b.add(grooveMesh);
 const ric=mesh(new THREE.BoxGeometry(.44,.075,.1),trim,-.03,0,.14);b.add(ric);
 // A raised rib along the spine reads as the blunt back at game scale.
 const rib=link(b,[.175,0,.2],[.15,0,len*.84],.05,.04,trim,4);rib.scale.set(1,1,.9);
 const pommel=mesh(new THREE.OctahedronGeometry(.065,0),trim,0,.17,0);pommel.scale.set(.8,1.3,.8);g.add(pommel);
 g.userData.weaponColor=steel.color.getHex();return g;
}
// A stable procedural root is available immediately, including on 404/offline.
// Upgrading children preserves owner/guest/root visibility contracts.
let gsLoad, gsAsset;
export const hunterGSLoad = { status: 'idle', ms: 0, error: null };
export function loadHunterGS() {
 if (!gsLoad) {
  const start=performance.now(); hunterGSLoad.status='loading';
  gsLoad=new GLTFLoader().loadAsync(assetUrl(new URL('../assets/hunter-maria-gs.glb?v=20261114maria',import.meta.url).href))
   .then(asset=>{gsAsset=asset;hunterGSLoad.status='ready';hunterGSLoad.ms=performance.now()-start;return asset;})
   .catch(error=>{hunterGSLoad.status='failed';hunterGSLoad.error=String(error);return null;});
 }
 return gsLoad;
}
let bowLoad, bowAsset, paladinBowLoad;
export const paladinBowLoadState = { status: 'idle', error: null };
function loadPaladinBow() {
 if (!paladinBowLoad) {
  paladinBowLoadState.status='loading';
  paladinBowLoad=new GLTFLoader().loadAsync(new URL('../assets/hunter-bow.glb?v=20261114r11',import.meta.url).href)
   .then(asset=>{paladinBowLoadState.status='ready';return asset;})
   .catch(error=>{paladinBowLoadState.status='failed';paladinBowLoadState.error=String(error);return null;});
 }
 return paladinBowLoad;
}
export const hunterBowLoad = { status: 'idle', ms: 0, error: null };
export function loadHunterBow() {
 if (!bowLoad) {
  const start=performance.now(); hunterBowLoad.status='loading';
  bowLoad=new GLTFLoader().loadAsync(assetUrl(new URL('../assets/hunter-erika-bow.glb?v=20261115er',import.meta.url).href))
   .then(asset=>{bowAsset=asset;hunterBowLoad.status='ready';hunterBowLoad.ms=performance.now()-start;return asset;})
   .catch(error=>{hunterBowLoad.status='failed';hunterBowLoad.error=String(error);return null;});
 }
 return bowLoad;
}
let dbLoad, dbAsset, paladinDbLoad;
export const paladinDbLoadState = { status: 'idle', error: null };
function loadPaladinDb() {
 if (!paladinDbLoad) {
  paladinDbLoadState.status='loading';
  paladinDbLoad=new GLTFLoader().loadAsync(new URL('../assets/hunter-db.glb?v=20261114r11',import.meta.url).href)
   .then(asset=>{paladinDbLoadState.status='ready';return asset;})
   .catch(error=>{paladinDbLoadState.status='failed';paladinDbLoadState.error=String(error);return null;});
 }
 return paladinDbLoad;
}
export const hunterDbLoad = { status: 'idle', ms: 0, error: null };
export function loadHunterDb() {
 if (!dbLoad) {
  const start=performance.now(); hunterDbLoad.status='loading';
  dbLoad=new GLTFLoader().loadAsync(assetUrl(new URL('../assets/hunter-arissa-db.glb?v=20261115vf',import.meta.url).href))
   .then(asset=>{dbAsset=asset;hunterDbLoad.status='ready';hunterDbLoad.ms=performance.now()-start;return asset;})
   .catch(error=>{hunterDbLoad.status='failed';hunterDbLoad.error=String(error);return null;});
 }
 return dbLoad;
}
// Bow prop in left-hand socket space: +Y limb, grip at origin, belly to -X.
function hunterBowProp(dark,trim,steel,look){
 const g=G();
 horn(g,[[.22,-.62,.02],[.12,-.5,.01],[.02,-.28,0],[0,0,0],[.02,.28,0],[.12,.5,.01],[.22,.62,.02]],.05,steel);
 link(g,[0,-.08,-.02],[0,.08,-.02],.055,.055,dark);
 // Element line and grade dress the bow (raw: per-tier steel fins from rank 2).
 const obj=typeof look==='object'&&look;dressBow(g,obj?obj.elem:'raw',obj?obj.tier:look,steel,trim);
 g.userData.weaponColor=steel.color.getHex();return g;
}
// dye: the scarf colour id (dye.js), or 'none'; absent means the default colour.
export function buildHunter(wt,wTier,aTier,dye,tro) {
 return wt==='hm' ? buildHunterHammer(wTier,aTier,dye,tro) : wt==='ln' ? buildHunterLance(wTier,aTier,tro) : wt==='gs' ? buildHunterGS(wTier,aTier,dye,tro) : wt==='bow' ? buildHunterBow(wTier,aTier,dye,tro) : (wt==='db'||wt==='kt') ? buildHunterDb(wTier,aTier,dye,tro,wt==='kt') : buildProceduralHunter(wt,wTier,aTier);
}
// Cached textures belong to the page template; geometry/material/skeleton to actor.
function releaseHunterTree(root) {
 const geometries=new Set(), materials=new Set(), skeletons=new Set();
 root.traverse(o=>{if(o.geometry)geometries.add(o.geometry);for(const m of (Array.isArray(o.material)?o.material:[o.material]))if(m)materials.add(m);if(o.skeleton)skeletons.add(o.skeleton);});
 geometries.forEach(g=>g.dispose());materials.forEach(m=>m.dispose());skeletons.forEach(s=>s.dispose());
}
export function disposeHunterActors(scene) {
 const actors=[];scene.traverse(o=>{if(o.userData.disposeHunter)actors.push(o.userData.disposeHunter);});
 actors.forEach(dispose=>dispose());
}
export function buildHunterBow(wTier,aTier,dye,tro) {
 const H=buildProceduralHunter('bow',wTier,aTier);H.weaponColor=wcol(wTier);
 H.skin='procedural';H.skinState='loading';let disposed=false;
 H.dispose=()=>{if(disposed)return;disposed=true;H.skinState='disposed';
  H.bow?.mixer.stopAllAction();if(H.bow)H.bow.mixer.uncacheRoot(H.bow.model);
  releaseHunterTree(H.root);H.root.clear();H.bow=null;
 };
 H.root.userData.disposeHunter=H.dispose;
 H.root.addEventListener('removed',H.dispose);
 const upgrade=(asset,erika)=>{
  if(!asset||disposed||(!erika&&H.skin==='erika'))return H;
  const model=cloneSkeleton(asset.scene);
  model.traverse(o=>{if(o.isMesh){o.geometry=o.geometry.clone();o.material=(Array.isArray(o.material)?o.material:[o.material]).map(source=>erika?source.clone():paladinMaterial(source,aTier));if(o.material.length===1)o.material=o.material[0];o.castShadow=true;o.frustumCulled=false;}});
  model.updateMatrixWorld(true);
  if(erika){attachArmorKit(model,aTier,'erika',ARMOR_COL[aTier-1]);attachScarf(model,'erika',dye);attachTrophy(model,'erika',tro);}
  const bow=hunterBowProp(M(0x283238),M(aTier>=5?0xe8c35a:0xc6a77b,{metalness:.5}),M(wcol(wTier),{metalness:.6,roughness:.3}),wTier);
  const next=createBowMotion(model,asset.animations,bow,{erika});
  H.bow?.mixer.stopAllAction();if(H.bow)H.bow.mixer.uncacheRoot(H.bow.model);
  releaseHunterTree(H.root);H.root.clear();H.bow=next;H.root.add(model);
  H.skin=erika?'erika':'paladin';return H;
 };
 if(bowAsset){upgrade(bowAsset,true);H.skinState='ready';H.ready=Promise.resolve(H);}
 else {
  // Keep the existing Paladin path live while the larger original streams.
  const fallback=loadPaladinBow().then(asset=>upgrade(asset,false));
  H.ready=loadHunterBow().then(async asset=>{
   if(disposed)return H;
   if(asset){upgrade(asset,true);H.skinState='ready';}
   else {await fallback;if(!disposed)H.skinState='fallback';}
   return H;
  });
 }
 return H;
}
// Curved, faceted blade with a bright edge and a lacquered braided grip.
function katanaSheath(){
 const g=G();g.name='moon-saya';
 const lacquer=M(0x34508c,{metalness:.25,roughness:.35}),gold=M(0xf4bf69,{metalness:.55}),cord=M(0xc23a2c,{metalness:0,roughness:.8});
 const at=t=>[-.153*t*t,-1.43*t,0],r=t=>.061-.02*t;
 for(let i=0;i<10;i++)link(g,at(i/10),at((i+1)/10),r(i/10),r((i+1)/10),lacquer,8);
 // Model pass 2026-12-27: brighter lacquer, a red cord bound below the mouth, a mid band
 // and a long gold end cap, so the scabbard reads on the hip from behind.
 for(const t of [0,.075,.47,.5,.72])link(g,at(t),at(t+.018),r(t)+.007,r(t)+.007,gold,8);
 link(g,at(.9),at(1),r(.9)+.006,r(1)+.004,gold,8);
 for(const t of [.13,.165,.2])link(g,at(t),at(t+.022),r(t)+.012,r(t)+.012,cord,8);
 const knob=mesh(new THREE.BoxGeometry(.03,.05,.03),gold);knob.position.set(...at(.15));knob.position.z+=.065;g.add(knob);
 batch(g);return g;
}
function katana(color) {
 const g=G(),gold=M(0xffcc63,{metalness:.46}),wrap=M(0x221931);
 g.name='moon-reed';
 const rings=Array.from({length:13},(_,i)=>{
   const t=i/12;
   return [.14+1.4*t,-.153*t*t,.017*(1-t*.6),i===12 ? .002:.052-.019*t];
 });
 for(const edge of [false,true]){
   const geo=loft(edge?rings.map(([z,y,w,h])=>[z,y+h*.78,w*.64,h*.32]):rings,6);
   geo.rotateX(Math.PI/2);
   // Local longitudinal axis is -Y. Put the ridge on the cutting-edge axis (+X).
   geo.rotateY(Math.PI/2);
   g.add(mesh(geo,M(edge?0xfffae7:color,{metalness:.38,roughness:.26})));
 }
 link(g,[0,.27,0],[0,-.139,0],.036,.039,wrap,8);
 for(let i=0;i<7;i++)link(g,[0,.235-i*.05,0],[0,.225-i*.05,0],.039,.039,gold,7);
 // Guard (model pass 2026-12-27): a dark iron tsuba with a gold rim, a gold collar on the
 // blade and gold ornaments under the wrap, in place of one plain gold disc.
 const iron=M(0x2c2a33,{metalness:.55,roughness:.45});
 link(g,[0,-.11,0],[0,-.142,0],.108,.11,iron,12);
 const rim=mesh(new THREE.TorusGeometry(.11,.012,4,12),gold,0,-.126,0);rim.rotation.x=Math.PI/2;g.add(rim);
 const collar=mesh(new THREE.BoxGeometry(.12,.06,.05),gold,0,-.175,0);g.add(collar);
 for(const s of [-1,1]){const o=mesh(new THREE.OctahedronGeometry(.022,0),gold,s*.038,.06,0);o.scale.set(.6,1.5,.9);g.add(o);}
 link(g,[0,.27,0],[0,.3,0],.043,.043,gold,8);
 batch(g);return g;
}
export function buildHunterDb(wTier,aTier,dye,tro,single=false) {
 const H=buildProceduralHunter(single?'kt':'db',wTier,aTier);H.weaponColor=wcol(wTier);
 H.skin='procedural';H.skinState='loading';let disposed=false;
 H.dispose=()=>{if(disposed)return;disposed=true;H.skinState='disposed';
  H.db?.mixer.stopAllAction();if(H.db)H.db.mixer.uncacheRoot(H.db.model);
  releaseHunterTree(H.root);H.root.clear();H.db=null;
 };
 H.root.userData.disposeHunter=H.dispose;
 H.root.addEventListener('removed',H.dispose);
 const upgrade=(asset,arissa)=>{
  if(!asset||disposed||(!arissa&&H.skin==='arissa'))return H;
  const model=cloneSkeleton(asset.scene);
  model.traverse(o=>{if(o.isMesh){o.geometry=o.geometry.clone();o.material=(Array.isArray(o.material)?o.material:[o.material]).map(source=>arissa?source.clone():paladinMaterial(source,aTier));if(o.material.length===1)o.material=o.material[0];o.castShadow=true;o.frustumCulled=false;}});
  model.updateMatrixWorld(true);
  if(!single){if(arissa){attachArmorKit(model,aTier,'arissa',ARMOR_COL[aTier-1]);attachScarf(model,'arissa',dye);attachTrophy(model,'arissa',tro);}}
  const db={};
  for(const side of ['Right','Left']){
   // Curved diamond-section blade with guard and pommel (tip along -Y).
   const blade=single?(side==='Right'?katana(wcol(wTier)):katanaSheath()):buildDualBlade(wcol(wTier),aTier>=5?0xe8c35a:0xc6a77b);
   db[side]=blade;
  }
  const next=createDbMotion(model,asset.animations,db,{arissa});
  H.db?.mixer.stopAllAction();if(H.db)H.db.mixer.uncacheRoot(H.db.model);
  releaseHunterTree(H.root);H.root.clear();H.db=next;H.root.add(model);
  if(single && arissa)next.fox=fitFox(H,aTier,dye,tro,ARMOR_COL[aTier-1]);
  H.skin=arissa?'arissa':'paladin';return H;
 };
 if(dbAsset){upgrade(dbAsset,true);H.skinState='ready';H.ready=Promise.resolve(H);}
 else {
  // Keep the existing Paladin path live while the larger original streams.
  const fallback=loadPaladinDb().then(asset=>upgrade(asset,false));
  H.ready=loadHunterDb().then(async asset=>{
   if(disposed)return H;
   if(asset){upgrade(asset,true);H.skinState='ready';}
   else {await fallback;if(!disposed)H.skinState='fallback';}
   return H;
  });
 }
 return H;
}
export function buildHunterGS(wTier,aTier,dye,tro) {
 const H=buildProceduralHunter('gs',wTier,aTier);H.weaponColor=wcol(wTier);
 const upgrade=asset=>{
  if(!asset)return H;
  const model=cloneSkeleton(asset.scene);
  // Existing scene disposal owns its resources, never the cached template.
  model.traverse(o=>{if(o.isMesh){o.geometry=o.geometry.clone();o.material=(Array.isArray(o.material)?o.material:[o.material]).map(source=>source.clone());if(o.material.length===1)o.material=o.material[0];o.castShadow=true;o.frustumCulled=false;}});
  attachArmorKit(model,aTier,'maria',ARMOR_COL[aTier-1]);attachScarf(model,'maria',dye);attachTrophy(model,'maria',tro);
  const sword=hunterBlade(G(),2.12,.23,M(0x283238),M(aTier>=5?0xe8c35a:0xc6a77b,{metalness:.5}),M(wcol(wTier),{metalness:.6,roughness:.3}),true);
  sword.rotation.set(0,0,0);
  H.gs=createGSMotion(model,asset.animations,sword,{maria:true});
  for(const c of [...H.root.children]){H.root.remove(c);c.traverse(o=>{o.geometry?.dispose();if(o.material)(Array.isArray(o.material)?o.material:[o.material]).forEach(m=>m.dispose());});}
  H.root.add(model); return H;
 };
 H.ready=gsAsset ? Promise.resolve(upgrade(gsAsset)) : loadHunterGS().then(upgrade);
 return H;
}
// Hammer hunter: Maria's two-handed clips with the code-built hammer in the
// greatsword socket. The slam steers the head (not a blade tip) to the floor.
export function buildHunterHammer(wTier,aTier,dye,tro) {
 const H=buildProceduralHunter('hm',wTier,aTier);H.weaponColor=wcol(wTier);
 const upgrade=asset=>{
  if(!asset)return H;
  const model=cloneSkeleton(asset.scene);
  model.traverse(o=>{if(o.isMesh){o.geometry=o.geometry.clone();o.material=(Array.isArray(o.material)?o.material:[o.material]).map(source=>source.clone());if(o.material.length===1)o.material=o.material[0];o.castShadow=true;o.frustumCulled=false;}});
  attachArmorKit(model,aTier,'maria',ARMOR_COL[aTier-1]);attachScarf(model,'maria',dye);attachTrophy(model,'maria',tro);
  const hammer=buildHammer(wcol(wTier),aTier>=5?0xe8c35a:0xc6a77b);
  if(tro==='plume')plumeCrest(hammer);
  H.gs=createGSMotion(model,asset.animations,hammer,{maria:true,slamLen:2.05,slamFloor:.42});
  for(const c of [...H.root.children]){H.root.remove(c);c.traverse(o=>{o.geometry?.dispose();if(o.material)(Array.isArray(o.material)?o.material:[o.material]).forEach(m=>m.dispose());});}
  H.root.add(model); return H;
 };
 H.ready=gsAsset ? Promise.resolve(upgrade(gsAsset)) : loadHunterGS().then(upgrade);
 return H;
}
// Lance hunter: the Paladin knight rig (already shipped as the sword-and-shield
// fallback) with a code-built lance and tower shield; armour tinted by tier.
export function buildHunterLance(wTier,aTier,tro) {
 const H=buildProceduralHunter('ln',wTier,aTier);H.weaponColor=wcol(wTier);
 let disposed=false;
 H.dispose=()=>{if(disposed)return;disposed=true;H.ln?.mixer.stopAllAction();if(H.ln)H.ln.mixer.uncacheRoot(H.ln.model);releaseHunterTree(H.root);H.root.clear();H.ln=null;};
 H.root.userData.disposeHunter=H.dispose;H.root.addEventListener('removed',H.dispose);
 const upgrade=asset=>{
  if(!asset||disposed)return H;
  const model=cloneSkeleton(asset.scene);
  model.traverse(o=>{if(o.isMesh){o.geometry=o.geometry.clone();o.material=(Array.isArray(o.material)?o.material:[o.material]).map(source=>paladinMaterial(source,aTier));if(o.material.length===1)o.material=o.material[0];o.castShadow=true;o.frustumCulled=false;}});
  model.updateMatrixWorld(true);
  const trim=aTier>=5?0xe8c35a:0xc6a77b;
  attachTrophy(model,'paladin',tro);
  const next=createLanceMotion(model,asset.animations,buildLance(wcol(wTier),trim),buildShield(wcol(wTier),trim,ARMOR_COL[aTier-1]));
  releaseHunterTree(H.root);H.root.clear();H.ln=next;H.root.add(model);return H;
 };
 H.ready=loadPaladinDb().then(upgrade);
 return H;
}
let warrokLoad = null, warrokAsset = null;
export const warrokLoadState = { status: 'idle', ms: 0, error: null };
export function loadWarrok() {
 if (warrokLoad) return warrokLoad;
 const start = performance.now(); warrokLoadState.status = 'loading';
 warrokLoad = new GLTFLoader().loadAsync(assetUrl(new URL('../assets/warrok.glb?v=20261114wk', import.meta.url).href))
  .then(asset => { warrokAsset = asset; warrokLoadState.status = 'ready'; warrokLoadState.ms = performance.now() - start; return asset; })
  .catch(error => { warrokLoadState.status = 'failed'; warrokLoadState.error = String(error); return null; });
 return warrokLoad;
}
// First chapter. One painted surface per moving joint. Keep horns detachable,
// mouth on its own hinge and tail links on the original cut sockets.
class WildSurface {
 constructor(){this.p=[];this.c=[];this.ix=[];}
 patch(rows,closed=true){
  const base=this.p.length/3,n=rows[0].length;
  for(const [i,row] of rows.entries())for(const [k,[v,c]] of row.entries()){
   this.p.push(v.x,v.y,v.z);this.c.push(c.r,c.g,c.b);
   if(i&&(closed||k<n-1)){
    const a=base+i*n+k,b=base+i*n+(k+1)%n;
    this.ix.push(a-n,b-n,a,a,b-n,b);
   }
  }
  if(closed)for(let i=1;i<n-1;i++){
   const a=base+n*(rows.length-1);
   this.ix.push(base,base+i+1,base+i,a,a+i,a+i+1);
  }
 }
 // Cross sections in a transported plane. A darker underside and bright ridges
 // are baked into vertex colors so each tuft needs no extra material or texture.
 sweep(path,normal=[0,1,0],n=8){
  let ref=new THREE.Vector3(...normal);
  const pts=path.map(v=>new THREE.Vector3(v[0],v[1],v[2]));
  this.patch(path.map(([, , ,w,h,hex],i)=>{
   const dir=pts[Math.min(i+1,pts.length-1)].clone().sub(pts[Math.max(0,i-1)]).normalize();
   if(Math.abs(ref.dot(dir))>.995)ref.set(0,0,1);
   if(Math.abs(ref.dot(dir))>.995)ref.set(1,0,0);
   const u=ref.clone().cross(dir).normalize();ref=dir.clone().cross(u).normalize();
   const color=new THREE.Color(hex);
   return Array.from({length:n},(_,k)=>{
    const a=k*2*Math.PI/n,x=Math.cos(a),y=Math.sin(a);
    return [pts[i].clone().addScaledVector(u,x*w).addScaledVector(ref,y*h),color.clone().multiplyScalar(.79+.31*y)];
   });
  }));
 }
 bulb([x,y,z],[w,h,l],col,n=8){
  this.sweep([-1.49,-.76,0,.76,1.49].map(a=>[x,y,z+l*Math.sin(a),w*Math.cos(a),h*Math.cos(a),col]),[0,1,0],n);
 }
 blade(a,b,w,palette,normal=[0,1,0],bow=0){
  const A=new THREE.Vector3(...a),B=new THREE.Vector3(...b),N=new THREE.Vector3(...normal).normalize();
  this.sweep([0,.32,.65,1].map((t,i)=>{
   const p=A.clone().lerp(B,t).addScaledVector(N,4*t*(1-t)*bow),r=w*[.46,1,.77,.012][i];
   return [p.x,p.y,p.z,r,r*.46,palette[[0,1,1,2][i]]];
  }),normal,5);
 }
 attach(parent,mat,name){
  const g=new THREE.BufferGeometry();
  g.setAttribute('position',new THREE.Float32BufferAttribute(this.p,3));
  g.setAttribute('color',new THREE.Float32BufferAttribute(this.c,3));
  g.setIndex(this.ix);g.computeVertexNormals();
  const o=mesh(g,mat);o.name=name;parent.add(o);return o;
 }
}

function firstChapterBeast(id,size){
 const boar=id==='bramble',frost=id==='legacy_frost',ember=id==='legacy_ember';
 const def=MONSTERS[id],d=def.dims,root=G(),body=G(0,d.h,0);
 const head=G(0,boar?-.2:frost?1.15:2.5,d.headZ-.7),jaw=G(0,-.35,.25);
 root.add(body);body.add(head);head.add(jaw);root.scale.setScalar(def.scale*size);
 const mat=M(0xffffff,{vertexColors:true,roughness:boar?.91:.58,side:THREE.DoubleSide});
 const ink=0x170f21,ivory=0xffedbe,eyeCol=boar?0xffac22:frost?0x70ffff:0xffc333;
 const eyeMat=M(0x251423,{emissive:eyeCol,emissiveIntensity:1.2});
 const base=boar?0x76402a:frost?0x477197:0x902536;
 const deep=boar?0x3a1c24:frost?0x152f5b:0x331329;
 const pale=boar?0xd58447:frost?0xd9ffff:0xff8033;
 const dark=[ink,deep,base],bright=[deep,base,pale],snow=[0x254e97,0x56cff4,0xf1ffff];
 const fire=[0x89122c,0xff5b13,0xffdb55], tusk=[0x6c3933,0xe8b368,ivory];
 const torso=new WildSurface(),face=new WildSurface(),chin=new WildSurface();
 const horns=[],legs=[],knees=[],wings=[],tail=[];
 const pair=[-1,1];
 function gaze(s,x,y,z,r){
  face.bulb([s*x,y,z],[1.34*r,1.27*r,1.34*r],ink);
  const eye=mesh(sph(r,9,6),eyeMat,s*(x+.57*r),y,z+.61*r);
  eye.scale.y=.85;head.add(eye);
  face.bulb([s*(x+1.08*r),y,z+1.31*r],[.31*r,.56*r,.34*r],ink);
  face.bulb([s*(x+1.15*r),y+.39*r,z+1.36*r],[.2*r,.2*r,.2*r],0xffffff,5);
 }
 function trophy(rows){
  const layer=new WildSurface();layer.sweep(rows,[0,0,1],10);
  const o=layer.attach(head,mat,'wild-horn'),[x,y,z]=rows[0];
  o.geometry.translate(-x,-y,-z);o.position.set(x,y,z);o.userData.breakable=true;horns.push(o);
 }
 if(boar){
  torso.sweep([[0,0,-2,.55,.62,deep],[0,.06,-1.58,1.08,1.01,base],[0,.06,-.83,1.24,1.11,base],[0,.23,.16,1.48,1.39,0x593024],[0,.27,.92,1.45,1.42,deep],[0,.15,1.54,1.03,1.12,base],[0,0,2.06,.77,.83,deep]],[0,1,0],12);
  // A shield of russet bristles runs back from the brow, tipped with dry grass.
  for(let j=-3;j<=3;j++)for(let i=0;i<9;i++){
   const x=j*.249,z=1.63-i*.344,y=1.24-.37*x*x-.084*Math.pow(z-.55,2);
   torso.blade([x,y,z],[x*1.32,y+.98-.096*Math.abs(j)-i*.032+.075*Math.sin(j*9+i*5),z-.85],.22,
    j===0?[ink,0x5e2926,0xffb65e]:[ink,0x351c28,i%2?0xa74829:0x783726],[0,1,0],.11);
  }
  face.sweep([[0,.17,-.92,.83,.88,deep],[0,.19,-.28,1.04,.921,base],[0,.1,.36,.925,.711,0x994b28],[0,-.037,.89,.616,.506,base],[0,-.15,1.35,.547,.4,0xbf7951],[0,-.16,1.54,.48,.33,deep]],[0,1,0],12);
  face.sweep([[0,-.15,1.28,.47,.334,0x48222b],[0,-.15,1.51,.622,.423,0x71343a],[0,-.15,1.654,.568,.364,0xca735d],[0,-.15,1.688,.47,.302,0xac5350]],[0,1,0],12);
  chin.sweep([[0,.02,-.56,.7,.323,deep],[0,-.107,.35,.727,.3,base],[0,-.168,1,.504,.204,0x965332],[0,-.092,1.25,.392,.119,0xd78a53]]);
  chin.blade([0,.071,-.16],[0,.038,1.137],.331,[0x44172a,0xb74b4b,0xe6876f],[0,1,0],.065);
  for(const s of pair){
   chin.blade([s*.427,.006,.544],[s*.453,.283,.672],.083,tusk,[s,0,0],.037);
   face.bulb([s*.233,-.139,1.68],[.121,.178,.052],ink);
   gaze(s,.686,.225,.655,.123);
   face.blade([s*.201,.288,1.006],[s*1.031,.609,.058],.178,[deep,0x622e22,0xf8c581],[0,1,0],.056);
   face.blade([s*.623,.464,-.16],[s*1.265,1.237,-.55],.332,dark,[0,0,1],.07);
   face.blade([s*.711,.594,-.03],[s*1.191,1.15,-.423],.2,[0x301322,0xc05946,0xf59d72],[0,0,1],.04);
   for(let i=0;i<6;i++){
    const y=.204-i*.15;
    face.blade([s*.698,y,.504],[s*(1.314-.03*i),y-.27-i*.053,-.477],.223,i%2?bright:[deep,0x8c4325,0xffc06d],[s,0,0],.19);
   }
   trophy([[s*.426,-.39,.907,.213,.247,0x66352d],[s*.673,-.376,1.176,.237,.221,0xb58047],[s*.906,-.228,1.404,.202,.188,0xf1b969],[s*1.049,.051,1.532,.167,.158,ivory],[s*1.065,.425,1.566,.102,.111,ivory],[s*.882,.806,1.427,.002,.002,0xfff6de]]);
   face.blade([s*.624,-.284,.61],[s*1.217,.022,.967],.109,tusk,[0,1,0],-.063);
   for(let i=0;i<3;i++){
    const z=.921-i*.269;
    torso.blade([s*1.159,.937,z],[s*1.518,.523,z-.208],.057,[0x913938,0xe8a869,0xffdb9e],[s,0,0],.078);
   }
   for(let i=0;i<7;i++){
    const z=1.346-i*.425;
    for(let j=0;j<3;j++){
     const x=1.21-.185*Math.pow(z-.24,2)-j*.022;
     torso.blade([s*x,1-j*.395,z],[s*(x+.36),.178-j*.419,z-.59],.269,(i+j)%3?bright:[deep,0x632d25,0xbc6639],[s,0,0],.193);
    }
   }
  }
  for(let i=-2;i<=2;i++)face.blade([i*.2,.57,.54],[i*.305,1.323-.092*Math.abs(i),-.46],.218,dark,[0,1,0],.21);
 }
 if(frost){
  torso.sweep([[0,.34,-2.17,.5,.53,deep],[0,.41,-1.43,.979,.885,base],[0,.221,-.621,.817,.674,base],[0,.284,.36,.996,.935,0x6ba3c3],[0,.454,1.17,1.154,1.161,base],[0,.825,1.83,.839,.95,deep],[0,1.183,2.375,.571,.55,0x7896c1]],[0,1,0],12);
  // The white mask continues into the ruff; the eyes sit in a dark band.
  face.sweep([[0,0,-.835,.644,.713,base],[0,.117,-.27,.732,.655,0x87b3d3],[0,.078,.333,.567,.493,0xc4f3ff],[0,.022,.678,.37,.315,0x61b2dc],[0,-.068,1.31,.27,.18,0xe6ffff],[0,-.106,1.519,.239,.154,deep]]);
  face.bulb([0,-.021,1.499],[.242,.167,.16],ink);
  chin.sweep([[0,.12,-.548,.483,.185,deep],[0,.058,.252,.38,.16,0x7fb4c9],[0,-.002,.94,.231,.11,0xd4ffff],[0,.04,1.183,.152,.085,base]]);
  for(const s of pair){
   face.blade([s*.16,.146,.844],[s*.734,.227,-.151],.21,dark,[s,0,0],.052);
   gaze(s,.466,.198,.49,.091);
   face.blade([s*.184,.197,.803],[s*.763,.531,-.29],.113,snow,[0,1,0],.076);
   face.blade([s*.371,.302,-.113],[s*.827,1.163,-.495],.251,dark,[0,0,1],.063);
   face.blade([s*.415,.419,.022],[s*.784,1.064,-.345],.139,snow,[0,0,1],.04);
   trophy([[s*.327,.41,.005,.17,.19,0x112a50],[s*.574,.746,-.042,.158,.149,0x328ec8],[s*.63,1.037,-.3,.097,.095,0x85eeff],[s*.52,1.218,-.68,.002,.002,0xffffff]]);
   for(let i=0;i<4;i++){
    const y=.01-i*.143;
    face.blade([s*.417,y+.112,.318],[s*(.99-i*.082),y-.35,-.57],.207,[0x5485b4,0xd1faff,0xffffff],[s,0,0],.134);
   }
   for(let i=0;i<5;i++){
    const z=1.513-i*.687;
    torso.blade([s*.47,.593,z],[s*1.028,.074,z-.464],.234,i%2?dark:snow,[s,0,0],.229);
   }
  }
  for(let i=0;i<21;i++){
   const a=i*2*Math.PI/21,x=Math.sin(a),y=Math.cos(a),q=1.376+Math.cos(3*a)*.13;
   face.blade([x*.474,y*.457,-.377],[x*q,y*q*.91,-1.266-.247*Math.sin(7*a)],.318,i%3?snow:dark,[x,y,0],.116);
  }
  for(let j=0;j<8;j++)torso.blade([0,.882,1.55-j*.424],[0,2.28-.134*j,.632-j*.424],.294,j%2?snow:bright,[0,1,0],.16);
 }
 if(ember){
  torso.sweep([[0,-.19,-2.098,.641,.567,deep],[0,.27,-1.226,1.397,1.088,base],[0,.623,-.23,1.526,1.341,0xb54022],[0,.995,.73,1.162,1.346,base],[0,1.495,1.366,.81,1.052,deep],[0,2.11,1.874,.639,.808,base],[0,2.45,2.745,.559,.617,0x622237]],[0,1,0],12);
  for(let i=0;i<8;i++){
   const f=i/7;
   torso.bulb([0,-.572+f*2.66,.324+f*2.175],[.934-f*.483,.335,.591-f*.209],i%2?0xeb7935:0xbd4b22);
  }
  for(let i=0;i<10;i++){
   const y=2.548-.132*i-.009*i*i,z=1.17-.348*i;
   torso.blade([0,y-.414,z],[0,y+.61-.046*i,z-.69],.313,fire,[0,1,0],.081);
  }
  face.sweep([[0,.014,-.945,.525,.436,deep],[0,.084,-.24,.715,.606,0x822132],[0,.09,.403,.633,.448,base],[0,.016,.977,.428,.309,0xbc3f1e],[0,-.025,1.394,.401,.258,0x5b1830],[0,-.078,1.645,.292,.172,deep]]);
  chin.sweep([[0,.042,-.698,.55,.329,ink],[0,-.048,.136,.591,.229,base],[0,-.087,.83,.341,.139,0x9b3426],[0,-.01,1.32,.299,.133,0xf08428]]);
  chin.blade([0,.121,-.382],[0,.126,1.28],.25,fire,[0,1,0],.036);
  face.blade([0,.29,.819],[0,.992,-.45],.187,fire,[0,1,0],.142);
  for(const s of pair){
   gaze(s,.54,.19,.61,.132);
   face.bulb([s*.228,.131,1.397],[.091,.049,.117],ink);
   face.blade([s*.18,.196,1.011],[s*.821,.667,-.423],.151,fire,[0,1,0],.109);
   for(let i=0;i<4;i++)face.blade([s*.539,.211-i*.178,.292],[s*(.987-i*.06),.648-i*.289,-.857],.184,i%2?dark:fire,[s,0,0],.131);
   trophy([[s*.361,.317,-.151,.26,.259,0x251023],[s*.61,.716,-.379,.263,.22,0x5a1729],[s*.777,1.055,-.831,.207,.16,0xa4371f],[s*.78,1.511,-1.105,.129,.127,0xff8c25],[s*.56,1.886,-.91,.002,.002,0xffed83]]);
   for(let i=0;i<7;i++){
    const f=i/6;
    const x=.718-.311*f,y=.423+f*1.998,z=1.59+f*1.115;
    torso.blade([x*s,y,z],[(x+.274)*s,y-.333,z+.307],.226,i%2?[0x471321,0xaa2726,0xffac44]:fire,[0,0,1],.147);
   }
   for(let i=0;i<4;i++){
    const z=.57-i*.436;
    torso.blade([1.113*s,1.23,z],[1.569*s,.704,z-.571],.228,[0x35182d,0x8b1d28,0xfb7634],[s,0,0],.159);
   }
   // Bat-like radial fan with bowed membranes between the knuckles.
   const w=G(s*.68,1.7,.1),web=new WildSurface();body.add(w);wings.push(w);
   const wrist=new THREE.Vector3(s*1.522,1.071,-.134);
   const tips=[[s*3.82,2.415,-.683],[s*3.633,-.113,-1.263],[s*2.718,-.789,-1.487],[s*1.469,-1.041,-1.516],[0,-.799,-.734]].map(v=>new THREE.Vector3(...v));
   for(let j=0;j<tips.length-1;j++){
    const rows=[];
    for(let i=0;i<=6;i++){
     const t=.018+.982*i/6,row=[];
     for(let k=0;k<=6;k++){
      const f=k/6,sag=Math.sin(f*Math.PI);
      const pt=wrist.clone().lerp(tips[j].clone().lerp(tips[j+1],f),t*(1-.211*sag*t));
      pt.z+=.237*sag*Math.sin(t*Math.PI);
      const col=new THREE.Color(0x341027).lerp(new THREE.Color(0xe94014),sag*.38+t*.43).lerp(new THREE.Color(0xffaf2f),Math.pow(t,6)*(.21+.46*sag));
      row.push([pt,col]);
     }
     rows.push(row);
    }
    web.patch(rows,false);
   }
   web.sweep([[0,0,0,.29,.26,base],[s*.626,.341,.074,.202,.173,deep],[...wrist.toArray(),.182,.182,base]]);
   web.blade(wrist.toArray(),[s*1.805,1.62,.221],.145,tusk,[0,0,1],.08);
   for(let i=0;i<tips.length;i++){
    const v=tips[i],mid=wrist.clone().lerp(v,.53);
    web.sweep([[...wrist.toArray(),.141,.132,deep],[...mid.toArray(),.087,.092,i===0?0xca4122:0x481c29],[...v.toArray(),.025,.028,0xffbe4a]]);
   }
   web.attach(w,mat,'ember-fan');
  }
 }
 if(!boar)for(const s of pair)for(let i=0;i<5;i++){
  const x=(ember?.478:.311)-i*(ember?.047:.03),z=.561+i*.229,y=ember?-.18:-.133;
  face.sweep([[s*x,y,z,.071,.075,0xd88750],[s*x,y-.099,z,.051,.057,ivory],[s*x,y-(i===1?.358:.164),z-.059,.001,.001,0xfff5ce]],[1,0,0],5);
 }
 for(const zSide of ember?[-1]:[1,-1])for(const s of pair){
  const y=boar?-.65:frost?.25:.05,len=d.h+y,z=ember?-1:zSide*d.legZ;
  const leg=G(s*d.legX,y,z),knee=G(s*.09,-len*.47,boar?0:-.28);
  body.add(leg);leg.add(knee);legs.push(leg);knees.push(knee);
  const upper=new WildSurface(),lower=new WildSurface();
  const r=boar?.43:frost?.347:.526,ankle=boar?.249:frost?.159:.197;
  const foot=-len*.53;
  upper.sweep([[-s*.218,r*1.62,-zSide*.236,r*.625,r*.93,deep],[-s*.093,r*.583,0,r*1.16,r*1.24,base],[0,0,0,r,r,base],[s*.09,-len*.46,knee.position.z,r*.73,r*.72,deep]],[0,0,1],9);
  for(let i=0;i<3;i++)upper.blade([0,.38-i*r*.59,.082],[s*r*1.126,.31-i*r*.581,-r*.735],r*.526,boar?bright:frost?snow:fire,[s,0,0],.147);
  lower.sweep([[0,.054,0,r*.715,r*.71,deep],[0,foot*.23,0,ankle*1.21,ankle*1.173,base],[0,foot*.69,boar?0:.144,ankle,ankle,deep],[0,foot+(boar?.201:.113),boar?.055:.31,ankle,boar?.168:ankle,ink]],[0,0,1],9);
  if(boar){
   for(const t of pair)lower.sweep([[.11*t,foot+.179,-.138,.117,.139,deep],[.138*t,foot+.149,.136,.145,.15,0x3d292c],[.141*t,foot+.112,.399,.128,.11,0x201727],[.166*t,foot+.08,.463,.081,.065,ink]]);
  }else{
   lower.bulb([0,foot+.166,.36],[.291,.175,.38],frost?0xcbeaff:base);
   for(const t of [-1,0,1]){
    lower.bulb([.178*t,foot+.117,.523],[.122,.121,.203],frost?0xe3faff:deep);
    lower.sweep([[t*.18,foot+.15,.55,.077,.078,deep],[t*.19,foot+.133,.718,.063,.06,ivory],[t*.209,foot+.03,.844,.002,.002,ink]],[0,1,0],5);
   }
  }
  upper.attach(leg,mat,'wild-haunch');lower.attach(knee,mat,'wild-foot');
 }
 const tailRoot=G(0,boar?-.1:frost?.35:-.2,-d.hz*.88),L=d.tailLen/d.tailN;
 body.add(tailRoot);let last=tailRoot;
 for(let i=0;i<d.tailN;i++){
  const seg=G(0,0,i?-L:0),a=new WildSurface(),r=d.tailW*(1-i/d.tailN*.82);
  last.add(seg);last=seg;tail.push(seg);
  a.sweep([[0,0,.102,r,r,deep],[0,.036,-L*.44,r*.93,r*.89,base],[0,.03,-L,r*.64,r*.64,deep]]);
  if(frost || i===d.tailN-1)for(let j=-2;j<=2;j++){
   const f=j*1.256;
   a.blade([Math.cos(f)*r*.48,Math.sin(f)*r*.48,0],[Math.cos(f)*r,Math.sin(f)*r,-L*1.51],r*.649,boar?dark:frost?snow:fire,[Math.cos(f),Math.sin(f),0],.09);
  }
  if(ember)a.blade([0,r*.561,0],[0,r+.54,-L*.988],.142,fire);
  a.attach(seg,mat,'wild-tail');
 }
 torso.attach(body,mat,'wild-body');face.attach(head,mat,'wild-face');chin.attach(jaw,mat,'wild-jaw');
 return {root,body,head,jaw,legs,knees,wings,tail,tailRoot,horns,headBaseY:head.position.y,brokenHornMat:M(0xffdda0,{emissive:0xff7a35,emissiveIntensity:.5}),eyeMat,eyeCol};
}

// size: this hunt's monster size (1 = authored); built in, so floors and sockets stay exact.
export function buildMonster(id,size=1){
 if(MONSTERS[id]?.actor)return buildMonsterActor(id,MONSTERS[id].dims.h*2*MONSTERS[id].scale*size);
 if (id === 'warrok') return buildWarrok(size);
 if(['bramble','legacy_frost','legacy_ember'].includes(id))return firstChapterBeast(id,size);
 const d=MONSTERS[id].dims,root=G(),body=G(0,d.h,0);root.add(body);
 const archetype=MONSTERS[id].archetype||id,boar=archetype==='boar',frost=archetype==='frost',ember=archetype==='ember';
 const C=boar?[0x624731,0x352f2a,0xdac49c,0xffd36b]:frost?[0xc4d9e2,0x48667d,0x8ad9ea,0x88eaff]:[0x943e32,0x352f44,0xe6a36b,0xffb23a];
 const ma=M(C[0]),mb=M(C[1]),mc=M(C[2]),black=M(0x17242b),tooth=M(0xf4e5c2),eyeMat=M(0x141c22,{emissive:C[3],emissiveIntensity:1.2});
 const rings=boar?[[-2,-.2,.55,.65],[-1.2,0,1.3,1.05],[.3,.25,1.5,1.45],[1.25,.1,1.15,1.25],[1.9,-.12,.68,.7]]:frost?[[-2.2,.35,.48,.55],[-1.25,.45,.7,.65],[.25,.4,.75,.75],[1.2,.65,.85,.95],[1.85,.9,.5,.7]]:[[-2,-.25,.6,.65],[-1.1,.05,1.25,1.15],[0,.9,1.1,1.5],[.9,1.65,.75,1.3],[1.4,2.25,.5,.85]];
 body.add(mesh(loft(rings),ma));
 // A continuous ventral keel gives intentional tonal planes, not a second oval.
 body.add(mesh(loft(boar?[[-1.5,-.55,.7,.3],[.4,-.7,1.05,.35],[1.5,-.35,.45,.3]]:frost?[[-1.8,.05,.4,.3],[.1,-.12,.55,.3],[1.5,.25,.45,.4]]:[[-1,-.6,.6,.35],[.25,.2,.65,.6],[1.35,1.7,.35,.6]],6),mb));
 const head=G(0,boar?-.2:frost?1.15:2.5,d.headZ-.7);body.add(head);
 link(head,[0,-.15,-1.2],[0,.05,.1],boar?.7:frost?.48:.52,boar?.65:.4,ma);
 head.add(mesh(loft(boar?[[-.4,.05,.7,.6],[.65,-.03,.68,.48],[1.4,-.23,.5,.32],[1.65,-.2,.43,.3]]:frost?[[-.5,.1,.48,.55],[.3,.1,.53,.43],[1.1,-.08,.3,.22],[1.45,-.1,.22,.18]]:[[-.6,.1,.5,.55],[.2,.1,.58,.45],[1.05,-.12,.37,.28],[1.65,-.15,.18,.15]]),ma));
 head.add(mesh(loft([[1.38,-.16,.3,.22],[1.7,-.18,.26,.2]],6),black));
 const jaw=G(0,-.35,.25);head.add(jaw);jaw.add(mesh(loft([[-.35,0,.33,.12],[.8,-.02,.35,.13],[1.35,.04,.16,.07]],6),mb));
 for(const s of [-1,1]){head.add(mesh(sph(.105,5,3),eyeMat,s*(boar?.62:.46),.22,.47));link(head,[s*.22,.39,.1],[s*.6,.35,.6],.1,.045,mb);for(let i=0;i<3;i++)link(jaw,[s*.26,.13,.45+i*.25],[s*.25,.29,.46+i*.25],.065,0,tooth,4);}
 const horns=[];
 for(const s of [-1,1]){const h=G();head.add(h);const points=boar?[[s*.52,-.25,1.2],[s*.85,-.08,1.7],[s*.8,.45,1.98],[s*.59,.75,1.92]]:frost?[[s*.42,.38,-.2],[s*.66,.85,-.34],[s*.5,1.12,-.48]]:[[s*.45,.4,-.2],[s*.72,1.1,-.65],[s*.82,1.65,-1],[s*.52,1.95,-.92]];
 // Each breakable horn is one mesh so bilateral damage keeps the original contract.
 horn(h,points,boar?.19:frost?.15:.22,mc);batch(h);const hornMesh=h.children[0];head.attach(hornMesh);head.remove(h);const base=new THREE.Vector3(...points[0]);hornMesh.geometry.translate(-base.x,-base.y,-base.z);hornMesh.position.copy(base);hornMesh.userData.breakable=true;horns.push(hornMesh);
 const ear=mesh(loft([[-.1,0,.17,.12],[0,.48,.11,.16],[.12,.7,.015,.015]],5),mb,s*(boar?.65:.48),.45,-.25);ear.rotation.z=s*(boar?-.55:-.2);head.add(ear);}
 if(frost){for(let i=0;i<11;i++){const a=i/11*Math.PI*2;const y=Math.sin(a),x=Math.cos(a);horn(head,[[x*.45,y*.45,-.5],[x*.95,y*.95,-.8],[x*1.2,y*1.25,-1.25]],.29,i%3?mb:mc);}for(let i=0;i<5;i++)horn(body,[[0,1.05,1-i*.65],[.12,1.95-i*.08,.8-i*.65],[0,2.2-i*.1,.6-i*.65]],.19,mc);}
 if(boar){for(let i=0;i<8;i++)for(const s of [-1,1])horn(body,[[s*.25,1.45-i*.12,1-i*.36],[s*.45,1.95-i*.12,.85-i*.36],[s*.55,2.05-i*.12,.6-i*.36]],.15,mb);}
 const legs=[],knees=[];
 const coords=ember?[[1,-1],[-1,-1]]:[[1,1],[-1,1],[1,-1],[-1,-1]];
 for(const [sx,sz] of coords){const y=boar?-.65:frost?.25:.05,z=ember?-1:sz*d.legZ,x=sx*d.legX;const l=G(x,y,z);body.add(l);const len=d.h+y;const knee=G(sx*.09,-len*.47,boar?0:-.28);l.add(mesh(sph(boar?.36:ember?.5:.23),ma));link(l,[0,0,0],[sx*.09,-len*.47,boar?0:-.28],ember?.48:boar?.28:.2,boar?.22:.15,ma);l.add(knee);knee.add(mesh(sph(boar?.23:.19),mb));const ankle=[0,-len*.45,boar?.1:.32];link(knee,[0,0,0],ankle,boar?.2:.14,boar?.16:.11,mb);knee.add(mesh(loft([[-.16,-len*.45,.2,.13],[.3,-len*.45,.25,.12],[.6,-len*.46,.12,.07]],6),mb));for(const cx of [-.15,0,.15])link(knee,[cx,-len*.45,.38],[cx,-len*.48,.72],.075,0,tooth,4);legs.push(l);knees.push(knee);}
 const wings=[];
 if(ember){for(const s of [-1,1]){const w=G(s*.68,1.7,.1);body.add(w);const pts=[[0,0,0],[s*1.35,.8,-.2],[s*3.8,2.4,-.7],[s*3.1,.1,-1.15],[s*2.4,.4,-1.3],[s*1.5,-.8,-1.5],[s*.8,-.35,-1.1],[0,-.75,-.7]];const p=[];for(let i=1;i<pts.length-1;i++)p.push(...pts[0],...pts[i],...pts[i+1]);const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.computeVertexNormals();w.add(mesh(g,M(0xa76e58,{side:THREE.DoubleSide})));link(w,pts[0],pts[1],.23,.15,ma);link(w,pts[1],pts[2],.15,.025,mc);for(const i of [3,5,7])link(w,pts[1],pts[i],.07,.02,mb);horn(w,[pts[1],[s*1.6,1.3,0],[s*1.8,1.35,.3]],.13,tooth);wings.push(w);}}
 const tail=[],segLen=d.tailLen/d.tailN;let parent=G(0,boar?-.1:frost?.35:-.2,-d.hz*.88);body.add(parent);const tailRoot=parent;
 for(let i=0;i<d.tailN;i++){const sg=G(0,0,i?-segLen:0);parent.add(sg);const r=d.tailW*(1-i/d.tailN*.82);sg.add(mesh(loft([[.05,0,r,r*.85],[-segLen*.5,.04,r*.75,r*.65],[-segLen,.05,d.tailW*(1-(i+1)/d.tailN*.82),d.tailW*(1-(i+1)/d.tailN*.82)*.85]],6),i%2?mb:ma));if(!boar&&i>0)horn(sg,[[0,r,-segLen*.3],[0,r+.35,-segLen*.55],[0,r+.4,-segLen*.85]],r*.35,mc);tail.push(sg);parent=sg;}
 const tip=mesh(frost?cone(.22,.7,5):sph(boar?.18:.25),mb,0,0,-segLen);if(frost)tip.rotation.x=-Math.PI/2;parent.add(tip);root.scale.setScalar(MONSTERS[id].scale*size);batch(root);
 return {root,body,head,jaw,legs,knees,wings,tail,tailRoot,horns,headBaseY:head.position.y,brokenHornMat:M(0xffdda0,{emissive:0xff7a35,emissiveIntensity:.5}),eyeMat,eyeCol:C[3]};
}

// Giant bone cleaver for the Warrok greatsword clips (R13a, render-only).
// Socket space: grip point at origin, blade along +Y, flat normal +Z.
function buildWarrokCleaver() {
 const g=G(),bone=M(0xd9cfae,{roughness:.9}),dark=M(0x2b2620);
 link(g,[0,-.75,0],[0,.38,0],.048,.05,dark);
 g.add(mesh(sph(.08,5,3),bone,0,-.8,0));
 g.add(mesh(sph(.075,5,3),bone,0,.42,0));
 // Extend only the blade above its unchanged .35m root. The total palm-to-tip
 // target is 1.35*2 locally (4.86m at 1.8); blade span = 1.35*2-.35.
 const bladeFactor=2,bladeSpan=1.35*bladeFactor-.35;
 const b=mesh(loft([[0,0,.1,.03],[.35,0,.2,.028],[.8,0,.27,.024],[1,0,.03,.008]],6),bone,0,.35,0);
 b.name='warrok-cleaver-blade';b.scale.set(1.5,1.5,bladeSpan);
 b.rotation.set(-Math.PI/2,0,Math.PI);g.add(b);
 const tip=new THREE.Object3D();tip.name='warrok-weapon-tip';tip.position.set(0,1.35*bladeFactor,0);g.add(tip);
 const pommel=new THREE.Object3D();pommel.name='warrok-weapon-pommel';pommel.position.set(0,-.75,0);g.add(pommel);
 g.scale.setScalar(1.8); // scale around the unchanged measured palm grip
 // R21b: pose-only ground contact, AFTER the existing body-floor owner. Never
 // use last frame's shortened tip: reconstruct the full authored blade first.
 g.userData.bladeSpan=bladeSpan;
 const grip=new THREE.Vector3(),root=new THREE.Vector3(),fullTip=new THREE.Vector3();
 g.userData.groundClamp=()=>{
  g.updateWorldMatrix(true,false);
  const span=g.userData.bladeSpan;
  grip.set(0,0,0).applyMatrix4(g.matrixWorld);
  root.set(0,.35,0).applyMatrix4(g.matrixWorld);
  fullTip.set(0,.35+span,0).applyMatrix4(g.matrixWorld);
  // The grip-to-tip fraction is (grip.y-.02)/(grip.y-fullTip.y).
  // Convert to blade-root fraction: the .35-local rigid haft MUST NOT shrink.
  const fraction=fullTip.y<.02 ? THREE.MathUtils.clamp((root.y-.02)/(root.y-fullTip.y),.35,1) : 1;
  b.scale.z=span*fraction;tip.position.y=.35+span*fraction;
  b.updateMatrix();tip.updateMatrix();
  g.userData.bladeFraction=fraction;
  return fraction;
 };
 return g;
}
// Socket Group parented to the right-hand bone; measured on the bind pose, so
// no guessed constants: grip at palm centre, blade along the fist's knuckle
// line (Index1->Pinky1), flat normal along the palm normal. Bone space is cm,
// so the socket counter-scales to let children be authored in metres.
function warrokWeaponSocket(model) {
 const bones={};model.traverse(o=>{if(o.isBone)bones[o.name]=o;});
 const RH=bones['mixamorigRightHand'];
 const kn=['Index1','Middle1','Ring1','Pinky1'].map(n=>bones['mixamorigRightHand'+n]);
 if(!RH||kn.some(b=>!b)||!bones['mixamorigRightHandMiddle2'])return null;
 const palm=kn.reduce((a,b)=>a.add(b.position),new THREE.Vector3()).multiplyScalar(.125);
 const bladeAxis=kn[0].position.clone().sub(kn[3].position).normalize();
 const finger=bones['mixamorigRightHandMiddle2'].getWorldPosition(new THREE.Vector3()).sub(bones['mixamorigRightHandMiddle1'].getWorldPosition(new THREE.Vector3())).normalize().applyQuaternion(RH.getWorldQuaternion(new THREE.Quaternion()).invert());
 const normal=bladeAxis.clone().cross(finger).normalize();
 const socket=new THREE.Group();socket.name='warrok-weapon-socket';
 socket.scale.setScalar(1/RH.getWorldScale(new THREE.Vector3()).x);
 socket.position.copy(palm);
 const X=new THREE.Vector3().crossVectors(bladeAxis,normal).normalize();
 socket.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(X,bladeAxis,normal));
 const weapon=buildWarrokCleaver();socket.add(weapon);socket.userData.weapon=weapon;
 RH.add(socket);return socket;
}

// Warrok W Kurniawan skinned boss. A dim capsule stands in only while the local
// GLB streams in; the real model replaces it, so no fake anatomy is animated.
export function buildWarrok(size = 1) {
 const d = MONSTERS.warrok.dims, root = G(), body = G(0, d.h, 0); root.add(body);
 const ph = mesh(new THREE.CapsuleGeometry(d.bw * .7, d.h * .9, 4, 10), M(0x2c3428)); body.add(ph);
 const W = { root, body, head: body, jaw: G(), legs: [], knees: [], wings: [], tail: [], tailRoot: body, horns: [], headBaseY: 0, brokenHornMat: M(0x000000), eyeMat: M(0x000000), eyeCol: 0, warrok: null, weapon: null, weaponSocket: null };
 let disposed = false;
 W.dispose = () => {
  disposed = true; W.warrok?.mixer.stopAllAction();
  W.weaponSocket?.traverse(o => { o.geometry?.dispose(); (Array.isArray(o.material) ? o.material : [o.material]).forEach(m => m?.dispose()); });
 };
 const upgrade = asset => {
  if (!asset || disposed) return W;
  const model = cloneSkeleton(asset.scene);
  model.traverse(o => { if (o.isMesh) { o.castShadow = true; o.frustumCulled = false; } });
  // SkeletonUtils clones start with stale bone world matrices. Skinned bounds
  // read those matrices: update the whole hierarchy before measuring, otherwise
  // normalization grows Warrok ~236x and lifts his animated skin out of view.
  model.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(model);
  const h = box.max.y - box.min.y, k = (d.h * 2) / h * 1.25 * size; // render-only; simulation dims unchanged
  model.scale.setScalar(k); model.position.y = 0; // warrok.ground is the sole floor owner
  const socket = warrokWeaponSocket(model);
  if (socket) { W.weaponSocket = socket; W.weapon = socket.userData.weapon; }
  W.warrok = createWarrokMotion(model, asset.animations);
  // Keep the sole body-floor owner and its exact return value/behavior intact.
  // Both production sync and explicit paused-pose ground calls share this path.
  const ground=W.warrok.ground;
  W.warrok.ground=()=>{const supportMin=ground();W.weapon?.userData.groundClamp();return supportMin;};
  for (const c of [...body.children]) { body.remove(c); c.geometry?.dispose(); c.material?.dispose(); }
  body.position.y = 0; body.add(model); W.warrok.ground();
  return W;
 };
 W.ready = warrokAsset ? Promise.resolve(upgrade(warrokAsset)) : loadWarrok().then(upgrade);
 return W;
}

function hash(x, z) { const s = Math.sin(x * 127.1 + z * 311.7) * 43758.5453; return s - Math.floor(s); }
// Arena rocks (model pass 2026-12-27): a lumpy, chipped boulder instead of a plain
// dodecahedron. Each facet is shaded a little lighter or darker, and some carry the biome's
// lichen, snow or sand (on top when the stone sits upright, scattered when it is tumbled),
// baked as vertex colours so one instanced draw still draws every stone.
const ROCK_PATCH = { forest: 0x6e8f3e, swamp: 0x6f8a32, cliff: 0x9aab6a, shore: 0x5aa58a, snow: 0xf4f8fb, dune: 0xd9b27a };
function rockGeo(baseHex, patchHex, patchShare, seed, upright = false) {
 const geo = new THREE.IcosahedronGeometry(1, 1).toNonIndexed(), pos = geo.attributes.position, key = v => Math.round(v * 1000);
 for (let i = 0; i < pos.count; i++) {
  // Smooth lumps (low-frequency waves on the direction) plus a little grain, so the stone
  // reads as weathered rock rather than a cut gem.
  const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i), n = hash(key(x) + seed * 13, key(y) * 7 + key(z) * 3);
  const lump = Math.sin(x * 2.1 + seed) * Math.cos(z * 1.7 - seed * .7) + .6 * Math.sin(y * 2.6 + x * 1.3 + seed * 1.9);
  const k = .9 + lump * .12 + (n - .5) * .16; pos.setXYZ(i, x * k * 1.14, Math.max(y * k * .66, -.42), z * k * .96);
 }
 geo.computeVertexNormals();
 const base = new THREE.Color(baseHex), patch = patchHex != null ? new THREE.Color(patchHex) : null, col = new Float32Array(pos.count * 3), c = new THREE.Color();
 const a = new THREE.Vector3(), b = new THREE.Vector3(), d = new THREE.Vector3();
 for (let f = 0; f < pos.count; f += 3) {
  a.fromBufferAttribute(pos, f); b.fromBufferAttribute(pos, f + 1); d.fromBufferAttribute(pos, f + 2);
  const ny = b.sub(a).cross(d.sub(a)).normalize().y, r = hash(f + seed * 31, seed);
  c.copy(base).multiplyScalar(.9 + r * .16 + ny * .08);
  if (ny < -.3) c.multiplyScalar(.7);
  if (patch && (upright ? ny > .5 : r > 1 - patchShare)) c.lerp(patch, upright ? .5 : .6);
  for (let j = 0; j < 3; j++) c.toArray(col, (f + j) * 3);
 }
 geo.setAttribute('color', new THREE.BufferAttribute(col, 3)); return geo;
}

export const BIOMES = {
  forest: { sky: 0x9cc7d6, fog: [70, 170], g: [0x5d8a3c, 0x6f9a45, 0x7d8f4c], sun: 0xfff1cf, amb: [0xcfe8ff, 0x4a5a32], mote: 0xf5ffb0, far: 0x52706a },
  snow: { sky: 0xc3d6e6, fog: [55, 150], g: [0xeaf2f7, 0xd6e4ee, 0xc2d5e3], sun: 0xeaf4ff, amb: [0xdfeeff, 0x7d8ea0], mote: 0xffffff, far: 0x8ea6bb },
  volcano: { sky: 0x3b2226, fog: [50, 140], g: [0x3c3131, 0x4a3633, 0x2f2727], sun: 0xffb27a, amb: [0x8a5a50, 0x2a1512], mote: 0xff9a3c, far: 0x241416 },
  crystal: { sky: 0x231d3a, fog: [48, 135], g: [0x3a3c52, 0x43465e, 0x313246], sun: 0xe6dcff, amb: [0xb4bcff, 0x3a2e58], mote: 0x8ff0ff, far: 0x1c1733 },
  // 2026-12-13 additions: one arena per new monster.
  swamp: { sky: 0x6f7d63, fog: [40, 125], g: [0x3f4a2c, 0x4b5432, 0x353d27], sun: 0xe8f0c8, amb: [0xc9dcb0, 0x2f3420], mote: 0xc8ff6a, far: 0x3a4436, rock: 0x4a4a3c, tuft: 0x6d7a3a, pebble: 0x55584a, spot: 0x5c6e2a },
  cliff: { sky: 0xa7c6e0, fog: [80, 190], g: [0x7d8a6a, 0x8c9578, 0x6f7a63], sun: 0xfff6e2, amb: [0xdbe9ff, 0x56604c], mote: 0xffffff, far: 0x7d93ab, rock: 0x8a8d86, tuft: 0x9db06a, pebble: 0x9a9b92 },
  dune: { sky: 0xe7cf9f, fog: [70, 175], g: [0xd8b47a, 0xceaa6e, 0xe2c08a], sun: 0xfff0d0, amb: [0xffe7c0, 0x8a6a40], mote: 0xf3d9a4, far: 0xb08a5c, rock: 0xb98c58, tuft: 0x9a8a4c, pebble: 0xa9824f },
  shore: { sky: 0x8fc6d8, fog: [70, 170], g: [0xd9c99a, 0xc8b98a, 0xb5a77c], sun: 0xfffaf0, amb: [0xd8f2ff, 0x5a6a60], mote: 0xe9fbff, far: 0x5e8aa0, rock: 0x6c6a66, tuft: 0x6aa58a, pebble: 0x8d8a80, spot: 0x8aa8a0 },
  abyss: { sky: 0x0b1224, fog: [40, 120], g: [0x18203a, 0x1d2744, 0x141a30], sun: 0xb8d8ff, amb: [0x7fb4ff, 0x1a1030], mote: 0x7ff6ff, far: 0x0a0f1e, rock: 0x1c1f30, tuft: 0x3a4a7a, pebble: 0x23263a, spot: 0x2f6fae },
};

// One indexed template per instance batch. A zero-radius row is a single
// pole, not a ring of coincident vertices. Rows run from base to tip.
function fieldShape() {
  const vertices=[], colors=[], indices=[], color=new THREE.Color();
  function sweep(rows, sides, edge=null) {
    let prev, lastPole;
    rows.forEach(([x,y,z,rx,hex,rz=rx],k)=>{
      const start=vertices.length/3, pole=rx===0;
      color.setHex(hex);
      for(let j=0;j<(pole?1:sides);j++){
        const a=j*2*Math.PI/sides;
        const [scale,dy,tint]=edge&&!pole ? edge(j,k,a) : [1,0,1];
        vertices.push(x+rx*scale*Math.cos(a),y+dy,z+rz*scale*Math.sin(a));
        colors.push(color.r*tint,color.g*tint,color.b*tint);
      }
      if(k) for(let j=0;j<sides;j++){
        const next=(j+1)%sides;
        if(!pole) indices.push(prev+(lastPole?0:j),start+j,start+next);
        if(!lastPole) indices.push(start+(pole?0:next),prev+next,prev+j);
      }
      prev=start; lastPole=pole;
    });
  }
  function finish(){
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));
    g.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
    g.setIndex(indices); g.computeVertexNormals();
    return g;
  }
  return {sweep,finish};
}

function timber(kind,low){
  const {sweep,finish}=fieldShape();
  const drowned=kind==='swamp', snow=kind==='snow', wind=kind==='cliff';
  const wood=drowned?0x5a4937:0x805139, lean=wind ? .23:drowned ? .16:.045;
  const trunk=[[0,-.15,0,.13,0x231e20],[0,.09,0,.067,0x422e25],[-.028,.36,.025,.046,wood],
    [lean*.68,.6,0,.035,wood],[lean,drowned ? .95:.91,-.04,.009,drowned?0x968765:wood]];
  sweep(trunk,low?4:5);
  for(let j=0;j<3;j++){
    const a=j*2.094, at=(r,y,w,c)=>[Math.sin(a)*r,y,Math.cos(a)*r,w,c];
    sweep([at(.16,-.085,.085,0x292023),at(.073,.063,.046,0x422e25),at(0,.192,0,wood)],3);
    const f=j*.37, x=-.028+f*(lean*.68+.028), y=.36+.24*f, z=.025*(1-f);
    const side=j===1?-1:1, u=x+side*(drowned ? .25:.18), v=j===2?-.105:.082;
    const fork=[u,y+.09,v,.024,wood];
    if(drowned){
      sweep([[x,y,z,.04,wood],fork,[u+side*.073,y+.27,v*.84,0,0x99845b]],3);
      if(!low) sweep([fork,[u+side*.139,y+.19,v+.075,0,0x989364]],3);
      if(j===1) sweep([[lean*.68,.6,0,.035,wood],[-.065,.76,.025,.022,wood],[-.104,.92,0,0,0x837b4c]],3);
    }else sweep([[x,y-.08,z,.028,wood],[u,y+.055,v,0,0x795131]],3);
  }
  if(!drowned){
    // Overlapping fans spiral around the leader. Each has a deep shaded
    // underside and a high snow line, instead of alternating solid cones.
    const dark=snow?0x153442:0x102e26, green=wind?0x2d5b47:0x235637;
    const count=low?7:9;
    for(let i=0;i<count;i++){
      const t=i/count,a=2.4*i, dx=Math.sin(a),dz=Math.cos(a);
      const y=.272+.482*t, w=.36-.175*t;
      const x=lean*(.32+.68*t)-.035*(1-t);
      const tip=snow?0xf5fbff:wind?0x89af69:0x90bd50;
      const rim=snow?0xc2d9e5:green;
      const rows=[[x+dx*w*.37,y-.012,dz*w*.37,0,dark],
        [x+dx*w*.39,y+.034,dz*w*.39,w*.64,rim],
        [x+.015,y+.266,0,0,tip]];
      sweep(rows,4,(j,k,b)=>{
        const dot=Math.cos(b-a);
        return [1+.14*Math.sin(i+j),-.081*dot,.68+.28*hash(j,i)];
      });
    }
    sweep([[lean,.686,0,0,dark],[lean,.765,0,.136,snow?0xbcd7e5:green],
      [lean+.025,1.06,-.03,0,snow?0xffffff:0x98c55a]],6,(j,k,a)=>[1,.038*Math.cos(3*a),1]);
  }
  return finish();
}

function treeLine(kind,R,inst,height,low){
  const cliff=kind==='cliff', bog=kind==='swamp', n=cliff?26:bog?56:kind==='snow'?40:50;
  const mat=new THREE.MeshStandardMaterial({vertexColors:true,flatShading:true,side:THREE.DoubleSide});
  const grove=inst(timber(kind,low),mat,n,(i,o)=>{
    const a=(i+.74*hash(i,3))*Math.PI*2/n;
    const r=R+5+(cliff?9:22)*hash(i,9)**1.6;
    const x=Math.cos(a)*r, z=Math.sin(a)*r;
    const h=(cliff?4:7)+hash(i,6)*(cliff?4:8);
    o.position.set(x,height(r,x,z),z);
    o.scale.set(h*(.74+.38*hash(i,7)),h,h*(.68+.37*hash(i,8)));
    o.rotation.set(0,cliff?-.35+.4*hash(i,2):hash(i,2)*6.28,0);
  });
  grove.name='grove-'+kind;
  for(let j=0;j<grove.count;j++) grove.setColorAt(j,new THREE.Color().setScalar(.68+.49*hash(j,23)));
}

// Eroded shoulders, darker undercuts and sloped caps all share one transform.
function escarpment(kind){
  const {sweep,finish}=fieldShape();
  const [foot,face,rim,cap]={
    dune:[0x733727,0xb96235,0x994b25,0xf4bc73],
    shore:[0x233848,0x495464,0x867e6c,0x88a963],
    cliff:[0x37485c,0x847666,0x615652,0xc4c598],
    volcano:[0x150f16,0x35212a,0x592927,0x932f1a],
    crystal:[0x161629,0x332951,0x453871,0x6283af],
    abyss:[0x090f1c,0x171535,0x342768,0x31427c],
    far:[0x777777,0xaaaaaa,0xbcbcbc,0xffffff]
  }[kind];
  const broad=['dune','cliff','shore'].includes(kind);
  const rows=[[0,-.24,0,1.32,foot],[-.11,.32,0,.92,face]];
  if(broad) rows.push([.12,.72,.04,.64,rim],[.17,.82,.05,.81,face],[.16,.96,.05,.71,cap]);
  else rows.push([.23,.79,0,kind==='far' ? .45:.48,rim]);
  rows.push([.06,1.04,.09,0,cap]);
  const strata=(j,k,a)=>[.81+.35*hash(j,7),.085*Math.sin(2*a+.4)+.036*hash(k,j),.76+.38*hash(j,4)];
  sweep(rows,broad?6:5,strata);
  if(kind==='shore') sweep([[-.62,-.1,.11,.8,foot],[-.75,.44,.1,.46,face],[-.63,.71,.13,0,rim]],5,strata);
  return finish();
}

function sandstoneArch(){
  const {sweep,finish}=fieldShape();
  for(const s of [-1,1]){
    sweep([[s*4,-2,0,2.5,0x7b402d],[s*4,1.5,0,1.56,0xaf5d30],[s*3.6,3.3,0,1.24,0x994724],
      [s*2.9,4.6,0,1.58,0xc47039],[s*1.65,5.42,0,2.12,0xda8c4a],[s*.96,6.5,0,1.74,0xf9c982],[s,6.86,0,0,0xffdb96]],7,
      (j,k,a)=>[.88+.22*hash(j,3),.18*Math.sin(a*2+k*.4),.83+.23*hash(j,4)]);
  }
  return finish();
}

function seaBloom(){
  const {sweep,finish}=fieldShape();
  sweep([[0,-.18,0,.049,0x191840],[.085,.33,0,.03,0x463784],[-.04,.76,0,.018,0x438ee5],
    [0,.96,0,.026,0x55efed],[0,1.04,0,.085,0x8affff],[0,1.18,0,0,0xffffff]],6);
  for(const s of [-1,1]) sweep([[.04,.48,0,.022,0x445aba],[s*.14,.63,.03,.014,0x984ef7],
    [s*.18,.8,0,.04,0xdc7eff],[s*.17,.9,0,0,0xfadaff]],4);
  return finish();
}
// Tileable grit at three scales, baked once per arena. Mipmaps keep the
// detail from sparkling in motion. No additional pass, images or downloads.
function groundGrain(low){
  const size=low?128:256, data=new Uint8Array(size*size*4);
  const layers=[8,32,size].map(n=>{
    const v=Float32Array.from({length:n*n},(_,i)=>hash(i,n)-.5);
    return (x,z)=>{
      const u=x*n/size,w=z*n/size,i=Math.floor(u),j=Math.floor(w),f=u-i,t=w-j;
      const line=row=>v[row*n+i]*(1-f)+v[row*n+(i+1)%n]*f;
      return line(j)*(1-t)+line((j+1)%n)*t;
    };
  });
  for(let j=0;j<size;j++) for(let i=0;i<size;i++){
    const k=(i+j*size)*4, grain=layers[0](i,j)*27+layers[1](i,j)*33+layers[2](i,j)*43;
    data[k]=data[k+1]=data[k+2]=Math.min(255,221+grain);
    data[k+3]=255;
  }
  const map=new THREE.DataTexture(data,size,size);
  map.wrapS=map.wrapT=THREE.RepeatWrapping;
  map.repeat.set(11,11);
  map.generateMipmaps=true;
  map.minFilter=THREE.LinearMipmapLinearFilter;
  map.magFilter=THREE.LinearFilter;
  map.needsUpdate=true;
  return map;
}

function landscape(biome,B,R,low){
  // shadow, exposed sediment, track, mineral / moss
  const [shade,light,trail,patch]={
    forest:[0x234f3e,0x91ae4b,0xb88f53,0x446f32],
    snow:[0x7094b3,0xffffff,0x81a7c1,0xacbbca],
    volcano:[0x211b2b,0x794033,0x534347,0xff5819],
    crystal:[0x24213f,0x736a9f,0x534d7e,0x2e9eb9],
    swamp:[0x172e31,0x778135,0x665137,0x29595a],
    cliff:[0x415567,0xaaba64,0xc9ae80,0x7f816a],
    dune:[0xa75732,0xffd490,0xce8754,0xfadd94],
    shore:[0x547781,0xffe0a6,0xb6986b,0x609da6],
    abyss:[0x13102c,0x403072,0x233d6c,0x148eae]
  }[biome].map(hex=>new THREE.Color(hex));
  const grid=['forest','cliff','abyss'].includes(biome)?(low?50:74):(low?48:52);
  const geo=new THREE.PlaneGeometry(190,190,grid,grid);
  geo.rotateX(-Math.PI/2);
  const pos=geo.attributes.position, col=new Float32Array(pos.count*3), c=new THREE.Color();
  const smooth=THREE.MathUtils.smoothstep;
  // Leave an entire cell diagonal flat beyond the movement disk. The
  // interpolated triangles, not only the sampled corners, must be level.
  const margin=Math.max(5,Math.SQRT2*190/grid);
  function height(r,x,z){
    const d=r-R-margin;
    if(d<=0) return 0;
    const folds=Math.sin(.16*x+.13*z)+.54*Math.sin(.32*z-.09*x)+.25*Math.cos(.51*x+.22*z);
    if(biome==='swamp') return smooth(d,0,4)*(-.72+.38*folds)+Math.max(0,d-12)*.54;
    if(biome==='shore') return smooth(d,0,4)*(-1.4+.47*folds)+Math.max(0,d-24)*.56;
    const slope=biome==='dune' ? .18:biome==='abyss' ? .28:.165;
    return d**1.25*slope+smooth(d,0,8)*folds*Math.min(4.5,d*.32);
  }
  for(let i=0;i<pos.count;i++){
    const x=pos.getX(i),z=pos.getZ(i),r=Math.hypot(x,z);
    pos.setY(i,height(r,x,z));
    const twist=3*Math.sin(.14*z)+2*Math.sin(.17*x+.07*z);
    const waves=.5+.26*Math.sin(.17*x+.12*z+.31*twist)+.17*Math.sin(.27*z-.13*x)+.07*Math.sin(.42*x+.37*z);
    const ledge=smooth(r,R*.68,R+8);
    const grit=hash(x,z);
    const track=Math.abs(x+.37*z+twist-2);
    const worn=(1-smooth(track,.85,4.8+1.2*Math.sin(z*.24)))*(1-smooth(r,R-4,R+10));
    const wash=biome==='shore'?smooth(r+twist,R-9,R+8):smooth(waves,.65,.97);
    c.setHex(B.g[0]).lerp(light,.79*waves).lerp(shade,.54*(1-waves)+.28*ledge)
      .lerp(trail,worn*(.55+grit*.34)).lerp(patch,wash*(biome==='volcano' ? .66:.52));
    if(biome==='dune'||biome==='snow'){
      const drift=Math.sin(.61*z+.19*x+.63*twist);
      c.lerp(light,Math.max(0,drift)*.38).lerp(shade,Math.max(0,-drift)*.17);
    }
    if(biome==='volcano'){
      const fissure=Math.abs(Math.sin(.17*x+.22*z+twist*.45));
      c.lerp(patch,(1-smooth(fissure,.04,.31))*(.56+.43*grit));
    }
    c.multiplyScalar(1.05+.19*grit).toArray(col,i*3);
  }
  geo.setAttribute('color',new THREE.BufferAttribute(col,3));
  geo.computeVertexNormals();
  const map=groundGrain(low);
  const mat=new THREE.MeshStandardMaterial({vertexColors:true,map,roughness:1});
  mat.addEventListener('dispose',()=>map.dispose());
  const ground=new THREE.Mesh(geo,mat);
  ground.receiveShadow=true;
  // Plant on the actual two triangles per cell, not the continuous field.
  function sample(r,x,z){
    if(r<=R) return 0;
    const u=(x/190+.5)*grid, v=(z/190+.5)*grid;
    const i=Math.floor(u), j=Math.floor(v), f=u-i, t=v-j;
    const a=j*(grid+1)+i, b=a+grid+1;
    return f+t<=1 ? pos.getY(a)*(1-f-t)+pos.getY(a+1)*f+pos.getY(b)*t
      : pos.getY(b+1)*(f+t-1)+pos.getY(a+1)*(1-t)+pos.getY(b)*(1-f);
  }
  return {ground,height:sample};
}

// One static, vertex-painted draw per habitat.
function habitat(biome,R,low,height){
  if(!['forest','cliff','abyss'].includes(biome)) return null;
  const {sweep:loftRows,finish}=fieldShape(),tau=2*Math.PI;
  function sweep(rows,sides=7){
    const seed=rows[0][0], span=rows[0][3];
    loftRows(rows.map(([x,y,z,rx,rz,c])=>[x,y,z,rx,c,rz]),sides,(j,k,a)=>{
      const v=hash(j,seed);
      if(biome==='abyss') return [1+.08*Math.cos(6*a), k<2 ? .12*span*Math.cos(6*a):0,.74+.42*v];
      return [.82+.28*v+.07*hash(k,j),span*.13*Math.sin(a*3+seed+k*.38),.76+.41*v];
    });
  }
  const count = low ? 5 : 9;
  for(let i=0;i<count;i++){
    const a = i*tau/count + .16*hash(i,16), r = R+10+7*hash(i,31);
    const X = Math.sin(a)*r, Z = Math.cos(a)*r, h=13+10*hash(i,4);
    const base=biome==='forest'?height(r,X,Z)*.68:0;
    const at=(dx,y,dz,w,color,depth=w)=>[X+dx*Math.cos(a)+dz*Math.sin(a),y+base,Z-dx*Math.sin(a)+dz*Math.cos(a),w,depth,color];
    if(biome==='forest'){
      const bark=0x483137;
      sweep([at(0,-3,0,3.9,bark),at(.4,3,0,2.5,0x372931),at(0,6,0,1.8,0x553834),at(-1,h*.63,0,1.5,0x734938),at(1,h,0,.43,0x567440)]);
      for(let k=0;k<5;k++){
        const t=k*tau/5, dx=Math.cos(t), dz=Math.sin(t);
        sweep([at(dx*5,-2,dz*5,1.6,0x282026),at(dx*2.9,2,dz*2.9,1.1,0x563937),at(0,6,0,0,0x74503c)],5);
      }
      for(const side of [-1,1]){
        sweep([at(-1,h*.48,0,1.3,bark),at(side*4,h*.65,-1,1,0x603e35),at(side*7,h*.83,-2,.43,0x557432)]);
        for(let k=0;k<3;k++){
          const x=side*(2+3*k), y=h+3-k*2.5+hash(i+side,k)*2, z=hash(i,k)*5-4;
          sweep([at(side*4,h*.65,-1,.8,bark),at(x,y-1,z,0,0x825736)],5);
          sweep([at(x,y-4,z,0,0x122f32),at(x,y-2,z,5,0x205340),at(x+.6,y,z,6.2,0x487a3a),at(x,y+2.6,z,3.8,k===0?0xbcd75d:0x8dba44),at(x+1,y+3.8,z,0,0xb1d96b)]);
          const dy=2+hash(k,i)*5;
          sweep([at(x,y-5-dy,z,0,0x253c30),at(x+.3,y-4-dy,z,.09,0x456638),at(x,y-3,z,.1,0x97b943)],3);
        }
      }
    }else if(biome==='cliff'){
      for(const side of [-1,1]){
        const ridge=[];
        for(let k=0;k<=8;k++){
          const f=k/8, t=f*Math.PI/2;
          ridge.push(at(side*9*Math.cos(t),-1+(h+3)*Math.sin(t),Math.sin(t*3),
            3.85-1.6*f+.47*Math.cos(k*3),k<2?0x49546a:k<6?0x92857c:0xd1c0a4));
        }
        ridge.push(at(0,h+3,-1,0,0xc2bf98));
        sweep(ridge,9);
        sweep([at(side*11,-2,-1,3.8,0x374965),at(side*10,h*.39,-2,2.4,0x726863),
          at(side*9,h*.49,-2,2.8,0xaaa28b),at(side*9,h*.52,-2,0,0x92ae66)]);
        sweep([at(side*6,h*.7,-1,3,0x827a70),at(side*6,h*.7+1,-1,3.2,0x769157),at(side*6,h*.7+1.6,-1,0,0xa9b476)]);
      }
    }else{
      // Bell, scalloped skirt and trailing filaments.
      for (let j=0;j<(low?1:2);j++){
        const y=h+j*7, x=j*9, w=j?2.1:4.1;
        sweep([at(x,y-w*.34,0,0,0xec99ff),at(x,y-w*.22,0,w*.84,0x946ae6),at(x,y,0,w,0x5af8ed),at(x,y+.14*w,0,w*.97,0x2675ac),at(x,y+.42*w,0,w*.89,0x356ab3),at(x,y+.78*w,0,w*.62,0x553185),at(x,y+.94*w,0,0,0xfa96ff)],low?12:16);
        for(let k=0;k<6;k++){
          const u=x+Math.cos(tau*k/6)*w*.62,v=Math.sin(tau*k/6)*w*.62;
          const drift=Math.sin(k*2+i);
          sweep([at(u+drift,y-w*(2.4+hash(k,i)),v,0,0x7ff6ff),at(u-.8,y-2*w,v+drift,.085,0x5084dc),
            at(u+.55+drift,y-w,v,.13,0xb578ea),at(u,y,v,.19,0x6efaf9)],4);
        }
      }
    }
  }
  const g=finish(), opts={side:THREE.DoubleSide,vertexColors:true};
  const obj=new THREE.Mesh(g,biome==='abyss'?new THREE.MeshBasicMaterial(opts):new THREE.MeshStandardMaterial({...opts,flatShading:true}));
  obj.name='habitat-'+biome;
  return obj;
}

export function buildArena(biome, R, low = /[?&]lowfx=1/.test(location.search)) {
  const B = BIOMES[biome], group = G();
  const {ground,height:yAt}=landscape(biome,B,R,low);
  const rim = habitat(biome,R,low,yAt);
  if (rim) group.add(rim);
  group.add(ground);
  const dummy = new THREE.Object3D();
  const inst = (g, m, n, fn) => { n = low ? Math.ceil(n * .5) : n; const im = new THREE.InstancedMesh(g, m, n); for (let i = 0; i < n; i++) { fn(low ? i * 2 : i, dummy); dummy.updateMatrix(); im.setMatrixAt(i, dummy.matrix); } im.castShadow = true; group.add(im); return im; };
  const ring = (i, n, r0, r1) => { const a = i / n * Math.PI * 2 + hash(i, 3) * .5, r = r0 + hash(i, 9) * (r1 - r0); return [Math.cos(a) * r, Math.sin(a) * r, r]; };
  // boundary stones
  inst(rockGeo(biome === 'snow' ? 0x9fb2c2 : biome === 'volcano' ? 0x1e1717 : biome === 'crystal' ? 0x2a2740 : B.rock || 0x7c7f78, ROCK_PATCH[biome], .3, 3), M(0xffffff, { vertexColors: true }), 56, (i, o) => {
    const [x, z] = ring(i, 56, R + 2, R + 4.5); const s = .8 + hash(i, 1) * 1.6; o.position.set(x, s * .4, z); o.scale.set(s, s * (.7 + hash(i, 2)), s); o.rotation.set(hash(i, 4) * 3, hash(i, 5) * 3, 0);
  });
  if (biome === 'volcano') {
    outcrops(biome,R,inst,ring,yAt,58,5,12,1.5,2.5);
    inst(new THREE.OctahedronGeometry(1, 0), M(0xff6a1a, { emissive: 0xff5a10, emissiveIntensity: 1.4 }), 40, (i, o) => { const [x, z, r] = ring(i, 40, R + 4, 70); const s = .4 + hash(i, 5) * .9; o.position.set(x, yAt(r,x,z) + s, z); o.scale.set(s, s * 2, s); o.rotation.set(0, hash(i, 1) * 6, hash(i, 3) * .5); });
  } else if (biome === 'crystal') {
    // Crystal cave: dark rock columns with glowing cyan/violet crystal clusters.
    outcrops(biome,R,inst,ring,yAt,58,6,14,1.4,2.2);
    const spire = new THREE.LatheGeometry([new THREE.Vector2(0, -.3), new THREE.Vector2(.5, -.3), new THREE.Vector2(.46, 1.3), new THREE.Vector2(0, 2.1)], 6); spire.computeVertexNormals();
    for (const [k, col, n] of [[0, 0x5fe0f0, 46], [1, 0xa77bff, 30]]) inst(spire, M(col, { emissive: col, emissiveIntensity: .9, roughness: .25, metalness: .1 }), n, (i, o) => { const [x, z, r] = ring(i + k * 97, n, R + 3, 64); const s = .7 + hash(i, 5 + k) * 1.6; o.position.set(x, yAt(r,x,z) - .2, z); o.scale.set(s, s * (1.2 + hash(i, 9) * 1.4), s); o.rotation.set((hash(i, 3 + k) - .5) * .7, hash(i, 1) * 6, (hash(i, 4 + k) - .5) * .7); });
    inst(new THREE.OctahedronGeometry(1, 0), M(0x7fe9ff, { emissive: 0x3fc7ff, emissiveIntensity: 1.2, roughness: .2 }), 26, (i, o) => { const a = hash(i, 51) * 6.283, r = 10 + hash(i, 52) * (R - 12), s = .18 + hash(i, 53) * .32; o.position.set(Math.cos(a) * r, s * .8, Math.sin(a) * r); o.scale.set(s, s * 2.4, s); o.rotation.set((hash(i, 54) - .5) * .6, a, (hash(i, 55) - .5) * .6); });
  } else if (B.rock) {
    newBiomeProps(biome, R, inst, ring, yAt, low);
  } else {
    treeLine(biome,R,inst,yAt,low);
  }
  // tufts / shards inside the arena (no collision)
  const tufts = inst(cone(.14, .5, 3), M(biome === 'forest' ? 0x86b356 : biome === 'snow' ? 0xb6cad9 : biome === 'crystal' ? 0x4c5a86 : B.tuft || 0x5a3a34), 640, (i, o) => { const a = hash(i, 11) * 6.283, r = Math.sqrt(hash(i, 12)) * (R + 3); o.position.set(Math.cos(a) * r, .22, Math.sin(a) * r); o.scale.setScalar(.7 + hash(i, 13)); o.rotation.set(hash(i, 14) * .5 - .25, hash(i, 15) * 6, hash(i, 16) * .5 - .25); });
  tufts.userData.tufts = true; // grass-bend.js leans these away from feet (#95)
  // Sparse collision-free field props, dense perimeter.
  inst(rockGeo(biome === 'snow' ? 0xf1f6fa : biome === 'forest' ? 0x7b8170 : B.pebble || 0x292b32, ROCK_PATCH[biome], .22, 7, true), M(0xffffff, { vertexColors: true }), 34, (i,o)=>{const a=hash(i,41)*6.283,r=12+hash(i,42)*(R-15),s=.25+hash(i,43)*.65;o.position.set(Math.cos(a)*r,s*.3,Math.sin(a)*r);o.scale.set(s*1.5,s*.65,s);o.rotation.set(0,a,.2);});
  if(biome === 'snow') inst(loft([[0,0,.32,.32],[.2,1,.25,.3],[.4,2.8,.03,.04]],5),M(0x98d1e4),24,(i,o)=>{const [x,z,r]=ring(i,24,R-3,R+8);o.position.set(x,yAt(r,x,z),z);o.scale.setScalar(.7+hash(i,44));o.rotation.set(0,hash(i,45)*6,0);});
  if(biome === 'volcano') inst(loft([[-1,0,.04,.008],[0,0,.12,.01],[1,0,.025,.008]],4),M(0xff692d,{emissive:0xff490c,emissiveIntensity:1.3}),28,(i,o)=>{const a=hash(i,46)*6.283,r=8+hash(i,47)*(R-9);o.position.set(Math.cos(a)*r,.015,Math.sin(a)*r);o.rotation.set(0,a,0);o.scale.set(1,1,2+hash(i,48)*3);});
  // far silhouettes
  const horizon=inst(escarpment('far'),new THREE.MeshBasicMaterial({color:B.far,vertexColors:true}),26,(i,o)=>{
    const a=i/26*6.283, r=118+hash(i,21)*14;
    o.position.set(Math.cos(a)*r,-4,Math.sin(a)*r);
    o.scale.set(24+hash(i,23)*16,19+hash(i,22)*31,24+hash(i,24)*16);
    o.rotation.set(0,hash(i,25)*6,0);
  });
  horizon.castShadow=false;
  // drifting motes (pollen / snow / embers)
  const N = low ? 90 : 260, mp = new Float32Array(N * 3);
  for (let i = 0; i < N; i++) { mp[i * 3] = (hash(i, 31) - .5) * 110; mp[i * 3 + 1] = hash(i, 32) * 16; mp[i * 3 + 2] = (hash(i, 33) - .5) * 110; }
  const mg = new THREE.BufferGeometry(); mg.setAttribute('position', new THREE.BufferAttribute(mp, 3));
  const moteMat = new THREE.PointsMaterial({ color: B.mote, size: biome === 'snow' ? .22 : .16, transparent: true, opacity: .85, depthWrite: false });
  // Round, soft motes whose on-screen size is capped, so one drifting past the
  // camera stays a speck instead of filling the view as a flat square.
  moteMat.onBeforeCompile = (sh) => {
    sh.vertexShader = sh.vertexShader.replace('#include <fog_vertex>', 'gl_PointSize = min(gl_PointSize, 9.0);\n#include <fog_vertex>');
    sh.fragmentShader = sh.fragmentShader.replace('#include <map_particle_fragment>', '#include <map_particle_fragment>\nfloat moteR = length(gl_PointCoord * 2. - 1.); if (moteR > 1.) discard; diffuseColor.a *= 1. - moteR * moteR;');
  };
  moteMat.customProgramCacheKey = () => 'arena-soft-motes';
  const motes = new THREE.Points(mg, moteMat);
  group.add(motes);
  const dir = biome === 'volcano' ? 1 : biome === 'snow' ? -1.6 : biome === 'crystal' ? .45 : biome === 'swamp' ? .15 : biome === 'cliff' ? -.9 : biome === 'dune' ? -.4 : biome === 'abyss' ? .5 : .25;
  const update = (dt, t) => {
    const a = mg.attributes.position;
    for (let i = 0; i < N; i++) { let y = a.getY(i) + dir * dt * (.6 + (i % 5) * .2); if (y > 16) y = 0; if (y < 0) y = 16; a.setY(i, y); a.setX(i, a.getX(i) + Math.sin(t * .7 + i) * dt * .4); }
    a.needsUpdate = true;
  };
  return { group, update, B, ground };
}

function outcrops(kind,R,inst,ring,height,n,base,rise,radius,spread){
  const stacks=inst(escarpment(kind),M(0xffffff,{vertexColors:true}),n,(i,o)=>{
    const [x,z,r]=ring(i,n,R+(kind==='dune'?12:7),R+29);
    o.position.set(x,height(r,x,z)-.5,z);
    o.scale.set(radius+hash(i,7)*spread,base+hash(i,6)*rise,radius+hash(i,8)*spread);
    o.rotation.set(0,hash(i,2)*6,0);
  });
  // Distant backdrop outside the playable ring and the sun's focus.
  stacks.castShadow=false;
}

// Perimeter props for the 2026-12-13 arenas (swamp, cliff, dune, shore, abyss).
function newBiomeProps(biome, R, inst, ring, yAt, low) {
  const glow = (c, k = 1) => M(c, { emissive: c, emissiveIntensity: k, roughness: .3 });
  if (biome === 'swamp') {
    // Drowned trees: leaning dark trunks with a few bare branches, reed clumps, glowing bog pools.
    treeLine(biome,R,inst,yAt,low);
    inst(cone(.06, 1, 3), M(0x6f7f3a), 260, (i, o) => { const [x, z, r] = ring(i, 260, R + 1, R + 9); const h = 1.2 + hash(i, 12) * 1.8; o.position.set(x, yAt(r,x,z) + h / 2, z); o.scale.set(1, h, 1); o.rotation.set((hash(i, 13) - .5) * .4, 0, (hash(i, 14) - .5) * .4); });
    inst(new THREE.RingGeometry(R+4,R+24,48,1).rotateX(-Math.PI/2),
      M(0x477a52,{roughness:.18,metalness:.1,emissive:0x194a2a,emissiveIntensity:.42}),1,(i,o)=>{
        o.position.set(0,-.09,0); o.rotation.set(0,0,0); o.scale.setScalar(1);
      });
  } else if (biome === 'cliff') {
    // Wind-cut stone pillars at the edge of a high plateau, with a few hardy pines.
    outcrops(biome,R,inst,ring,yAt,42,9,22,2.4,2.5);
    treeLine(biome,R,inst,yAt,low);
  } else if (biome === 'dune') {
    // Desert: sandstone mesas, wind-carved arches and half-buried bones.
    outcrops(biome,R,inst,ring,yAt,42,5,12,3,4);
    inst(sandstoneArch(),M(0xffffff,{vertexColors:true,side:THREE.DoubleSide}),6,(i,o)=>{
      const [x,z,r]=ring(i,6,R+5,R+8);
      o.position.set(x,yAt(r,x,z)-.3,z);
      o.scale.setScalar(1+hash(i,3)*.55);
      o.rotation.set(0,Math.atan2(x,z),0);
    });
    inst(cone(.18, 1, 4), M(0xeee2c6), 60, (i, o) => { const [x, z, r] = ring(i, 60, R - 2, R + 10); const h = 1 + hash(i, 4) * 2.5; o.position.set(x, yAt(r,x,z) + h * .3, z); o.scale.set(1, h, 1); o.rotation.set((hash(i, 5) - .5) * 1.4, 0, (hash(i, 6) - .5) * 1.4); });
  } else if (biome === 'shore') {
    // Rocky shore: dark sea stacks, coral fans and a ring of shallow glinting water.
    outcrops(biome,R,inst,ring,yAt,49,5,14,2.5,3);
    for (const [k, col] of [[0, 0xff7a6a], [1, 0xffb36a], [2, 0x9a6bff]]) inst(new THREE.CylinderGeometry(.06, .14, 1, 5), M(col, { roughness: .6 }), 40, (i, o) => { const [x, z, r] = ring(i + k * 41, 40, R + 1, R + 9); const h = .7 + hash(i, 9 + k) * 1.4; o.position.set(x, yAt(r,x,z) + h / 2, z); o.scale.set(1, h, 1); o.rotation.set((hash(i, 3) - .5) * .9, hash(i, 4) * 6, (hash(i, 5) - .5) * .9); });
    inst(new THREE.RingGeometry(R + 5, R + 30, 48, 1).rotateX(-Math.PI / 2), M(0x3c8fae, { roughness: .1, metalness: .3, transparent: true, opacity: .8 }), 1, (i, o) => { o.position.set(0, .35, 0); o.rotation.set(0,0,0); o.scale.setScalar(1); });
  } else if (biome === 'abyss') {
    // Abyss: black basalt with tall glowing stalks and drifting light bulbs.
    outcrops(biome,R,inst,ring,yAt,52,7,16,1.5,2);
    inst(seaBloom(),new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.DoubleSide}),60,(i,o)=>{
      const [x,z,r]=ring(i,60,R+2,R+14);
      o.position.set(x,yAt(r,x,z),z);
      o.scale.setScalar(2.5+hash(i,9)*4);
      o.rotation.set(0,hash(i,3)*6,0);
    });
    inst(new THREE.IcosahedronGeometry(1, 0), glow(0xb99cff, 1.3), 24, (i, o) => { const a = hash(i, 51) * 6.283, r = 10 + hash(i, 52) * (R - 12), s = .12 + hash(i, 53) * .2; o.position.set(Math.cos(a) * r, s, Math.sin(a) * r); o.scale.setScalar(s); });
  }
}

function paladinMaterial(source,tier){
 const m=source.clone();m.userData.gsCharge={value:0};m.userData.gsChargeColor={value:new THREE.Color(0xffffff)};m.color.setScalar(1.8);m.emissive.setHex(0x35404a);m.emissiveIntensity=.24;
 m.onBeforeCompile=shader=>{
 shader.uniforms.gsCharge=m.userData.gsCharge;shader.uniforms.gsChargeColor=m.userData.gsChargeColor;
 shader.uniforms.armorTint={value:new THREE.Color(ARMOR_COL[tier-1])};
 shader.vertexShader='varying vec3 armorPosition;\n'+shader.vertexShader;
 shader.vertexShader=shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\narmorPosition=position;');
 shader.fragmentShader='uniform float gsCharge;uniform vec3 gsChargeColor;uniform vec3 armorTint;\nvarying vec3 armorPosition;\n'+shader.fragmentShader;
 shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>\nfloat gray=dot(diffuseColor.rgb,vec3(.299,.587,.114));float sat=max(diffuseColor.r,max(diffuseColor.g,diffuseColor.b))-min(diffuseColor.r,min(diffuseColor.g,diffuseColor.b));float mask=(1.-smoothstep(.07,.2,sat))*smoothstep(.65,1.05,armorPosition.y)*(1.-smoothstep(1.38,1.49,armorPosition.y));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(gray*.65+.18)*(.35+armorTint*2.2),mask*.82);');
 shader.fragmentShader=shader.fragmentShader.replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\nfloat chargeRim=pow(1.-abs(dot(normal,normalize(vViewPosition))),2.);totalEmissiveRadiance+=gsChargeColor*chargeRim*gsCharge;');
 };m.customProgramCacheKey=()=> 'paladin-armor-charge-rim';return m;
}

// Faceted, swept vanes grafted onto the drum, not the contact plates or grip.
export function plumeCrest(hammer){
 const pos=[],rgb=[];
 function tri(a,b,c,hex){
   pos.push(...a,...b,...c);
   const col=new THREE.Color(hex);
   for(let k=0;k<3;k++)rgb.push(col.r,col.g,col.b);
 }
 for(const side of [-1,1])for(const face of [-1,1])for(let k=0;k<3;k++){
   const point=(x,y,z)=>[side*x,-2+y,face*z];
   const x=.095+k*.095,y=.05*k,z=.235-.018*k;
   const base=point(x-.08,y,z),tip=point(x+.29-k*.065,.43+.078*k,z+.055);
   const left=point(x-.026,y+.19,z+.015),right=point(x+.25,y+.12,z+.012);
   const spine=point(x+.1,y+.19,z+.074);
   tri(base,left,spine,0x164280);tri(base,spine,right,0x2675ac);
   tri(left,tip,spine,0x5fe2ff);tri(spine,tip,right,0x318fcd);
   tri(base,point(x+.08,y+.18,z+.079),tip,0xffc459);
 }
 const geo=new THREE.BufferGeometry();
 geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
 geo.setAttribute('color',new THREE.Float32BufferAttribute(rgb,3));geo.computeVertexNormals();
 const crest=new THREE.Mesh(geo,new THREE.MeshStandardMaterial({vertexColors:true,side:THREE.DoubleSide,metalness:.24,roughness:.45}));
 crest.name='gale-crest';hammer.add(crest);
}
export { hunterBlade, hunterBowProp, katana }; // the enhancement show puts the same weapons on its anvil (forge-show.js)
