import {clawSpread} from './crab.js?v=20270103bh414';
import { fistAway, FIST } from './golem.js?v=20270103bh414';
import { throatPose, tailArc, GEYSER } from './hydra.js?v=20270103bh414';
import { LANDING } from './monster-landing.js?v=20270103bh414';
import { fallPose } from './monster-life.js?v=20270103bh414';
import {attachMonsterWeapon} from './monster-weapon.js?v=20270103bh414';
import {attachHeadCrest} from './monster-break.js?v=20270103bh414';
import {attachAuthoredBreaks} from './monster-shards.js?v=20270103bh414';
// Original GLB art stays immutable in the page cache; each actor owns its GPU objects.
import * as THREE from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {assetUrl} from './asset-opt.js?v=20270103bh414';
import {clone} from 'three/addons/utils/SkeletonUtils.js';
import {MONSTER_SUPPORTS} from './monster-supports.js?v=20270103bh414';
import {deathPace} from './death-pace.js?v=20270103bh414';
export const MONSTER_ACTORS=Object.freeze({scarab:'CannonScarab',snail:'EclipseSnail',boxer:'RimeBoxer',medusa:'GlassMedusa',rhino:'LodestoneRhino',glider:'AuroraGlider',basin:'BasinHippo',frill:'AshFrill',eel:'LanternEel',yak:'CloudYak',darter:'ReedDarter',looper:'FrostLooper',pelican:'KilnPelican',lacquer:'LacquerStag',dancer:'CoralDancer',camel:'HourglassCamel',chameleon:'PrismChameleon',sepia:'InkSepia',quill:'GaleQuill',newt:'BellowsNewt',weevil:'ScrollWeevil',shrimp:'SurgeShrimp',penguin:'RimePenguin',fennec:'MirageFox',loom:'HarpSteed',slag:'CinderSpine',veil:'PrismVeil',mole:'StarMole',goby:'SailGoby',eater:'AmberEater',owl:'DriftOwl',cobra:'SunCobra',shark:'KilnHammer',mandrill:'SporeMandrill',caiman:'VoltCaiman',sickle:'SickleDrake',chord:'ChordBat',walrus:'ReefWalrus',lotus:'MireLotus',ram:'GaleRam',opal:'OpalNautilus',jade:'JadePeacock',forge:'ForgeBoar',rime:'RimeLynx',boar:'Maw',frost:'Mutant',ember:'Pumpkinhulk',practice:'OrcChainBrute',reaper:'CrystalReaper',weaver:'SwampWeaver',gale:'GaleWing',wyrm:'DuneWyrm',crab:'BastionCrab',lantern:'SourceLantern',toad:'MireToad',pangolin:'StormPangolin',mammoth:'FrostTusk',hydra:'MagmaHydra',golem:'PrismColossus',moth:'EclipseMoth',stag:'MossStag',crane:'EmberCrane',orchid:'OrchidMantis',bell:'BellHare',ray:'GlassRay',atlas:'TideAtlas',scorp:'DuneScorpion'});
// Per-asset cache generation: the Mixamo set is immutable, newer art carries its own.
const GLB_V={EclipseSnail:'20261231esn1',RimeBoxer:'20261231rbx3',GlassMedusa:'20261231jm3',LodestoneRhino:'20261222lr1',AuroraGlider:'20261222ag1',BasinHippo:'20261222bp1',AshFrill:'20261222af1',LanternEel:'20261222ge1',CloudYak:'20261222yk1',ReedDarter:'20261222rd1',FrostLooper:'20261221fl1',KilnPelican:'20261221kp1',LacquerStag:'20261221ls1',CoralDancer:'20261221cd1',HourglassCamel:'20261221hc1',PrismChameleon:'20261221pc1',InkSepia:'20261221is1',GaleQuill:'20261221gq1',BellowsNewt:'20261220bn1',ScrollWeevil:'20261220lw1',SurgeShrimp:'20261220ps1',RimePenguin:'20261220rp1',MirageFox:'20261220mf1',HarpSteed:'20261220hs1',CinderSpine:'20261220sl1',PrismVeil:'20261220pv1',StarMole:'20261219st1',SailGoby:'20261219sg1',AmberEater:'20261219ae1',DriftOwl:'20261219do1',SunCobra:'20261219su1',KilnHammer:'20261219kh1',SporeMandrill:'20261219sm1',VoltCaiman:'20261219vc1',CannonScarab:'20261227cs3',SickleDrake:'20261218sd1',ChordBat:'20261218cb1',ReefWalrus:'20261218rw1',MireLotus:'20261218ml1',GaleRam:'20261218grm1',OpalNautilus:'20261218on1',JadePeacock:'20261218jp1',ForgeBoar:'20261217fb1',RimeLynx:'20261217rl1',OrchidMantis:'20261217om1',BellHare:'20261217be2',GlassRay:'20261217gr1',DuneScorpion:'20261227ds2',TideAtlas:'20261216ta1',EmberCrane:'20261216ec1',CrystalReaper:'20261228cr2',SwampWeaver:'20261228sw3',GaleWing:'20261216gw3',DuneWyrm:'20261228dw2',BastionCrab:'20261227bc3',SourceLantern:'20261216sl3',MireToad:'20261227mtd2',StormPangolin:'20261216spg2',FrostTusk:'20261216ft2',MagmaHydra:'20261216mh2',PrismColossus:'20261227pc4',EclipseMoth:'20261216em1',MossStag:'20261216ms2'};
// Colour of a broken part's cracked core, per authored actor (default violet crystal).
const CRACK={EclipseSnail:0x69270e,RimeBoxer:0x184972,GlassMedusa:0x381437,LodestoneRhino:0xbd4123,AuroraGlider:0x414265,BasinHippo:0x384553,AshFrill:0x892d19,LanternEel:0x8b2454,CloudYak:0xd86728,ReedDarter:0x1bb589,FrostLooper:0x2288af,KilnPelican:0xbd490f,LacquerStag:0x9a3008,CoralDancer:0x7f2053,HourglassCamel:0xb34224,PrismChameleon:0xb33047,InkSepia:0xbc2838,GaleQuill:0xff9c39,BellowsNewt:0xf45129,ScrollWeevil:0xa42016,SurgeShrimp:0xff9353,RimePenguin:0x42e4ff,MirageFox:0xff5a1f,HarpSteed:0xff3275,CinderSpine:0xf5390b,PrismVeil:0xe93163,StarMole:0xff563a,SailGoby:0xff6460,AmberEater:0xff8315,DriftOwl:0x47bcff,SunCobra:0xff9a27,KilnHammer:0xff6729,SporeMandrill:0xff8a15,VoltCaiman:0xffae47,CannonScarab:0xff7a1a,SickleDrake:0x57ccff,ChordBat:0x71c1fc,ReefWalrus:0x19cbea,MireLotus:0xffb129,GaleRam:0x4cefff,OpalNautilus:0xfe6648,JadePeacock:0xffc433,ForgeBoar:0xff6508,RimeLynx:0x4ffcff,OrchidMantis:0xca213b,BellHare:0xf05a19,GlassRay:0x385372,DuneScorpion:0xffb347,TideAtlas:0x48eeda,EmberCrane:0xff7629,SwampWeaver:0x6dff4a,GaleWing:0x7fe8ff,DuneWyrm:0xffa040,BastionCrab:0x6ff7e8,SourceLantern:0xffe08a,MireToad:0x8cff4a,StormPangolin:0xffe25a,FrostTusk:0x9fe8ff,MagmaHydra:0xff7a2a,PrismColossus:0xc79bff,EclipseMoth:0x54ffdc,MossStag:0xb8ff6a};
const cache=new Map();
export function loadMonsterActor(id){
 const name=MONSTER_ACTORS[id];if(!name)return Promise.reject(new Error('Unknown actor'));
 if(!cache.has(name)){
  const manager=new THREE.LoadingManager(),missing=[];manager.onError=url=>missing.push(url);
  // The large Mixamo actors load their compressed copy (asset-opt.js); originals stay in assets/.
  const task=new GLTFLoader(manager).loadAsync(assetUrl(new URL('../assets/monsters/'+name+'.glb?v='+(GLB_V[name]||'20261117mt1'),import.meta.url).href)).then(a=>{if(missing.length)throw new Error('Monster texture failed');return a;}).catch(e=>{cache.delete(name);throw e;});
  cache.set(name,task);
 }return cache.get(name);
}
const ATTACK={icecoat:'roar',reap:'smash',bite:'swipe',stomp:'smash',sweep:'spin',charge:'rush',leap:'leap',spit:'cast',fireball:'cast',breath:'cast'};
export function buildMonsterActor(id,height){
 const root=new THREE.Group(),name=MONSTER_ACTORS[id];let disposed=false;
 const actor={root,status:'loading',motion:null};
 actor.dispose=()=>{if(disposed)return;disposed=true;actor.status='disposed';const w=actor.motion;if(w){w.mixer.stopAllAction();w.mixer.uncacheRoot(w.model);const gs=new Set(),ms=new Set(),ss=new Set();root.traverse(o=>{if(o.geometry)gs.add(o.geometry);if(o.skeleton)ss.add(o.skeleton);for(const m of Array.isArray(o.material)?o.material:[o.material])if(m)ms.add(m);});gs.forEach(g=>g.dispose());ms.forEach(m=>m.dispose());ss.forEach(s=>s.dispose());}root.clear();};
 actor.ready=loadMonsterActor(id).then(asset=>{
  if(disposed)return actor;
  const model=clone(asset.scene),meshes=[];model.traverse(o=>{if(o.isMesh){o.geometry=o.geometry.clone();o.material=Array.isArray(o.material)?o.material.map(m=>m.clone()):o.material.clone();o.castShadow=true;o.frustumCulled=false;meshes.push(o);}});
  model.updateMatrixWorld(true);const box=new THREE.Box3().setFromObject(model,true),k=height/(box.max.y-box.min.y);model.scale.multiplyScalar(k);root.add(model);
  // Author axes differ: Blender hips local Z may be vertical. Do not edit
  // local translation tracks. Remove ONLY world-ground-plane root displacement
  // after mixer evaluation, retaining the authored vertical/root motion.
  const clips=asset.animations.map(c=>c.clone());
  if(id==='reaper'){
    // The source smash sweeps through the floor and up behind the shoulders.
    // Arrest both blades on the contact key; pull them free with the knees.
    const clip=clips.find(c=>c.name==='smash');
    for(const track of clip.tracks){
      if(!/^(UpperArm|Forearm|Blade)[LR]\.quaternion$/.test(track.name))continue;
      const hit=new THREE.Quaternion().fromArray(track.createInterpolant().evaluate(.515*clip.duration));
      const rest=new THREE.Quaternion().fromArray(track.values,track.values.length-4);
      const q=new THREE.Quaternion();
      track.times.forEach((t,i)=>{
        const phase=t/clip.duration;
        if(phase<.515)return;
        const u=Math.max(0,(phase-.66)/.34);
        q.slerpQuaternions(hit,rest,u*u*(3-2*u)).toArray(track.values,4*i);
      });
    }
  }
  const mixer=new THREE.AnimationMixer(model),actions=Object.fromEntries(clips.map(c=>[c.name,mixer.clipAction(c)])),v=new THREE.Vector3();
  // Mirror the authored swing about the sagittal plane, not the mesh:
  // negative scale would also reverse the detached shards and contact shadows.
  if(id==='reaper')for(const key of ['swipe','spin']){
    const clip=actions[key].getClip().clone();
    clip.name=key+'Mirror';
    for(const track of clip.tracks){
      track.name=track.name.replace(/[LR](?=\.)/,c=>c==='L'?'R':'L');
      const data=track.values;
      if(track.name.endsWith('.quaternion')){
        for(let i=0;i<data.length;i+=4){data[i+1]*=-1;data[i+2]*=-1;}
      }else if(track.name.endsWith('.position')){
        for(let i=0;i<data.length;i+=3)data[i]*=-1;
      }
    }
    actions[clip.name]=mixer.clipAction(clip);
  }
  const w=actor.motion={model,mixer,actions,current:null,clock:0};
  w.weapon=attachMonsterWeapon(model,id,height,root);
  w.crest=attachHeadCrest(model,id,height);
  w.breaks=attachAuthoredBreaks(model,CRACK[name]);
  // The draft rack uses named tines, flowers, greaves and tufts rather
  // than the generic tip/end prefixes. Keep the authored node IDs intact.
  if (id === 'stag' && w.breaks) model.traverse(o => {
    const part = /^BRK_(head|arms|tail)_(?:tine|bloom|bark|tuft)/.exec(o.name)?.[1];
    const tips = w.breaks.parts[part]?.tips;
    if (tips && !tips.includes(o)) tips.push(o);
  });
  const mole=id==='mole',goby=id==='goby',eater=id==='eater',owl=id==='owl',cobra=id==='cobra',shark=id==='shark',mandrill=id==='mandrill',caiman=id==='caiman',scarab=id==='scarab',drake=id==='sickle',bat=id==='chord',walrus=id==='walrus',lotus=id==='lotus',ram=id==='ram',opal=id==='opal',jade=id==='jade',iron=id==='forge',lynx=id==='rime',orchid=id==='orchid',hare=id==='bell',glass=id==='ray',atlas=id==='atlas',crane=id==='crane',moth=id==='moth',golem=id==='golem',hydra=id==='hydra',tusk=id==='mammoth',pango=id==='pangolin',toad=id==='toad',lantern=id==='lantern',crab=id==='crab',gale=id==='gale',scorp=id==='scorp',wyrm=id==='wyrm';
  // In the pincer trap the legs keep bracing on the smash track while
  // the five tail segments wind up independently for the second strike.
  const barbTracks=new Map(),drillTracks=new Map();
  if(scorp)for(const track of actions.spin.getClip().tracks){
    if(/^(Tail[1-5]|Sting)\.quaternion$/.test(track.name))
      drillTracks.set(track.name.split('.')[0],new THREE.Quaternion().fromArray(
        track.createInterpolant().evaluate(actions.spin.getClip().duration*.483)));
  }
  if(scorp)for(const track of actions.sting.getClip().tracks){
    if(/^(Tail[1-5]|Sting)\.quaternion$/.test(track.name))
      barbTracks.set(track.name.split('.')[0],track.createInterpolant());
  }
  // The two arms in the authored gust run on separate clocks. Sample
  // the same tracks, without duplicating a mixer or touching the GLB.
  const quills=new Map();
  if(gale)for(const track of actions.gust.getClip().tracks){
    if(/^(Shoulder|UpperArm|Forearm|Hand)[LR]\.quaternion$/.test(track.name))
      quills.set(track.name.split('.')[0],track.createInterpolant());
  }
  const justFired=new Map();
  if(gale)for(const track of actions.feathers.getClip().tracks){
    const bone=track.name.split('.')[0];
    if(quills.has(bone) && track.name.endsWith('.quaternion'))
      justFired.set(bone,new THREE.Quaternion().fromArray(track.createInterpolant().evaluate(actions.feathers.getClip().duration*.30)));
  }
  const tongueStart=actions.nectar?.getClip().tracks.find(o=>o.name==='Tongue.position')?.times[0]??0;
  const magnet=id==='rhino'?meshes.filter(o=>['Magnetic flux','Iron'].includes(o.material.name)):[];
  const glider=id==='glider'?meshes.filter(o=>o.material.name==='Borealis'):[];
  const basin=id==='basin'?meshes.filter(o=>o.material.name==='Spring'):[];
  const frill=id==='frill'?meshes.filter(o=>o.material.name==='Caldera'):[];
  const eel=id==='eel'?meshes.filter(o=>o.material.name==='Beacon'||o.material.name==='Candle'):[];
  const yak=id==='yak'?meshes.filter(o=>o.material.name==='Zephyr'):[];
  const darter=id==='darter'?meshes.filter(o=>o.material.name==='Ion'):[];
  const looper=id==='looper'?meshes.filter(o=>o.material.name==='Aurora'):[];
  const pelican=id==='pelican'?meshes.filter(o=>['Lava','Saffron'].includes(o.material.name)): [];
  const lacquer=id==='lacquer'?meshes.filter(o=>['Resin','Amber'].includes(o.material.name)): [];
  const coral=id==='dancer'?meshes.filter(o=>o.material.name==='Brine'||o.material.name==='Lantern'): [];
  const sails=id==='camel'?meshes.filter(o=>o.material.name==='Salt').map(o=>o.material):[];
  const anther=id==='chameleon'?meshes.filter(o=>o.material.name==='Pollen').map(o=>o.material):[];
  const ink=id==='sepia'?meshes.filter(o=>o.material.name==='Wash').map(o=>o.material):[];
  const pipes=id==='quill'?meshes.filter(o=>o.material.name==='Whistle'||o.material.name==='Chime').map(o=>o.material):[];
  const blaze=id==='newt'?meshes.filter(o=>o.material.name==='Blaze'||o.material.name==='Gillfire').map(o=>o.material):[];
  const saplight=id==='weevil'?meshes.filter(o=>o.material.name==='Saplight').map(o=>o.material):[];
  const pearls=id==='shrimp'?meshes.filter(o=>o.material.name==='Pearl').map(o=>o.material):[];
  const brine=id==='penguin'?meshes.filter(o=>o.material.name==='Brine').map(o=>o.material):[];
  const echoes=id==='fennec'?meshes.filter(o=>o.material.name==='Echo').map(o=>o.material):[];
  const chords=id==='loom'?meshes.filter(o=>o.material.name==='Strings').map(o=>o.material):[];
  const heat=[];
  if(id==='slag'){
    const spikes=new Set();
    for(const tip of w.breaks.parts.tail.tips)tip.traverse(o=>spikes.add(o));
    for(const o of meshes)if(o.material.name==='Melt')heat.push([o.material,spikes.has(o)?2.53:1.39]);
  }
  const sunLenses=[];
  if(id==='veil')for(const key of ['head','arms','tail']){
    for(const tip of w.breaks.parts[key].tips)tip.traverse(o=>{
      if(o.isMesh && o.material.name==='Opaline'){
        const mat=o.material=o.material.clone();
        sunLenses.push([mat,key==='arms'?1.49:key==='tail'?2.55:1.04]);
      }
    });
  }
  const picks=[];
  if(id==='mole')for(const key of ['head','arms','tail']){
    for(const tip of w.breaks.parts[key].tips)tip.traverse(o=>{
      if(o.isMesh && o.material.name==='Quartz'){
        const mat=o.material;
        picks.push([mat,key==='arms'?1.37:key==='tail'?2.49:.53]);
      }
    });
  }
  const foam=[];
  if(id==='goby')for(const key of ['head','arms']){
    for(const tip of w.breaks.parts[key].tips)tip.traverse(o=>{
      if(o.isMesh && o.material.name==='Brine')foam.push([o.material,key==='head'?1.37:2.57]);
    });
  }
  const copal=[];
  if(id==='eater')for(const key of ['head','arms','tail']){
    for(const tip of w.breaks.parts[key].tips)tip.traverse(o=>{
      if(o.isMesh && o.material.name==='Copal')copal.push([o.material,key==='tail'?2.87:key==='arms'?2.48:1.75,tip.name.endsWith('L')?-1:1]);
    });
  }
  const rime=[];
  if(id==='owl')for(const key of ['head','arms','tail']){
    for(const tip of w.breaks.parts[key].tips)tip.traverse(o=>{
      if(o.isMesh && o.material.name==='Hoarfrost')rime.push([o.material,key==='tail'?2.87:1.75,key,tip.name.endsWith('L')?-1:1]);
    });
  }
  const mirrors=[];
  if(id==='cobra')for(const [i,key] of ['head','arms','tail'].entries()){
    for(const tip of w.breaks.parts[key].tips)tip.traverse(o=>{
      if(o.isMesh && o.material.name==='Sunfire')mirrors.push([o.material,1.4+.8*i]);
    });
  }
  // Prismatic grazing light on the bell only. No transparency pass or scene copy.
  const frostCuffs=[];
  if(id==='boxer')model.traverse(o=>{
    if(o.isMesh&&o.material.name==='BlueIce')frostCuffs.push(o.material);
  });
  const embersOfSun=[];
  if(id==='snail')model.traverse(o=>{
    if(o.isMesh&&o.material.name==='SunGlass')embersOfSun.push(o.material);
  });
  const filaments=[];
  if(id==='medusa')model.traverse(o=>{
    if(!o.isMesh)return;
    const mat=o.material;
    if(mat.name==='Tide')filaments.push(mat);
    if(mat.name!=='Nacre')return;
    mat.customProgramCacheKey=()=> 'nacre-rim-1';
    mat.onBeforeCompile=shader=>{
      shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
        float grazing=1.0-clamp(dot(normal,normalize(vViewPosition)),0.,1.);
        outgoingLight+=mix(vec3(.23,.039,.31),vec3(.04,.69,.78),grazing)
          *grazing*grazing;
        #include <opaque_fragment>`);
    };
  });
  const embers=new Map();
  if(id==='shark')model.traverse(o=>{
    if(o.isMesh && o.material.name==='Melt')embers.set(o.material,o.material.emissiveIntensity);
  });
  const spores=new Map();
  if(id==='mandrill')model.traverse(o=>{
    if(o.isMesh && o.material.name==='Spore')spores.set(o.material,o.material.emissiveIntensity);
  });
  const currents=new Map();
  if(id==='caiman')model.traverse(o=>{
    if(o.isMesh && o.material.name==='Current')currents.set(o.material,o.material.emissiveIntensity);
  });
  const sickles=new Map();
  if(id==='sickle')model.traverse(o=>{
    if(o.isMesh && o.material.name==='Glacial')sickles.set(o.material,o.material.emissiveIntensity);
  });
  const resonators=[];
  if(id==='chord')model.traverse(o=>{
    if(o.isMesh && o.material.name==='Echo')resonators.push([o.material,o.material.emissiveIntensity]);
  });
  const surf=[];
  if(id==='walrus')model.traverse(o=>{
    if(o.isMesh && o.material.name==='Surf')surf.push([o.material,o.material.emissiveIntensity]);
  });
  const pollen=[];
  if(id==='lotus')model.traverse(o=>{
    if(o.isMesh && o.material.name==='Pollen')pollen.push([o.material,o.material.emissiveIntensity]);
  });
  const flutes=[];
  if(id==='ram')model.traverse(o=>{
    if(o.isMesh && o.material.name==='Gust')flutes.push([o.material,o.material.emissiveIntensity]);
  });
  const lenses=[];
  if(id==='opal')model.traverse(o=>{
    if(o.isMesh && o.material.name==='Beam')lenses.push([o.material,o.material.emissiveIntensity]);
  });
  const eyes=[];
  if(id==='jade')model.traverse(o=>{
    if(o.isMesh && o.material.name==='Ocello')eyes.push([o.material,o.material.emissiveIntensity]);
  });
  const coals=[];
  if(id==='forge')model.traverse(o=>{
    if(o.isMesh && o.material.name==='Slag')coals.push([o.material,o.material.emissiveIntensity]);
  });
  const ice=[];
  if(id==='rime')model.traverse(o=>{
    if(o.isMesh && o.material.name==='ColdFire')ice.push([o.material,o.material.emissiveIntensity]);
  });
  const petals=[];
  if(id==='orchid')model.traverse(o=>{
    if(o.isMesh && ['Pollen','Nectar'].includes(o.material.name))petals.push([o.material,o.material.emissiveIntensity]);
  });
  const bells=[];
  if(id==='bell')model.traverse(o=>{
    if(o.isMesh && o.material.name==='Peal')bells.push([o.material,o.material.emissiveIntensity]);
  });
  const lamps=[];
  if(id==='ray')model.traverse(o=>{
    if(o.isMesh && ['Azure','Rose'].includes(o.material.name))lamps.push([o.material,o.material.emissiveIntensity]);
  });
  const signals=[];
  if(id==='atlas')model.traverse(o=>{
    if(o.isMesh && o.material.name==='Signal')signals.push([o.material,o.material.emissiveIntensity]);
  });
  const moons = [];
  if (id === 'moth') model.traverse(o => {
    if (o.isMesh && o.material.name === 'Eclipse') moons.push([o.material, o.material.emissiveIntensity]);
  });
  let hips;model.traverse(o=>{if(o.isBone&&(o.name.endsWith('Hips')||o.name==='hynzbr'))hips=o;});
  const support=(MONSTER_SUPPORTS[name]||[]).map(([mi,i])=>[meshes[mi],i]);
  const landing=(LANDING[id]||[]).map(([mi,i])=>[meshes[mi],i]);
  // Outer hoof edges on a one-sided shoulder drop.
  if(iron)landing.push([meshes[1],155],[meshes[1],402]);
  // Bell Hare toe and wrist edges between stride and landing samples.
  if(hare)for(const i of [6170,3064,2323,6234,6271,6272,6266,6267,3128,3163,6335,3101,3229,5058])
    landing.push([meshes[0],i]);
  // The rolling fin rests on successive rim segments on each bank.
  if(glass){
    for(const i of [503,535,565,599,631,1975,1999,2119,2143,2167,4642,4692])
      landing.push([meshes[0],i]);
    for(const edge of [2239,3703])for(let i=0;i<15;i++)
      for(const j of [0,1])landing.push([meshes[0],edge+24*i+j]);
    landing.push([meshes[4],1038]);
  }
  // Between sampled landings: raised-foot balance, elbow and braking toes.
  // Tips of the chin spurs and edges of the pads touch during a
  // snap, recoil or one-sided stamp, outside the landing clip.
  if(atlas){
    for(const i of [651,657,660,663,666,669])landing.push([meshes[13],i]);
    for(const i of [9,10,11,12])for(const j of [384,390,567,1719])
      if(j<meshes[i].geometry.attributes.position.count)landing.push([meshes[i],j]);
  }
  if(crane)landing.push([meshes[23],165],[meshes[17],102],[meshes[23],102],[meshes[42],186],[meshes[48],802]);
  // Low tip of the train at the top of the dust wind-up.
  if(moth)landing.push([meshes[49],9],[meshes[34],100],[meshes[11],42]);
  // Knee and palm vertices between the sampled landing frames.
  if(golem)for(const [lo,hi] of [[2316,2320],[8862,8867],[6520,6525]])
    for(let i=lo;i<=hi;i++)landing.push([meshes[0],i]);
  // The broken central head droops between the two firing necks.
  if(hydra){
    landing.push([meshes[0],5644]);
    for(let i=174;i<=182;i++)landing.push([model.getObjectByName('Mantle_HeadC'),i]);
  }
  // Paw edges used only by a single paw strike / between sampled
  // shoulder poses. Leave the generated landing cloud reproducible.
  if(lynx){
    landing.push([meshes[0],3794],[meshes[0],3798]);
    for(const i of [16,17,34,53,106,160,161,179,196])landing.push([meshes[1],i]);
  }
  // Snowshoe edges between landing samples; include the far tusk
  // and cuff on the mirrored fall without scanning the whole coat.
  if(tusk){
    for(const i of [6,9,1342,1344,1345,1820,1821,1824,1839,2940,2949,4726,4727,4731,4732,5619])
      landing.push([meshes[0],i]);
    for(const [name,a,b] of [['BRK_head_tipR1',28,31],['Mantle_ArmAR',279,281],['nailLHandL2',5,9]])
      for(let i=a;i<=b;i++)landing.push([model.getObjectByName(name),i]);
  }
  // Tip of the folded veil and the crystal under the answering beat.
  // Outer knuckle between the coarse landing samples during the shoulder roll.
  // Coil edges between landing samples during the longer leg-break roll.
  // Outer fan and flinching bill between ground samples.
  // Between the two banks closing and the shoulder taking the load.
  if(mole)landing.push([meshes[1],846],[meshes[10],92],[meshes[12],29],
    [meshes[2],859],[meshes[2],142],[meshes[7],6],[meshes[2],286],[meshes[7],7]);
  if(goby)landing.push([meshes[12],1077],[meshes[1],457],[meshes[1],456],[meshes[1],934],
    [meshes[0],3383],[meshes[0],3382]);
  // Elevated resin claws, landing on either forefoot and the brush tip.
  if(eater){
    for(const [j,ids] of [[0,[551,544,854,848]],[5,[47,48,49,97,147,146]],[8,[48,47,46,98,148,149]],[13,[932]]])
      for(const i of ids)landing.push([meshes[j],i]);
  }
  // Wing tips on the side stroke; tarsus and wrist on the longer trip.
  if(owl)landing.push([meshes[1],254],[meshes[1],110],[meshes[7],20],[meshes[7],21],[meshes[10],21]);
  if(cobra)for(const i of [1445,1181,1182,798,868])landing.push([meshes[0],i]);
  // Fin edge and fork during the lateral drop, belly between roll samples.
  if(shark)landing.push([meshes[0],968],[meshes[0],216],[meshes[7],114],[meshes[7],115]);
  if(mandrill)landing.push([meshes[0],1408],[meshes[0],1577]);
  // Caiman's planted forefoot on either bank and chin at full reach.
  if(caiman){
    for(const i of [1643,1312,863,532])landing.push([meshes[1],i]);
    for(const i of [3504,6177])landing.push([meshes[0],i]);
  }
  // Rim between the two landing samples during the shell roll.
  if(scarab)landing.push([meshes[49],44]);
  // Outside of the grounded wrist and the toe tips during the roll.
  if(drake)landing.push([meshes[6],55],[meshes[10],50],[meshes[0],703],[meshes[0],1206]);
  if(bat)landing.push([meshes[4],1391],[meshes[4],584],[meshes[4],683],[meshes[4],1490],[meshes[4],1392],[meshes[20],8]);
  // Belly facets under each folding elbow, both roll directions and far whisker.
  if(walrus){
    for(const i of [678,691,706,734,1498,1512,1539])landing.push([meshes[0],i]);
    landing.push([meshes[11],82]);
  }
  // Thorn edges at full reach, low petal and seed on the closing beat.
  if(lotus){
    for(const i of [1878,1913,1914,2528,2563])landing.push([meshes[3],i]);
    for(const i of [86,94,95])landing.push([meshes[5],i]);
    landing.push([meshes[0],1271],[meshes[0],2448],[meshes[8],149]);
  }
  // Edges under the raised spur and the mirrored, disarmed landing.
  if(ram)for(const i of [99,645,646,678])landing.push([meshes[1],i]);
  // The mantle rests on adjacent facets during the twin plant and on
  // the roll between two sampled landings (intact and broken hooks).
  if(opal)for(const i of [748,959,635,1140])landing.push([meshes[1],i]);
  // Extra edges touched only between landing keys or while rolling
  // over the overlapping mantle. No per-frame mesh bounds scan.
  if(pango){
    for(const i of [839,1494,2281])landing.push([meshes[0],i]);
    for(const [j,i] of [[36,1170],[19,410],[19,430],[38,620],[36,464],[38,604],[38,1688],[36,1538],[19,1704],[38,1720],[36,1239]])
      landing.push([meshes[j],i]);
  }
  // The soft back rolls over these intervening edges between landing keys.
  if(toad){
    for(const i of [5777,5761,4617,4589,4569,4564,4568,4575,5999,6008])landing.push([meshes[0],i]);
    const sac=meshes.find(o=>o.name==='sac');
    for(let i=10;i<=14;i++)landing.push([sac,i]);
    for(const mesh of meshes)if(mesh.name==='fingerL2'||mesh.name==='fingerL3')
      for(let i=28;i<=32;i++)landing.push([mesh,i]);
    for(const mesh of meshes)if(/^BRK_arms_tip[LR][01]$/.test(mesh.name))
      for(let i=12;i<=19;i++)landing.push([mesh,i]);
  }
  // The left moving finger rocks across several edges between the
  // sampled landing keys. Include its rim during the brace as well.
  if(scorp)for(const mesh of meshes)if(mesh.name==='BRK_arms_tipLM'){
    for(let i=0;i<mesh.geometry.attributes.position.count;i++)landing.push([mesh,i]);
  }
  // The folded spade rolls onto the narrow rim between landing keys;
  // the rotating drill similarly changes its lowest tooth during quake.
  if(wyrm)for(const mesh of meshes){
    if(['BRK_arms_stubR','BRK_arms_tipR2','foreR','BRK_tail_tip5'].includes(mesh.name))
      for(let i=0;i<mesh.geometry.attributes.position.count;i++)landing.push([mesh,i]);
  }
  const spider=id==='weaver', stag=id==='stag';
  const pumpkin=id==='ember', mutant=id==='frost', maw=id==='boar', mantis=id==='reaper';
  // All toe/spur extremes count during the curled landing and leg kick,
  // including vertices that never touch in the unmodified dive track.
  const talons=gale?meshes.filter(o=>/^(toe|spur)/.test(o.name))
    .flatMap(o=>Array.from({length:o.geometry.attributes.position.count},(_,i)=>[o,i])):null;
  let onFeet=false;
  w.ground=()=>{
    model.position.set(0,0,0);
    root.updateMatrixWorld(true);
    if(hips){
      root.worldToLocal(hips.getWorldPosition(v));
      model.position.x=-v.x;model.position.z=-v.z;
      if(w.baseHipY===undefined)w.baseHipY=v.y;
      if(w.inPlaceLeap)model.position.y=-Math.max(0,v.y-w.baseHipY);
      root.updateMatrixWorld(true);
    }
    let min=Infinity;
    for(const [mesh,i] of onFeet?talons:support){
      mesh.getVertexPosition(i,v);
      min=Math.min(min,v.applyMatrix4(mesh.matrixWorld).y-root.position.y);
    }
    if(gale && !onFeet && posed)for(const [mesh,i] of talons){
      mesh.getVertexPosition(i,v);
      min=Math.min(min,v.applyMatrix4(mesh.matrixWorld).y-root.position.y);
    }
    if(posed)for(const [mesh,i] of landing){
      mesh.getVertexPosition(i,v);
      min=Math.min(min,v.applyMatrix4(mesh.matrixWorld).y-root.position.y);
    }
    if(!Number.isFinite(min))throw new Error('Invalid monster support');
    const shift=.015-min;
    model.position.y+=shift>0?shift:shift*Number(planted);
    root.updateMatrixWorld(true);
    w.weapon?.sync();
    return min;
  };
  const pryPose=id==='crab'?new THREE.Quaternion():null;
  const upright=model.quaternion.clone(), lean=new THREE.Quaternion(), axis=new THREE.Euler();
  const humanoid=['boar','frost','ember','practice'].includes(id);
  const reactions=[], lift=new THREE.Vector3(), inv=new THREE.Quaternion();
  const broad=['shrimp','gale','ray','basin','atlas','darter','jade','moth','crab','eel','caiman','loom','opal','lotus','scorp','dancer','sepia'].includes(id);
  const fold=['rhino','yak','camel','basin','chameleon','veil','forge','ram','walrus','mammoth','caiman'].includes(id);
  const tilt=broad?.18:fold?.5:.68;
  if(!humanoid && !mole && !goby && !eater && !owl && !cobra && !shark && !mandrill && !caiman && !scarab && !drake && !bat && !walrus && !lotus && !ram && !opal && !jade && !iron && !lynx && !orchid && !hare && !glass && !atlas && !crane && !moth && !golem && !hydra && !tusk && !pango && !toad && !lantern && !crab && !wyrm && !scorp && !gale && !stag && !spider && !mantis) model.traverse(o=>{
    if(!o.isBone)return;
    const part=/^(Skull|Head|Neck)$/.test(o.name)?1:/^(Jaw|Mandible)$/.test(o.name)?2:
      /^(Fore|Arm|Wing|Thigh|Hind|Foot|Hand|Leg)[LR](Upper|[0-9])?$/.test(o.name)?3:/^(Caudal|Tail|Tail1|Tail01)$/.test(o.name)?4:0;
    if(part)reactions.push({o,part,side:/L(Upper)?$/.test(o.name)?-1:1,base:o.quaternion.clone(),rest:o.position.clone()});
  });
  // The reaper's scythes are intentionally NOT body supports. Tuck the arm,
  // not the whole animal, when the blade would burrow during a fall.
  const elbows=mantis?['L','R'].map(side=>({
    bone:model.getObjectByName('Forearm'+side),tips:meshes.filter(o=>o.name.startsWith('BRK_arms_tip'+side)||o.name==='cuff'+side||o.name==='BRK_arms_stub'+side+'0'),
    base:new THREE.Quaternion()
  })):[];
  // The tail club folds up against the same plane instead of lifting both feet.
  if(mantis)elbows.push({bone:model.getObjectByName('Tail1'),
    tips:meshes.filter(o=>o.name.startsWith('BRK_tail')||o.name.startsWith('tailShard')),
    base:new THREE.Quaternion()});
  // A downstroke should bend at the shoulder, not lift the whole bird
  // on the primary feather. Solve both sides and the fan independently.
  if(gale){
    for(const side of ['L','R'])elbows.push({bone:model.getObjectByName('UpperArm'+side),
      tips:meshes.filter(o=>o.name.startsWith('BRK_arms_tip'+side)),base:new THREE.Quaternion()});
    elbows.push({bone:model.getObjectByName('Tail1'),tips:meshes.filter(o=>o.name.startsWith('BRK_tail_tip')),base:new THREE.Quaternion()});
  }
  const club=mantis?model.getObjectByName('Tail6'):null;
  const pivot=new THREE.Vector3(),low=new THREE.Vector3(),up=new THREE.Vector3(0,1,0);
  // Authored Hips already fall through 78 degrees. Replace the generic roll
  // with a shin buckle, delayed sickle recoil and a wrist brace on the way up.
  const joints=(maw||mutant||pumpkin)?['LeftLeg','RightLeg','Spine','Head','LeftForeArm','RightForeArm'].map(n=>{
    const o=model.getObjectByName('mixamorig'+n);
    return {o,base:o.quaternion.clone()};
  }):mantis?['ShinL','ShinR','BladeL','BladeR','Jaw','Neck','Tail2','Tail4'].map(n=>{
    const o=model.getObjectByName(n);
    return {o,base:o.quaternion.clone()};
  }):[];
  // Eight rigid legs: keep the original tracks, then let opposing pairs
  // buckle and push independently. Restore BEFORE the next mixer sample.
  if(mole || goby || eater || owl || cobra || shark || mandrill || caiman || scarab || drake || bat || walrus || lotus || ram || opal || jade || iron || lynx || orchid || hare || glass || atlas || crane || moth || golem || hydra || tusk || pango || toad || lantern || crab || wyrm || scorp || stag || gale)model.traverse(o=>{
    if(o.isBone)joints.push({o,rest:lynx||orchid||hare||glass||atlas||crane||moth||golem||hydra||tusk||pango||toad||lantern||crab||scorp||wyrm?o.quaternion.clone():null,base:o.quaternion.clone(),side:o.name.endsWith('L')?1:-1});
  });
  if(spider)model.traverse(o=>{
    if(!o.isBone || !/^(Leg[1-4]A[LR]|Fang[LR]|Palp[LR]|Abdomen2|Head)$/.test(o.name))return;
    const j={o,base:o.quaternion.clone(),
      pair:Number(o.name[3])||0,side:o.name.endsWith('L')?1:-1};
    joints.push(j);
  });
  let planted=false,posed=false, tucked=false, adjusted=false;
  w.sync=(m,dt,pace=1)=>{
   if(tucked){for(const e of elbows)e.bone.quaternion.copy(e.base);tucked=false;}
   if(adjusted){for(const j of joints)j.o.quaternion.copy(j.base);adjusted=false;}
   if(posed){for(const r of reactions){r.o.quaternion.copy(r.base);r.o.position.copy(r.rest);}model.quaternion.copy(upright);posed=false;}
   const fall=m.state==='topple'?fallPose(id,m.t,m.dur):null;
   w.inPlaceLeap=m.state==='atk'&&m.ak==='leap';
   let want='idle',one=false,dur=0;
   if(m.state==='atk'&&m.ak==='forage'){want=m.moving?'run':'swipe';}
   else if(m.state==='atk'&&m.atk){want=ATTACK[m.ak]||m.ak;one=true;const er=m.enr?.85:1;dur=m.atk.w*er+m.atk.a+m.atk.r*er;}
   else if(['roar','flinch','topple','dead'].includes(m.state)){want=m.state;one=true;dur=m.dur||(m.state==='dead'?4.6:.95);}
   else if(m.moving)want=m.enr?'run':'walk';
   const silk=spider && m.state==='atk' && m.snarePlan;
   const retract=silk && silk.delay ? (silk.delay-silk.flight)*.69 : 0;
   const spring=retract>0 && m.t>=silk.wind+retract;
   if(spring)want='hop';
   const cut=mantis && m.state==='atk' && m.cut;
   const seeds=pumpkin && m.state==='atk' && m.seeds;
   if(seeds && m.ak==='stomp')want='roar'; // butt thrust at the end of the clip
   const freeze=mutant && m.state==='atk' && m.freeze;
   const shell=mutant && m.state==='atk' && m.ak==='icecoat';
   const chop=freeze || (maw && m.state==='atk' && m.chop);
   if(freeze && m.ak==='iceHalo')want='cast';
   if(shell)want='smash';
   const feeding=maw && m.state==='atk' && m.ak==='forage' && !m.moving;
   if(feeding)want='idle';
   // The last downward stroke of the spin is where the actual metal
   // reaches the ground. The nominal smash winds up behind the back.
   if(chop && m.ak==='stomp')want='spin';
   planted=pumpkin && !!(seeds || fall || m.state==='roar' || m.state==='flinch') || mutant && !!(freeze || shell || fall || m.state==='roar' || m.state==='flinch') || maw && !!(chop || feeding || fall || m.state==='roar' || m.state==='flinch') || mantis && !!(m.state==='atk' || fall || m.state==='roar' || m.state==='flinch');
   if(mole || goby || eater || owl || cobra || shark || mandrill || caiman || scarab || drake || bat || walrus || lotus || ram || opal || jade || iron || lynx || orchid || hare || glass || atlas || crane || moth || golem || hydra || tusk || pango || toad || crab || wyrm || scorp || spider || stag || gale)planted=true;
   const probeMove=mole && m.state==='atk' && m.molePlan;
   if(probeMove?.cross || probeMove?.claw || probeMove?.rear)want='idle';
   const gobyMove=goby && m.state==='atk' && m.gobyPlan;
   if(gobyMove?.tide || gobyMove?.fin || gobyMove?.rear)want='idle';
   const snout=eater && m.state==='atk' && m.eaterPlan;
   if(snout?.sweep || snout?.hook || snout?.rear)want='idle';
   const bird=owl && m.state==='atk' && m.owlPlan;
   if(bird?.wing || bird?.rear || bird?.close)want='idle';
   const snake=cobra && m.state==='atk' && m.cobraPlan;
   if(snake?.hood || snake?.rear || snake?.sweep)want='idle';
   const hammer=shark && m.state==='atk' && m.sharkPlan;
   if(hammer?.fin || hammer?.rear)want='idle';
   const hand=mandrill && m.state==='atk' && m.mandrillPlan;
   // The opposite knuckle bears weight; smash would raise both fists.
   if(hand && m.ak==='stomp')want='idle';
   const bank=caiman && m.state==='atk' && m.caimanPlan;
   if(bank?.hook || bank?.rear)want='idle';
   const dig=scarab && m.state==='atk' && m.scarabPlan;
   if(dig?.hook)want='idle';
   const skate=drake && m.state==='atk' && m.sicklePlan;
   if(skate?.hook || skate?.rear || skate?.score)want='idle';
   const sounder=bat && m.state==='atk' && m.chordPlan;
   if(sounder?.hook || sounder?.rear)want='idle';
   const paddle=walrus && m.state==='atk' && m.walrusPlan;
   if(paddle?.cross || paddle?.hook || paddle?.rear)want='idle';
   const lotusCast=lotus && m.state==='atk' && m.lotusPlan;
   if(lotusCast?.pod || lotusCast?.hook)want='idle';
   const ridge=ram && m.state==='atk' && m.ramPlan;
   if(ridge?.rear)want='idle';
   const shellCast=opal && m.state==='atk' && m.opalPlan;
   if(shellCast?.rear)want='idle';
   const fan=jade && m.state==='atk' && m.jadePlan;
   if(fan?.rear)want='idle';
   const plough=iron && m.state==='atk' && m.forgePlan;
   if(plough?.rear)want='idle';
   const stalk=lynx && m.state==='atk' && m.rimePlan;
   if(stalk?.rear)want='idle';
   const bloom=orchid && m.state==='atk' && m.orchidPlan;
   if(bloom?.rear)want='idle'; // bud lashes back; no false double chop
   const back=cut?.second && m.t>cut.wind+.37;
   if(cut){
     if(m.ak==='stomp')want='smash';
     if((want==='swipe'||want==='spin') && (back?-cut.side:cut.side)>0)want+='Mirror';
   }
   // Gobkit uses its own authored clip names, never a Mixamo retarget.
   const gob={idle:'idle',walk:'walk',run:'walk',swipe:'attack',smash:'attack',spin:'attack',rush:'walk',leap:'attack',cast:'attack',roar:'idle',flinch:'hit',topple:'hit',dead:'death'};
   if(id==='practice')want=gob[want];
   const a=(want==='undertow' && m.broke?.tail && actions.ebb)||(want==='cloudgate' && m.gatePose?.side<0 && actions.westgate)||(want==='harrow' && m.broke?.tail && actions.hush)||(want==='spoor' && m.broke?.tail && actions.scuff)||(want==='arpeggio' && m.broke?.arms && actions.unplugged)||(want==='caldera' && m.broke?.tail && actions.vent)||(want==='prism' && m.broke?.tail && actions.dimmed)||(want==='furrow' && m.broke?.tail && actions.hollow)||(want==='spawnfoam' && m.broke?.tail && m.broke?.arms && actions.stillwater)||(want==='resin' && (m.broke?.tail?actions.sheared:m.sap?.side<0&&actions.southpaw))||(want==='eaves' && m.broke?.arms && actions.clipped)||(want==='sundial' && m.broke?.arms && actions.shaded)||(want==='press' && m.broke?.arms && actions.vented)||(want==='drum' && m.broke?.arms && actions.damped)||(want==='fork' && m.broke?.tail && actions.drained)||(want==='floe' && m.broke?.arms && actions.blunt)||(want==='sonar' && m.broke?.head && actions.muted)||(want==='germinate' && m.broke?.tail && actions.sterile)||(want==='crosswind' && m.broke?.head && actions.breeze)||(want==='helix' && m.broke?.tail && actions.dimcoil)||(want==='plumage' && m.broke?.tail && actions.moult)||(want==='smelting' && m.broke?.head && actions.quench)||(want==='trace' && m.broke?.tail && actions.tracecut)||actions[want]||actions[Object.keys(actions).find(n=>n.toLowerCase().includes(want))]||Object.values(actions)[0];
   if((maw||mutant||pumpkin) && w.blending && (!(chop||seeds) || a!==w.current)){
     actions.idle.stop().setEffectiveWeight(1);
     w.current.setEffectiveWeight(1);
     w.blending=false;
   }
   if(w.current!==a){mixer.stopAllAction();a.reset().play();a.paused=true;w.current=a;}
   w.clock+=dt;const cd=a.getClip().duration;
   // Death skips the clip's slow wind-up and hits the floor fast (see death-pace.js).
   if(m.state==='dead'&&hips&&!w.pace){const y=new THREE.Vector3();w.pace=deathPace(t=>{a.time=t;mixer.update(0);w.ground();root.worldToLocal(hips.getWorldPosition(y));return y.y;},cd);w.deathHit=w.pace.hit;}
   if(m.state!=='dead')w.pace=w.deathHit=null;
   a.time=m.state==='dead'&&w.pace?w.pace.time(Math.max(0,m.t)):one?Math.min(cd-.00001,Math.max(0,m.t)/Math.max(.01,dur)*cd):w.clock%cd;
   if(fall) a.time=cd*(humanoid?fall.biped:fall.clip);
   if(cut){
     // Re-seat the first blade before changing hands. Match the cutting
     // frame even when the enrage/elite clock differs from the clip length.
     const beat=m.ak==='bite'?.46:m.ak==='sweep'?.56:.515;
     const at=back?cut.wind+cut.delay:cut.wind;
     const start=back?cut.wind+.37:0;
     const rest=cut.second&&!back?.37:m.atk.a+cut.rest;
     const u=m.t<at?beat*(m.t-start)/(at-start):beat+(1-beat)*(m.t-at)/rest;
     a.time=Math.max(0,Math.min(cd-.00001,cd*u));
   }
   const grove=stag && m.state==='atk' && m.grovePlan;
   if(grove?.speed){
     // Hold the rack down before pushing off; gallop only while moving.
     const leg=Math.min(grove.delay,Math.max(0,m.t-grove.wind));
     a.time=cd*Math.min(.99999,leg/grove.delay);
   }else if(grove){
     // Sample the loaded rack, not the end of the toss. The planted
     // forehooves mark the burst; the second ring is a delayed echo.
     const t=m.t-grove.wind, leap=m.ak==='leap', roots=m.ak==='roots';
     const beat=leap?.28:roots?.28125:m.ak==='stomp'?.55:m.ak==='sweep'?.395:m.ak==='bloom'?.535:.39;
     const end=leap?.68:roots?.719:beat;
     const u=t<0?beat*m.t/grove.wind:t<grove.delay?
       beat+(end-beat)*t/grove.delay:end+(1-end)*(t-grove.delay)/grove.rest;
     a.time=cd*Math.min(.99999,Math.max(0,u));
   }
   const reef=atlas && m.state==='atk' && m.atlasPlan;
   if((glass || atlas) && fall){
     const rise=Math.min(.78,dur*.32);
     const u=m.t<fall.hit?.24*m.t/fall.hit:m.t>dur-rise?.68+.32*(1+(m.t-dur)/rise):
       .24+.44*(m.t-fall.hit)/(dur-rise-fall.hit);
     a.time=cd*Math.min(.99999,Math.max(0,u));
   }
   const dance=crane && m.state==='atk' && m.cranePlan;
   if(crane && fall){
     const rise=Math.min(.78,dur*.32);
     const u=m.t<fall.hit?.21*m.t/fall.hit:m.t>dur-rise?.66+.34*(1+(m.t-dur)/rise):
       .21+.45*(m.t-fall.hit)/(dur-rise-fall.hit);
     a.time=cd*Math.min(.99999,Math.max(0,u));
   }
   const lunar=moth && m.state==='atk' && m.mothPlan;
   if(lunar){
     const {wind,delay,rest}=lunar,t=m.t-wind;
     const hit={bite:.56,stomp:.58,sweep:.49,eclipse:.3,shuttle:.32}[m.ak];
     const end=lunar.pupil?.73:lunar.knots?.68:m.ak==='sweep'?.67:hit;
     const u=t<0?hit*m.t/wind:t<delay?hit+(end-hit)*t/delay:end+(1-end)*(t-delay)/rest;
     a.time=cd*Math.min(.99999,Math.max(0,u));
   }
   if(moth && fall){
     const rise=Math.min(.78,dur*.32);
     const u=m.t<fall.hit?.21*m.t/fall.hit:m.t>dur-rise?.68+.32*(1+(m.t-dur)/rise):
       .21+.47*(m.t-fall.hit)/(dur-rise-fall.hit);
     a.time=cd*Math.min(.99999,Math.max(0,u));
   }
   const prism=golem && m.state==='atk' && m.golemPlan;
   if(prism){
     const t=m.t-prism.wind,{wind,delay,rest}=prism;
     const hit={bite:.506,stomp:.525,sweep:.356,cage:.237,fist:.274,orbit:.2}[m.ak];
     const end={sweep:.60,cage:.737,fist:.727,orbit:.8}[m.ak]??hit;
     const u=t<0?hit*m.t/wind:t<delay?hit+(end-hit)*t/delay:end+(1-end)*(t-delay)/rest;
     a.time=cd*Math.min(.99999,Math.max(0,u));
   }
   const magma=hydra && m.state==='atk' && m.hydraPlan;
   if(magma){
     const {wind,delay,rest}=magma,t=m.t-wind;
     const beat={bite:.51,stomp:.54,sweep:.52,fan:.31,lunge:.29,geyser:.276}[m.ak];
     const last=magma.jets?.77:magma.order?.71:magma.waves?.735:beat;
     let u=t<0?beat*m.t/wind:t<delay?beat+(last-beat)*t/delay:last+(1-last)*(t-delay)/rest;
     // Three real plants, with a tail tap (not a fourth phantom
     // footfall) to send the final wave back between the vents.
     if(magma.waves && t>=0)u=Math.min(last,beat+t/GEYSER.every*2/12.3);
     if(magma.waves && t>delay)u=last+(1-last)*(t-delay)/rest;
     a.time=cd*Math.min(.99999,Math.max(0,u));
   }
   const snow=tusk && m.state==='atk' && m.tuskPlan;
   if(snow){
     // The authored rear peaks at wind-up, not at impact. Land each
     // foot at its simulation beat, skipping the extra lifts on bare knees.
     const t=m.t-snow.wind,{delay,rest}=snow;
     const beat={bite:.516,stomp:.545,sweep:.477,trunk:.485,stampede:.327,blizzard:.205}[m.ak];
     const end=snow.count?.605:snow.lee?.816:beat;
     let u=t<0?beat*m.t/snow.wind:t<delay?beat+(end-beat)*t/delay:end+(1-end)*(t-delay)/rest;
     if(snow.lane && t>=0)u=beat+.012*Math.min(1,t/.66)+.503*Math.max(0,t-.66)/(rest-.66);
     a.time=cd*Math.min(.99999,Math.max(0,u));
   }
   const circuit=pango && m.state==='atk' && m.pangoPlan;
   if(circuit){
     // Put the plated chest and the digging claws on the ground at contact.
     const t=m.t-circuit.wind,{delay,rest}=circuit;
     const beat={bite:.53125,stomp:.525,sweep:.456,roll:.21,bolts:.286,chain:.476}[m.ak];
     const end={roll:.77,bolts:.743,sweep:.6}[m.ak]??beat;
     const u=t<0?beat*m.t/circuit.wind:t<delay?beat+(end-beat)*t/delay:end+(1-end)*(t-delay)/rest;
     a.time=cd*Math.min(.99999,Math.max(0,u));
   }
   const mire=toad && m.state==='atk' && m.toadPlan;
   if(mire){
     const t=m.t-mire.wind,{delay,rest}=mire;
     const beat={bite:.428,stomp:.525,sweep:.441,tongue:.348,flop:.25,bubbles:.333}[m.ak];
     const end={tongue:.566,flop:.607,bubbles:.703}[m.ak]??beat;
     let u=t<0?beat*m.t/mire.wind:t<delay?beat+(end-beat)*t/delay:end+(1-end)*(t-delay)/rest;
     // Open the jaw before extension, keep it open while the pad sticks.
     if(m.ak==='tongue' && t>=0 && t<delay)
       u=t<.18?.348+.054*t/.18:.402+.164*Math.max(0,(t-1.13)/.39);
     a.time=cd*Math.min(.99999,Math.max(0,u));
   }
   if((golem||hydra||tusk||pango||toad) && fall){
     // Authoring flips the body at 16%, not half way through the clip.
     const rise=Math.min(.78,dur*.32);
     const u=m.t<fall.hit?.16*m.t/fall.hit:m.t>dur-rise?.8+.2*(1+(m.t-dur)/rise):
       .16+.64*(m.t-fall.hit)/(dur-rise-fall.hit);
     a.time=cd*Math.min(.99999,Math.max(0,u));
   }
   const light=lantern && m.state==='atk' && m.lanternPlan;
   if(light){
     const {wind,delay,rest}=light,t=m.t-wind;
     // The crystal must finish dipping before the first ray; the jaw
     // closes and fins unfurl on the actual hit, not at the wind key.
     const beat={beam:1/4.4,bite:.44,sweep:.54,charge:.34,rain:.30,nova:.34}[m.ak];
     const end={beam:3.4/4.4,charge:.86,rain:.70,nova:.68}[m.ak]??beat;
     const u=t<0?beat*m.t/wind:t<delay?beat+(end-beat)*t/delay:end+(1-end)*(t-delay)/rest;
     a.time=cd*Math.min(.99999,Math.max(0,u));
   }
   if(lantern && fall){
     // Lose buoyancy, settle on the folded fin, then push off.
     const rise=Math.min(.78,dur*.32);
     const u=m.t<fall.hit?.18*m.t/fall.hit:m.t>dur-rise?.8+.2*(1+(m.t-dur)/rise):
       .18+.62*(m.t-fall.hit)/(dur-rise-fall.hit);
     a.time=cd*Math.min(.99999,Math.max(0,u));
     planted=fall.down;
   }
   const keep=crab && m.state==='atk' && m.crabPlan;
   if(keep){
     const t=m.t-keep.wind,{delay,rest}=keep;
     // Preserve the folding key at 0.4s. Open at the broadside, hold
     // the flanks out, then snap both fingers across the front gate.
     const beat={shell:.702,stomp:.506,mortar:.57,scuttle:.218,sweep:.398,bite:.449}[m.ak];
     const end={shell:.87,scuttle:.652}[m.ak]??beat;
     let u=t<0?beat*m.t/keep.wind:t<delay?beat+(end-beat)*t/delay:end+(1-end)*(t-delay)/rest;
     if(m.ak==='shell' && t<-.2)u=.6486*m.t/(keep.wind-.2);
     if(m.ak==='shell' && t>=-.2 && t<0)u=beat+t*(beat-.6486)/.2;
     if(m.ak==='mortar' && t<0)u=m.t<keep.launch?.296*m.t/keep.launch:.296+.274*(m.t-keep.launch)/(keep.wind-keep.launch);
     a.time=cd*Math.min(.99999,Math.max(0,u));
   }
   const dune=wyrm && m.state==='atk' && m.wyrmPlan;
   if(dune){
     // Drive the jaw tips, straightened tail and first ground crest from
     // their contact keys rather than playing one uniform clip speed.
     const t=m.t-dune.wind,{delay,rest}=dune;
     const beat={bite:.447,sweep:.486,charge:.28,spit:.461,quake:.356,burrow:.817}[m.ak];
     const end=m.ak==='charge'?.855:m.ak==='quake'?.726:beat;
     const u=t<0?beat*m.t/dune.wind:t<delay?beat+(end-beat)*t/delay:end+(1-end)*(t-delay)/rest;
     a.time=cd*Math.min(.99999,Math.max(0,u));
   }
   const snip=scorp && m.state==='atk' && m.scorpPlan;
   if(snip){
     const t=m.t-snip.wind,{delay,rest}=snip;
     // Stop short of the buried key in smash. The weight rests on
     // both pincers without hoisting the walking legs off the sand.
     const beat={stomp:.5,bite:.45,sweep:.483,sting:.48,charge:.28,whirl:.51}[m.ak];
     const end=m.ak==='charge'?.84:beat;
     const u=t<0?beat*m.t/snip.wind:t<delay?beat+(end-beat)*t/delay:end+(1-end)*(t-delay)/rest;
     a.time=cd*Math.min(.99999,m.ak==='stomp'?Math.min(.5,u):u);
   }
   const wind=gale && m.state==='atk' && m.wingPlan;
   if(wind){
     const t=m.t-wind.wind,{delay,rest}=wind;
     const beat={bite:.44,sweep:.486,gust:.46,feathers:.269,skydive:.435,charge:.31}[m.ak];
     const end={gust:.63,feathers:.30,skydive:.668,charge:.86}[m.ak]??beat;
     // One fan, one release. Hold the snapped wings while the quills
     // travel; blend into the folded resting pose instead of a false shot.
     const u=t<0?beat*m.t/wind.wind:t<delay?beat+(end-beat)*t/delay:end+(1-end)*(t-delay)/rest;
     a.time=cd*Math.min(.99999,Math.max(0,u));
   }
   if((crab || wyrm || scorp || spider || stag || gale) && fall){
     const rise=Math.min(.78,dur*.32),up=Math.max(0,(m.t-dur+rise)/rise);
     const u=m.t<fall.hit?.15*m.t/fall.hit:up>0?.79+.21*up:
       .15+.64*(m.t-fall.hit)/(dur-rise-fall.hit);
     a.time=cd*Math.min(.99999,Math.max(0,u));
   }
   if(silk){
     // The jump is translated by Sim. Land the feet, not mid-air hips,
     // at the marked tick. The web settles before the crouch starts.
     const t=m.t-silk.wind, v=t-silk.delay;
     const beat={bite:.409,stomp:.51,pool:.44,web:.44}[m.ak];
     const begin=spring?retract:-silk.wind;
     const u=want==='hop'?(v< -silk.flight?.30*(t-begin)/(silk.delay-silk.flight-begin):
       v<0?.30+.30*(1+v/silk.flight):.60+.40*v/silk.rest):
       t<0?beat*m.t/silk.wind:beat+(1-beat)*t/(retract||silk.rest);
     a.time=cd*Math.min(.99999,Math.max(0,u));
   }
   let ramp;
   if(seeds){
     // Match the centre of the cylinder, not its nearer rim. The jab uses
     // the other end. Plant the head until the last seed has jumped away.
     const hook=m.ak==='sweep',cast=m.ak==='breath',jab=m.ak==='stomp',left=seeds.turn<0;
     const beat=cast?.41:jab?.86:hook?(left?.30:.27):.58;
     const offset=cast?0:jab?-.14:hook?(left?-2.91:2.57):.54;
     const start=cast?.04:jab?.64:hook?beat-.062:.34;
     const end=cast?.89:jab?.99:hook?beat+.057:.75;
     const t=m.t-seeds.wind,u=Math.max(0,Math.min(1,m.t/seeds.wind));
     const v=Math.min(1,Math.max(0,(t-seeds.delay)/seeds.rest));
     ramp=Math.min(1,u*1.78,(1-v)*1.23);
     planted=ramp*ramp*(3-2*ramp);
     const drive=hook||jab||cast?u*u:u**1.52;
     const swing=t<0?start+(beat-start)*drive:beat+(end-beat)*v;
     a.time=cd*swing;
     const q=Math.min(1,u*1.28)*(1-v);
     model.rotateY((seeds.turn-offset)*q*q*(3-2*q));
     posed=true;
   }
   if(chop){
     const heavy=m.ak==='stomp',hook=m.ak==='sweep',left=chop.turn<0;
     // Mutant catches the ice axe at a different point of the spin per side.
     // For the ring, hold the raised hand until the rim breaks.
     const halo=m.ak==='iceHalo';
     const beat=freeze?(halo?.39:hook?(left?.31:.27):.58):heavy?.658:hook?(left?.30:.50):.595;
     const offset=freeze?(halo?-.38:hook?(left?-2.767:2.464):.632):heavy?.63:hook?(left?-2.42:2.31):.40;
     const start=heavy?.565:hook?beat-.061:.335;
     const end=hook?beat+.045:1;
     const t=m.t-chop.wind, hold=chop.delay*.77;
     const u=Math.min(1,Math.max(0,m.t/chop.wind));
     const v=Math.min(1,Math.max(0,(t-hold)/(chop.rest+m.atk.a+chop.delay-hold)));
     // Keep the planted blade down through the first pulse of the heart.
     const f=t<0?start+(beat-start)*(heavy?u**3:hook?u**2:u):beat+(end-beat)*v*v;
     a.time=Math.min(cd-.00001,cd*f);
     ramp=Math.min(1,u*2.7,(1-v)*2);
     const q=Math.min(1,u*1.2)*(1-v);
     model.rotateY((chop.turn-offset)*q*q*(3-2*q));
     posed=true;
   }
   if(chop || seeds){
     // These are excerpts. Blend both cut points back into the same idle
     // clock instead of teleporting the long blade on / off the shoulder.
     const weight=ramp*ramp*(3-2*ramp);
     const idle=actions.idle;
     if(!w.blending){idle.reset().play();idle.paused=true;w.blending=true}
     idle.time=w.clock%idle.getClip().duration;
     idle.setEffectiveWeight(1-weight);
     a.setEffectiveWeight(weight);
   }
   if(mantis && want==='leap'){
     // Simulation moves the root through the arc; the feet leave at .30 and
     // meet the ground at .72, not midway through recovery.
     const rate=(m.enr?.85:1)*pace, wind=m.atk.w*rate, t=m.t-wind;
     const u=t<0?.3*m.t/wind:t<m.atk.a?.3+.42*t/m.atk.a:.72+.28*(t-m.atk.a)/(m.atk.r*rate);
     a.time=Math.max(0,Math.min(cd-.00001,cd*u));
   }
   if(mantis && fall){
     // Land at the authored impact frame instead of halfway through its flail.
     const rise=Math.min(.78,dur*.32), up=Math.max(0,(m.t-dur+rise)/rise);
     const u=m.t<fall.hit?.18*m.t/fall.hit:up>0?.78+.22*up:
       .18+.60*(m.t-fall.hit)/(dur-rise-fall.hit);
     a.time=Math.max(0,Math.min(cd-.00001,cd*u));
   }
   // The active interval never speeds up. Keep each contact on its simulation beat.
   // Feet strike at 45% of the authored smash. Only wind-up and recovery
   // accelerate; the active window doesn't change on elite or enraged casts.
   if(id==='boxer'&&m.state==='atk'&&m.atk&&(want==='smash'||want==='swipe')){
     const rate=(m.enr?.85:1)*pace, {w:wind,a:active,r:rest}=m.atk;
     const elapsed=m.t-wind*rate;
     const pose=elapsed<0?m.t/rate:wind+Math.min(active,elapsed)+Math.max(0,elapsed-active)/rate;
     a.time=cd*Math.max(0,Math.min(.99999,pose/(wind+active+rest)));
   }
   if(want==='starwheel'||want==='icebound'||want==='jellypulse'||want==='polarity'||want==='skyrail'||want==='floodjaw'||want==='sunshade'||want==='undertow'||want==='cloudgate'||want==='skimmer'||want==='diamond'||want==='kilnwind'||want==='vise'||want==='petalturn'||want==='hourglass'||want==='nectar'||want==='inkwash'||want==='harrow'||want==='bellows'||want==='leafroll'||want==='pistol'||want==='calving'||want==='spoor'||want==='arpeggio'||want==='caldera'||want==='prism'||want==='furrow'||want==='spawnfoam'||want==='resin'||want==='eaves'||want==='sundial'||want==='press'||want==='drum'||want==='fork'||want==='floe'||want==='sonar'||want==='breaker'||want==='germinate'||want==='crosswind'||want==='helix'||want==='plumage'||want==='smelting'||want==='trace'||want==='twinpeck'||want==='refraction'||want==='shear'||want==='chime'){
     const {w:wind,a:active,r:rest}=m.atk, rate=((want==='icebound'?m.boundPose?.rage:want==='polarity'?m.orePose?.rage:want==='skyrail'?m.glidePose?.rage:want==='floodjaw'?m.pondPose?.rage:want==='sunshade'?m.ashPose?.rage:want==='undertow'?m.mawPose?.rage:want==='cloudgate'?m.gatePose?.rage:want==='skimmer'?m.skipPose?.rage:want==='diamond'?m.silkPose?.rage:want==='kilnwind'?m.kilnPose?.rage:want==='vise'?m.clampPose?.rage:want==='petalturn'?m.coral?.rage:want==='hourglass'?m.sandDial?.rage:want==='nectar'?m.nectar?.rage:want==='inkwash'?m.ink?.rage:want==='harrow'?m.scoreLine?.rage:want==='bellows'?m.ventPose?.rage:want==='leafroll'?m.scroll?.rage:want==='pistol'?m.jet?.rage:want==='calving'?m.shelf?.rage:want==='spoor'?m.paw?.rage:want==='arpeggio'?m.strings?.rage:want==='caldera'?m.cinder?.rage:want==='prism'?m.sunspot?.rage:want==='furrow'?m.seam?.rage:want==='spawnfoam'?m.roe?.rage:want==='resin'?m.sap?.rage:want==='eaves'?m.drift?.rage:want==='sundial'?m.sun?.rage:want==='press'?m.furnace?.rage:want==='drum'?m.grove?.rage:want==='fork'?m.drainage?.rage:want==='floe'?m.iceGrid?.rage:want==='sonar'?m.note?.rage:want==='breaker'?m.surf?.rage:want==='germinate'?m.budEnr:want==='crosswind'?m.galeEnr:want==='helix'?m.coilEnr:want==='plumage'?m.fanEnr:want==='trace'?m.traceEnr:want==='smelting'?m.kilnEnr:m.enr)?.85:1)*pace;
     const t=Math.max(0,m.t),elapsed=t-wind*rate;
     let pose=elapsed<0?t/rate:wind+Math.min(active,elapsed)+Math.max(0,elapsed-active)/rate;
     // Hold the neutral pose between beats if the crest has shattered.
     if(want==='icebound'&&m.broke?.tail&&elapsed>1.09&&elapsed<active)pose=wind+1.09;
     if(want==='starwheel'&&m.broke?.tail&&elapsed>.48&&elapsed<active)pose=wind+.48;
     if(want==='jellypulse' && m.broke?.tail && elapsed>.46 && elapsed<active)pose=wind+.46;
     if(want==='twinpeck' && m.broke?.head && elapsed>.3 && elapsed<active)pose=wind+.3;
     // With no spear, skip the whole lunge, including its follow-through.
     if(want==='shear' && m.broke?.head && pose>wind+.5 && pose<wind+1.53)pose=wind+.5;
     if(want==='chime' && m.broke?.head && elapsed>.86 && elapsed<active)pose=wind+.86;
     // Blender keys begin on frame 1. Preserve that lead-in instead of
     // stretching a 200 ms tongue extension across an extra frame.
     const start=want==='nectar'?tongueStart:0;
     a.time=Math.min(cd-.00001,start+(cd-start)*pose/(wind+active+rest));
   }
   if((probeMove || gobyMove || snout) && want!=='idle'){
     const {wind,delay,rest}=probeMove || gobyMove || snout,t=m.t-wind;
     const peak=want==='rush'?.339:want==='smash'?.456:.38;
     const u=t<0?peak*m.t/wind:want==='rush'?t<delay?peak+.317*t/delay:.656+.344*(t-delay)/rest:
       peak+(1-peak)*t/(delay+rest);
     a.time=cd*Math.min(.99999,Math.max(0,u));
   }
   if(bird && want!=='idle'){
     const {wind,delay,rest}=bird,t=m.t-wind;
     const peak=want==='rush'?.34:want==='smash'?.431:.38;
     const u=t<0?peak*m.t/wind:want==='rush'?t<delay?peak+.32*t/delay:.66+.34*(t-delay)/rest:
       peak+(1-peak)*t/(delay+rest);
     a.time=cd*Math.min(.99999,Math.max(0,u));
   }
   if((mole || owl || eater || goby) && fall){
     const rise=Math.min(.89,dur*.32);
     const u=m.t<fall.hit?.267*(m.t/fall.hit)**2:m.t>dur-rise?.65+.35*(1+(m.t-dur)/rise):
       .267+.383*(m.t-fall.hit)/(dur-rise-fall.hit);
     a.time=cd*Math.min(.99999,u);
   }
   if(snake && want!=='idle'){
     const {wind,delay,rest}=snake,t=m.t-wind;
     const peak=want==='rush'?.35:want==='smash'?.45:.4;
     const u=t<0?peak*m.t/wind:want==='rush'?t<delay?peak+.4*t/delay:.75+.25*(t-delay)/rest:
       peak+(1-peak)*t/(delay+rest);
     a.time=cd*Math.min(.99999,Math.max(0,u));
   }
   if(cobra && fall){
     const rise=Math.min(.88,dur*.31);
     const u=m.t<fall.hit?.25*(m.t/fall.hit)**2:m.t>dur-rise?.68+.32*(1+(m.t-dur)/rise):
       .25+.43*(m.t-fall.hit)/(dur-rise-fall.hit);
     a.time=cd*Math.min(.99999,u);
   }
   if(hammer){
     const {wind,delay,rest}=hammer,t=m.t-wind;
     const beat=want==='rush'?.369:want==='smash'?.434:.37;
     const u=t<0?beat*m.t/wind:want==='rush'?t<delay?beat+.312*t/delay:.681+.319*(t-delay)/rest:
       hammer.split && t<delay?beat+.29*t/delay:hammer.split?.724+.276*(t-delay)/rest:beat+(1-beat)*t/(delay+rest);
     a.time=cd*Math.min(.99999,Math.max(0,u));
   }
   if(hand){
     const {wind,delay,rest}=hand,t=m.t-wind;
     const at=want==='rush'?.26:.425;
     const u=t<0?at*m.t/wind:want==='rush'?t<delay?at+.51*t/delay:.77+.23*(t-delay)/rest:
       at+(1-at)*t/(delay+rest);
     a.time=cd*Math.min(.99999,Math.max(0,u));
   }
   if((shark || caiman) && fall){
     const rise=Math.min(.78,dur*.32);
     const phase=m.t<fall.hit?.38*(m.t/fall.hit)**2:m.t>dur-rise?.64+.36*(1+(m.t-dur)/rise):
       .38+.26*(m.t-fall.hit)/(dur-rise-fall.hit);
     a.time=cd*Math.min(.99999,phase);
   }
   if(bank){
     const {wind,delay,rest}=bank,t=m.t-wind;
     const beat=want==='smash'?.434:want==='rush'?.369:.37;
     const u=t<0?beat*m.t/wind:want==='rush'?t<delay?beat+.312*t/delay:.681+.319*(t-delay)/rest:
       bank.flow && t<delay?beat+.32*t/delay:bank.flow?.69+.31*(t-delay)/rest:beat+(1-beat)*t/(delay+rest);
     a.time=cd*Math.min(.99999,Math.max(0,u));
   }
   if(scarab && fall){
     // The shell touches down at 15% of the authored roll. Keep the
     // frantic part of the clip short; a heavy beetle rocks before rising.
     const rise=Math.min(.78,dur*.32);
     const phase=m.t<fall.hit?.15*(m.t/fall.hit)**2:m.t>dur-rise?.8+.2*(1+(m.t-dur)/rise):
       .15+.65*(m.t-fall.hit)/(dur-rise-fall.hit);
     a.time=cd*Math.min(.99999,phase);
   }
   if(dig){
     const {wind,delay,rest}=dig,t=m.t-wind;
     const beat=want==='smash'?.508:want==='brood'?1.2/2.9:want==='rush'?.333:.36;
     const u=t<0?beat*m.t/wind:want==='rush' && t<delay?beat+.334*t/delay:
       want==='rush'?.667+.333*(t-delay)/rest:want==='brood' && t<delay?(1.2+t)/2.9:
       want==='brood'?(1.7+1.2*(t-delay)/rest)/2.9:beat+(1-beat)*t/(delay+rest);
     a.time=cd*Math.min(.99999,Math.max(0,u));
   }
   if(skate && want!=='floe'){
     const {wind,delay,rest}=skate,t=m.t-wind;
     const contact=want==='smash'?.437:want==='rush'?.348:.37;
     const u=t<0?contact*m.t/wind:want!=='rush'?contact+(1-contact)*t/(delay+rest):
       t<delay?.348+.333*t/delay:.681+.319*(t-delay)/rest;
     a.time=cd*Math.min(.99999,Math.max(0,u));
   }
   if(sounder && want!=='sonar'){
     const {wind,delay,rest}=sounder,t=m.t-wind;
     const contact=want==='smash'?.439:want==='rush'?.348:.357;
     const u=t<0?contact*m.t/wind:want!=='rush'?contact+(1-contact)*t/(delay+rest):
       t<delay?.348+.333*t/delay:.681+.319*(t-delay)/rest;
     a.time=cd*Math.min(.99999,Math.max(0,u));
   }
   if(paddle && want!=='breaker'){
     const {wind,delay,rest}=paddle,t=m.t-wind;
     const contact=want==='smash'?.439:want==='rush'?.348:.357;
     const u=t<0?contact*m.t/wind:want!=='rush'?contact+(1-contact)*t/(delay+rest):
       t<delay?.348+.333*t/delay:.681+.319*(t-delay)/rest;
     a.time=cd*Math.min(.99999,Math.max(0,u));
   }
   if(lotusCast && want!=='germinate'){
     const {wind,delay,rest,close=0}=lotusCast,t=m.t-wind;
     // Stop the smash at full extension while the two thorns strike.
     const contact=want==='smash'?.439:want==='rush'?.348:.357;
     let u=t<0?(close?.278:contact)*m.t/wind:
       t<close?.278+.161*t/close:contact+(1-contact)*(t-close)/(delay+rest-close);
     if(want==='rush' && t>=0)u=t<delay?.348+.333*t/delay:.681+.319*(t-delay)/rest;
     a.time=cd*Math.min(.99999,Math.max(0,u));
   }
   if(ridge && want!=='crosswind'){
     const {wind,delay,rest,vent}=ridge,t=m.t-wind;
     const contact=want==='smash'?.448:want==='rush'?.29:.344;
     let u=t<0?contact*m.t/wind:contact+(1-contact)*t/(delay+rest);
     if(vent && t>=0)u=t<delay?.448+.09*t/delay:.538+.462*(t-delay)/rest;
     if(want==='rush' && t>=0)u=t<delay?.29+.49*t/delay:.78+.22*(t-delay)/rest;
     a.time=cd*Math.min(.99999,Math.max(0,u));
   }
   if(shellCast && want!=='helix'){
     const {wind,delay,rest,fork,focus}=shellCast,t=m.t-wind;
     const contact=want==='smash'?.46:want==='rush'?.288:.381;
     let u=t<0?contact*m.t/wind:contact+(1-contact)*t/(delay+rest);
     // Both hooks remain planted while the reflected light gathers.
     if(fork && focus && t>=0)u=t<delay?.46+.06*t/delay:.52+.48*(t-delay)/rest;
     if(want==='rush' && t>=0)u=t<delay?.288+.526*t/delay:.814+.186*(t-delay)/rest;
     a.time=cd*Math.min(.99999,Math.max(0,u));
   }
   if(fan && want!=='plumage'){
     const {wind,delay,rest,span}=fan,t=m.t-wind;
     const contact=want==='smash'?.474:want==='rush'?.294:.382;
     let u=t<0?contact*m.t/wind:contact+(1-contact)*t/(delay+rest);
     // Save the final wing beats for the actual landing. No running
     // on the spot while the extended wing spurs close.
     if(want==='rush' && t>=0)
       u=t<span?.294+.519*t/span:.813+.187*(t-span)/(delay+rest-span);
     a.time=cd*Math.min(.99999,Math.max(0,u));
   }
   if(plough && want!=='smelting'){
     const {wind,delay,rest,span}=plough,t=m.t-wind;
     const contact=want==='smash'?.45:want==='rush'?.3:.353;
     let u=t<0?contact*m.t/wind:contact+(1-contact)*t/(delay+rest);
     if(want==='rush' && t>=0){
       // The hooves stop driving at the end of the furrow; the boar
       // digs in and pants while the tail is still shedding molten ore.
       u=t<span?.3+.47*t/span:.77+.23*(t-span)/(delay+rest-span);
     }
     a.time=cd*Math.max(0,Math.min(.99999,u));
   }
   if(stalk && want!=='trace'){
     // The bound uses a single compressed crouch, hang and landing,
     // rather than paddling through a complete running cycle in the air.
     const {wind,delay,rest,flight,next}=stalk,t=m.t-wind;
     const at=want==='smash'?.459:.376;
     let u=t<0?at*m.t/wind:at+(1-at)*t/(delay+rest);
     if(want==='rush'){
       const second=next && t>=.16,span=second?.46:flight;
       const d=second?t-1.21:t;
       const crouch=second?.59:.83;
       u=d<-span?.2*(1+(d+span)/crouch):d<0?.2+.06*(1+d/span):
          d<.16?.26+.03*d/.16:.29+.71*(d-.16)/rest;
       if(next && !second && d>=0)u=.26*(1-d/.16);
     }
     a.time=cd*Math.max(0,Math.min(.99999,u));
   }
   if(bloom){
     const {wind,delay,rest}=bloom,t=m.t-wind;
     if(want==='shear'){
       // Ignore mid-cast rage expiry. The tip recoils on the locked second beat.
       let pose=t<0?1.5*m.t/wind:1.5+t;
       if(m.broke.head && t>.5 && t<1.53)pose=2;
       a.time=cd*Math.min(.99999,pose/4.5);
     }else{
       const at=want==='rush'?.29:want==='smash'?.46:.38;
       const end=want==='rush'?.71:at+.04;
       const u=t<0?at*m.t/wind:t<delay?at+(end-at)*t/delay:end+(1-end)*(t-delay)/rest;
       a.time=cd*Math.min(.99999,u);
     }
   }
   const toll=hare && m.state==='atk' && m.bellPlan;
   if(toll){
     const {wind,delay,rest}=toll,t=m.t-wind;
     let u;
     if(want==='chime'){
       // Preserve the three authored contacts even if rage ends between notes.
       const elapsed=m.broke?.head && t>.86 && t<delay?.86:t;
       u=(t<0?1.55*m.t/wind:1.55+elapsed)/4.6;
     }else if(want==='rush'){
       // Two stride troughs in the source clip, one per landing.
       u=t<0?.31*m.t/wind:t<.54?.31+.173*t/.54:t<.72?.483+.014*(t-.54)/.18:
         t<1.32?.497+.174*(t-.72)/.6:.671+.329*(t-1.32)/(delay+rest-1.32);
     }else{
       const at=want==='swipe'?.41:.48;
       u=t<0?at*m.t/wind:at+(1-at)*t/(delay+rest);
     }
     a.time=cd*Math.min(.99999,Math.max(0,u));
   }
   const veil=glass && m.state==='atk' && m.rayPlan;
   if(veil){
     const {wind,delay,rest}=veil,t=m.t-wind;
     const contact=m.ak==='refraction'?1.6/4.6:m.ak==='bite'?.49:.32;
     const u=t<0?contact*m.t/wind:t<delay?contact+(.69-contact)*t/delay:
       (delay?.69:contact)+(delay?.31:1-contact)*(t-delay)/rest;
     a.time=cd*Math.min(.99999,Math.max(0,u));
   }
   if(id==='atlas'){
     // Map the actual impact tick to the planted feet even in enrage and elite hunts.
     const tide=want==='highwater', rate=reef?1:pace*(m.enr?.85:1);
     const k=tide?Math.min(1,m.t/(m.atk.w*rate)):0;
     if(reef){
       const {wind,delay,rest}=reef,t=m.t-wind;
       const hit=tide?1.92/3.6:m.ak==='bite'?.436:m.ak==='stomp'?.53:.39;
       const u=t<0?hit*m.t/wind:t<delay?hit+(.68-hit)*t/delay:
         (delay?.68:hit)+(delay?.32:1-hit)*(t-delay)/rest;
       a.time=cd*Math.min(.99999,Math.max(0,u));
     }else if(tide){
       const t=m.t-m.atk.w*rate;
       const pose=t<0?m.t/rate:m.atk.w+Math.min(m.atk.a,t)+Math.max(0,t-m.atk.a)/rate;
       a.time=Math.min(cd-.00001,cd*pose/(m.atk.w+m.atk.a+m.atk.r));
     }
     for(const [mat,base] of signals){
       const ebb=tide && m.zones?.some(z=>z.tide && z.v<0);
       mat.emissiveIntensity=base*(1+3*k*k*(reef && m.flag===2?Math.max(0,1-(m.t-reef.wind-reef.delay)/reef.rest):1));
       mat.emissive.setHex(ebb?0xffa440:tide?0x19ecff:0xff6606);
     }
   }
   for (const [mat,base] of moons) {
     const charge = m.state === 'atk' && m.ak === 'eclipse' && !m.broke?.arms;
     mat.emissiveIntensity = base * (charge ? 1 + 3 * Math.sin(Math.PI * Math.min(1,m.t / m.atk.w)) : 1);
   }
   if(dance){
     // Contact frames of EmberCrane's authored clips. On a lost crest
     // use only the first plunge, holding the bill low for punishment.
     const {wind,delay,rest}=dance,t=m.t-wind;
     const spear=m.ak==='twinpeck';
     const hit={bite:.48,twinpeck:.423,sweep:.34,stomp:.42,charge:.24}[m.ak];
     const end=spear?(delay?.61:hit):m.ak==='sweep'?.61:dance.flight?.78:hit;
     const u=t<0?hit*m.t/wind:t<delay?hit+(end-hit)*t/delay:
       spear && !delay?hit+.116*Math.min(1,(t-delay)/rest):end+(1-end)*(t-delay)/rest;
     a.time=cd*Math.min(.99999,Math.max(0,u));
   }
   mixer.update(0);
   if(mole && (fall || probeMove || m.state==='roar' || m.state==='flinch')){
     adjusted=true;
     const pulse=(t,w)=>Math.cos(Math.PI*.5*Math.min(1,Math.abs(t)/w))**2;
     const t=probeMove?m.t-probeMove.wind:0,load=pulse(t+.49,.49),strike=pulse(t,.32);
     const close=probeMove.cross && !m.broke.head?pulse(t-.6,.45):0;
     const listen=probeMove.cross?pulse(t+.88,.51):0,low=probeMove.cross?pulse(t-1.48,1.28):0;
     const turn=(o,x,y,z)=>{
       o.parent.getWorldQuaternion(inv).invert().multiply(root.quaternion);
       lean.setFromEuler(axis.set(x,y,z,'YXZ'));
       o.quaternion.premultiply(lean.premultiply(inv).multiply(inv.invert()));
     };
     for(const {o,base} of joints){
       base.copy(o.quaternion);
       const n=o.name,ray=n.startsWith('Ray'),side=n[ray?3:n.length-1]==='R'?1:-1;
       const palm=n.startsWith('Palm'),fore=n.startsWith('Fore');
       if(fall){
         // Buckle one haunch, land on the shoulder. Brace the two
         // picks at different angles while the loose bell still swings.
         const {load,down,roll,kick,brace}=fall;
         if(n==='Hips')turn(o,.12*load-.08*brace,0,.76*roll);
         if(n.startsWith('Haunch'))turn(o,side*.46*kick+.33*load,0,side*.26*down);
         if(n.startsWith('Paw'))turn(o,-side*.51*kick-.37*brace,0,0);
         if(fore)turn(o,-.18*load+.32*brace,side*.22*kick,side*.29*down);
         if(palm)turn(o,.38*kick-.39*brace,0,side*.31*load);
         if(n==='Chime')turn(o,.39*kick,-.28*down,0);
         if(n==='Skull')turn(o,.14*load-.19*brace,-.24*down,-.23*roll);
         if(ray)turn(o,.28*down,side*.36*kick,0);
       }else if(!probeMove){
         const cry=m.state==='roar',v=pulse(m.t-dur*(cry?.41:.19),dur*(cry?.4:.19));
         if(n==='Jaw')turn(o,(cry?.27:.16)*v,0,0);
         if(n==='Snout')turn(o,(cry?-.29:.32)*v,0,.19*v);
         if(ray)turn(o,0,side*(cry?.54:-.47)*v,side*.21*v);
         if(n.startsWith('Ruff'))turn(o,.22*v,0,side*.34*v);
         if(n==='Chime')turn(o,.32*v,.17*v,0);
       }else if(probeMove.cross){
         // Feel for the seam, cock both wrists, then pinch inward.
         if(n==='Skull')turn(o,.24*listen-.27*load+.13*strike+.25*low,0,0);
         if(n==='Snout')turn(o,.27*listen-.28*load+.31*close,0,0);
         if(ray)turn(o,.23*listen,side*(.64*listen-.54*close),0);
         if(n.startsWith('Upper'))turn(o,-.15*load,side*(.18*load-.14*close),0);
         if(fore)turn(o,-.42*load+.11*strike,-side*.22*close,0);
         if(palm)turn(o,-.21*load,side*(.29*load-.42*close),side*.23*strike);
         if(n==='Chime')turn(o,.35*load-.12*strike,0,0);
       }else if(probeMove.rear){
         if(n==='Tail')turn(o,.49*load-.13*strike,0,0);
         if(n==='Chime')turn(o,.32*load-.15*strike,.18*load,0);
         if(n==='Skull')turn(o,.18*load,probeMove.side*.32*load,0);
       }else if(probeMove.claw){
         if(n==='Skull')turn(o,0,probeMove.side*(.34*load+.19*strike),0);
         if(!m.broke.arms && side===probeMove.side){
           if(n.startsWith('Upper'))turn(o,-.13*load,side*.31*strike,0);
           if(fore)turn(o,-.51*load,side*.36*strike,0);
           if(palm)turn(o,-.3*load,side*.45*strike,side*.21*load);
         }
       }else{
         if(n==='Jaw')turn(o,.26*load,0,0);
         if(n==='Snout')turn(o,-.24*load+.23*strike,0,0);
         if(ray)turn(o,0,side*(.36*load-.32*strike),0);
       }
     }
   }
   if(goby && (fall || gobyMove || m.state==='roar' || m.state==='flinch')){
     adjusted=true;
     const pulse=(t,w)=>Math.cos(Math.PI*.5*Math.min(1,Math.abs(t)/w))**2;
     const t=gobyMove?m.t-gobyMove.wind:0,load=pulse(t+.44,.44),strike=pulse(t,.32);
     const wave=gobyMove.tide && !m.broke.tail?strike+.83*pulse(t-.6,.31)+.62*pulse(t-1.2,.31):0;
     const low=gobyMove.tide?pulse(t-1.76,1.22):0;
     const turn=(o,x,y,z)=>{
       o.parent.getWorldQuaternion(inv).invert().multiply(root.quaternion);
       lean.setFromEuler(axis.set(x,y,z,'YXZ'));
       o.quaternion.premultiply(lean.premultiply(inv).multiply(inv.invert()));
     };
     for(const {o,base} of joints){
       base.copy(o.quaternion);
       const n=o.name,side=n.endsWith('R')?1:-1;
       const fin=n.startsWith('Fin'),palm=n.startsWith('Palm');
       if(fall){
         const {load,down,roll,kick,brace}=fall;
         // Pelvic pads slip; spread the two spurs to lift the belly.
         if(n==='Hips')turn(o,.1*load-.1*brace,0,1.06*roll);
         if(fin)turn(o,.22*load-.36*brace,.12*kick,side*(.49*load-.26*brace)+.32*kick);
         if(palm)turn(o,-.24*load+.21*brace,side*.24*kick,side*.39*down);
         if(n==='Sail')turn(o,-.47*down+.28*brace,0,-.31*roll);
         if(n==='Fan')turn(o,.51*kick+.23*brace,-.26*down,0);
         if(n==='Tail')turn(o,.18*load,-.16*down,0);
         if(n==='Skull')turn(o,.17*load-.16*brace,-.17*down,-.28*roll);
       }else if(!gobyMove){
         const cry=m.state==='roar',v=pulse(m.t-dur*(cry?.44:.18),dur*(cry?.41:.18));
         if(n==='Jaw')turn(o,(cry?.32:.12)*v,0,0);
         if(n==='Sail')turn(o,cry?.29*v:-.35*v,0,.26*v);
         if(n.startsWith('Gills'))turn(o,0,side*.43*v,side*.28*v);
         if(n==='Fan')turn(o,.29*v,cry?-.17*v:.21*v,0);
       }else if(gobyMove.tide || gobyMove.rear){
         // The fan scoops first. Each pulse folds the sail farther,
         // until the bill is left hanging low on the third return.
         const slap=gobyMove.tide?wave:strike;
         if(n==='Sail')turn(o,.55*load-.39*slap-.31*low,0,gobyMove.side*.32*load);
         if(n==='Tail')turn(o,.34*load-.08*slap,.16*slap,0);
         if(n==='Fan')turn(o,.39*load-.13*slap,-.31*load+.18*slap,0);
         if(n==='Skull')turn(o,-.24*load+.16*slap+.32*low,.22*gobyMove.side*load,0);
         if(n==='Jaw')turn(o,.39*load+.21*slap,0,0);
         if(fin)turn(o,0,0,side*(.25*load+.19*slap));
       }else if(gobyMove.fin){
         if(n==='Skull')turn(o,0,gobyMove.side*(.36*load+.27*strike),0);
         if(n==='Sail')turn(o,.23*load,0,-gobyMove.side*.48*load);
         if(n==='Fan')turn(o,.25*load,.27*gobyMove.side*strike,0);
         if(side===gobyMove.side && !m.broke.arms){
           if(fin)turn(o,-.3*load,side*.34*strike,side*(.78*load+.15*strike));
           if(palm)turn(o,-.31*load,side*.29*strike,-side*.32*load);
         }
       }else{
         if(n==='Jaw')turn(o,.23*load,0,0);
         if(n==='Sail')turn(o,.37*load-.16*strike,0,gobyMove.side*.22*load);
         if(n==='Fan')turn(o,.19*load,.14*strike,0);
       }
     }
   }
   if(eater && (fall || snout || m.state==='roar' || m.state==='flinch')){
     adjusted=true;
     const pulse=(t,w)=>Math.cos(Math.PI*.5*Math.min(1,Math.abs(t)/w))**2;
     const t=snout?m.t-snout.wind:0,load=pulse(t+.42,.42),strike=pulse(t,.31);
     // The hook winds out, then travels across the snout. Only after
     // passing the opposite shoulder does the nose sink to the ground.
     const pull=snout.sweep?Math.max(0,Math.min(1,1+t/1.1,1+(1.2-t)/.64)):0;
     const arc=snout.sweep?snout.side*pull*(1-2*Math.max(0,Math.min(1,t*60/68))):0;
     const low=snout.sweep?pulse(t-1.7,1.15):0;
     const turn=(o,x,y,z)=>{
       o.parent.getWorldQuaternion(inv).invert().multiply(root.quaternion);
       lean.setFromEuler(axis.set(x,y,z,'YXZ'));
       o.quaternion.premultiply(lean.premultiply(inv).multiply(inv.invert()));
     };
     for(const {o,base} of joints){
       base.copy(o.quaternion);
       const n=o.name,side=n.endsWith('R')?1:-1;
       const fore=n.startsWith('Fore'),shin=n.startsWith('ShinFore'),paw=n.startsWith('PawFore');
       if(fall){
         const {load,down,roll,kick,brace}=fall;
         if(n==='Hips')turn(o,.1*load-.12*brace,0,.86*roll);
         if(n.startsWith('Hind'))turn(o,-.46*load+.26*brace+side*.44*kick,0,side*.14*down);
         if(n.startsWith('ShinHind'))turn(o,.47*load-side*.36*kick,0,0);
         if(fore)turn(o,.3*load-.49*brace,0,side*.18*kick);
         if(shin)turn(o,-.37*load+.41*brace,0,side*.26*kick);
         if(n==='Skull')turn(o,.13*load-.21*brace,.25*kick,-.26*roll);
         if(n==='Switch')turn(o,.29*kick+.28*brace,.19*kick,0);
       }else if(!snout){
         const cry=m.state==='roar',v=pulse(m.t-dur*(cry?.38:.18),dur*(cry?.37:.18));
         if(n==='Jaw')turn(o,(cry?.28:.11)*v,0,0);
         if(n.startsWith('Ear'))turn(o,cry?-.28*v:.49*v,0,side*.24*v);
         if(n==='Switch')turn(o,.31*v,(cry?-.3:.41)*v,0);
       }else if(snout.rear){
         if(n==='Skull')turn(o,0,snout.side*.48*load,0);
         if(n==='Brush')turn(o,.43*load-.14*strike,snout.side*(.27*load-.19*strike),0);
         if(n==='Switch')turn(o,.24*load-.18*strike,-snout.side*.26*strike,0);
       }else if(snout.hook || snout.sweep){
         const swing=snout.hook?snout.side*strike:arc;
         const lift=snout.hook?load:pull;
         if(n==='Skull')turn(o,.31*low-.12*lift,.42*swing,-.15*swing);
         if(n==='Brush')turn(o,.14*lift,.25*swing,0);
         if(n==='Switch')turn(o,.32*lift,-.23*swing,0);
         if(side===snout.side && !m.broke.arms){
           if(fore)turn(o,-.79*lift,0,.56*swing);
           if(shin)turn(o,.55*lift,.4*swing,.23*swing);
           if(paw)turn(o,.42*lift,.52*swing,0);
         }
       }else{
         if(n==='Jaw')turn(o,.27*load,0,0);
         if(n==='Switch')turn(o,.28*load,-snout.side*.24*strike,0);
         if(paw)turn(o,.3*load-.17*strike,0,0);
       }
     }
   }
   if(owl && (fall || bird || m.state==='roar' || m.state==='flinch')){
     adjusted=true;
     const pulse=(t,d)=>Math.cos(Math.PI*.5*Math.min(1,Math.abs(t)/d))**2;
     const t=bird?m.t-bird.wind:0,load=pulse(t+.4,.4),hit=pulse(t,.32);
     const hold=bird.close?Math.min(1,Math.max(0,1+t/1.1),Math.max(0,1+(bird.delay-t)/1.15)):0;
     const clap=hold*Math.min(1,Math.max(0,t*60/74));
     const turn=(o,x,y,z)=>{
       o.parent.getWorldQuaternion(inv).invert().multiply(root.quaternion);
       lean.setFromEuler(axis.set(x,y,z,'YXZ'));
       o.quaternion.premultiply(lean.premultiply(inv).multiply(inv.invert()));
     };
     for(const {o,base} of joints){
       base.copy(o.quaternion);
       const n=o.name,side=n.endsWith('R')?1:-1;
       const wing=n.startsWith('Shoulder'),wrist=n.startsWith('Wrist'),tuft=n.startsWith('Tuft');
       if(fall){
         const {load,down,roll,kick,brace}=fall;
         if(n==='Hips')turn(o,.11*load-.14*brace,0,.99*roll);
         if(n.startsWith('Thigh'))turn(o,-.39*load+.24*brace+side*.38*kick,0,side*.13*down);
         if(n.startsWith('Ankle'))turn(o,.31*load-side*.42*kick,0,0);
         if(wing)turn(o,.31*brace,side*(.24*down-.29*brace),side*(.32*kick-.45*brace));
         if(wrist)turn(o,.19*load,-side*.35*brace,side*.24*kick);
         if(n==='Skull')turn(o,.17*load-.27*brace,.23*kick,-.24*roll);
         if(n==='Fan')turn(o,.33*kick,.24*down,0);
       }else if(!bird){
         const cry=m.state==='roar',v=pulse(m.t-dur*(cry?.39:.19),dur*(cry?.38:.19));
         if(tuft)turn(o,cry?.38*v:-.42*v,0,side*.3*v);
         if(n==='Beak')turn(o,cry?.22*v:.09*v,0,0);
         if(wing)turn(o,0,-side*.24*v,side*(cry?.29:-.21)*v);
         if(n==='Fan')turn(o,.22*v,cry?0:.46*v,0);
       }else if(bird.rear){
         if(n==='Fan')turn(o,.78*load-.41*hit,-bird.side*.31*hit,0);
         if(n==='Skull')turn(o,0,bird.side*(.84*load+.51*hit),0);
         if(n==='Breast')turn(o,-.13*load+.19*hit,0,0);
       }else if(bird.wing){
         if(wing && side===bird.side)turn(o,0,-side*.44*hit,side*(.78*load-.32*hit));
         if(wrist && side===bird.side)turn(o,.25*load,-side*.49*hit,side*.24*hit);
         if(n==='Breast')turn(o,0,0,bird.side*(.13*load-.21*hit));
         if(n==='Skull')turn(o,0,bird.side*(.32*load+.57*hit),0);
       }else if(bird.close){
         // Lift the shelves wide. Wrists fold forward as the two edges meet.
         const spread=m.broke.arms?.16:1;
         if(wing)turn(o,0,-side*(.58*hold+.53*clap)*spread,side*(.89*hold-.67*clap)*spread);
         if(wrist)turn(o,0,-side*(.45*hold+.68*clap)*spread,side*(.31*hold-.37*clap)*spread);
         if(tuft)turn(o,-.39*hold,0,side*.22*clap);
         if(n==='Breast')turn(o,-.1*hold+.39*clap,0,0);
         if(n==='Beak')turn(o,.25*pulse(t-1.12,.36),0,0);
       }else{
         if(n==='Beak')turn(o,.31*load-.11*hit,0,0);
         if(tuft)turn(o,-.23*load+.21*hit,0,0);
         if(n==='Fan')turn(o,.22*load,-bird.side*.24*hit,0);
         if(wrist)turn(o,0,side*.16*load,side*.21*hit);
       }
     }
   }
   if(cobra && (fall || snake || m.state==='roar' || m.state==='flinch')){
     adjusted=true;
     const pulse=(t,d)=>Math.cos(Math.PI*.5*Math.min(1,Math.abs(t)/d))**2;
     const t=snake?m.t-snake.wind:0,load=pulse(t+.43,.43),hit=pulse(t,.29);
     const fan=snake.sweep && !m.broke.arms;
     const open=fan?Math.min(1,Math.max(0,1+t/.95),Math.max(0,1+(snake.delay-t)/.8)):0;
     const ray=fan?open*snake.side*(1-2*Math.min(1,Math.max(0,t/snake.delay))):0;
     const turn=(o,x,y,z)=>{
       o.parent.getWorldQuaternion(inv).invert().multiply(root.quaternion);
       lean.setFromEuler(axis.set(x,y,z,'YXZ'));
       o.quaternion.premultiply(lean.premultiply(inv).multiply(inv.invert()));
     };
     for(const {o,base} of joints){
       base.copy(o.quaternion);
       const n=o.name,side=n.endsWith('R')?1:-1;
       const hood=n.startsWith('Hood'),coil=n.startsWith('Flank');
       if(fall){
         const {load,down,roll,kick,brace}=fall;
         if(n==='Hips')turn(o,.15*load-.11*brace,0,1.13*roll);
         if(coil)turn(o,side*.21*load,side*.24*brace,side*(.27*load-.32*brace));
         if(n==='Stem')turn(o,.19*load-.28*brace,0,-.32*roll);
         if(hood)turn(o,0,side*(.48*down-.18*brace),side*.29*kick);
         if(n==='Whip')turn(o,.3*down,.36*kick,0);
         if(n==='Rattle')turn(o,.54*kick,0,.31*down);
         if(n==='Jaw')turn(o,.22*kick,0,0);
       }else if(!snake){
         const cry=m.state==='roar',v=pulse(m.t-dur*(cry?.36:.19),dur*(cry?.35:.19));
         if(hood)turn(o,0,side*(cry?-.41:.53)*v,side*.23*v);
         if(n==='Tongue')turn(o,.33*v,.41*v,0);
         if(n==='Nape')turn(o,cry?-.13*v:.17*v,0,cry?0:.25*v);
         if(n==='Rattle')turn(o,.34*v,.51*Math.sin(m.t*31)*v,0);
       }else if(snake.rear){
         if(n==='Tail')turn(o,.32*load-.14*hit,0,0);
         if(n==='Whip')turn(o,.47*load-.39*hit,-.13*hit,0);
         if(n==='Rattle')turn(o,.25*load-.31*hit,.52*Math.sin(t*36)*load,0);
         if(n==='Skull')turn(o,0,snake.side*.49*load,0);
       }else if(snake.hood){
         if(hood && side===snake.side)turn(o,0,side*.31*load,side*(.55*load-.51*hit));
         if(n==='Stem')turn(o,0,0,snake.side*(.14*load-.21*hit));
         if(n==='Skull')turn(o,0,snake.side*(.26*load+.53*hit),0);
       }else if(snake.sweep){
         // Mirror follows the ray, while the other coils anchor the pivot.
         if(n==='Stem')turn(o,0,.18*ray,-.09*ray);
         if(n==='Nape')turn(o,0,.41*ray,0);
         if(n==='Skull')turn(o,.31*open,.59*ray,0);
         if(hood)turn(o,0,-side*.31*open,.32*ray);
         if(n==='Jaw')turn(o,.45*open,0,0);
         if(n==='Whip')turn(o,.17*open,-.33*ray,0);
       }else{
         if(hood)turn(o,0,side*(.44*load-.22*hit),0);
         if(n==='Jaw')turn(o,.23*load,0,0);
         if(n==='Stem')turn(o,-.09*load+.12*hit,0,0);
         if(n==='Whip')turn(o,.2*load,-snake.side*.27*hit,0);
       }
     }
   }
   if(shark && (fall || hammer || m.state==='roar' || m.state==='flinch')){
     adjusted=true;
     const pulse=(t,d)=>Math.cos(Math.PI*.5*Math.min(1,Math.abs(t)/d))**2;
     const t=hammer?m.t-hammer.wind:0,load=pulse(t+.4,.4),strike=pulse(t,.26);
     const seam=hammer?.split && !m.broke.head?pulse(t-1.06,.34):0;
     // Work in body space: the fin and caudal bones have different bind axes.
     const turn=(o,x,y,z)=>{
       o.parent.getWorldQuaternion(inv).invert().multiply(root.quaternion);
       lean.setFromEuler(axis.set(x,y,z,'YXZ'));
       o.quaternion.premultiply(lean.premultiply(inv).multiply(inv.invert()));
     };
     for(const {o,base} of joints){
       base.copy(o.quaternion);
       const n=o.name,side=n.endsWith('R')?1:-1;
       const wing=n.startsWith('Wing'),tip=n.startsWith('Tip'),gill=n.startsWith('Gill');
       if(fall){
         const {load,down,roll,kick,brace}=fall;
         if(n==='Hips')turn(o,.09*load-.11*brace,0,.96*roll);
         if(wing)turn(o,0,side*.39*load,side*(.52*load-.18*brace)+.23*kick);
         if(tip)turn(o,0,-side*.36*brace,side*.57*down);
         if(n==='Tail')turn(o,.18*down,.4*kick,0);
         if(n==='Peduncle')turn(o,.27*brace,.41*kick,0);
         if(n==='Fork')turn(o,-.34*down,-.55*kick,.26*down);
         if(n==='Skull')turn(o,.13*down-.19*brace,0,-.28*down);
         if(gill)turn(o,0,side*.17*kick,0);
       }else if(!hammer){
         const cry=m.state==='roar',v=pulse(m.t-dur*(cry?.4:.2),dur*(cry?.37:.2));
         if(gill)turn(o,0,side*.52*v,side*.22*v);
         if(n==='Sail')turn(o,-.26*v,0,cry?0:.48*v);
         if(n==='Skull')turn(o,cry?-.12*v:.14*v,0,cry?0:.25*v);
         if(n==='Fork')turn(o,.29*v,.31*v,0);
       }else if(hammer.rear){
         if(n==='Tail')turn(o,.44*load-.085*strike,0,0);
         if(n==='Peduncle')turn(o,.39*load-.045*strike,0,0);
         if(n==='Fork')turn(o,.31*load-.12*strike,0,hammer.side*.36*load);
         if(n==='Skull')turn(o,.1*strike,hammer.side*.41*load,0);
       }else if(hammer.fin){
         if(wing && side===hammer.side)turn(o,0,side*.27*load,side*(.77*load-.15*strike));
         if(tip && side===hammer.side)turn(o,0,-side*.42*strike,side*(.31*load-.16*strike));
         if(n==='Torso')turn(o,0,hammer.side*.19*load,hammer.side*(.24*load-.24*strike));
         if(n==='Tail')turn(o,0,-hammer.side*.31*load,0);
       }else{
         if(gill)turn(o,0,side*(.27*load+.48*seam),0);
         if(n==='Jaw')turn(o,.2*load+.45*seam,0,0);
         if(n==='Sail')turn(o,.27*load-.38*strike-.26*seam,0,0);
         if(m.ak==='stomp'){
           if(n==='Skull')turn(o,-.09*load-.25*seam,0,0);
           if(wing)turn(o,0,-side*.39*seam,side*(.42*load+.32*seam));
           if(n==='Fork')turn(o,.31*strike,0,0);
         }else if(n==='Peduncle')turn(o,.21*load,hammer.side*.28*strike,0);
       }
     }
   }
   if(mandrill && (fall || hand || m.state==='roar' || m.state==='flinch')){
     adjusted=true;
     const pulse=(t,d)=>Math.cos(Math.PI*.5*Math.min(1,Math.abs(t)/d))**2;
     const t=hand?m.t-hand.wind:0,load=pulse(t+.42,.42),strike=pulse(t,.26);
     const turn=(o,x,y,z)=>{
       o.parent.getWorldQuaternion(inv).invert().multiply(root.quaternion);
       lean.setFromEuler(axis.set(x,y,z,'YXZ'));
       o.quaternion.premultiply(lean.premultiply(inv).multiply(inv.invert()));
     };
     for(const {o,base} of joints){
       base.copy(o.quaternion);
       const n=o.name,side=n.startsWith('ForeR') || n.startsWith('HindR') || n.endsWith('R')?1:-1;
       const arm=n==='ForeRUpper'||n==='ForeLUpper',wrist=n==='ForeRLower'||n==='ForeLLower';
       if(fall){
         const {load,down,roll,kick,brace}=fall;
         if(n==='Hips')turn(o,.16*load-.2*brace,0,1.24*roll);
         if(n.startsWith('Hind') && n.endsWith('Lower'))turn(o,-.52*load+side*.57*kick,0,-side*.23*brace);
         if(arm)turn(o,-.27*load+side*.42*kick,side*.22*down,side*.39*down);
         if(wrist)turn(o,-.35*down+.44*brace,0,side*.3*kick);
         if(n==='Bend')turn(o,.37*down,.54*kick-.32*brace,0);
         if(n==='Skull')turn(o,.12*down-.22*brace,0,-.27*down);
       }else if(!hand){
         const cry=m.state==='roar',v=pulse(m.t-dur*(cry?.4:.2),dur*(cry?.37:.2));
         if(n.startsWith('Ruff'))turn(o,.14*v,side*.43*v,side*.26*v);
         if(n==='Beard')turn(o,.31*v*Math.sin(21*m.t),0,0);
         if(n==='Skull')turn(o,cry?-.14*v:.16*v,cry?0:.24*v,0);
         if(n.startsWith('Brow'))turn(o,0,0,side*.31*v);
       }else if(hand.rear){
         if(n==='Tail')turn(o,.48*load-.32*strike,0,0);
         if(n==='Crozier')turn(o,.4*load-.29*strike,0,hand.side*.31*load);
         if(n==='Skull')turn(o,.08*strike,hand.side*.45*load,0);
       }else if(m.ak==='stomp'){
         // Cock the elbow, plant the knuckle, then flick the bracket open.
         const flick=hand.echo && !m.broke.arms?pulse(t-.96,.33):0;
         if(side===hand.side){
           if(arm)turn(o,0,side*.19*load,side*.52*load);
           if(wrist)turn(o,-.91*load-.26*flick,0,0);
           if(n.endsWith('Foot') && n.startsWith('Fore'))turn(o,.37*load-.42*flick,0,-side*.32*load);
           if(n.startsWith('Ruff'))turn(o,0,side*.46*flick,side*.38*load);
         }
         if(n==='Skull')turn(o,.14*strike,hand.side*.31*load,hand.side*.21*flick);
         if(n==='Crozier')turn(o,.25*load+.14*flick,0,0);
       }else{
         if(n==='Jaw')turn(o,.28*load-.07*strike,0,0);
         if(n==='Beard')turn(o,-.33*load+.37*strike,0,0);
         if(n.startsWith('Ruff'))turn(o,.21*strike,side*.42*load,0);
         if(n==='Bend')turn(o,.26*load,hand.side*.17*strike,0);
       }
     }
   }
   if(caiman && (fall || bank || m.state==='roar' || m.state==='flinch')){
     adjusted=true;
     const pulse=(t,d)=>Math.cos(Math.PI*.5*Math.min(1,Math.abs(t)/d))**2;
     const t=bank?m.t-bank.wind:0,draw=pulse(t+.41,.4),hit=pulse(t,.34);
     const turn=(o,x,y,z)=>{
       o.parent.getWorldQuaternion(inv).invert().multiply(root.quaternion);
       lean.setFromEuler(axis.set(x,y,z,'YXZ'));
       o.quaternion.premultiply(lean.premultiply(inv).multiply(inv.invert()));
     };
     for(const {o,base} of joints){
       base.copy(o.quaternion);
       const n=o.name,side=n.startsWith('ForeR') || n.startsWith('HindR') || n==='GillR'?1:-1;
       const arm=n==='ForeRUpper'||n==='ForeLUpper',foot=n==='ForeRFoot'||n==='ForeLFoot';
       if(fall){
         const {load,down,kick,brace,roll}=fall;
         if(n==='Hips')turn(o,.13*load-.14*brace,0,-1.37*roll);
         if(n.startsWith('Hind') && n.endsWith('Lower'))turn(o,-.42*load+side*.58*kick,0,-side*.42*brace);
         if(n==='HindRUpper')turn(o,0,0,1.18*down);
         if(arm)turn(o,-.24*load+side*.46*kick,side*.18*down,(side===1?1.13:-.48)*down-side*.21*brace);
         if(foot)turn(o,.49*brace,0,side*.29*kick);
         if(n==='Jaw')turn(o,.26*down+.14*kick,0,0);
         if(n==='Scull')turn(o,.22*down,.53*kick-.27*brace,0);
       }else if(!bank){
         const cry=m.state==='roar',v=pulse(m.t-dur*(cry?.39:.22),dur*(cry?.36:.22));
         if(n==='Sail')turn(o,.21*v,0,.17*v*Math.sin(17*m.t));
         if(n==='Skull')turn(o,cry?-.09*v:.16*v,cry?0:-.17*v,0);
         if(n.startsWith('Gill'))turn(o,0,side*.27*v,0);
         if(n==='Paddle')turn(o,.34*v,.32*v,0);
       }else if(bank.rear){
         if(n==='Tail')turn(o,.34*draw-.16*hit,0,0);
         if(n==='Scull')turn(o,.25*draw-.12*hit,0,bank.side*.32*draw);
         if(n==='Paddle')turn(o,.22*draw+.28*hit,0,0);
         if(n==='Skull')turn(o,.11*draw,-bank.side*.25*draw,0);
       }else if(bank.hook){
         if(arm && side===bank.side)turn(o,0,side*.51*hit,side*.51*draw);
         if(foot && side===bank.side)turn(o,-.32*draw,side*.35*hit,0);
         if(n==='Skull')turn(o,-.1*draw,bank.side*.3*hit,0);
       }else{
         // The sail tilts before the bite. Weight transfers to that claw
         // only after the jaws lock. Gills collapse as the last arc leaves.
         const live=bank.flow && !m.broke.arms,load=live?pulse(t-.49,.53):0,plant=live?pulse(t-.86,.41):0;
         if(n==='Sail')turn(o,.14*draw,0,live?-bank.side*(.55*draw+.38*load):0);
         if(n==='Skull')turn(o,.08*hit,bank.side*.19*plant,-bank.side*.24*load);
         if(arm && side===bank.side)turn(o,0,-side*.32*plant,side*.42*load);
         if(foot && side===bank.side)turn(o,-.24*load+.17*plant,0,0);
         if(n.startsWith('Gill'))turn(o,0,side*(.17*draw+.23*load),0);
         if(n==='Paddle')turn(o,.29*draw-.12*hit,bank.side*.25*load,0);
       }
     }
   }
   if(scarab && (fall || dig || m.state==='roar' || m.state==='flinch')){
     adjusted=true;
     const pulse=(t,d)=>Math.cos(Math.PI*.5*Math.min(1,Math.abs(t)/d))**2;
     const t=dig?m.t-dig.wind:0,draw=pulse(t+.41,.4),hit=pulse(t,.33);
     const turn=(o,x,y,z)=>{
       o.parent.getWorldQuaternion(inv).invert().multiply(root.quaternion);
       lean.setFromEuler(axis.set(x,y,z,'YXZ'));
       o.quaternion.premultiply(lean.premultiply(inv).multiply(inv.invert()));
     };
     for(const {o,base,side} of joints){
       base.copy(o.quaternion);
       const n=o.name,arm=n.startsWith('ArmA'),wrist=n.startsWith('ArmB'),claw=n.startsWith('Claw');
       if(fall){
         const {load,down,kick,brace}=fall,high=side===(m.broke?.arms?-1:1);
         if(n==='Hips')turn(o,.2*load-.1*brace,0,.14*kick);
         if(n.startsWith('Leg1B'))turn(o,.36*load+.42*side*kick,0,side*.26*brace);
         if(n.startsWith('Leg2B'))turn(o,-.25*load-.52*side*kick,0,-side*.35*brace);
         if(arm)turn(o,high?-.4*kick:.34*brace,side*.34*down,0);
         if(claw)turn(o,-.29*down+.41*brace,0,side*.32*kick);
         if(n==='Tail2')turn(o,-.41*down+.23*brace,.32*kick,0);
       }else if(!dig){
         const cry=m.state==='roar',v=pulse(m.t-dur*(cry?.36:.22),dur*(cry?.36:.22));
         if(n==='Head')turn(o,cry?-.12*v:.21*v,cry?0:-.15*v,0);
         if(claw)turn(o,-.32*v,side*.21*v,side*.13*v*Math.sin(22*m.t));
         if(n==='Tail1')turn(o,cry?.35*v:-.2*v,0,0);
       }else if(dig.hook){
         if(arm && side===dig.side)turn(o,-.51*draw+.14*hit,side*1.38*hit,0);
         if(wrist && side===dig.side)turn(o,-.26*draw,side*.21*hit,0);
         if(n==='Head')turn(o,.11*draw,dig.side*.37*hit,0);
       }else if(m.ak==='stomp' && !dig.fork){
         // Without spines the elbows come together under the breast.
         if(arm)turn(o,-.09*hit,-side*.51*hit,0);
         if(wrist)turn(o,-.12*hit,-side*.12*hit,0);
         if(n==='Head')turn(o,.26*hit,0,0);
       }else if(dig.fork){
         // Load the horn only after the two shovels are planted.
         const loaded=dig.lift && !m.broke.head;
         const low=loaded?pulse(t-.74,.49):0,up=loaded?pulse(t-1.2,.42):0;
         if(n==='Head')turn(o,.51*low-.61*up,0,0);
         if(arm)turn(o,-.13*hit-.27*up,side*.14*draw,0);
         if(claw)turn(o,.14*hit-.31*up,0,side*.17*draw);
         if(n==='Tail1')turn(o,.16*hit-.19*low+.24*up,0,0);
       }else if(m.ak==='brood'){
         const kick=pulse(t-.1,.19);
         if(n==='Tail2')turn(o,.09*draw-.35*kick,0,0);
         if(wrist)turn(o,-.16*draw+.13*kick,side*.14*draw,0);
         if(n.startsWith('Leg2A'))turn(o,.18*kick,0,-side*.1*draw);
       }else{
         if(n==='Head')turn(o,.19*draw-.12*hit,0,0);
         if(n==='Tail2')turn(o,.27*draw-.23*hit,0,0);
         if(claw)turn(o,-.19*draw,side*.19*hit,0);
       }
     }
   }
   if(drake && (fall || skate && m.ak!=='floe' || m.state==='roar' || m.state==='flinch')){
     adjusted=true;
     const pulse=(t,d)=>Math.cos(Math.PI*.5*Math.min(1,Math.abs(t)/d))**2;
     const t=skate?m.t-skate.wind:0,lift=pulse(t+.41,.4),hit=pulse(t,.33);
     const turn=(o,x,y,z)=>{
       o.parent.getWorldQuaternion(inv).invert().multiply(root.quaternion);
       lean.setFromEuler(axis.set(x,y,z,'YXZ'));
       o.quaternion.premultiply(lean.premultiply(inv).multiply(inv.invert()));
     };
     for(const {o,base} of joints){
       base.copy(o.quaternion);
       const n=o.name,side=n.endsWith('R')?1:-1;
       const arm=n.startsWith('Arm'),wrist=n.startsWith('Hand'),blade=n.startsWith('Knife');
       if(fall){
         // The lower wrist folds before impact. The high foot paddles,
         // then the lower forearm braces while the pennant drags behind.
         const {load,down,kick,brace,roll}=fall,l=m.broke?.arms?-1:1;
         if(n==='Hips')turn(o,.18*load-.11*brace,0,l*1.13*roll);
         if(n.startsWith('Shin'))turn(o,.51*load-.32*brace+(side===l?.39:-.14)*kick,0,0);
         if(n.startsWith('Heel'))turn(o,-.27*load+.37*kick,0,0);
         if(arm)turn(o,side===l?-.34*down+.22*kick:-.31*brace,-side*.31*down,0);
         if(wrist)turn(o,side===l?.28*kick:.24*brace,0,side*.27*down);
         if(blade)turn(o,-.54*down+.35*brace,0,0);
         if(n==='Pennant')turn(o,.52*kick,-l*.36*down,0);
       }else if(!skate){
         const cry=m.state==='roar',v=pulse(m.t-dur*(cry?.41:.21),dur*(cry?.4:.21));
         if(n==='Neck')turn(o,cry?-.16*v:.24*v,cry?0:.21*v,0);
         if(n.startsWith('Whisker'))turn(o,-.28*v,side*.32*v,side*.16*v*Math.sin(24*m.t));
         if(blade)turn(o,cry?-.31*v:.17*v,side*.2*v,0);
         if(n==='Pennant')turn(o,cry?.31*v:-.3*v,0,0);
       }else if(skate.score){
         // Hold one sickle up while the other is biting the ice.
         const lead=side===skate.side,dt=t-(lead?0:1.07);
         const up=lead?lift:skate.notch?pulse(dt+.42,.61):.31*lift;
         const drop=lead?hit:skate.notch?pulse(dt,.34):0;
         if(arm)turn(o,-.63*up+(lead?.09:.54)*drop,-side*(lead?.21:.35)*drop,side*.29*up);
         if(wrist)turn(o,-.37*up+.08*drop,side*(lead?.13:-.46)*drop,0);
         if(blade)turn(o,-.21*up-.12*drop,side*(lead?-.13:-.35)*drop,0);
         if(n==='Breast')turn(o,.04*hit,0,-skate.side*.044*hit);
         if(n==='Pennant')turn(o,.28*lift,skate.side*.29*hit,0);
       }else if(skate.hook){
         if(arm && side===skate.side)turn(o,-.53*lift,side*.99*hit,side*.21*lift);
         if(wrist && side===skate.side)turn(o,.1*hit,side*.21*hit,0);
         if(n==='Neck')turn(o,0,skate.side*.43*hit,0);
       }else if(skate.rear){
         if(n==='Train')turn(o,.46*lift-.41*hit,skate.side*.26*lift,0);
         if(n==='Pennant')turn(o,.54*lift-.37*hit,-skate.side*.42*hit,0);
         if(n==='Neck')turn(o,-.18*lift,-skate.side*.46*lift,0);
       }else{
         if(blade)turn(o,-.23*lift,side*(m.ak==='charge'?-.38:.18)*lift,0);
         if(n==='Skull' && m.ak==='bite')turn(o,.08*hit,-.25*hit,0);
         if(n==='Train')turn(o,.22*lift-.21*hit,0,0);
       }
     }
   }
   if(bat && (fall || sounder && m.ak!=='sonar' || m.state==='roar' || m.state==='flinch')){
     adjusted=true;
     const pulse=(t,d)=>Math.cos(Math.PI*.5*Math.min(1,Math.abs(t)/d))**2;
     const t=sounder?m.t-sounder.wind:0,lift=pulse(t+.39,.39),hit=pulse(t,.31);
     const turn=(o,x,y,z)=>{
       o.parent.getWorldQuaternion(inv).invert().multiply(root.quaternion);
       lean.setFromEuler(axis.set(x,y,z,'YXZ'));
       o.quaternion.premultiply(lean.premultiply(inv).multiply(inv.invert()));
     };
     for(const {o,base} of joints){
       base.copy(o.quaternion);
       const n=o.name,side=n.endsWith('R')?1:-1;
       const ear=n.startsWith('Ear'),arm=n.startsWith('Reach'),veil=n.startsWith('Veil');
       if(fall){
         // Fold the near wing against the ribs before it hits the ground.
         // The far wing flaps free while the thumb finds purchase again.
         const {load,down,kick,brace,roll}=fall,l=m.broke?.arms?-1:1;
         if(n==='Hips')turn(o,.18*load-.13*brace,0,l*1.38*roll);
         if(arm)turn(o,-.36*load+.15*brace,0,side*(side===l?.35*kick:.27*down));
         if(veil)turn(o,side===l?.44*kick:.38*down-.26*brace,side*.22*down,0);
         if(n.startsWith('Hock'))turn(o,.36*load-.28*brace+side*.33*kick,0,0);
         if(n==='Rudder')turn(o,.47*kick,l*.21*down,0);
         if(ear)turn(o,-.21*down,0,side*.32*down);
       }else if(!sounder){
         const cry=m.state==='roar',v=pulse(m.t-dur*(cry?.46:.21),dur*(cry?.42:.21));
         if(n==='Breast')turn(o,cry?-.13*v:.14*v,0,cry?0:.16*v);
         if(ear)turn(o,-.23*v,side*.24*v,side*v*(cry?.12*Math.sin(m.t*26):-.31));
         if(veil)turn(o,0,side*v*(cry?.24:-.31),0);
       }else if(sounder.hook){
         if(arm && side===sounder.side)turn(o,-.42*lift,side*.69*hit,side*.44*hit);
         if(veil && side===sounder.side)turn(o,-.29*lift,-side*.37*hit,side*.22*lift);
         if(n==='Skull')turn(o,-.09*lift,sounder.side*.34*hit,0);
       }else if(sounder.rear || sounder.ping){
         // Raise the quartz rudder for the echo, not for the first tap.
         const dt=sounder.rear?t:t-1.09,up=pulse(dt+.39,.39),drop=pulse(dt,.29);
         if(n==='Spine')turn(o,.44*up-.24*drop,0,0);
         if(n==='Rudder')turn(o,.58*up-.42*drop,0,0);
         if(ear)turn(o,-.19*up,side*.25*drop,0);
         if(sounder.ping && veil)turn(o,.22*lift-.12*hit,-side*.25*up,0);
       }else{
         if(ear)turn(o,-.23*lift,side*.21*hit,0);
         if(veil && m.ak==='charge')turn(o,.21*lift,side*.39*lift,0);
         if(n==='Skull' && m.ak==='bite')turn(o,0,-.34*hit,0);
       }
     }
   }
   if(walrus && (fall || paddle || m.state==='roar' || m.state==='flinch')){
     adjusted=true;
     const pulse=(t,d)=>Math.cos(Math.PI*.5*Math.min(1,Math.abs(t)/d))**2;
     const t=paddle?m.t-paddle.wind:0,lift=pulse(t+.39,.39),hit=pulse(t,.31);
     const turn=(o,x,y,z)=>{
       o.parent.getWorldQuaternion(inv).invert().multiply(root.quaternion);
       lean.setFromEuler(axis.set(x,y,z,'YXZ'));
       o.quaternion.premultiply(lean.premultiply(inv).multiply(inv.invert()));
     };
     for(const {o,base} of joints){
       const side=o.name.endsWith('R')?1:-1;
       base.copy(o.quaternion);
       const n=o.name,elbow=n.startsWith('Elbow'),fin=n.startsWith('Oar'),beard=n.startsWith('Beard');
       if(fall){
         // One paddle gives out; the free flipper beats the air and
         // the lower one extends to lift the breast off the sand.
         const {load,down,kick,brace,roll}=fall,l=m.broke?.arms?-1:1;
         if(n==='Hips')turn(o,.14*load-.19*brace,0,1.25*l*roll);
         if(elbow)turn(o,0,side*(.35*load-.25*brace),side*(side===l?.57*kick:.24*down-.46*brace));
         if(fin)turn(o,-.47*load+.26*brace,side*.33*kick,0);
         if(n==='Fan')turn(o,.55*kick,l*.28*down,0);
         if(n==='Skull')turn(o,.19*down-.19*brace,0,-l*.16*roll);
       }else if(!paddle){
         const cry=m.state==='roar',v=pulse(m.t-dur*(cry?.46:.21),dur*(cry?.42:.21));
         if(n==='Breast')turn(o,cry?-.12*v:.19*v,0,cry?0:-.17*v);
         if(n==='Jaw')turn(o,v*(cry?.24:.09),0,0);
         if(beard)turn(o,.14*v,side*.18*v,side*v*(cry?.22*Math.sin(m.t*22):-.39));
       }else if(paddle.cross || paddle.hook){
         const wash=paddle.cross?pulse(t-.66,.66):0;
         if(side===paddle.side){
           if(elbow)turn(o,-.18*lift,side*(paddle.hook?.53*hit:-.12*lift),side*(.54*lift-.09*hit));
           if(fin)turn(o,-.35*lift,side*(paddle.hook?.34*hit:-.32*wash),side*.32*lift);
         }
         if(n==='Skull')turn(o,-.11*lift+.08*hit,paddle.side*(.29*lift-.27*wash),0);
         if(n==='Fan')turn(o,.29*hit,-paddle.side*.22*lift,0);
       }else if(paddle.rear){
         if(n==='Spine')turn(o,.48*lift-.15*hit,0,0);
         if(n==='Fan')turn(o,.51*lift-.24*hit,0,.23*lift);
         if(elbow)turn(o,0,side*.13*lift,0);
       }else{
         if(beard)turn(o,-.12*lift,side*.19*hit,side*.22*lift);
         if(m.ak==='charge' && fin)turn(o,0,side*.29*lift,0);
         if(m.ak==='bite' && n==='Skull')turn(o,0,-.32*hit,0);
       }
     }
   }
   if(lotus && (fall || lotusCast || m.state==='roar' || m.state==='flinch')){
     adjusted=true;
     const pulse=(v,r)=>Math.cos(Math.PI*.5*Math.min(1,Math.abs(v)/r))**2;
     const t=lotusCast?m.t-lotusCast.wind:0,load=pulse(t+.38,.38),hit=pulse(t,.32);
     const turn=(o,x,y,z)=>{
       o.parent.getWorldQuaternion(inv).invert().multiply(root.quaternion);
       lean.setFromEuler(axis.set(x,y,z,'YXZ'));
       o.quaternion.premultiply(lean.premultiply(inv).multiply(inv.invert()));
     };
     for(const {o,base} of joints){
       base.copy(o.quaternion);
       const n=o.name,i=Number(n.slice(-1)),side=i<3?1:-1;
       const toe=n.startsWith('Digit'),leg=n.startsWith('Root'),petal=n.startsWith('Trap');
       const front=i===0 || i===5;
       if(fall){
         // The first tripod buckles. The high roots scrabble while the
         // low side plants to lever the heavy flower upright.
         const {load,down,kick,brace,roll}=fall,l=m.broke?.arms?-1:1;
         if(n==='Hips')turn(o,.12*load-.16*brace,0,1.33*l*roll);
         if(leg)turn(o,front?.23*load-.36*brace:0,side*.14*down,
           side*((side===l?.51*kick:-.31*brace)+.37*load));
         if(toe)turn(o,0,0,side*(-.69*load+.5*brace-.3*kick));
         if(n==='Stalk')turn(o,.24*down-.22*brace,0,-l*.25*down);
         if(petal)turn(o,.17*kick*Math.cos(i*.785),0,.2*down*Math.sin(i*.785));
         if(n==='Pod')turn(o,.38*kick,0,-.26*l*down);
       }else if(!lotusCast){
         const cry=m.state==='roar',v=pulse(m.t-dur*(cry?.42:.2),dur*(cry?.41:.2));
         if(n==='Stalk')turn(o,cry?-.17*v:.23*v,0,cry?0:-.25*v);
         if(n==='Maw')turn(o,0,cry?.16*v*Math.sin(m.t*19):.26*v,0);
         if(petal)turn(o,(cry?-.21:.23)*v*Math.cos(i*.785),0,.18*v*Math.sin(i*.785));
       }else if(m.ak==='germinate'){
         if(n==='Pupil')turn(o,0,.19*load,0);
       }else if(lotusCast.pod){
         if(n==='Rachis')turn(o,.53*load-.56*hit,0,0);
         if(n==='Pod')turn(o,.48*load-.47*hit,0,0);
         if(n==='Stalk')turn(o,.26*load-.16*hit,0,0);
       }else if(lotusCast.hook || lotusCast.close){
         if(front && (!lotusCast.hook || side===lotusCast.side)){
           if(leg)turn(o,-.33*load+.076*hit,side*((lotusCast.hook?.87:.39)*hit-.19*load),side*.17*load);
           if(toe)turn(o,.53*load-.3*hit,0,0);
         }
         const snap=lotusCast.close?pulse(t-lotusCast.close,.38):0;
         if(n==='Crook')turn(o,-.13*hit+.092*snap,lotusCast.hook?lotusCast.side*.47*load:0,0);
         if(petal)turn(o,(.45*snap-.12*hit)*Math.cos(i*.785),0,0);
       }else if(m.ak==='charge'){
         if(n==='Maw')turn(o,.21*load-.17*pulse(t-lotusCast.delay,.36),0,0);
         if(n==='Pod')turn(o,.42*load-.46*hit,0,0);
       }else{
         if(n==='Crook')turn(o,.17*load+.06*hit,0,0);
         if(n==='Maw')turn(o,0,lotusCast.side*.16*load,0);
         if(petal)turn(o,.22*hit*Math.cos(i*.785),0,0);
       }
     }
   }
   if(ram && (ridge || fall || m.state==='roar' || m.state==='flinch')){
     adjusted=true;
     const pulse=(v,r)=>Math.cos(Math.PI*.5*Math.min(1,Math.abs(v)/r))**2;
     const t=ridge?m.t-ridge.wind:0,side=ridge?.side;
     const load=pulse(t+.4,.4),hit=pulse(t,.31);
     const turn=(o,x,y,z)=>{
       o.parent.getWorldQuaternion(inv).invert().multiply(root.quaternion);
       lean.setFromEuler(axis.set(x,y,z,'YXZ'));
       o.quaternion.premultiply(lean.premultiply(inv).multiply(inv.invert()));
     };
     for(const {o,base} of joints){
       base.copy(o.quaternion);
       const n=o.name,i=n.endsWith('L')?-1:n.endsWith('R')?1:0;
       const thigh=n.startsWith('Thigh'),shin=n.startsWith('Shin');
       const arm=n.startsWith('Arm'),wrist=n.startsWith('Wrist'),ear=n.startsWith('Ear');
       if(fall){
         // Fold at the carpus, land on the near shoulder, pedal with the
         // uphill hind leg and push off the downhill forefoot.
         const {load,down,kick,brace,roll}=fall,l=m.broke?.arms?-1:1;
         if(n==='Hips')turn(o,.13*load-.08*brace,0,l*1.49*roll);
         if(arm)turn(o,.53*load-.32*brace,0,i*(i===l?.34*kick:.21*down));
         if(wrist)turn(o,-.74*load+.47*brace,0,0);
         if(thigh)turn(o,-.4*load+i*l*.59*kick,0,i*.18*down);
         if(shin)turn(o,.62*load-i*l*.48*kick-.27*brace,0,0);
         if(n==='Neck')turn(o,-.24*brace,-l*.25*down,0);
         if(n==='Flag')turn(o,.4*kick,0,0);
       }else if(!ridge){
         const cry=m.state==='roar',v=pulse(m.t-dur*(cry?.43:.18),dur*(cry?.42:.18));
         const bleat=v*Math.sin(34*m.t);
         if(n==='Jaw')turn(o,.12*v+.087*bleat,0,0);
         if(n==='Beard')turn(o,-.22*v-.14*bleat,0,0);
         if(n==='Neck')turn(o,cry?-.13*v:.18*v,cry?0:-.27*v,0);
         if(ear)turn(o,.21*v,0,i*(.25*v+.12*bleat));
       }else if(m.ak==='crosswind'){
         if(n==='Fringe')turn(o,-.21*hit,0,.18*load);
       }else if(ridge.rear){
         if(thigh)turn(o,1.12*hit-.42*load,0,.12*i*hit);
         if(shin)turn(o,-.32*hit+.78*load,0,0);
         if(n==='Flag'||n==='Tail')turn(o,.46*load+.32*hit,0,0);
         if(n==='Neck')turn(o,.23*hit,side*.36*load,0);
       }else if(m.ak==='charge'){
         const stop=pulse(t-ridge.delay,.36);
         if(n==='Neck')turn(o,.18*load-.25*stop,0,0);
         if(n==='Mantle')turn(o,-.31*hit+.38*stop,0,0);
         if(ear)turn(o,-.56*load+.27*stop,0,0);
       }else if(m.ak==='stomp'){
         // Raised spur, bent fetlock, then a lateral toss to vent the gust.
         const vent=ridge.vent?pulse(t-ridge.vent,.49):0;
         if(arm && side===i)turn(o,-.38*load,0,i*(.42*load+.16*vent));
         if(wrist && side===i)turn(o,.71*load,0,0);
         if(n==='Skull')turn(o,-.18*vent,side*(.26*load+.42*vent),-side*.21*load);
         if(n==='Beard')turn(o,.14*hit,0,side*.45*vent);
         if(n==='Flag')turn(o,.19*load,-side*.49*vent,0);
       }else{
         if(n==='Neck')turn(o,.18*load-.14*hit,side*((ridge.hook?.56:.18)*hit-.25*load),0);
         if(n==='Skull')turn(o,0,(side-1)*(.47*hit-.26*load),-side*.23*hit);
         if(ear)turn(o,-.48*load,0,0);
       }
     }
   }
   if(opal && (shellCast || fall || m.state==='roar' || m.state==='flinch')){
     adjusted=true;
     const pulse=(v,r)=>Math.cos(Math.PI*.5*Math.min(1,Math.abs(v)/r))**2;
     const t=shellCast?m.t-shellCast.wind:0,side=shellCast?.side;
     const draw=pulse(t+.42,.42),hit=pulse(t,.28);
     const turn=(o,x,y,z)=>{
       o.parent.getWorldQuaternion(inv).invert().multiply(root.quaternion);
       lean.setFromEuler(axis.set(x,y,z,'YXZ'));
       o.quaternion.premultiply(lean.premultiply(inv).multiply(inv.invert()));
     };
     for(const {o,base} of joints){
       base.copy(o.quaternion);
       const n=o.name,i=n.endsWith('L')?-1:n.endsWith('R')?1:0;
       const arm=n.startsWith('Arm'),tip=n.startsWith('Hook'),lip=n.startsWith('Lip'),whisk=n.startsWith('Whisk');
       if(fall){
         // Two pads fold under the shell. The free hook searches for a
         // hold, then the near pair extend as the spire rocks upright.
         const {load,down,kick,brace}=fall,l=m.broke?.arms?-1:1;
         if(n==='Hips')turn(o,.12*load-.09*brace,0,l*1.47*fall.roll);
         if(n.startsWith('Foot'))turn(o,0,-i*(.53*load+.41*brace),i*(i===l?.38*kick:.24*down));
         if(n.startsWith('Curl'))turn(o,i*.45*kick,-i*.38*brace,0);
         if(n==='Spire')turn(o,-.17*brace,0,l*(.15*down-.21*brace));
         if(arm)turn(o,-.26*load,i*.24*down,i*(i===l?.48*kick:.31*brace));
         if(tip)turn(o,.42*kick,0,i*.27*brace);
       }else if(!shellCast){
         const cry=m.state==='roar',v=pulse(m.t-dur*(cry?.43:.2),dur*(cry?.41:.2));
         const trill=v*Math.sin(m.t*21+i);
         if(n==='Spire')turn(o,cry?-.12*v:.28*v,0,.12*trill);
         if(n==='Skull')turn(o,-.14*v,cry?0:-.29*v,0);
         if(lip || whisk)turn(o,.14*trill,i*(cry?.32:-.29)*v,0);
       }else if(m.ak==='helix'){
         // Leave the authored lens path and all four pads untouched.
         if(whisk)turn(o,.19*hit,i*(.26*draw-.24*hit),0);
       }else if(shellCast.rear){
         if(shellCast.pivot && n.startsWith('Foot')){
           const step=Math.min(1,m.t/(shellCast.wind*.61));
           const pad=Math.sin(step*Math.PI)*Math.sin(step*Math.PI*4);
           turn(o,0,i*pad*.49,(n.startsWith('FootF')?1:-1)*pad*.17);
         }
         if(n==='Spire')turn(o,.25*draw-.32*hit,0,side*.22*draw);
         if(n==='Swivel')turn(o,-.19*hit,0,0);
         if(arm)turn(o,0,i*.4*draw,i*.19*hit);
       }else if(m.ak==='charge'){
         const brake=pulse(t-shellCast.delay,.32);
         if(arm)turn(o,-.16*draw,i*(.45*hit-.3*brake),0);
         if(n==='Spire')turn(o,-.21*draw+.25*brake,0,0);
         if(lip)turn(o,-.28*hit,i*.32*brake,0);
       }else if(shellCast.fork){
         const beam=shellCast.focus?pulse(t-shellCast.flash,.24):0;
         const held=shellCast.focus?pulse(t-.61,.87):0;
         if(arm)turn(o,-.11*draw,i*(.16*hit+.26*held),i*.2*draw);
         if(tip)turn(o,.07*hit,i*.42*held,-i*.05*hit);
         if(n==='Spire')turn(o,-.2*held+.27*beam,0,0);
         if(n==='Skull')turn(o,-.22*held+.13*beam,0,0);
         if(whisk)turn(o,-.21*beam,i*(.35*beam-.43*held),0);
       }else if(m.ak==='stomp'){
         if(arm)turn(o,0,i*(i===side?.84*hit:.41*draw),i*(i===side?.46*draw:.58*hit));
         if(tip && i===side)turn(o,.17*hit,i*.38*hit,0);
         if(n==='Spire')turn(o,0,0,side*(.22*draw-.13*hit));
       }else{
         if(tip)turn(o,0,i*(.53*draw-.35*hit),i*.33*draw);
         if(whisk)turn(o,-.14*hit,i*(.37*draw-.29*hit),0);
         if(n==='Skull')turn(o,-.12*draw,side*.12*hit,0);
       }
     }
   }
   if(jade && (fan || fall || m.state==='roar' || m.state==='flinch')){
     adjusted=true;
     const pulse=(v,r)=>Math.cos(Math.PI*.5*Math.min(1,Math.abs(v)/r))**2;
     const t=fan?m.t-fan.wind:0,side=fan?.side;
     const cock=pulse(t+.43,.43),hit=pulse(t,.32);
     const turn=(o,x,y,z)=>{
       o.parent.getWorldQuaternion(inv).invert().multiply(root.quaternion);
       lean.setFromEuler(axis.set(x,y,z,'YXZ'));
       o.quaternion.premultiply(lean.premultiply(inv).multiply(inv.invert()));
     };
     for(const {o,base} of joints){
       base.copy(o.quaternion);
       const n=o.name,i=n.endsWith('L')?-1:n.endsWith('R')?1:0;
       const wing=n.startsWith('Wing'),spur=n.startsWith('Flight');
       const train=n.startsWith('Fan'),rib=train?Number(n.slice(3))-5:0;
       if(fall){
         // The folded ankle buckles, a wing catches the chest, and the
         // free leg pedals before the train counterbalances the rise.
         const {load,down,kick,brace}=fall,l=m.broke?.arms?-1:1;
         if(n==='Hips')turn(o,.15*load-.1*brace,0,l*1.26*fall.roll);
         if(n.startsWith('Thigh'))turn(o,-.41*load+(i===l?.48*kick:0)+.26*brace,0,0);
         if(n.startsWith('Shin'))turn(o,.68*load-(i===l?.73*kick:0)-.46*brace,0,0);
         if(wing)turn(o,-.21*brace,.25*i*down,i*(.29*load+.26*brace));
         if(spur && i===l)turn(o,.21*kick,0,.46*i*kick);
         if(n==='Rail')turn(o,-.18*down+.29*brace,l*.19*kick,0);
         if(train)turn(o,.06*kick*Math.cos(rib),0,0);
       }else if(!fan){
         const cry=m.state==='roar',v=pulse(m.t-dur*(cry?.43:.2),dur*(cry?.41:.2));
         const trill=v*Math.sin(m.t*27);
         if(n==='Throat')turn(o,-.23*v,cry?.12*trill:-.32*v,0);
         if(n==='Jaw')turn(o,.22*v+.13*trill,0,0);
         if(n==='Diadem')turn(o,.32*trill-.29*v,0,0);
         if(train)turn(o,.08*v*Math.sin(m.t*19-rib*.64),0,.029*rib*v);
       }else if(m.ak==='plumage'){
         // Keep both heels pinned while the eye feathers shiver in order.
         if(train)turn(o,.095*pulse(t-.036*Math.abs(rib),.18),0,0);
         if(n==='Diadem')turn(o,.42*hit-.27*cock,0,0);
       }else if(fan.rear){
         if(n==='Neck'||n==='Throat')turn(o,0,.52*side*cock,0);
         if(n==='Rail')turn(o,.54*cock-.5*hit,.28*side*cock,0);
         if(train)turn(o,-.22*pulse(t-.027*Math.abs(rib),.28),0,.046*rib*cock);
       }else if(m.ak==='charge'){
         const brake=t-fan.span,close=fan.fold && !m.broke.arms;
         const spread=pulse(brake,.38)+(close?pulse(brake-.74,.44):0);
         const snap=close?pulse(brake-1.04,.27):0;
         if(wing)turn(o,-.17*cock+.27*snap,-i*(.51*spread-.28*snap),i*(.24*hit+.38*spread));
         if(spur)turn(o,.16*snap,i*(.86*snap-.46*spread),i*.35*spread);
         if(n==='Rail')turn(o,-.21*hit+.31*pulse(brake,.37),0,0);
         if(n==='Neck')turn(o,.25*snap,0,0);
       }else if(m.ak==='stomp'){
         if(wing && i===side)turn(o,-.19*hit,-i*(.67*hit-.32*cock),i*.55*cock);
         if(spur && i===side)turn(o,.27*hit,-i*.68*hit,i*.43*hit);
         if(n==='Throat')turn(o,-.38*hit,side*.61*cock,0);
       }else{
         if(n==='Neck')turn(o,-.15*cock,.22*side*hit,0);
         if(n==='Skull')turn(o,.23*hit,side*(.17*hit-.41*cock),-.23*side*hit);
         if(n==='Jaw')turn(o,.61*cock-.15*hit,0,0);
       }
     }
   }
   if(iron && (plough || fall || m.state==='roar' || m.state==='flinch')){
     adjusted=true;
     const pulse=(v,r)=>Math.cos(Math.PI*.5*Math.min(1,Math.abs(v)/r))**2;
     const t=plough?m.t-plough.wind:0,side=plough?.side;
     const load=pulse(t+.42,.42),hit=pulse(t,.37);
     const turn=(o,x,y,z)=>{
       o.parent.getWorldQuaternion(inv).invert().multiply(root.quaternion);
       lean.setFromEuler(axis.set(x,y,z,'YXZ'));
       o.quaternion.premultiply(lean.premultiply(inv).multiply(inv.invert()));
     };
     for(const {o,base} of joints){
       base.copy(o.quaternion);
       const n=o.name,i=n.endsWith('L')?-1:n.endsWith('R')?1:0;
       const ear=n.startsWith('Ear'),arm=n.startsWith('Arm'),hoof=n.startsWith('Wrist');
       const thigh=n.startsWith('Thigh'),shin=n.startsWith('Shin');
       const tail=n.startsWith('Tail')?Number(n.at(-1)):-1;
       if(fall){
         // Hocks give first. The iron shoulder rolls onto the ground,
         // then the free hoof scrabbles before both forelegs brace.
         const {load,down,kick,brace}=fall;
         if(n==='Hips')turn(o,.12*load-.09*brace,0,1.14*fall.roll);
         if(arm)turn(o,.24*load+.19*down-.29*brace,0,-i*.21*down);
         if(hoof)turn(o,-.49*load-.41*down+.43*brace,0,i*.33*down);
         if(thigh)turn(o,-.48*load-.24*down+(i>0?.49*kick:0),0,i*.27*down);
         if(shin)turn(o,.71*load+.4*down-(i>0?.81*kick:0),0,0);
         if(tail>=0)turn(o,.19*kick,.13*down-.12*brace,0);
         if(n==='Crown')turn(o,-.22*down+.11*kick,0,0);
       }else if(!plough){
         const cry=m.state==='roar',w=pulse(m.t-dur*(cry?.44:.21),dur*(cry?.41:.21));
         if(ear)turn(o,-w*(cry?.33:.68),0,-i*.38*w);
         if(n==='Jaw')turn(o,w*(cry?.16+.08*Math.sin(38*m.t):.13),0,0);
         if(n==='Ridge')turn(o,-w*(cry?.29:.21),0,0);
         if(n==='Skull')turn(o,-.1*w,cry?.1*w*Math.sin(13*m.t):-.19*w,.09*w);
       }else if(m.ak==='smelting'){
         // Preserve all four authored foot plants on both strikes.
         const lift=!m.broke.head?pulse(t-.96,.24):0;
         if(ear)turn(o,-.42*load+.31*lift,0,i*.24*hit);
         if(n==='Ridge')turn(o,.21*load-.36*lift,0,0);
       }else if(plough.rear){
         if(n==='Neck'||n==='Skull')turn(o,0,.48*side*load,0);
         if(tail>=0)turn(o,.32*load-.44*pulse(t-.037*tail,.32),side*.26*load,0);
         if(thigh)turn(o,-.18*load+.28*hit,0,0);
         if(shin)turn(o,.31*load-.19*hit,0,0);
       }else if(m.ak==='charge'){
         const brake=pulse(t-plough.span,.34);
         if(ear)turn(o,-.52*load+.21*brake,0,0);
         if(arm && i===side)turn(o,-.27*load+.12*brake,0,0);
         if(hoof && i===side)turn(o,.55*load-.27*brake,0,0);
         if(n==='Neck')turn(o,-.12*brake,0,0);
         if(tail>=0 && plough.ignite && !m.broke.tail)
           turn(o,-.42*pulse(t-plough.span*.54,plough.span*.69)+.26*pulse(t-plough.span-.91-.06*tail,.3),0,0);
       }else if(m.ak==='stomp'){
         if(arm && i===side)turn(o,-.31*load,0,i*(.46*load+.47*hit));
         if(hoof && i===side)turn(o,.21*load,0,-i*.15*hit);
         if(n==='Skull')turn(o,-.14*hit,.45*side*load,-.15*side*hit);
       }else{
         if(n==='Neck')turn(o,-.12*hit,side*(.23*hit-.26*load),0);
         if(n==='Skull')turn(o,-.21*hit,(side-1)*(.26*hit-.31*load),-.16*side*hit);
         if(ear)turn(o,-.51*load,0,0);
       }
     }
   }
   if(mole || goby || eater || owl || cobra || shark || mandrill || caiman || scarab || drake || bat || walrus || lotus || ram || opal || jade || iron || lynx)posed=true;
   if(lynx && (stalk || fall || m.state==='roar' || m.state==='flinch')){
     adjusted=true;
     const pulse=(x,r)=>Math.cos(Math.PI*.5*Math.min(1,Math.abs(x)/r))**2;
     const t=stalk?m.t-stalk.wind:0,side=stalk?.side;
     const coil=stalk?pulse(t+.39,.39):0;
     const turn=(o,x,y,z)=>{
       o.parent.getWorldQuaternion(inv).invert().multiply(root.quaternion);
       lean.setFromEuler(axis.set(x,y,z,'YXZ'));
       o.quaternion.premultiply(lean.premultiply(inv).multiply(inv.invert()));
     };
     for(const {o,base,rest} of joints){
       base.copy(o.quaternion);
       const n=o.name,i=n.endsWith('L')?-1:n.endsWith('R')?1:0;
       const ear=n.startsWith('Ear'),arm=n.startsWith('Arm'),paw=n.startsWith('Wrist');
       const thigh=n.startsWith('Thigh'),shin=n.startsWith('Shin');
       const tuft=n.startsWith('Plume')?Number(n.at(-1)):-1;
       if(fall){
         // Fold the near shoulder, kick with the free hind paw, dig
         // both wrists into the snow to lever the chest back up.
         const {load,down,kick,brace}=fall;
         if(n==='Hips')turn(o,.18*load-.1*brace,0,1.16*fall.roll);
         if(arm)turn(o,.29*load+.2*down-.32*brace,0,-i*.24*down);
         if(paw)turn(o,-.42*load-.44*down+.35*brace,0,i*.38*down);
         if(thigh)turn(o,-.33*load-.26*down+(i>0?.54*kick:0),0,i*.32*down);
         if(shin)turn(o,.47*load+.38*down-(i>0?.7*kick:0),0,0);
         if(tuft>=0)turn(o,.16*kick,.12*down-.14*brace,0);
         if(ear)turn(o,-.63*down,0,0);
       }else if(!stalk){
         const cry=m.state==='roar',w=pulse(m.t-dur*(cry?.45:.22),dur*(cry?.44:.22));
         if(ear)turn(o,-w*(cry?.35:.85),0,-i*.32*w);
         if(n==='Jaw')turn(o,w*(cry?.22+.06*Math.sin(45*m.t):.13),0,0);
         if(n==='Skull')turn(o,-.09*w,cry?0:-.23*w,.12*w);
         if(tuft>=0)turn(o,.11*w,.13*w*Math.sin(tuft*.68-6*m.t),0);
       }else if(m.ak==='trace'){
         // Keep the four authored foot plants; twitch from root to tip
         // in advance of each call. The severed fan never signals repeats.
         for(let j=0;j<(m.broke.tail?1:3);j++){
           const u=t-.7*j;
           if(ear)turn(o,-.57*pulse(u+.19,.19),0,i*.26*pulse(u,.22));
           if(tuft>=0)turn(o,0,.125*side*pulse(u+.32-.05*tuft,.19),0);
         }
       }else if(stalk.rear){
         if(n==='Skull'||n==='Neck')turn(o,0,.54*side*coil,0);
         if(tuft>=0)turn(o,-.21*pulse(t-.034*tuft,.39),
           side*(.25*coil-.19*pulse(t-.034*tuft,.29)),0);
       }else if(m.ak==='charge'){
         const second=stalk.next && t>=.16,d=second?t-1.21:t,span=second?.46:stalk.flight;
         const air=pulse(d+span*.5,span*.5),hit=pulse(d,.28),load=pulse(d+span+.17,.27);
         if(n==='Spine')turn(o,.19*hit-.17*air+.14*load,0,0);
         if(arm)turn(o,-.76*air+.27*load,0,0);
         if(paw)turn(o,-.32*air-.37*hit,0,i*.13*hit);
         if(thigh)turn(o,.67*air-.41*load,0,0);
         if(shin)turn(o,.37*load-.23*air,0,0);
         if(ear)turn(o,-.45*air+.32*load,0,0);
         if(tuft>=0)turn(o,-.16*air,.08*hit,0);
       }else if(m.ak==='stomp'){
         const strike=pulse(t,.48);
         if(i!==side && (paw||arm))o.quaternion.slerp(rest,Math.min(1,coil+strike));
         if(arm && i===side)turn(o,-.19*coil,0,i*(.56*coil+.39*strike));
         if(paw && i===side)turn(o,-.18*coil+.36*strike,0,-i*.17*strike);
         if(n==='Skull')turn(o,0,side*.43*coil,0);
       }else{
         if(ear)turn(o,-.83*coil,0,0);
         if(n==='Jaw')turn(o,.29*coil-.07*pulse(t,.16),0,0);
         if(n==='Neck')turn(o,.18*pulse(t,.24),.23*side*coil,0);
       }
     }
   }
   if(orchid)posed=true;
   if(orchid && (bloom || fall || m.state==='roar' || m.state==='flinch')){
     adjusted=true;
     const pulse=(x,r)=>Math.cos(Math.PI*.5*Math.min(1,Math.abs(x)/r))**2;
     const t=bloom?m.t-bloom.wind:0,side=bloom?.side;
     const coil=bloom?pulse(t+bloom.wind*.35,bloom.wind*.35):0;
     const turn=(o,x,y,z)=>{
       o.parent.getWorldQuaternion(inv).invert().multiply(root.quaternion);
       lean.setFromEuler(axis.set(x,y,z,'YXZ'));
       o.quaternion.premultiply(lean.premultiply(inv).multiply(inv.invert()));
     };
     for(const {o,base,rest} of joints){
       base.copy(o.quaternion);
       const n=o.name,i=n.endsWith('L')?-1:n.endsWith('R')?1:0;
       const near=i===side,wing=n.startsWith('Wing'),blade=n.startsWith('Blade');
       const hook=n.startsWith('Hook'),arm=n.startsWith('Coxa');
       if(fall){
         // Fold the stilt legs; roll onto the left hook. The free
         // tarsi paddle, then the front pair lever the thorax upright.
         const {load,down,kick,brace}=fall;
         if(n==='Hips')turn(o,.12*load-.08*brace,0,1.08*fall.roll);
         if(n.startsWith('Femur'))turn(o,.12*kick,0,i*(.32*load+.22*down-.22*brace));
         if(n.startsWith('Shin'))turn(o,0,0,-i*(.54*load+.57*down+(i>0?.56*kick:0)));
         if(arm)turn(o,.19*down+.32*brace,0,-i*.14*down);
         if(hook)turn(o,-.43*down+.48*brace,0,.25*kick);
         if(n==='Bud')turn(o,.29*kick,0,-.42*down);
         if(wing)turn(o,.32*kick,0,-i*.37*down);
       }else if(!bloom){
         const call=m.state==='roar',w=pulse(m.t-dur*(call?.48:.21),dur*(call?.46:.21));
         if(wing)turn(o,w*.18*Math.sin(m.t*49+i),0,-i*w*(call?.54:-.29));
         if(n.startsWith('Feeler'))turn(o,w*(call?-.4:.53),0,i*.25*w);
         if(hook)turn(o,w*(call?-.32:.19),i*.21*w,0);
         if(n==='Mask')turn(o,call?-.13*w:.21*w,call?0:-.34*w,0);
       }else if(want==='shear'){
         if(bloom.hook && !m.broke.arms && !m.broke.tail){
           const draw=pulse(t-.59,.37),snap=pulse(t-.98,.31);
           if(n==='Bud')turn(o,.29*draw,side*(.62*draw-.35*snap),0);
           if(near && wing)turn(o,.14*draw,0,-i*.84*draw);
           if(near && arm)turn(o,-.32*draw,side*.38*draw,0);
           if(near && hook)turn(o,-.39*draw+.53*snap,0,0);
           if(near && blade)turn(o,.24*draw-.66*snap,side*.32*snap,0);
         }
       }else if(bloom.rear){
         const lash=m.broke.tail?0:pulse(t,.44);
         if(n==='Mask')turn(o,0,side*.94*coil,0);
         if(n==='Bud')turn(o,.53*coil-.78*lash,-side*.49*coil,0);
         if(n==='Sepal')turn(o,-.21*coil+.47*lash,0,0);
         if(wing)turn(o,0,0,-i*.62*coil);
       }else if(want==='smash'){
         // Fold the idle sickle against the breast instead of showing
         // a damaging-looking stroke on the safe side.
         const hit=pulse(t,.48);
         if(!near && (arm||hook||blade))o.quaternion.slerp(rest,Math.min(1,coil+hit*1.38));
         if(near && hook)turn(o,0,i*(.4*coil-.19*hit),0);
         if(near && wing)turn(o,0,0,-i*.53*coil);
       }else if(want==='rush'){
         const glide=Math.min(1,Math.max(0,1+t/.53),Math.max(0,1+(bloom.delay-t)/.46));
         if(wing)turn(o,.1*glide*Math.sin(m.t*48),0,-i*.72*glide);
         if(hook)turn(o,(near?.53:-.46)*glide,0,0);
         if(blade && near)turn(o,-.69*glide,0,0);
       }else if(want==='swipe'){
         if(n==='Mask')turn(o,.19*pulse(t,.28),side*.27*coil,0);
         if(n.startsWith('Feeler'))turn(o,-.54*coil,0,i*.24*coil);
       }
     }
   }
   if(hare)posed=true;
   if(hare && (toll || fall || m.state==='roar' || m.state==='flinch')){
     adjusted=true;
     const pulse=(x,r)=>Math.cos(Math.PI*.5*Math.min(1,Math.abs(x)/r))**2;
     const t=toll?m.t-toll.wind:0,side=toll?.side;
     const coil=toll?pulse(t+toll.wind*.44,toll.wind*.44):0;
     const turn=(o,x,y,z)=>{
       o.parent.getWorldQuaternion(inv).invert().multiply(root.quaternion);
       lean.setFromEuler(axis.set(x,y,z,'YXZ'));
       o.quaternion.premultiply(lean.premultiply(inv).multiply(inv.invert()));
     };
     for(const {o,base} of joints){
       base.copy(o.quaternion);
       const n=o.name,i=n.endsWith('L')?-1:n.endsWith('R')?1:0;
       const ear=n.startsWith('Ear'),cup=n.startsWith('Cup'),near=i===side;
       if(fall){
         // Fold both haunches; land on the left shoulder, paddle the
         // free hind foot, then press off the ground with the wrist.
         const {load,down,kick,brace}=fall;
         if(n==='Hips')turn(o,.18*load-.16*brace,0,1.58*fall.roll);
         if(n.startsWith('Thigh'))turn(o,.39*load+.26*down+(i>0?.53*kick:0),0,0);
         if(n.startsWith('Shin'))turn(o,-.47*load-.34*down-.3*kick,0,0);
         if(n.startsWith('Arm'))turn(o,.39*down-.51*brace,0,i*.18*down);
         if(n.startsWith('Wrist'))turn(o,-.28*down+.46*brace,0,0);
         if(ear)turn(o,-.37*down+.24*kick,0,-.24*down);
         if(n==='Bell')turn(o,.57*kick,0,.45*down);
       }else if(!toll){
         const call=m.state==='roar',w=pulse(m.t-dur*(call?.49:.23),dur*(call?.49:.23));
         if(n==='Jaw')turn(o,w*(call?.26:.14),0,0);
         if(ear)turn(o,w*(call?.27:-.42),0,-i*.23*w);
         if(cup)turn(o,w*.27*Math.sin(m.t*21+i),0,0);
         if(n==='Skull')turn(o,call?-.14*w:.21*w,call?0:-.32*w,0);
       }else if(want==='chime'){
         if(!m.broke.tail && toll.marks.length>3){
           const swing=side*(pulse(t-.56,.49)-(m.broke.head?0:pulse(t-1.16,.49)));
           if(n==='Bob')turn(o,0,-.92*swing,0);
           if(n==='Bell')turn(o,.34*swing,0,-.38*swing);
           if(ear)turn(o,0,.11*swing,-.18*swing);
         }
       }else if(want==='rush'){
         const bound=pulse(t-.27,.27)-pulse(t-1.02,.3);
         if(n==='Hips')turn(o,.14*coil,0,-side*.21*bound);
         if(ear)turn(o,-.47*Math.abs(bound),0,i*.21*coil);
         if(n.startsWith('Thigh'))turn(o,.54*Math.abs(bound),0,0);
         if(n==='Bob')turn(o,0,side*.64*bound,0);
       }else if(want==='smash'){
         const hit=pulse(t,.38);
         if(toll.rear){
           if(n==='Skull')turn(o,0,side*.81*coil,0);
           if(n==='Bob')turn(o,.41*coil,side*.74*hit,0);
           if(near && n.startsWith('Thigh'))turn(o,1.02*hit-.23*coil,0,side*.37*hit);
           if(near && n.startsWith('Heel'))turn(o,-.76*hit,0,0);
         }else if(!near && n.startsWith('Arm'))turn(o,-.76*hit,0,0);
         if(ear)turn(o,-.32*coil,0,-side*.28*coil);
       }else if(want==='swipe'){
         if(n==='Skull')turn(o,.18*pulse(t,.27),side*.39*coil,0);
         if(n==='Jaw')turn(o,.43*pulse(t+.17,.17),0,0);
         if(ear)turn(o,-.27*coil,0,-i*.17*coil);
       }
     }
   }
   if(glass)posed=true;
   if(glass && (veil || fall || m.state==='roar' || m.state==='flinch')){
     adjusted=true;
     const sat=x=>Math.min(1,Math.max(0,x));
     const pulse=(t,r)=>Math.cos(Math.PI*.5*sat(Math.abs(t)/r))**2;
     const k=veil && m.ak,t=veil?m.t-veil.wind:0;
     const draw=veil?Math.sin(Math.PI*sat(m.t/veil.wind))**2:0;
     const fan=veil?sat(1+t/.31)*sat((veil.delay+veil.rest-t)/1.04):0;
     const turn=(o,x,y,z)=>{
       o.parent.getWorldQuaternion(inv).invert().multiply(root.quaternion);
       lean.setFromEuler(axis.set(x,y,z,'YXZ'));
       o.quaternion.premultiply(lean.premultiply(inv).multiply(inv.invert()));
     };
     for(const {o,base,rest} of joints){
       base.copy(o.quaternion);
       const n=o.name,i=n.startsWith('Azure')?-1:n.startsWith('Rose')?1:0;
       const whip=n.startsWith('Whip'),j=Number(n.at(-1)),near=i===veil?.side;
       if(fall){
         // The soft disc buckles on the blue side, then the free
         // wing rows against the floor to right the animal.
         const d=fall.down,b=fall.brace,l=fall.load;
         if(n==='Hips')turn(o,.16*l-.15*b,0,1.1*fall.roll);
         if(i)turn(o,-.08*b,0,i*(.14*l+.11*b)+(i<0?-.19*d:.11*fall.kick));
         if(whip)turn(o,-.1*b,.17*fall.kick,0);
         if(n==='Face')turn(o,.14*d,-.34*d,0);
       }else if(!veil){
         const cry=m.state==='roar',wave=Math.sin(Math.PI*sat(m.t/dur))**2;
         if(i)turn(o,0,0,i*wave*(cry?.145+.08*Math.sin(m.t*15-j):-.12*Math.cos(m.t*9-j)));
         if(whip)turn(o,.09*wave,0,0);
         if(n==='Face')turn(o,(cry?-.32:.23)*wave,cry?0:.53*wave,0);
       }else if(k==='refraction'){
         const beat=t-(i>0?.72:0)-j*.075;
         if(i && !m.broke[i<0?'head':'arms'])
           turn(o,0,i*.048*draw,i*(.073*draw-.138*pulse(beat,.39)));
         if(n==='Face')turn(o,.1*fan,.29*fan*Math.sin((t-.36)*3.1),0);
         if(whip)turn(o,.071*draw,.054*fan*Math.sin(7*t-j),0);
       }else if(k==='charge'){
         if(i)turn(o,0,-i*.08*draw,i*(near?-.044*fan:.124*fan));
         if(n==='Hips')turn(o,-.13*draw+.1*pulse(t-veil.delay,.29),0,-veil.side*.068*fan);
         if(whip)turn(o,.085*draw,-veil.side*.091*fan,0);
       }else if(k==='bite'){
         if(n==='Face')turn(o,-.23*draw+.18*pulse(t,.22),veil.side*.32*fan,0);
         if(i)turn(o,0,0,i*(.095*draw-(near && veil.delay?.104*pulse(t-.4,.33):0)));
         if(whip)turn(o,.06*fan,-veil.side*.07*draw,0);
       }else if(k==='sweep'){
         if(whip){
           o.quaternion.copy(rest);
           if(!j)turn(o,.13*draw,veil.side*(.42*draw-1.588*sat(t/.56)*fan),0);
         }
         if(i)turn(o,0,0,i*(near?.17*fan:.09*draw));
         if(n==='Face')turn(o,0,veil.side*.49*draw,0);
       }
     }
   }
   if(atlas)posed=true;
   if(atlas && (reef || fall || m.state==='roar' || m.state==='flinch')){
     adjusted=true;
     const sat=x=>Math.min(1,Math.max(0,x));
     const pulse=(t,r)=>Math.cos(Math.PI*.5*sat(Math.abs(t)/r))**2;
     const k=reef && m.ak,t=reef?m.t-reef.wind:0;
     const draw=reef?Math.sin(Math.PI*sat(m.t/reef.wind))**2:0;
     const plant=reef?sat(1+t/.28)*sat((reef.delay+reef.rest-t)/1.16):0;
     const turn=(o,x,y,z)=>{
       o.parent.getWorldQuaternion(inv).invert().multiply(root.quaternion);
       lean.setFromEuler(axis.set(x,y,z,'YXZ'));
       o.quaternion.premultiply(lean.premultiply(inv).multiply(inv.invert()));
     };
     for(const {o,side:i,base,rest} of joints){
       base.copy(o.quaternion);
       const n=o.name,near=i===reef?.side,fin=n.startsWith('Fin'),leg=n.startsWith('Leg');
       if(fall){
         // The ballast lists to port. Fold under the shell before
         // impact; paddle with the exposed fin and push off the reef.
         const d=fall.down,b=fall.brace,load=fall.load;
         if(n==='Hips')turn(o,.17*load-.14*b,0,.86*fall.roll);
         if(leg)turn(o,-.41*load+i*.32*fall.kick+.27*b,0,i*.31*d);
         if(fin)turn(o,.36*b,-i*.29*d,i<0?-.48*d-.21*b:.55*fall.kick);
         if(n==='Neck')turn(o,.15*d-.23*b,-.39*d,0);
         if(n==='Rudder')turn(o,.16*d,.49*fall.kick,0);
       }else if(!reef){
         const cry=m.state==='roar',wave=Math.sin(Math.PI*sat(m.t/dur))**2;
         const thrum=wave*Math.sin(m.t*(cry?17:11));
         if(n==='Jaw')turn(o,(cry?.28:.06)*wave+.08*thrum,0,0);
         if(n==='Neck')turn(o,cry?-.27*wave:.066*wave,cry?.12*thrum:-.46*wave,0);
         if(n.startsWith('Ribbon'))turn(o,.35*thrum,-i*.54*wave,0);
         if(fin)turn(o,0,i*.15*wave,i*(cry?.21*wave:.24*thrum));
       }else if(k==='highwater'){
         const echo=t>0?Math.sin(t*3.6)*plant:0;
         if(fin)turn(o,-.24*draw,0,i*(.25*draw+.06*echo));
         if(n==='Neck')turn(o,.074*plant,reef.side*(.3*draw+.12*echo),0);
         if(n==='Jaw')turn(o,.12*draw+.07*echo,0,0);
         if(n.startsWith('Ribbon'))turn(o,.25*echo,-i*.32*plant,0);
         if(n==='Rudder')turn(o,.18*draw,-reef.side*.4*echo,0);
       }else if(k==='bite'){
         if(n==='Neck')turn(o,.108*plant-.19*draw,0,0);
         if(n==='Jaw')turn(o,.35*draw-.21*pulse(t,.34),0,0);
         if(n.startsWith('Ribbon'))turn(o,.28*plant,i*.64*draw,0);
         if(fin)turn(o,0,-i*.14*draw,0);
       }else if(k==='stomp'){
         if(fin){
           if(!near)o.quaternion.copy(rest);
           else turn(o,-.29*draw,0,i*(.44*draw-.048*pulse(t,.33)));
         }
         if(n==='Hips')turn(o,0,0,reef.side*(.13*draw-.032*pulse(t,.39)));
         if(n==='Neck')turn(o,.11*plant,reef.side*.51*draw,0);
       }else if(k==='sweep'){
         if(n==='Rudder'){
           o.quaternion.copy(rest);
           turn(o,.12*draw,reef.side*(.41*draw-1.38*sat(t/.48)*plant),0);
         }
         if(n==='Neck')turn(o,-.21*draw,reef.side*.53*plant,0);
         if(leg && near)turn(o,-.26*plant,0,i*.29*draw);
       }
     }
   }
   if(crane)posed=true;
   if(crane && (dance || fall || m.state==='roar' || m.state==='flinch')){
     adjusted=true;
     const sat=x=>Math.min(1,Math.max(0,x));
     const pulse=(t,r)=>Math.cos(Math.PI*.5*sat(Math.abs(t)/r))**2;
     const k=dance && m.ak,t=dance?m.t-dance.wind:0;
     const draw=dance?Math.sin(Math.PI*sat(m.t/dance.wind))**2:0;
     const plant=dance?sat(1+t/.28)*sat(1-(t-dance.delay-.25)/.72):0;
     const turn=(o,x,y,z)=>{
       o.parent.getWorldQuaternion(inv).invert().multiply(root.quaternion);
       lean.setFromEuler(axis.set(x,y,z,'YXZ'));
       o.quaternion.premultiply(lean.premultiply(inv).multiply(inv.invert()));
     };
     for(const {o,side:i,base,rest} of joints){
       base.copy(o.quaternion);
       const n=o.name,near=i===dance?.side,shin=n.startsWith('Shin'),foot=n.startsWith('Foot');
       const wing=n.startsWith('Wing'),tip=n.startsWith('Quill');
       if(fall){
         // Buckle both stilts, land on the right wing, kick the free
         // ankle, then lever the breast up on the folded elbow.
         const d=fall.down,b=fall.brace,load=fall.load;
         if(n==='Hips')turn(o,-.14*load-.19*b,0,0);
         if(shin||foot)o.quaternion.slerp(rest,d);
         if(shin)turn(o,-.58*load+.21*b+i*.29*fall.kick-2.14*d,0,i*.12*d);
         if(foot)turn(o,2.2*d+.71*load-.52*b-i*.61*fall.kick,0,0);
         if(wing)turn(o,.28*b,i*.18*d,i<0?1.26*d-.27*b:.65*fall.kick);
         if(n==='Neck')turn(o,.28*d-.33*b,-.21*d,0);
         if(n==='Train')turn(o,.29*fall.kick,0,.27*d);
       }else if(!dance){
         const cry=m.state==='roar',wave=Math.sin(Math.PI*sat(m.t/dur))**2;
         const trill=wave*Math.sin(m.t*(cry?27:12));
         if(n==='Bill')turn(o,(cry?-.46:.31)*wave+.14*trill,0,0);
         if(n==='Neck')turn(o,cry?-.21*wave:.36*wave,cry?.16*trill:-.48*wave,0);
         if(wing)turn(o,0,i*.31*wave,i*(cry?.38*wave+.11*trill:-.24*wave));
         if(shin)turn(o,cry?-.11*wave:.23*trill,0,0);
       }else if(k==='twinpeck'||k==='bite'){
         const hit=pulse(t,.28)+(dance.delay?pulse(t-dance.delay,.28):0);
         const lock=sat(1+(t-dance.delay)/.28)*sat(1-(t-dance.delay-.46)/.72);
         if(shin||foot){
           o.quaternion.copy(rest);
           if(near)turn(o,(shin?-1.42:1.77)*draw,0,0);
         }
         if(n==='Hips')turn(o,.12*hit,0,-dance.side*.16*draw);
         const dip=Math.max(lock,hit);
         if(n==='Neck'||n==='Skull'||n==='Bill')o.quaternion.slerp(rest,dip);
         if(n==='Neck')turn(o,1.24*dip-.22*draw,0,0);
         if(n==='Skull')turn(o,-.63*dip,0,0);
         if(n==='Bill')turn(o,.19*dip,0,0);
         if(wing)turn(o,0,-i*.38*draw,i*(near?.44*draw:-.15*draw));
       }else if(k==='stomp'){
         const stamp=pulse(t,.31);
         if(near && (shin||foot))o.quaternion.slerp(rest,stamp);
         if(near && shin)turn(o,-1.32*draw-.77*stamp,0,.55*i*stamp);
         if(near && foot)turn(o,1.62*draw+.67*stamp,0,0);
         if(near && wing)turn(o,0,-i*1.29*plant,-i*1.33*pulse(t-.27,.41));
         if(n==='Hips')turn(o,.04*stamp,0,-dance.side*.23*draw);
         if(n==='Neck')turn(o,.36*stamp,dance.side*.65*plant,0);
       }else if(k==='sweep'){
         if(n==='Hips')o.quaternion.slerp(rest,sat(m.t/.45)*sat((dance.rest+dance.delay-t)/.64));
         if(n==='Train')turn(o,-.17*plant,-dance.side*(.13+.84*sat(t/.24))*plant,0);
         if(near && wing)turn(o,0,-i*1.11*pulse(t-.47,.51),-i*.64*plant);
         if(near && tip)turn(o,0,-i*.45*plant,0);
         if(n==='Neck')turn(o,-.31*draw,dance.side*.92*plant,0);
       }else{
         const brake=pulse(t-dance.flight,.38);
         if(n==='Hips')turn(o,.46*plant-.18*brake,0,-dance.side*.25*plant);
         if(n==='Neck')turn(o,.57*plant-.26*draw,0,0);
         if(wing)turn(o,0,-i*.52*plant,i*(near?-.66:.29)*plant);
         if(foot)turn(o,.58*plant-.44*brake,0,0);
         if(n==='Train')turn(o,.48*brake,0,0);
       }
     }
     if(fall)turn(hips,0,0,2.34*fall.roll);
   }
   if(moth)posed=true;
   if(moth && (lunar || fall || m.state==='flinch'||m.state==='roar')){
     adjusted=true;
     const sat=x=>Math.min(1,Math.max(0,x)),pulse=(x,r)=>Math.cos(Math.PI*.5*sat(Math.abs(x)/r))**2;
     const t=lunar?m.t-lunar.wind:0,k=lunar && m.ak;
     const draw=lunar?Math.sin(Math.PI*sat(m.t/lunar.wind))**2:0;
     const wave=Math.sin(Math.PI*sat(m.t/dur))**2;
     const turn=(o,x,y,z)=>{
       o.parent.getWorldQuaternion(inv).invert().multiply(root.quaternion);
       lean.setFromEuler(axis.set(x,y,z,'YXZ'));
       o.quaternion.premultiply(lean.premultiply(inv).multiply(inv.invert()));
     };
     for(const {o,base,rest} of joints){
       base.copy(o.quaternion);
       const n=o.name,i=/L[0-2]?$/.test(n)?1:-1;
       const sail=n.startsWith('Sail'),fan=n.startsWith('Fan'),comb=n.startsWith('Comb');
       const streamer=n.startsWith('Silk')||n.startsWith('Kite');
       if(fall){
         // Tripod gives way from the foreleg backwards. The pinned
         // sail folds, the free one beats before the legs take weight.
         const j=Number(n.at(-1)),lift=i*fall.kick;
         const d=fall.down,fold=sat(1.8*d+.45*fall.load);
         if(n==='Hips'){
           o.quaternion.slerp(rest,fold);
           turn(o,.16*fall.load+.09*d-.14*fall.brace,0,-.98*fall.roll);
         }
         if(n.startsWith('Coxa')){
           o.quaternion.slerp(rest,fold);
           turn(o,.11*lift,.17*i*fall.brace,.43*d+i*(.62*d+.25*fall.load*(1-.38*j)-.19*fall.brace));
         }
         if(n.startsWith('Shin'))turn(o,.31*lift-.25*fall.brace,0,i*.44*d);
         if(sail)turn(o,-.17*fall.brace,i*.35*d,i*(i<0?.43*fall.kick:.58*d));
         if(fan){
           o.quaternion.slerp(rest,fold);
           turn(o,.46*d,i*.19*d,.47*d);
         }
         if(streamer)turn(o,.19*lift,i*.21*fall.kick,0);
         if(comb)turn(o,.54*fall.down,i*.31*fall.kick,0);
       }else if(!lunar){
         const cry=m.state==='roar',flutter=wave*Math.sin(m.t*(cry?21:13));
         if(sail)turn(o,0,i*(cry?.23:-.34)*wave,i*.23*flutter);
         if(comb)turn(o,(cry?-.46:.61)*wave,0,i*.34*flutter);
         if(n==='Thorax')turn(o,cry?-.22*wave:.14*wave,0,cry?0:-.27*wave);
         if(streamer)turn(o,.21*flutter,i*.26*wave,0);
       }else if(k==='bite'||k==='stomp'){
         const bite=k==='bite',hit=pulse(t,bite?.32:.46);
         if(n==='Hips' && bite)o.quaternion.slerp(rest,sat(1+t/.44)*sat(1-t/.72));
         if(n==='Thorax')turn(o,(bite?.61:.23)*hit-.18*draw,0,0);
         if(comb)turn(o,.51*hit-.29*draw,i*.23*draw,0);
         if(sail)turn(o,0,-i*(bite?.43:.24)*hit,i*(.32*draw-(bite?.18:.54)*hit));
         if(n.startsWith('Coxa'))turn(o,0,0,i*.29*hit);
       }else if(k==='sweep'){
         const active=i===lunar.side,age=t-(active?0:.57);
         const cut=active||lunar.rage?sat(1+age/.22)*sat(1-(age-.38)/.54):0;
         const reach=sat(age/.38)*cut;
         if(n==='Hips')o.quaternion.slerp(rest,sat(m.t/.36)*sat((dur-m.t)/.52));
         if(fan||streamer)o.quaternion.slerp(rest,cut);
         if(fan)turn(o,-.12*cut,-i*1.14*reach,i*(active?.32*draw:0));
         if(streamer)turn(o,.14*cut,-i*.29*reach,0);
         if(sail)turn(o,0,i*.26*draw,i*.41*reach);
       }else if(lunar.pupil){
         const ring=pulse(t-1,.32),close=m.broke?.arms?0:pulse(t-1.83,.34);
         if(sail)turn(o,0,i*(.39*close-.27*ring),i*(.23*draw-.53*ring+.35*close));
         if(comb)turn(o,-.28*draw+.61*close,0,-i*.37*ring);
         if(n==='Thorax')turn(o,.32*close-.16*draw,0,0);
       }else{
         const lag=lunar.rage && i<0?.14:0;
         const stitch=i<0 && m.broke?.tail?0:pulse(t-.58-lag,.14)+pulse(t-.81-lag,.14)+pulse(t-1.04-lag,.14);
         if(streamer)turn(o,.37*stitch-.2*draw,i*(.34*draw-.31*stitch),0);
         if(fan)turn(o,.19*stitch,-i*.27*draw,0);
         if(n==='Abdomen')turn(o,.46*pulse(t-1.32,.24),0,0);
       }
     }
   }
   if(golem)posed=true;
   if(golem && (prism || fall || m.state==='flinch' || m.state==='roar')){
     adjusted=true;
     const sat=x=>Math.min(1,Math.max(0,x));
     const t=prism?m.t-prism.wind:0,k=prism && m.ak;
     const draw=prism?Math.sin(Math.PI*sat(m.t/prism.wind)):0;
     const wave=Math.sin(Math.PI*sat(m.t/dur))**2;
     const turn=(o,x,y,z)=>{
       o.parent.getWorldQuaternion(inv).invert().multiply(root.quaternion);
       lean.setFromEuler(axis.set(x,y,z,'YXZ'));
       o.quaternion.premultiply(lean.premultiply(inv).multiply(inv.invert()));
     };
     for(const {o,side,base,rest} of joints){
       base.copy(o.quaternion);
       const n=o.name,upper=n.startsWith('ArmA'),elbow=n.startsWith('ArmB');
       if(fall){
         // The heavy side buckles. Catch the chest on the other wrist,
         // then load the palm before straightening the knees.
         const lean=m.broke?.arms?-1:1;
         if(n==='Hips')turn(o,.52*fall.down+.11*fall.load-.19*fall.brace,0,.43*lean*fall.roll);
         if(n==='Chest')turn(o,.46*fall.down,0,0);
         if(n.startsWith('LegA')){
           o.quaternion.slerp(rest,fall.down);
           turn(o,-1.56*fall.down-.23*fall.load+.27*fall.brace,0,-.37*lean*fall.roll);
         }
         if(n.startsWith('LegB')){
           o.quaternion.slerp(rest,fall.down);
           turn(o,2.85*fall.down+.51*fall.load-.23*side*fall.kick-.39*fall.brace,0,0);
         }
         if(upper)turn(o,-1.33*fall.down+.25*side*fall.kick+.49*fall.brace,0,side*.22*fall.load);
         if(elbow)turn(o,.38*fall.kick-.31*fall.brace,0,0);
         if(n==='Head')turn(o,.33*fall.down-.39*fall.brace,.19*fall.kick,0);
       }else if(k==='bite'){
         const hit=sat(1+t/.21)*sat(1-(t-.38)/.75);
         if(n==='Spine'){
           o.quaternion.copy(rest);
           turn(o,.34*hit,prism.side*(.49*draw-.18*hit),0);
         }
         if(upper || elbow){
           o.quaternion.copy(rest);
           if(side===prism.side)turn(o,upper?-.85*hit-.42*draw:-.51*hit-.29*draw,0,-side*.43*draw);
           else turn(o,.21*hit,0,side*.1*draw);
         }
       }else if(k==='sweep'){
         const wide=sat(1+t/.36)*sat(1-(t-prism.delay)/.65);
         if(n==='Spine'){
           o.quaternion.slerp(rest,wide);
           turn(o,0,-prism.side*.34*draw,0);
         }
         if(upper){
           o.quaternion.slerp(rest,wide);
           turn(o,0,side*.16*wide,side*(m.broke?.arms?.71:.94)*wide);
         }
         if(elbow)o.quaternion.slerp(rest,wide);
       }else if(k==='stomp'||k==='cage'){
         const press=sat(1+t/.17)*sat(1-(t-(k==='cage'?1.14:.58))/.46);
         if(n==='Head')turn(o,-.17*press-.24*draw,0,0);
         if(n==='Spine')turn(o,.21*press,0,0);
         if(upper)turn(o,-.17*press,0,0);
         if(elbow)turn(o,.23*draw-.18*press,0,0);
         if(n==='LegAL'||n==='LegAR')turn(o,-.16*press,0,side*.11*draw);
       }else if(k==='fist'){
         const age=t-(side>0?FIST.lag:0),home=age-FIST.out-FIST.back;
         const fire=sat(1+age/.2)*sat(1-home/.47);
         const catchKick=Math.sin(Math.PI*sat(home/.36));
         if(n.startsWith('Hand'))o.scale.setScalar(fistAway(m,side)?.02:1);
         if(side<0||prism.rage){
           if(upper||elbow){
             o.quaternion.copy(rest);
             const load=sat(1+age/.73)*sat(-age/.26);
             turn(o,upper?.57*load-1.18*fire+.36*catchKick:-.92*load-.32*fire,0,-.18*side*fire);
           }
         }
         if(n==='Spine'){
           o.quaternion.slerp(rest,fire);
           turn(o,.36*fire-.24*catchKick,0,0);
         }
       }else if(k==='orbit'){
         const wind=sat(m.t/prism.wind)*sat(1-(t-prism.delay)/.78);
         const arc=prism.side*(prism.rage?1-2*sat((t-1.25)/.5):1);
         if(n==='Chest')turn(o,0,.36*arc*wind,0);
         if(upper)turn(o,.3*side*arc*wind,0,-side*.14*wind);
       }else if(m.state==='roar'){
         if(n==='Chest')turn(o,-.29*wave,0,0);
         if(elbow)turn(o,-.51*wave,0,side*.19*wave);
         if(n.startsWith('Orb'))turn(o,0,side*wave,.67*wave);
       }else if(m.state==='flinch'){
         if(n==='Head')turn(o,-.28*wave,.31*wave,0);
         if(n==='Chest')turn(o,0,-.23*wave,.26*wave);
         if(upper)turn(o,side*.27*wave,0,0);
       }
     }
   }
   if(hydra)posed=true;
   if(hydra && (magma || fall || m.state==='roar' || m.state==='flinch')){
     adjusted=true;
     const sat=x=>Math.min(1,Math.max(0,x));
     const k=magma && m.ak,t=magma?m.t-magma.wind:0;
     const voice=m.state==='roar',hurt=m.state==='flinch';
     const pulse=Math.sin(Math.PI*sat(m.t/dur))**2;
     const swing=k==='sweep'?tailArc(magma,t):0;
     const spread=magma?.jets?sat(m.t/magma.wind)*sat(1-(t-magma.delay)/.83):0;
     // Rotate in the beast's frame: each neck has a different rest
     // basis. Conjugate the same pitch by its parent's orientation.
     const turn=(o,x,y,z)=>{
       o.parent.getWorldQuaternion(inv).invert().multiply(root.quaternion);
       lean.setFromEuler(axis.set(x,y,z,'YXZ'));
       o.quaternion.premultiply(lean.premultiply(inv).multiply(inv.invert()));
     };
     for(const {o,base,rest,side} of joints){
       base.copy(o.quaternion);
       const n=o.name,neck=n.startsWith('Neck'),jaw=n.startsWith('Jaw'),head=n.startsWith('Head');
       const id=neck?n[4]:n.slice(-1),which=id==='C'?0:id==='L'?1:-1;
       if(fall){
         // Forefeet buckle. The lower jaw lands first; the other
         // two thrash at different phases while the claws find purchase.
         const leanTo=m.broke?.arms?-1:1;
         if(n==='Hips')o.rotateY(leanTo*2.13*fall.roll);
         if(n.startsWith('ArmA'))o.rotateX(.55*fall.load+.18*side*fall.kick-.36*fall.brace);
         if(n.startsWith('ArmB'))o.rotateZ(side*(.23*fall.down-.38*fall.brace));
         if(n.startsWith('LegB'))o.rotateX(.31*fall.kick+.28*fall.brace);
         if(neck && n.endsWith('1')){
           o.quaternion.slerp(rest,fall.down);
           turn(o,(which?.58:1.16)*fall.down+.18*fall.kick-.38*fall.brace,
             .22*fall.down*Math.sin(11*m.t+which*2),-.21*leanTo*fall.down);
         }
         if(jaw)o.rotateX(.21*fall.kick);
         if(n==='Tail1')o.rotateZ(.41*fall.kick);
         continue;
       }
       if(n.startsWith('Tail') && k==='sweep'){
         o.quaternion.copy(rest);
         if(n==='Tail1')turn(o,0,-.55*swing,0);
       }
       if(n==='Hips' && k==='sweep')o.quaternion.copy(rest);
       if(n==='Tail1' && magma?.waves===4)turn(o,.56*sat(1-Math.abs(t-1.56)/.27),0,0);
       if(n.startsWith('ArmA')){
         if(k==='stomp' && magma.hand && side!==magma.hand)o.rotateX(.35*sat(1-Math.abs(t)/.4));
         if(hurt)o.rotateX(-.23*pulse);
       }
       if(!neck && !jaw && !head)continue;
       if(voice||hurt){
         if(neck && n.endsWith('1'))turn(o,pulse*(hurt?-.37:.16*Math.sin(14*m.t+which*2)),
           which*pulse*(hurt?-.21:.26),0);
         if(jaw && voice)o.rotateX(.2*pulse*Math.sin(21*m.t+which*2));
       }
       if(k==='bite'||k==='lunge'){
         const {aim,snap}=throatPose(magma,t,which);
         o.quaternion.copy(rest);
         if(neck && n.endsWith('1'))turn(o,(which?1.22:1.08)*snap-.56*aim,which*.13*aim,-which*.21*snap);
         if(head)turn(o,-.86*snap,0,0);
         if(jaw)o.rotateX(.68*aim+(magma.order?.51:.15)*snap);
       }
       if(k==='fan'){
         if(which){
           o.quaternion.copy(rest);
           if(neck && n.endsWith('1'))turn(o,.48*spread,which*1.56*spread,0);
           if(head)turn(o,0,which*.39*spread,0);
           if(jaw)o.rotateX(.67*spread);
         }else if(magma.jets.length===2){
           o.quaternion.copy(rest);
           if(neck && n.endsWith('1'))turn(o,1.22*spread,0,0);
         }
       }
     }
   }
   if(tusk)posed=true;
   if(tusk && (snow || fall || m.state==='roar' || m.state==='flinch')){
     posed=adjusted=true;
     const sat=x=>Math.min(1,Math.max(0,x));
     const k=snow && m.ak,t=snow?m.t-snow.wind:0;
     const load=snow?Math.sin(Math.PI*sat(m.t/snow.wind)):0;
     const at=snow?.count?t-snow.delay*Math.round(2*sat(t/(snow.delay||1)))/2:t;
     const plant=sat(1+at/.16)*sat(1-at/.34);
     const arc=k==='sweep'?snow.side*(sat(1+t/.22)*sat(1-t/.83)-.86*load):0;
     const voice=m.state==='roar',hurt=m.state==='flinch';
     const pulse=Math.sin(Math.PI*sat(m.t/dur))**2;
     for(const {o,base,rest,side} of joints){
       base.copy(o.quaternion);
       const n=o.name;
       if(fall){
         // One knee gives first. The other foot digs in against the
         // ice, then the trunk uncurls before the chest comes back up.
         const lead=m.broke?.arms?-side:side;
         if(n.startsWith('ArmA'))o.rotateX(.38*fall.load+.17*lead*fall.kick-.41*fall.brace);
         if(n.startsWith('ArmB'))o.rotateX(-.57*fall.load-.16*lead*fall.kick+.36*fall.brace);
         if(n.startsWith('LegA'))o.rotateZ(side*.21*fall.down+.17*fall.kick);
         if(n.startsWith('LegB'))o.rotateX(.29*fall.brace-.17*fall.load);
         if(n==='Hips')o.rotateY((m.broke?.arms?-1:1)*1.81*fall.roll);
         if(n==='Chest')o.rotateX(.22*fall.load-.16*fall.brace);
         if(n.startsWith('Trunk')){
           o.quaternion.slerp(rest,fall.down);
           o.rotateX((n==='Trunk1'?1.14:.09)*fall.down+.18*fall.kick-.25*fall.brace);
         }
         if(n==='Head')o.rotateZ(.23*fall.kick+.18*fall.brace);
         continue;
       }
       if(k==='sweep'){
         if(n==='Head'||n==='Neck'||n==='Hips'||n.startsWith('Trunk')||n==='Tail1'){
           o.quaternion.copy(rest);
           o.rotateZ(arc*(n==='Head'?.68:n==='Neck'?.39:n==='Hips'?.11:n==='Tail1'?.52:.12));
         }
       }
       if(n.startsWith('ArmA')){
         if(snow?.count||k==='stomp')o.rotateZ(-side*.22*plant);
         if(hurt)o.rotateX(-.25*pulse);
       }
       if(n.startsWith('LegA') && snow)o.rotateX(.14*load-.09*plant);
       if(n.startsWith('Trunk')){
         const i=+n.slice(-1);
         if(voice)o.rotateZ(.14*pulse*Math.sin(14*m.t-i*.57));
         if(hurt)o.rotateX(-.31*pulse);
         if(snow?.lane)o.rotateX((i===1?.62:-.34)*sat(1+t/.2)*sat(1-(t-.59)/.25));
         if(snow?.count)o.rotateX(.18*plant);
       }
       if(n==='Head'){
         if(voice)o.rotateX(-.13*pulse*Math.sin(19*m.t));
         if(hurt)o.rotateZ(.29*pulse);
         if(k==='bite')o.rotateX(.11*load-.14*plant);
       }
       if(n==='Tail1' && snow?.lee)
         o.rotateZ(.47*Math.sin(12*t)*sat(m.t/snow.wind)*sat(1-(t-snow.delay)/.49));
     }
   }
   if(pango && (circuit || fall || m.state==='flinch' || m.state==='roar')){
     posed=adjusted=true;
     const ramp=x=>Math.max(0,Math.min(1,x));
     const k=circuit && m.ak,t=circuit?m.t-circuit.wind:0;
     const load=circuit?Math.sin(Math.PI*ramp(m.t/circuit.wind)):0;
     const contact=ramp(1+t/.21)*ramp(1-t/.49);
     const pulse=Math.sin(Math.PI*ramp(m.t/dur))**2;
     const cry=m.state==='roar',hurt=m.state==='flinch';
     const curl=k==='roll'?ramp(m.t/.72)*ramp(1-(t-circuit.delay)/.86):0;
     let spin=0;
     if(circuit?.legs)for(const l of circuit.legs){
       // Whole revolutions per run keep the claws underneath during
       // the brake. Never keep spinning while the return lane is lit.
       const turns=Math.max(1,Math.round((l.end-l.start)*1.94));
       spin+=turns*2*Math.PI*ramp((t-l.start)/Math.max(.001,l.end-l.start));
     }
     const sweep=k==='sweep'?circuit.side*(contact-.65*load-
       (circuit.returnMark?ramp((t-.22)/.68)*ramp(1-(t-.9)/.62):0)):0;
     for(const {o,base,rest,side} of joints){
       base.copy(o.quaternion);
       const n=o.name;
       if(fall){
         if(n.startsWith('LegA'))o.rotateX(.45*fall.load+.19*side*fall.kick-.27*fall.brace);
         if(n.startsWith('LegB'))o.rotateX(-.38*fall.load+.2*fall.brace);
         if(n.startsWith('ArmA'))o.rotateZ(side*(.21*fall.kick-.43*fall.brace));
         if(n.startsWith('Hand'))o.rotateX(.46*fall.brace);
         if(n==='Tail1')o.rotateZ(.22*fall.kick-.31*fall.brace);
         if(n==='Head')o.rotateX(-.15*fall.kick+.28*fall.brace);
         continue;
       }
       if(k==='roll' && n==='Hips'){
         o.quaternion.copy(rest);o.rotateX(.35*curl-spin);
       }
       if(k==='sweep'){
         if(n.startsWith('Tail')){
           o.quaternion.copy(rest);
           o.rotateZ(-sweep*(n==='Tail1'?.45:.19));
           o.rotateX(.075*Math.abs(sweep));
         }
         if(n==='Hips'){o.quaternion.copy(rest);o.rotateZ(.085*sweep)}
         if(n==='Head')o.rotateZ(.23*sweep);
       }
       if(n.startsWith('LegA') && k!=='roll')o.rotateX(.15*load-.11*contact);
       if(n.startsWith('ArmA')){
         if(k==='bite'||k==='stomp')o.rotateZ(-side*(k==='bite'?.26:.41)*contact);
         if(hurt)o.rotateX(-.27*pulse);
       }
       if(n==='Head'){
         if(cry)o.rotateX(.16*pulse*Math.sin(m.t*27));
         if(hurt)o.rotateZ(-.34*pulse);
         if(k==='chain')o.rotateX(-.18*contact);
       }
       if(n==='Tail3'){
         if(cry||hurt)o.rotateZ((cry?.19*Math.sin(m.t*18):-.27)*pulse);
         if(k==='bolts')o.rotateX(.22*Math.sin(t*16)*ramp(1+t/.18)*ramp(1-(t-circuit.delay)/.42));
       }
     }
   }
   if(toad && (mire || fall || m.state==='roar' || m.state==='flinch')){
     adjusted=posed=true;
     const k=mire && m.ak,cry=m.state==='roar',hurt=m.state==='flinch';
     const ramp=x=>Math.max(0,Math.min(1,x));
     const t=mire?m.t-mire.wind:0;
     const pre=mire?Math.sin(Math.PI*ramp(m.t/mire.wind)):0;
     const snap=ramp(1+t/.22)*ramp(1-t/.52);
     const tuck=mire?.guard?ramp((t-.61)/.45)*ramp((1.52-t)/.22):0;
     const puff=k==='bubbles'?Math.max(...[0,.43,.86].slice(0,mire.waves).map(v=>ramp(1-Math.abs(t-v)/.16))):0;
     const pulse=cry||hurt?Math.sin(Math.PI*ramp(m.t/dur))**2:0;
     for(const {o,rest,base,side} of joints){
       base.copy(o.quaternion);
       const n=o.name;
       if(fall){
         // Break the knee, fall onto the glands, then press both hands
         // into the mud. Fade the baked paddling before the push.
         if(n.startsWith('LegA'))o.rotateX(.31*fall.load+side*.24*fall.kick-.32*fall.brace);
         if(n.startsWith('LegB'))o.rotateX(-.38*fall.load+.24*fall.kick);
         if(n.startsWith('ArmA'))o.rotateZ(side*(.19*fall.kick-.35*fall.brace));
         if(n.startsWith('Hand'))o.rotateX(-.48*fall.brace);
         if(n==='Head')o.rotateX(-.19*fall.kick+.24*fall.brace);
         if(n==='Jaw')o.rotateX(.16*fall.kick);
         continue;
       }
       if(k==='sweep' && (n.startsWith('Leg')||n.startsWith('Foot')||n==='Hips')){
         // Keep the opposite foot under the hip, unwind just the loaded leg.
         o.quaternion.copy(rest);
         if(n==='Hips')o.rotateZ(-mire.side*.11*pre);
         if(side===mire.side){
           if(n.startsWith('LegA')){o.rotateZ(side*(1.44*snap-.31*pre));o.rotateX(.27*pre)}
           if(n.startsWith('LegB')){o.rotateZ(-side*1.24*snap);o.rotateX(-.56*snap)}
           if(n.startsWith('Foot'))o.rotateX(.34*snap);
         }else if(n.startsWith('LegA'))o.rotateX(.15*pre);
       }
       if(n.startsWith('ArmA')){
         o.rotateX(.56*tuck+(hurt?-.26:.12)*pulse+(k==='stomp'?.18*pre:0));
         if(k==='stomp'||mire?.guard)o.rotateZ(side*.4*(k==='stomp'?snap:tuck));
       }
       if(n.startsWith('ArmB'))o.rotateX(-.22*tuck+.1*puff);
       if(n==='Sac')o.rotateX(.16*pre-.29*puff+.17*pulse*Math.sin(18*m.t));
       if(n==='Jaw')o.rotateX(.19*puff+.18*pulse*(hurt?-1:Math.sin(21*m.t))+(k==='bite'?-.14*snap:0));
       if(n==='Head')o.rotateZ(side*(hurt?-.22:.06)*pulse+(k==='sweep'?mire.side*.26*pre:0));
     }
   }
   if(lantern && (light || fall || m.state==='roar' || m.state==='flinch')){
     adjusted=posed=true;
     const cry=m.state==='roar',hurt=m.state==='flinch',k=light && m.ak;
     const ramp=x=>Math.max(0,Math.min(1,x));
     const pulse=cry||hurt?Math.sin(Math.PI*ramp(m.t/dur))**2:0;
     const t=light?m.t-light.wind:0;
     const load=light?Math.sin(Math.PI*ramp(m.t/light.wind)):0;
     const snap=light?ramp(1+t/.21)*ramp(1-t/.43):0;
     const echo=light?.ring||light?.eye?ramp(1-Math.abs(t-light.delay)/.32):0;
     for(const {o,base,rest,side} of joints){
       base.copy(o.quaternion);
       const n=o.name,fin=n.startsWith('Fin'),tend=n.startsWith('Tend');
       if(fall){
         // Only the upper fin beats after landing. The lower one
         // takes the weight while the barbels lever the body upright.
         if(fin && side<0)o.rotateX(.36*fall.load-.64*fall.kick+.52*fall.brace);
         if(fin && side>0)o.rotateZ(.21*fall.load-.24*fall.brace);
         if(tend)o.rotateX(-.46*fall.load+.29*fall.kick+.58*fall.brace);
         if(n==='Jaw')o.rotateX(.23*fall.kick);
         if(n==='Lure2')o.rotateZ(.24*fall.kick-.28*fall.brace);
         if(n==='Tail2')o.rotateZ(-.39*fall.kick+.25*fall.brace);
         continue;
       }
       if(k==='charge' && n==='Hips')o.quaternion.slerp(rest,ramp((t-light.delay)/light.rest));
       if(n==='Lure1')o.rotateX(-.16*load+.19*echo+.11*pulse);
       if(n==='Lure3')o.rotateZ((hurt?-.37:.19)*pulse+.13*load*Math.sin(m.t*7));
       if(n==='Jaw')o.rotateX(.17*load+.25*echo+(hurt?-.16:.16)*pulse);
       if(fin)o.rotateX((m.broke?.arms?.35:1)*(.18*load-.22*snap+.32*echo+
         (hurt?-.22:.24*Math.sin(13*m.t))*pulse+side*(light?.dir||0)*.16*load));
       if(tend)o.rotateX(.25*load-.24*snap+.26*pulse);
       if(n.startsWith('Tail') && k==='sweep'){
         o.quaternion.copy(rest);
         o.rotateZ((n==='Tail1'?.30:.14)*light.hook*snap-.25*Math.sign(light.hook||1)*load);
       }
       if(n.startsWith('Tail') && k==='beam' && light.rear)o.quaternion.slerp(rest,ramp(m.t/light.wind)*ramp(1-(t-light.delay)/light.rest));
     }
   }
   if(crab && (keep || fall || m.pry>0 || m.state==='roar' || m.state==='flinch')){
     adjusted=posed=true;
     const cry=m.state==='roar',hurt=m.state==='flinch',k=keep && m.ak;
     const clamp=x=>Math.min(1,Math.max(0,x));
     const pulse=cry||hurt?Math.sin(Math.PI*clamp(m.t/dur))**2:0;
     const t=keep?m.t-keep.wind:0;
     const draw=keep?Math.sin(Math.PI*clamp(m.t/keep.wind)):0;
     const snap=keep?clamp(1+t/.18)*clamp(1-t/.44):0;
     const fire=k==='mortar'?clamp(1-Math.abs(m.t-keep.launch)/.26):0;
     const gate=keep?.gate?clamp(1+(t-keep.delay)/.27)*clamp(1-(t-keep.delay-.22)/.85):0;
     const run=k==='scuttle'?clamp(1+t/.36)*clamp(1-(t-keep.delay)/.36):0;
     for(const {o,base,rest,side} of joints){
       base.copy(o.quaternion);
       const n=o.name,arm=n.startsWith('Arm'),finger=n.startsWith('Pinch');
       if(fall){
         // The keep lists onto the large left pincer. Loaded knees
         // fold first; the free tripod scrabbles until the brace.
         if(n==='Fort')o.rotateZ(.23*fall.kick-.14*fall.brace);
         if(n.startsWith('Leg') && n[4]==='A'){
           const pair=Number(n[3]);
           o.rotateX(side*(.47*fall.load-.42*fall.brace)+.45*fall.kick*Math.cos(pair*2.1));
         }
         if(n==='ArmAL')o.rotateZ(.47*fall.load-.41*fall.brace);
         if(n==='ArmBR')o.rotateX(.57*fall.kick+.26*fall.brace);
         if(finger)o.rotateX(.33*fall.kick);
         continue;
       }
       if(n==='Fort'){
         o.rotateX(-.21*fire+.12*snap);
         o.rotateZ(.11*pulse*Math.sin(14*m.t)-.13*(keep?.side||0)*run);
       }
       if(n.startsWith('Eye'))o.rotateZ(side*(.23*draw+(hurt?-.36:.18)*pulse));
       if(k && k!=='mortar' && (arm||finger||n.startsWith('Claw'))){
         // The baked outward keys cross the fingers in this rig. Pose
         // the shoulder in chest space so the striking hand actually
         // covers its own strip, then cross only on the gate beat.
         const fold=k==='shell'?clamp(m.t/.4)*clamp(-t/.2):0;
         const wide=k==='shell'||k==='sweep' && side===keep.side;
         const spread=wide?clamp(1+t/.2)*clamp(1-(t-.38)/.58)*(1-gate):0;
         const jab=k==='bite' && side===1?clamp(1+t/.14)*clamp(1-(t-.25)/.51):0;
         const lift=k==='stomp'?clamp(m.t/(keep.wind-.15))*clamp(-t/.16):0;
         const plant=k==='stomp'?clamp(1+t/.16)*clamp(1-(t-.42)/.5):0;
         o.quaternion.copy(rest);
         if(n.startsWith('ArmA')){
           const yaw=side*(1.52*spread-.66*fold-.53*gate-.19*plant+1.23*run-1.09*jab);
           const raise=.14+.88*lift-.205*plant+.21*fold+.15*draw-.12*jab;
           o.quaternion.premultiply(lean.setFromEuler(axis.set(raise,0,yaw,'ZXY')));
         }
         if(n.startsWith('Claw'))o.rotateX(.16*fold+.15*gate-.11*plant);
         if(finger)o.rotateX(-.32*draw+.19*snap+.15*gate);
       }else{
         if(n.startsWith('ArmA'))o.rotateZ(side*(.16*draw+.13*pulse));
         if(finger)o.rotateX(.21*pulse*Math.sin(22*m.t));
       }
       // Only half-fold the tarsi: full curl drives the plated belly below the sand.
       if(k==='shell' && n.startsWith('Leg'))o.quaternion.slerp(rest,.53*clamp(m.t/.4)*clamp(-t/.2));
       if(n.startsWith('ArmA') && !fall && m.pry>0){
         const pry=clawSpread(m);
         o.quaternion.slerp(pryPose.setFromEuler(axis.set(.27,0,side*1.36,'ZXY')).multiply(rest),pry);
       }
       if(n.startsWith('Leg') && n[4]==='B')o.rotateX(side*.13*run);
     }
   }
   if(wyrm && (dune || fall || m.state==='roar' || m.state==='flinch')){
     adjusted=posed=true;
     const cry=m.state==='roar',hurt=m.state==='flinch';
     const pulse=cry||hurt?Math.sin(Math.PI*Math.min(1,m.t/dur))**2:0;
     const t=dune?m.t-dune.wind:0,quake=dune && m.ak==='quake';
     const clamp=x=>Math.min(1,Math.max(0,x));
     const lash=dune?clamp(1+t/.23)*clamp(1-t/.57):0;
     const load=dune?Math.sin(Math.PI*clamp(m.t/dune.wind)):0;
     const earth=quake?clamp(1+t/.13)*clamp(1-(t-dune.delay-.47)/.23):0;
     const echo=dune?.ring?clamp(1+(t-dune.delay)/.39)*clamp(1-(t-dune.delay)/.57):0;
     // Roll about the long axis, not the clip's twisting hip: a rotating
     // drill tip must not lever the entire spine off the ground.
     if(fall)model.quaternion.premultiply(lean.setFromEuler(axis.set(0,0,fall.roll*2.1)));
     for(const {o,base,rest,side} of joints){
       base.copy(o.quaternion);
       const n=o.name,tail=n.startsWith('Tail'),jaw=n.startsWith('Mand');
       if(fall){
         if(n==='Hips')o.quaternion.copy(rest);
         if(n.startsWith('Arm')){
           o.rotateX(.47*fall.load-.54*fall.brace+side*.33*fall.kick);
           if(n==='ArmR')o.rotateZ(1.06*fall.down+.49*fall.brace);
         }
         if(n==='ForeR')o.rotateZ(.48*fall.down);
         if(n.startsWith('Fore'))o.rotateZ(side*(.42*fall.load-.38*fall.brace));
         if(n==='Neck1')o.quaternion.slerp(rest,.52*fall.down);
         if(n==='Neck1')o.rotateX(.21*fall.load-.24*fall.brace);
         if(jaw)o.rotateX(.19*fall.kick);
         if(tail){
           o.quaternion.slerp(rest,.99);
           o.rotateZ(.036*fall.kick*Math.sin(m.t*13-Number(n[4])*.74));
         }
         continue;
       }
       if(n==='Hips' && quake)o.quaternion.copy(rest);
       if(earth && n==='Spine2')o.rotateX(earth*.168);
       if(tail){
         const i=Number(n[4]);
         if(quake)o.quaternion.slerp(rest,.98);
         if(dune && m.ak==='sweep')o.quaternion.slerp(rest,lash);
         if(i===6)o.rotateY(1.22*(lash+echo)+.19*pulse);
         if(i===4)o.rotateZ(.21*pulse*Math.sin(m.t*15));
       }else if(jaw){
         const open=.16*load+.11*echo+.15*pulse*Math.sin(m.t*23);
         if(n==='MandB')o.rotateX(open);
         else o.rotateZ(side*open);
       }else if(n.startsWith('Fore')){
         o.rotateZ(side*(.26*load+.19*pulse+.22*echo));
       }else if(n==='Neck2'){
         o.rotateZ((cry?.09:-.21)*pulse+.12*echo);
       }
     }
   }
   if(scorp && (snip || fall || m.state==='roar' || m.state==='flinch')){
     adjusted=posed=true;
     const hurt=m.state==='flinch',cry=m.state==='roar';
     const pulse=cry||hurt?Math.sin(Math.PI*Math.min(1,m.t/dur))**2:0;
     const t=snip?m.t-snip.wind:0;
     const slam=snip && m.ak==='stomp',follow=slam && snip.delay>0;
     const clamp=x=>Math.min(1,Math.max(0,x));
     const jab=follow?t-snip.delay:t;
     const press=snip?clamp(1+t/.68)*clamp(1-(t-snip.delay)/.87):0;
     const lash=snip?clamp(1+jab/.18)*clamp(1-jab/.59):0;
     if(fall)model.quaternion.premultiply(lean.setFromEuler(axis.set(fall.pitch,0,.06*fall.roll)));
     for(const {o,base,side,rest} of joints){
       const n=o.name;
       base.copy(o.quaternion);
       if(fall){
         if(n.startsWith('Leg') && n[4]==='A'){
           const pair=Number(n[3]);
           o.rotateX(-.38*fall.load+.22*fall.brace+fall.kick*(pair%2?.34:-.34));
         }
         if(n==='ArmAL')o.rotateX(.29*fall.load-.36*fall.brace);
         if(n==='ArmBR')o.rotateZ(.28*fall.kick+.41*fall.brace);
         if(n==='Tail2')o.rotateZ(.23*fall.kick-.19*fall.brace);
         continue;
       }
       if(slam && t>snip.delay){
         const u=clamp((t-snip.delay)/snip.rest);
         o.quaternion.slerp(rest,u*u*(3-2*u));
       }
       // Aim the drill behind the abdomen, not back through the thorax.
       if(snip && m.ak==='whirl' && drillTracks.has(n)){
         const dig=clamp(1+t/.33)*clamp((snip.rest-t)/.83);
         o.quaternion.slerp(drillTracks.get(n),dig);
         if(n==='Tail1')o.rotateX(-.986*dig);
       }
       if(follow && t>0 && barbTracks.has(n)){
         const u=jab<0?.48*t/snip.delay:.48+.52*jab/snip.rest;
         lean.fromArray(barbTracks.get(n).evaluate(actions.sting.getClip().duration*u));
         o.quaternion.slerp(lean,clamp(t/.31));
       }
       if(n.startsWith('ArmA')){
         o.rotateZ(side*((slam?.37:0)*press+(cry?.21:-.18)*pulse));
         o.rotateX(.15*pulse-(slam?.23*press:0));
       }
       if(n.startsWith('Pinch'))o.rotateX(pulse*.3*Math.sin(m.t*34)+.21*press);
       if(n==='Head')o.rotateX((hurt?.26:-.19)*pulse);
       if(n==='Tail1'){
         if(snip && m.ak==='sweep')o.rotateX(-.64*press);
         if(follow || snip && m.ak==='sting')o.rotateX(.23*lash);
         o.rotateZ(.17*pulse*Math.sin(m.t*14));
       }
       if(n==='Tail4')o.rotateX(pulse*.26);
     }
   }
   if(gale && (wind || fall || m.state==='roar' || m.state==='flinch' || (m.broke?.arms && m.state!=='dead'))){
     adjusted=posed=true;
     const cry=m.state==='roar',hurt=m.state==='flinch';
     const pulse=cry||hurt?Math.sin(Math.PI*Math.min(1,m.t/dur))**2:0;
     const t=wind?m.t-wind.wind:0;
     const load=wind?Math.max(0,Math.min(1,1+t/.32,1-t/.39)):0;
     const bank=wind && m.ak==='gust';
     // The clip already rolls 75 degrees onto the left shoulder.
     // Fold the hocks first, then brace on the pinned wrist to rise.
     if(fall)model.quaternion.premultiply(lean.setFromEuler(axis.set(fall.pitch,0,.08*fall.roll)));
     for(const {o,base,side} of joints){
       const n=o.name;
       base.copy(o.quaternion);
       if(fall){
         if(n.startsWith('Shin'))o.rotateX(.58*fall.load+side*.39*fall.kick-.32*fall.brace);
         if(n.startsWith('Thigh'))o.rotateX(-.26*fall.load+.24*fall.brace);
         if(n==='ForearmL')o.rotateX(.27*fall.brace-.16*fall.load);
         if(n==='HandR')o.rotateZ(.32*fall.kick);
         if(n==='Neck1')o.rotateX(-.13*fall.load+.2*fall.kick-.32*fall.brace);
         if(n==='Tail2')o.rotateY(.32*fall.kick);
         continue;
       }
       if(wind && m.ak==='feathers' && t>=wind.delay && quills.has(n)){
         const u=Math.min(1,(t-wind.delay)/wind.rest);
         const rest=lean.fromArray(quills.get(n).evaluate(0));
         o.quaternion.copy(justFired.get(n)).slerp(rest,u*u*(3-2*u));
       }
       if(bank && quills.has(n)){
         const first=side===wind.side,at=first?0:wind.delay;
         const start=first?-wind.wind:.04,span=first && wind.delay?.83:wind.rest;
         const u=!first && !at?0:t<at?.46*(t-start)/(at-start):.46+.54*(t-at)/span;
         o.quaternion.fromArray(quills.get(n).evaluate(cd*Math.max(0,Math.min(1,u))));
       }
       if(n==='UpperArmL' && m.broke?.arms){
         // A broken wing hangs down regardless of the shoulder orientation.
         const down=lift.set(0,-1,0).applyQuaternion(o.parent.getWorldQuaternion(inv).invert());
         pivot.set(0,1,0).applyQuaternion(o.quaternion).cross(down);
         if(pivot.lengthSq()>.001)o.quaternion.premultiply(lean.setFromAxisAngle(pivot.normalize(),.24));
       }
       if(wind){
         if(n==='Neck1' && m.ak==='bite')o.rotateX(-.36*load);
         if(n==='Tail1' && m.ak==='sweep')o.rotateX(.39*load);
         if(n==='Chest' && bank)o.rotateZ(wind.side*.13*(load-(wind.delay?Math.max(0,1-Math.abs(t-wind.delay)/.36):0)));
         if(n.startsWith('Toe') && m.ak==='skydive')o.rotateX(.56*Math.max(0,1-Math.abs(t-wind.delay)/.47));
         if(n==='Jaw' && m.ak==='feathers')o.rotateX(.32*load);
       }else if(cry || hurt){
         if(n==='Neck2')o.rotateZ((cry?.12:.32)*pulse*Math.sin(m.t*(cry?14:7)));
         if(n==='Jaw')o.rotateX(.19*pulse*Math.sin(32*m.t));
         if(n.startsWith('Hand'))o.rotateZ(side*(cry?.17:.39)*pulse*Math.sin(19*m.t));
         if(n.startsWith('Tarsus'))o.rotateX(-.19*pulse);
       }
     }
   }
   if(pumpkin && (seeds || fall || m.state==='roar' || m.state==='flinch')){
     adjusted=posed=true;
     for(const j of joints)j.base.copy(j.o.quaternion);
     const [{o:left},{o:right},{o:spine},{o:head},{o:free},{o:grip}]=joints;
     if(fall){
       // The big head pitches ahead of the knees; the hammer hand drags
       // behind. Mixamo already supplies the fall and the push to stand.
       left.rotateX(-.52*fall.load+.31*fall.kick);
       right.rotateX(-.42*fall.load-.24*fall.kick-.33*fall.brace);
       spine.rotateX(.21*fall.load+.19*fall.brace);
       head.rotateZ(.24*fall.kick-.13*fall.brace);
       free.rotateX(.36*fall.kick-.46*fall.brace);
       grip.rotateZ(-.27*fall.load+.15*fall.kick);
     }else if(seeds){
       const wind=Math.sin(Math.PI*Math.min(1,m.t/seeds.wind))**2;
       const pull=m.ak==='breath',jab=m.ak==='stomp';
       const tick=Math.min(seeds.delay,Math.max(0,m.t-seeds.wind))/seeds.beat;
       const pulse=Math.sin(Math.PI*tick)**2;
       left.rotateX(-.29*wind);
       right.rotateX(-.18*wind);
       spine.rotateX((jab?.19:-.2)*wind);
       head.rotateX((pull?.27:-.15)*wind+(pull?-.29:.15)*pulse);
       free.rotateZ(.24*wind+(pull?.37:0)*pulse);
       if(!pull){
         // Tilt BOTH hands together over the planted hips. Without this the
         // Mixamo spin passes above a human even at the low point of its arc.
         const yaw=root.rotation.y+seeds.turn;
         const delta=m.t-seeds.wind;
         const weight=Math.max(0,1-Math.max(-delta/.42,(delta-seeds.delay)/.5));
         const dip=(jab?.42:m.ak==='sweep'?.23:.032)*weight*weight*(3-2*weight);
         spine.parent.getWorldQuaternion(inv);
         pivot.set(Math.cos(yaw),0,-Math.sin(yaw)).applyQuaternion(inv.invert());
         spine.quaternion.premultiply(lean.setFromAxisAngle(pivot,dip));
       }
     }else{
       const cry=m.state==='roar', u=Math.sin(Math.PI*Math.min(1,m.t/(m.dur||1)));
       head.rotateX((cry?-.38:.29)*u);
       spine.rotateY((cry?.1*Math.sin(m.t*15):.28)*u);
       left.rotateX((cry?-.22:-.36)*u);
       grip.rotateZ((cry?.25:-.19)*u);
     }
   }
   if(mutant && (freeze || shell || fall || m.state==='roar' || m.state==='flinch')){
     adjusted=posed=true;
     for(const j of joints)j.base.copy(j.o.quaternion);
     const [left,right,spine,head,free,grip]=joints.map(j=>j.o);
     if(fall){
       // The axe side crumples first. Brace on the other forearm on the rise.
       right.rotateX(-.63*fall.load+.19*fall.kick);
       left.rotateX(-.27*fall.load-.28*fall.brace);
       spine.rotateZ(.17*fall.load-.15*fall.brace);
       free.rotateX(.55*fall.kick-.42*fall.brace);
       grip.rotateZ(-.28*fall.kick);
       head.rotateX(.21*fall.kick+.18*fall.brace);
     }else if(freeze){
       const u=Math.min(1,m.t/freeze.wind), wind=Math.sin(Math.PI*u)**2;
       const lock=m.ak==='iceHalo';
       const crack=freeze.delay?Math.sin(Math.PI*Math.max(0,Math.min(1,(m.t-freeze.wind)/freeze.delay)))**2:0;
       right.rotateX(-.25*wind);
       spine.rotateZ((lock?.11:-.18)*wind);
       free.rotateZ(.35*wind-.51*crack);
       grip.rotateX(-.24*crack);
       head.rotateY(.19*Math.sign(freeze.turn)*wind);
     }else if(shell){
       const wind=m.atk.w*(m.enr?.85:1)*pace;
       const brace=Math.sin(Math.PI*Math.min(1,m.t/wind))**2;
       const spread=Math.sin(Math.PI*Math.max(0,Math.min(1,(m.t-wind+.18)/.81)))**2;
       left.rotateX(-.36*brace);right.rotateX(-.29*brace);
       spine.rotateX(.34*brace-.18*spread);
       free.rotateZ(.58*brace-.56*spread);grip.rotateZ(-.35*brace+.27*spread);
       head.rotateX(-.33*spread);
     }else{
       const cry=m.state==='roar', u=Math.sin(Math.PI*Math.min(1,m.t/(m.dur||1)));
       head.rotateX((cry?-.31:.27)*u);
       spine.rotateZ((cry?.065*Math.sin(m.t*23):-.23)*u);
       grip.rotateX((cry?.36:-.25)*u);
     }
   }
   if(maw && (chop || feeding || fall || m.state==='roar' || m.state==='flinch')){
     adjusted=posed=true;
     for(const j of joints)j.base.copy(j.o.quaternion);
     const [{o:left},{o:right},{o:spine},{o:head},{o:free},{o:grip}]=joints;
     if(fall){
       // Mixamo hips already fall and get up. Buckle asymmetrically,
       // thrash the free arm, then lean on it rather than rolling again.
       left.rotateX(-.48*fall.load+.23*fall.kick);
       right.rotateX(-.33*fall.load-.29*fall.brace);
       free.rotateZ(.44*fall.kick-.35*fall.brace);
       grip.rotateZ(.17*fall.load-.22*fall.kick);
       spine.rotateX(.13*fall.load+.17*fall.brace);
       head.rotateY(.24*fall.kick);
     }else if(feeding){
       const chew=m.fg?.at?Math.sin(m.fg.eat*11):0;
       const bow=Math.min(1,m.t*3);
       spine.rotateX((m.fg?.at?.59:.13)*bow);
       head.rotateX(bow*(.16*chew+(m.fg?.at?.2:-.31)));
       free.rotateZ(.16*chew);
     }else if(chop){
       const u=Math.min(1,m.t/chop.wind), load=Math.sin(Math.PI*u)**2;
       right.rotateX(-.19*load);
       spine.rotateX(-.12*load);
       free.rotateZ(.23*load);
       head.rotateY(.23*Math.sin(chop.turn)*load);
     }else{
       const roar=m.state==='roar', q=Math.sin(Math.PI*Math.min(1,m.t/(m.dur||1)));
       head.rotateX((roar?-.27:.24)*q);
       spine.rotateY((roar?.08:-.21)*q);
       free.rotateZ((roar?.29:-.18)*q);
     }
   }
   if(mantis && (fall || m.state==='roar' || m.state==='flinch')){
     adjusted=posed=true;
     for(const j of joints)j.base.copy(j.o.quaternion);
     const [left,right,bladeL,bladeR,jaw,neck,near,far]=joints;
     if(fall){
       left.o.rotateX(-.42*fall.load+.24*fall.kick);
       right.o.rotateX(-.57*fall.load-.32*fall.brace);
       bladeL.o.rotateX(.48*fall.kick);
       bladeR.o.rotateX(-.46*fall.brace);
       neck.o.rotateX(.18*fall.load-.24*fall.brace);
       near.o.rotateZ(.26*fall.kick);
       far.o.rotateZ(-.32*fall.kick+.24*fall.brace);
     }else{
       const cry=m.state==='roar', u=Math.min(1,m.t/(m.dur||1));
       const ring=Math.sin(Math.PI*u)**2*Math.sin(m.t*(cry?32:20));
       jaw.o.rotateX((cry?.23:.09)*ring);
       neck.o.rotateZ((cry?.04:.19)*ring);
       bladeL.o.rotateX(.16*ring);
       bladeR.o.rotateX(-.16*ring);
     }
   }
   if(stag && (fall || grove || m.state==='roar' || m.state==='flinch')){
     adjusted=posed=true;
     const cry=m.state==='roar',u=Math.min(1,m.t/(dur||1));
     const t=grove?m.t-grove.wind:0, jab=m.ak==='bite',hook=m.ak==='sweep';
     const wave=grove?Math.sin(Math.PI*Math.min(1,m.t/grove.wind)):0;
     const load=grove?Math.max(0,Math.min(1,1+t/.34,1-t/.28)):0;
     const pulse=Math.sin(Math.PI*u)**2;
     if(fall)model.quaternion.premultiply(lean.setFromEuler(axis.set(fall.pitch,0,(m.broke?.arms?1:-1)*1.66*fall.roll)));
     for(const {o,base,side} of joints){
       base.copy(o.quaternion);
       const n=o.name;
       if(fall){
         // Buckle at the carpus first. The rack lags the chest, the
         // far hock kicks out and the two forelegs take weight in turn.
         const l=m.broke?.arms?-side:side;
         if(n.startsWith('ArmB'))o.rotateX(.49*fall.load+.28*l*fall.kick-(.47+.12*l)*fall.brace);
         if(n.startsWith('LegA'))o.rotateX(.18*fall.down+(l>0?.12:-.47)*fall.kick-.29*fall.brace);
         if(n==='Neck')o.rotateX(-.22*fall.load-.13*fall.down-.27*fall.brace);
         if(n==='Head')o.rotateZ(.21*fall.kick+.12*fall.brace);
         if(n==='Tail1')o.rotateY(.48*fall.kick);
       }else if(grove){
         if(n==='Neck' && (jab || hook))o.rotateX((hook?-1.19:-.68)*load);
         if(n==='Head' && hook)o.rotateZ(-grove.side*.29*wave);
         if(n==='Chest')o.rotateZ(grove.side*.095*wave);
         if(n==='Tail1')o.rotateX((grove.banks?.55:.22)*wave);
         if(n.startsWith('ArmB') && m.ak==='roots' && side===1)o.rotateX(.58*wave-.32*load);
         if(n.startsWith('LegB') && m.ak==='stomp')o.rotateX(.24*load);
       }else{
         if(n==='Neck')o.rotateZ((cry?.14:.29)*pulse*Math.sin(m.t*(cry?13:8)));
         if(n==='Head')o.rotateX((cry?.11:-.23)*pulse);
         if(n.startsWith('ArmB'))o.rotateX((cry?.19:.42)*pulse*(1+side*.34));
         if(n==='Tail2')o.rotateY(.45*pulse*Math.sin(16*m.t));
       }
     }
   }
   if(spider && (fall || silk || m.state==='flinch' || m.state==='roar')){
     adjusted=posed=true;
     const u=Math.min(1,m.t/(dur||1)),cry=m.state==='roar',side=m.broke?.arms?-1:1;
     const pulse=Math.sin(Math.PI*u)**2;
     const t=silk?m.t-silk.wind:0;
     const load=silk?Math.max(0,Math.min(1,1+t/.16,1.38-1.38*t/silk.rest)):0;
     const wave=silk?Math.sin(Math.PI*Math.min(1,m.t/silk.wind)):0;
     for(const {o,base,pair,side:l} of joints){
       base.copy(o.quaternion);
       if(fall){
         const odd=pair%2?1:-1;
         if(pair){
           o.rotateX(odd*l*.43*fall.kick-.16*fall.load+(pair<3?.28:-.23)*fall.brace);
           o.rotateZ(l*(.16*fall.down-.19*fall.brace));
         }else if(o.name==='Abdomen2')o.rotateY(.33*fall.kick*side-.23*fall.brace);
         else o.rotateX(.18*fall.load+l*.25*fall.kick);
       }else if(silk){
         if(pair===1 && (m.ak==='bite'||m.ak==='stomp')){
           // Without the shoulder lift the hooks lever the entire spider
           // off the ground during the plunge.
           o.rotateX((m.ak==='bite'?.67:.385)*load);
         }else if(o.name==='Abdomen2')o.rotateX((m.ak==='web'?.14:.07)*wave);
         else if(o.name.startsWith('Palp'))o.rotateZ(.31*l*wave);
       }else if(pair){
         o.rotateZ(l*pulse*(cry?.14:.25)*Math.sin(m.t*17+pair));
       }else o.rotateX(l*pulse*(cry?.23:.32)*Math.sin(m.t*23));
     }
   }
   if(!humanoid && !mole && !goby && !eater && !owl && !cobra && !shark && !mandrill && !caiman && !scarab && !drake && !bat && !walrus && !lotus && !ram && !opal && !jade && !iron && !lynx && !orchid && !hare && !glass && !atlas && !crane && !moth && !golem && !hydra && !tusk && !pango && !toad && !lantern && !crab && !wyrm && !scorp && !gale && !stag && !spider && !mantis && (fall || m.state==='roar')){
     posed=true;
     const cry=fall?0:Math.sin(Math.PI*Math.min(1,m.t/(m.dur||1.75)))**2;
     const side=m.broke?.arms?-1:1;
     if(fall)model.quaternion.premultiply(lean.setFromEuler(axis.set(fall.pitch*tilt,0,side*fall.roll*tilt)));
     for(const {o,part,base,rest,side:l} of reactions){
       base.copy(o.quaternion);rest.copy(o.position);
       const kick=fall?.kick||0, brace=fall?.brace||0;
       if(part===1){o.rotateX(.17*kick-.18*brace-.09*cry);o.rotateY(.12*side*kick+.04*cry*Math.sin(m.t*15));}
       if(part===2)o.rotateX(.075*kick+.05*cry*Math.sin(m.t*26));
       if(part===3 && fall){
         o.rotateX(l*.22*kick-.16*brace+.09*fall.load);
         // Fold the weight-bearing limbs into the body before the shoulder lands.
         // Rig-local axes differ, so convert the support displacement from world up.
         if(fold && !/^Arm/.test(o.name)){
           const tuck=height*((broad?.115:.172)*fall.down+.035*fall.load);
           o.parent.getWorldQuaternion(inv);
           o.position.add(lift.set(0,tuck/k,0).applyQuaternion(inv.invert()));
         }
       }
       if(part===4)o.rotateY(.26*kick-.12*brace);
     }
   }
   onFeet=gale && m.state!=='dead' && !fall;
   w.ground();
   if(onFeet || mantis && (fall || m.state==='atk')){
     tucked=true;
     for(const e of elbows){
       e.base.copy(e.bone.quaternion);
       if(cut && m.ak==='sweep' && e.bone.name==='Tail1'){
         // Drop the club through hunter height on the shown flank.
         const weight=Math.max(0,1-Math.abs(m.t-cut.wind)/(m.t<cut.wind?.28:.52));
         e.bone.getWorldPosition(pivot);
         club.getWorldPosition(low).sub(pivot);
         e.bone.parent.getWorldQuaternion(inv);
         low.cross(up).normalize().applyQuaternion(inv.invert());
         e.bone.quaternion.premultiply(lean.setFromAxisAngle(low,-.49*weight*weight*(3-2*weight)));
         root.updateMatrixWorld(true);
       }
       for(let pass=0;pass<4;pass++){
         low.y=Infinity;
         for(const tip of e.tips)if(gale || tip.visible)for(let j=0;j<tip.geometry.attributes.position.count;j++){
           tip.getVertexPosition(j,v);v.applyMatrix4(tip.matrixWorld);if(v.y<low.y)low.copy(v);
         }
         const floor=root.position.y+.025;
         if(low.y>=floor)break;
         e.bone.getWorldPosition(pivot);low.sub(pivot);const r=low.length();
         if(r<.001)break;
         const angle=Math.asin(Math.max(-1,Math.min(1,(floor-pivot.y)/r)))-Math.asin(Math.max(-1,low.y/r));
         e.bone.parent.getWorldQuaternion(inv);
         low.cross(up).normalize().applyQuaternion(inv.invert());
         e.bone.quaternion.premultiply(lean.setFromAxisAngle(low,angle));
         root.updateMatrixWorld(true);
       }
     }
   }
   w.breaks?.glow(!!m.enr,m.state==='dead');
   if(frostCuffs.length){
     const t=4.81*a.time/cd;
     const spark=want==='icebound'?Math.max(0,1-Math.abs(t-1.96)*1.45):0;
     for(const mat of frostCuffs)mat.emissiveIntensity=m.state==='dead'?.02:(m.enr?.69:.32)+1.87*spark;
   }
   if(embersOfSun.length){
     const t=5.08*a.time/cd;
     const burst=at=>Math.max(0,Math.min(1,1+(t-at)/1.1,1-(t-at)/.36));
     const k=want==='starwheel'?Math.max(burst(1.68),m.broke?.tail?0:burst(3.05)):0;
     for(const mat of embersOfSun)mat.emissiveIntensity=m.state==='dead'?.015:(m.enr?.86:.46)+2.55*k*k;
   }
   if(filaments.length){
     // Read the time-mapped clip, not wall time: frenzy shortens the wind-up only.
     const t=5.4*a.time/cd;
     const crest=at=>Math.max(0,Math.min(1,1+(t-at)/1.1,1-(t-at)/.33));
     const power=want==='jellypulse'?Math.max(crest(1.8),m.broke?.tail?0:crest(3.2)):0;
     for(const mat of filaments){
       mat.emissiveIntensity=m.state==='dead'?.025:(m.enr?.72:.41)+power*power*2.42;
       mat.emissive.setHex(t>2 && power>0?0x965aff:0x02befb);
     }
   }
   for(const o of magnet){
     const t=6*a.time/cd, flux=o.material.name==='Magnetic flux';
     const peak=flux?2.44:3.49;
     const pulse=want==='polarity'?Math.max(0,1-Math.abs(t-peak)/(flux?1.52:.61)):0;
     o.material.emissiveIntensity=m.state==='dead'?.02:(m.enr?.66:.28)+pulse*4;
   }
   for(const o of glider){
     const t=5.6*a.time/cd;
     const fill=want==='skyrail'?Math.max(0,Math.min(1,(t-.34)/1.25,(3.54-t)/.3)):0;
     o.material.emissiveIntensity=m.state==='dead'?.01:(m.enr?.62:.18)+fill*3.82;
   }
   for(const o of basin){
     const t=5.1*a.time/cd;
     const fill=want==='floodjaw'&&!(m.broke?.head&&m.broke?.arms)?Math.max(0,Math.min(1,(t-.31)/1.38,(3.25-t)/.36)):0;
     o.material.emissiveIntensity=m.state==='dead'?.01:(m.enr?.5:.18)+fill*3.71;
   }
   for(const o of frill){
     const t=5.1*a.time/cd;
     const heat=want==='sunshade'&&!(m.broke?.head&&m.broke?.arms)?Math.max(0,Math.min(1,(t-.62)/1.31,(3.49-t)/.47)):0;
     o.material.emissiveIntensity=m.state==='dead'?.01:(m.enr?.56:.21)+heat*3.8;
   }
   for(const o of eel){
     const t=5.5*a.time/cd, inner=o.material.name==='Candle';
     const live=want==='undertow'&&(inner?!m.broke?.tail:!(m.broke?.arms&&m.broke?.head));
     const pulse=inner?Math.min((t-2.13)/.84,(3.56-t)/.4):Math.min((t-.21)/1.33,(2.26-t)/.37);
     const flash=live?Math.max(0,Math.min(1,pulse)):0;
     o.material.emissiveIntensity=m.state==='dead'?.01:(m.enr?.62:.26)+flash*4.1;
   }
   for(const o of yak){
     const t=5.5*a.time/cd;
     const live=want==='cloudgate'&&!(m.broke?.head&&m.broke?.arms);
     const flash=live?Math.max(0,Math.min(1,(t-.23)/1.21,(2.66-t)/.68)):0;
     o.material.emissiveIntensity=m.state==='dead'?.02:(m.enr?.58:.23)+flash*4.2;
   }
   for(const o of darter){
     const t=5*a.time/cd;
     const lit=want==='skimmer'&&!(m.broke?.head&&m.broke?.arms);
     const flash=lit?Math.max(0,Math.min(1,(t-.24)/1.17,((m.broke?.tail?2.49:2.98)-t)/.24)):0;
     o.material.emissiveIntensity=m.state==='dead'?.02:(m.enr?.67:.28)+flash*(4.68+.8*Math.cos((t-1.8)*Math.PI*2/.49));
   }
   for(const o of looper){
     const t=5*a.time/cd;
     const lit=want==='diamond'&&!(m.broke?.head&&m.broke?.arms&&m.broke?.tail);
     const pull=lit?Math.max(0,Math.min(1,(t-.23)/1.64,(2.63-t)/.35)):0;
     o.material.emissiveIntensity=m.state==='dead'?.02:(m.enr?.61:.3)+4.4*pull;
   }
   for(const o of pelican){
     const t=6*a.time/cd,pouch=o.material.name==='Lava';
     const pulse=pouch?(m.broke?.head?0:Math.min((t-.35)/.79,(1.94-t)/.29)):
       (m.broke?.head&&m.broke?.arms&&m.broke?.tail?0:Math.min((t-2.12)/.82,(3.83-t)/.38));
     const glow=want==='kilnwind'?Math.max(0,Math.min(1,pulse)):0;
     o.material.emissiveIntensity=m.state==='dead'?.02:(m.enr?.62:.31)+(pouch?2.65:4.6)*glow;
   }
   for(const o of lacquer){
     const t=6*a.time/cd,tail=o.material.name==='Resin';
     const pulse=tail?(m.broke?.tail?0:Math.min((t-2.18)/.82,(3.8-t)/.38)):
       (m.broke?.head&&m.broke?.arms?0:Math.min((t-.38)/1.04,(2.13-t)/.31));
     const glow=want==='vise'?Math.max(0,Math.min(1,pulse)):0;
     o.material.emissiveIntensity=m.state==='dead'?.03:(m.enr?.69:.33)+(tail?6.4:2.8)*glow;
   }
   for(const o of coral){
     const t=6*a.time/cd,gill=o.material.name==='Brine';
     const pulse=gill?(m.broke?.tail?0:Math.min((t-2.23)/.8,(3.91-t)/.5)):
       (m.broke?.head&&m.broke?.arms?0:Math.min((t-.2)/1.21,(2.07-t)/.31));
     const glow=want==='petalturn'?Math.max(0,Math.min(1,pulse)):0;
     o.material.emissiveIntensity=m.state==='dead'?.04:(m.enr?.78:.37)+3.6*glow;
   }
   for(const mat of sails){
     const t=6*a.time/cd;
     const flare=want==='hourglass'?Math.max(0,Math.min(1,(t-.16)/1.31,(1.91-t)/.28),
       m.broke?.arms?0:Math.min(1,(t-2.23)/.64,(3.35-t)/.26)):0;
     mat.emissiveIntensity=m.state==='dead'?.04:(m.enr?.81:.39)+2.8*flare;
   }
   for(const mat of anther){
     const t=a.time*5.6/cd;
     const pulse=want==='nectar'?Math.max(0,Math.min(1,(t-.48)/.86,(1.89-t)/.28),1-Math.abs(t-2.67)/.54):0;
     mat.emissiveIntensity=m.state==='dead'?.05:(m.enr?.87:.37)+4.5*pulse;
   }
   for(const mat of ink){
     const t=a.time*5.8/cd;
     const pulse=want==='inkwash'?Math.max(0,Math.min(1,(t-.53)/.86,(2.14-t)/.41)):0;
     mat.emissiveIntensity=m.state==='dead'?.05:(m.enr?.9:.4)+4.5*pulse;
   }
   for(const mat of pipes){
     const tail=mat.name==='Chime',t=a.time*5.4/cd;
     const pulse=want==='harrow'&&!(tail&&m.broke?.tail)?Math.max(0,1-Math.abs(t-(tail?2.72:1.46))/.51):0;
     mat.emissiveIntensity=m.state==='dead'?.03:(m.enr?.86:.42)+4.8*pulse;
   }
   for(const mat of blaze){
     const t=a.time*5.4/cd;
     const gills=mat.name==='Gillfire';
     const pulse=want!=='bellows'||(gills&&m.broke?.arms)?0:
       Math.max(0,1-Math.abs(t-(gills?1.61:2.84))/(gills?.52:.41));
     mat.emissiveIntensity=m.state==='dead'?.04:(m.enr?1:.54)+4.6*pulse;
   }
   for(const mat of saplight){
     const pulse=want==='leafroll'?Math.max(0,1-Math.abs(a.time*5.4/cd-1.43)/.64):0;
     mat.emissiveIntensity=m.state==='dead'?.04:(m.enr?1:.54)+4.6*pulse;
   }
   for(const mat of pearls){
     const t=a.time*5.4/cd;
     const pulse=want==='pistol'?Math.max(0,1-Math.abs(t-1.6)/.54):0;
     mat.emissiveIntensity=m.state==='dead'?.04:(m.enr?1:.54)+4.6*pulse;
   }
   for(const mat of brine){
     const t=a.time*5.4/cd;
     const pulse=want==='calving'?Math.max(0,1-Math.abs(t-1.51)/.62):0;
     mat.emissiveIntensity=m.state==='dead'?.04:(m.enr?1:.54)+4.6*pulse;
   }
   for(const mat of echoes){
     const t=a.time*5.4/cd;
     const distance=Math.min(Math.abs(t-1.47),m.broke?.tail?Infinity:Math.abs(t-2.47));
     const pulse=want==='spoor'?Math.max(0,1-distance/.52):0;
     mat.emissiveIntensity=m.state==='dead'?.04:(m.enr?1:.54)+5*pulse;
   }
   for(const mat of chords){
     const t=a.time*5.45/cd;
     const distance=Math.min(Math.abs(t-1.54),Math.abs(t-2.47));
     const pulse=want==='arpeggio'?Math.max(0,1-distance/.51):0;
     mat.emissiveIntensity=m.state==='dead'?.04:(m.enr?.97:.56)+6*pulse;
   }
   for(const [mat,peak] of heat){
     const pulse=want==='caldera'?Math.max(0,1-Math.abs(peak-a.time*5.45/cd)/.58):0;
     mat.emissiveIntensity=m.state==='dead'?.04:(m.enr?.97:.56)+5.8*pulse;
   }
   for(const [mat,peak] of sunLenses){
     const pulse=want==='prism'?Math.max(0,1-Math.abs(peak-a.time*5.45/cd)/.54):0;
     mat.emissiveIntensity=m.state==='dead'?.04:(m.enr?.88:.36)+6.8*pulse;
   }
   for(const [mat,peak] of picks){
     const lit=probeMove && (probeMove.rear?peak===2.49:probeMove.claw?peak===1.37:peak===.53);
     const pulse=lit?Math.max(0,1-Math.abs(m.t-probeMove.wind+(probeMove.cross?.88:.26))/.51):want==='furrow'?Math.max(0,1-Math.abs(peak-a.time*5.45/cd)/.49):0;
     mat.emissiveIntensity=m.state==='dead'?.04:(m.enr?.98:.46)+6.2*pulse;
   }
   for(const [mat,peak] of foam){
     const lit=gobyMove && !gobyMove.rear && (gobyMove.fin?peak===2.57:peak===1.37);
     const pulse=lit?Math.max(0,1-Math.abs(m.t-gobyMove.wind+.23)/.61):want==='spawnfoam'?Math.max(0,1-Math.abs(peak-a.time*5.2/cd)/.57):0;
     mat.emissiveIntensity=m.state==='dead'?.02:.48+4.8*pulse;
   }
   for(const [mat,peak,side] of copal){
     const cue=peak!==2.48||side===m.sap?.side;
     const lit=snout && (snout.rear?peak===2.87:snout.sweep || snout.hook?
       peak===2.48 && side===snout.side:m.ak==='charge'?peak===1.75:peak===2.48);
     const age=snout?m.t-snout.wind:0;
     const pulse=lit?Math.max(0,Math.min(1,1+age/.88,1+(snout.delay-age)/.33)):want==='resin'&&cue&&!(peak>2&&m.broke?.tail)?Math.max(0,1-Math.abs(peak-a.time*5.2/cd)/.61):0;
     mat.emissiveIntensity=m.state==='dead'?.02:.51+4.6*pulse;
   }
   for(const [mat,peak,key,side] of rime){
     const age=bird?m.t-bird.wind:0;
     const lit=bird && (bird.rear?key==='tail':bird.wing?key==='arms' && side===bird.side:
       bird.close || m.ak==='charge'?key==='arms':key==='head');
     const pulse=lit?Math.min(1,Math.max(0,1+age/.82),Math.max(0,1+(bird.delay-age)/.38)):want==='eaves'?Math.max(0,1-Math.abs(peak-a.time*5.2/cd)/.73):0;
     mat.emissiveIntensity=m.state==='dead'?.02:.51+4.6*pulse;
   }
   for(const [mat,peak] of mirrors){
     const age=snake?m.t-snake.wind:0;
     const lit=snake && (snake.rear?3:snake.hood || snake.sweep?2.2:1.4)===peak;
     const pulse=lit?Math.min(1,Math.max(0,1+age/.89),Math.max(0,1+(snake.delay-age)/.48)):want==='sundial'?Math.max(0,1-Math.abs(peak-a.time*5.2/cd)/.55):0;
     mat.emissiveIntensity=m.state==='dead'?.02:.56+5*pulse;
   }
   for(const [mat,base] of embers){
     const t=want==='press'?a.time*4.8/cd:0;
     const age=hammer?m.t-hammer.wind:0;
     const pulse=hammer?Math.max(0,1-Math.abs(age)/.81,hammer.split && !m.broke.head?1-Math.abs(age-1.06)/.76:0):
       Math.max(0,1-Math.abs(1.4-t)/.84,m.broke?.arms?0:1-Math.abs(2.47-t)/.57);
     mat.emissiveIntensity=base*(m.state==='dead'?.02:.61+5*pulse);
   }
   for(const [mat,base] of spores){
     const t=want==='drum'?a.time*4.8/cd:0;
     const age=hand?m.t-hand.wind:0;
     const pulse=hand && m.ak==='stomp'?Math.max(0,1-Math.abs(age)/.88,hand.echo?1-Math.abs(age-.96)/.7:0):
       Math.max(0,1-Math.abs(1.4-t)/.82,m.broke?.arms?0:1-Math.abs(2.36-t)/.55);
     mat.emissiveIntensity=base*(m.state==='dead'?.02:.48+5*pulse);
   }
   for(const [mat,base] of currents){
     const t=want==='fork'?a.time*4.8/cd:0;
     const surge=bank?.flow && !m.broke.arms?Math.max(0,1-Math.abs(m.t-bank.wind-.84)/1.16):Math.max(0,1-Math.abs(1.4-t)/.87,1-Math.abs(1.88-t)/.3,1-Math.abs(2.36-t)/.36);
     mat.emissiveIntensity=base*(m.state==='dead'?.02:.47+5*surge);
   }
   for(const [mat,base] of sickles){
     const t=want==='floe'?a.time*4.8/cd:0;
     const surge=skate?.score?Math.max(0,1-Math.abs(m.t-skate.wind)/.59,skate.notch?1-Math.abs(m.t-skate.wind-1.07)/.52:0):Math.max(0,1-Math.abs(1.4-t)/.53,1-Math.abs(2.53-t)/.48);
     mat.emissiveIntensity=base*(m.state==='dead'?.04:m.broke?.arms?.34:.55+5*surge);
   }
   for(const [mat,base] of resonators){
     const t=want==='sonar'?a.time*4.8/cd:0;
     const call=Math.min((t-.33)/1.03,(1.75-t)/.35);
     const echo=m.broke?.head?0:Math.min((t-1.73)/.72,(2.83-t)/.32);
     mat.emissiveIntensity=base*(m.state==='dead'?.04:.59+5*Math.max(0,call,echo,sounder?.ping?1-Math.abs(m.t-sounder.wind-1.09)/.74:0));
   }
   for(const [mat,base] of surf){
     const t=want==='breaker'?a.time*4.8/cd:0;
     const wave=Math.max(0,Math.min(1,(t-.4)/.94,(1.88-t)/.48));
     mat.emissiveIntensity=base*(m.state==='dead'?.05:.8+5*(paddle?.cross?Math.max(0,1-Math.abs(m.t-paddle.wind)/.77):wave));
   }
   for(const [mat,base] of pollen){
     const t=want==='germinate'?a.time*4.8/cd:0;
     const shut=lotusCast?.close?1-Math.abs(m.t-lotusCast.wind-lotusCast.close)/.83:0;
     const wave=Math.max(0,shut,1-Math.abs(t-1.4)/.84,m.broke?.tail?0:1-Math.abs(t-2.6)/.76);
     mat.emissiveIntensity=base*(m.state==='dead'?.05:1+6*wave);
   }
   for(const [mat,base] of flutes){
     const t=want==='crosswind'?a.time*4.8/cd:0;
     const crest=ridge?.vent?Math.max(0,1-Math.abs(m.t-ridge.wind-ridge.vent)/.88):0;
     mat.emissiveIntensity=base*(m.state==='dead'?.04:.6+4*crest+5*Math.max(0,Math.min(1,(t-.4),(2.96-t)/.36)));
   }
   for(const [mat,base] of lenses){
     const t=want==='helix'?a.time*4.8/cd:0;
     const focus=shellCast?.focus?Math.max(0,1-Math.abs(m.t-shellCast.wind-shellCast.flash)/.88):0;
     mat.emissiveIntensity=base*(m.state==='dead'?.04:1+7*focus+11*Math.max(0,Math.min(1,(t-.51)/.89,(3.21-t)/.31)));
   }
   for(const [mat,base] of eyes){
     const t=want==='plumage'?a.time*4.8/cd-1.4:-4;
     mat.emissiveIntensity=base*(m.state==='dead'?.08:1+9*Math.max(0,1-Math.abs(t)/.81));
   }
   for(const [mat,base] of coals){
     const t=want==='smelting'?a.time*4.8/cd-1.4:-5;
     const delta=m.broke?.head?Math.abs(t):Math.min(Math.abs(t),Math.abs(t-1.2));
     const pour=plough?.ignite && !m.broke.tail?Math.max(0,1-Math.abs(m.t-plough.wind-plough.span-1.11)/1.09):0;
     mat.emissiveIntensity=base*(m.state==='dead'?.08:.64+2.1*pour+3.4*Math.max(0,1-delta/.62));
   }
   for(const [mat,base] of ice){
     const t=want==='trace'?a.time-1.4:-4;
     const delta=m.broke?.tail?Math.abs(t):Math.min(Math.abs(t),Math.abs(t-.7),Math.abs(t-1.4));
     // Before the blue mark closes, carry the warning up the brush.
     const signal=stalk?.next && !m.broke.tail?Math.max(0,1-Math.abs(m.t-stalk.wind-.59)/.43):0;
     mat.emissiveIntensity=base*(m.state==='dead'?.1:.63+4*Math.max(0,1-delta/.33)+1.7*signal);
   }
   for(const [mat,base] of petals){
     const center=mat.name==='Nectar';
     const t=want==='shear'?a.time-(center?2.45:1.5):-3;
     const flash=center && m.broke?.head?0:Math.max(0,Math.min(1,1+t/(center?.73:1.5),1-t/.22));
     mat.emissiveIntensity=base*(m.state==='dead'?.1:.55+4*flash);
   }
   for(const [mat,base] of bells){
     const t=want==='chime'?a.time-1.55:-3;
     const flash=Math.max(0,1-Math.min(Math.abs(t),Math.abs(t-.6),Math.abs(t-1.2))/.29);
     mat.emissiveIntensity=base*(m.state==='dead'?.1:1+flash*4);
   }
   for(const [mat,base] of lamps){
     const t=want==='refraction'?m.t-(mat.name==='Rose'?.72:0):-1;
     const end=want==='refraction'?(veil?veil.wind:m.atk.w*pace*(m.enr?.85:1))+.88:0;
     const glow=Math.max(0,Math.min(1,t*2.2,(end-t)*2));
     const intact=!m.broke?.[mat.name==='Rose'?'arms':'head'];
     const cast=veil && !m.flag && (m.ak==='charge'||m.ak==='bite') &&
       (mat.name==='Rose'?1:-1)===veil.side;
     mat.emissiveIntensity=base*(m.state==='dead'||!intact?.1:.28+3*(cast?m.t/veil.wind:glow));
   }
  };
  w.sync({state:'idle',t:0},0);actor.status='ready';return actor;
 }).catch(e=>{if(!disposed){actor.status='failed';actor.error=String(e);}return actor;});
 return actor;
}
