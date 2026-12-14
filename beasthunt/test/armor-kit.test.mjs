// Armor kit: forged armor tiers show on Maria, Erika and Arissa (presentation only).
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {register} from 'node:module';
import {createCanvasElement} from './canvas-stub.mjs';
register('./offline-loader.mjs',import.meta.url);
globalThis.self=globalThis;globalThis.location={search:''};globalThis.matchMedia=()=>({matches:false});
globalThis.document={hidden:false,createElement:createCanvasElement};globalThis.window={};
const T=await import('three');
const {GLTFLoader}=await import('three/addons/loaders/GLTFLoader.js');
const {clone}=await import('three/addons/utils/SkeletonUtils.js');
const {attachArmorKit,armorPieces,ARMOR_FIT}=await import('../js/armor-kit.js');
const asset=n=>new URL('../assets/'+n,import.meta.url);
async function parse(n){const b=fs.readFileSync(asset(n)),loader=new GLTFLoader();loader.register(()=>({name:'CPU_TEXTURE_PLACEHOLDER',loadTexture:async()=>new T.Texture()}));return loader.parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),'');}
const SKINS={maria:await parse('hunter-maria-gs.glb'),erika:await parse('hunter-erika-bow.glb'),arissa:await parse('hunter-arissa-db.glb')};
const V=()=>new T.Vector3();
const bone=(m,n)=>{let f=null;m.traverse(o=>{if(!f&&o.isBone&&o.name.replace(/^mixamorig:?/,'')===n)f=o;});return f;};
const pieces=m=>{let n=0;m.traverse(o=>{if(o.name==='armor-piece')n++;});return n;};
function dressed(skin,tier){const m=clone(SKINS[skin].scene);const kit=attachArmorKit(m,tier,skin,0x9cc9e3);m.updateMatrixWorld(true);return {m,kit};}

test('armor pieces grow tier by tier on every hunter',()=>{
 for(const skin of Object.keys(ARMOR_FIT)){let last=0;
  for(let tier=1;tier<=15;tier++){const {m,kit}=dressed(skin,tier);assert.ok(kit,skin+' kit');const n=pieces(m);assert.ok(n>last||(tier>1&&n>=last),skin+' tier '+tier+': '+n+' after '+last);last=n;}
  assert.ok(last>=20,skin+' tier 10 pieces '+last);}
 assert.equal(armorPieces(1).pauldrons,false);assert.equal(armorPieces(2).pauldrons,true);assert.equal(armorPieces(10).wisp,true);assert.equal(armorPieces(9).spikes,3);
});
test('bracers sit on the forearm between elbow and wrist',()=>{
 for(const skin of Object.keys(ARMOR_FIT)){const {m}=dressed(skin,3);
  for(const side of ['Left','Right']){const fore=bone(m,side+'ForeArm'),hand=bone(m,side+'Hand');const e=fore.getWorldPosition(V()),w=hand.getWorldPosition(V()),seg=w.clone().sub(e);
   const band=fore.children.find(c=>c.userData.armorKit).children[0];const c=band.getWorldPosition(V());const t=c.clone().sub(e).dot(seg)/seg.lengthSq();
   assert.ok(t>.4&&t<.9,skin+' '+side+' bracer t='+t.toFixed(2));
   const off=c.clone().sub(e).sub(seg.clone().multiplyScalar(t)).length()/seg.length();assert.ok(off<.1,skin+' '+side+' bracer off-axis '+off.toFixed(3));}}
});
test('shoulder plates cap the shoulder joint',()=>{
 for(const skin of Object.keys(ARMOR_FIT)){const {m}=dressed(skin,4);const s=m.getWorldScale(V()).x;
  for(const side of ['Left','Right']){const arm=bone(m,side+'Arm');const j=arm.getWorldPosition(V());
   const g=bone(m,side+'Shoulder').children.find(c=>c.userData.armorKit);const cap=g.children[0].getWorldPosition(V());
   assert.ok(cap.y>=j.y-.01*s,skin+' '+side+' plate below joint');
   const h=Math.hypot(cap.x-j.x,cap.z-j.z)/s;assert.ok(h<.12,skin+' '+side+' plate drift '+h.toFixed(3));}}
});
test('tier 10 adds the lantern wisp and circlet',()=>{
 for(const skin of Object.keys(ARMOR_FIT)){const {kit}=dressed(skin,10);assert.ok(kit.pieces.wisp&&kit.pieces.circlet);let wisp=false;for(const g of kit.groups)g.traverse(o=>{if(o.onBeforeRender&&o.name==='armor-piece')wisp=true;});assert.ok(wisp,skin+' animated piece');}
});
test('models.js dresses Maria (greatsword, hammer), Erika and Arissa',()=>{
 const src=fs.readFileSync(new URL('../js/models.js',import.meta.url),'utf8');
 assert.match(src,/import \{ attachArmorKit \} from '\.\/armor-kit\.js\?v=/);
 assert.equal((src.match(/attachArmorKit\(model,aTier,'maria'/g)||[]).length,2);
 assert.match(src,/if\(erika\)\{?attachArmorKit\(model,aTier,'erika'/);assert.match(src,/if\(arissa\)\{?attachArmorKit\(model,aTier,'arissa'/);
});
test('forge names the next look in every language',async()=>{
 const src=fs.readFileSync(new URL('../js/i18n.js',import.meta.url),'utf8');
 for(const lang of ['D.ko','D.en',"D['zh-TW']"]){const line=src.split('\n').find(l=>l.startsWith('Object.assign('+lang+', { look_next'));assert.ok(line,lang);for(let i=2;i<=10;i++)assert.ok(line.includes("look_"+i+":"),lang+' look_'+i);}
 assert.match(fs.readFileSync(new URL('../js/main.js',import.meta.url),'utf8'),/t\('look_next'\)/);
});
