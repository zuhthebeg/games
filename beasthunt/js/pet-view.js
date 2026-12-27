// Pet companions on screen (2026-12-15): a handmade whelp, a colored
// ring under it, and the heal pet's field. Reads plain rows (the solo sim's pets, or the
// world stream's decoded rows), never the sim itself.
import * as THREE from 'three';
import { PETS, PET, petDown } from './pets.js?v=20261227bh356';

// Pet move -> monster clip and its length.
const CLIP = { bite: ['swipe', PET.atk.dur], combo: ['spin', PET.atk.combo.dur], burst: ['cast', 1.1], zap: ['swipe', PET.ctl.dur], skill: ['chain', PET.ctl.skill.dur], heal: ['nova', PET.heal.dur] };
export function petPose(row) {
  if (row.st === 'down') return { state: 'topple', t: row.t, dur: petDown(row.lv), moving: 0 };
  if (row.st === 'atk' || row.st === 'cast') { const [ak, a] = CLIP[row.mv] || ['swipe', .6]; return { state: 'atk', t: row.t, ak, atk: { w: 0, a, r: 0 }, moving: 0 }; }
  return { state: 'chase', t: row.t, moving: row.st === 'move' ? 1 : 0 };
}

// Each pivot is one vertex-coloured mesh, including the small face details.
// No adult model downloads or shared mutable skeletons for a party of four.
function whelp(kind, height) {
  const fish = kind === 'lantern', scale = kind === 'pangolin';
  const young = PETS[kind].voice;
  const [coat,dark,trim] = ({
    bramble:[0xbd6b46,0x572f3e,0xffab87], rhino:[0x8babc5,0x364976,0xc9f4ff],
    stag:[0xc48c5d,0x755039,0x94df62], basin:[0xa59cda,0x53437d,0xf9b4c9],
    penguin:[0x385083,0x192d56,0xffc340], shrimp:[0x4fe0b9,0x167083,0xff9662],
  })[kind] || (fish ? [0x46ced8,0x23569d,0x83ffed] : scale ? [0xffbc69,0x304b95,0xffcf43] : [0xb493fa,0x6944b6,0x69faff]);
  const milk = fish ? 0xe1ffeb : 0xffefd2, ink = 0x211733;
  const root = new THREE.Group(), bins = new Map();
  root.name = 'whelp-' + kind;
  root.scale.setScalar(height / (fish ? 1.18 : scale ? .856 : 1.105));
  function joint(parent, name, x=0, y=0, z=0) {
    const g = new THREE.Group();
    g.name = name; g.position.set(x,y,z); parent.add(g);
    bins.set(g, {p:[], c:[], n:[], i:[]}); return g;
  }
  const rig = joint(root,'bounce'), body = joint(rig,'belly',0,.36,-.11);
  const head = joint(rig,'face',0,fish ? .52:scale ? .46:.59,fish ? .1:.245);
  const eyes = joint(head,'blink'), tail = joint(body,'wag',0,.01,-.23);
  const ball = new THREE.SphereGeometry(1,12,8), gem = new THREE.OctahedronGeometry(1);
  function shape(g, col, x,y,z, w,h,d, rx=0,rz=0,ry=0, geo=ball) {
    const b=bins.get(g), offset=b.p.length/3, color=new THREE.Color(col);
    const mat=new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(rx,ry,rz));
    mat.scale(new THREE.Vector3(w,h,d)).setPosition(x,y,z);
    const normal=new THREE.Matrix3().getNormalMatrix(mat), v=new THREE.Vector3();
    const {position,normal:n}=geo.attributes;
    for(let i=0;i<position.count;i++){
      v.fromBufferAttribute(position,i).applyMatrix4(mat); b.p.push(v.x,v.y,v.z);
      v.fromBufferAttribute(n,i).applyNormalMatrix(normal); b.n.push(v.x,v.y,v.z);
      b.c.push(color.r,color.g,color.b);
    }
    if(geo.index) for(const i of geo.index.array)b.i.push(offset+i);
    else for(let i=0;i<position.count;i++)b.i.push(offset+i);
  }
  function line(g,col,r,points){
    const path=new THREE.CatmullRomCurve3(points.map(p=>new THREE.Vector3(...p)));
    const tube=new THREE.TubeGeometry(path,10,r,6);
    shape(g,col,0,0,0,1,1,1,0,0,0,tube); tube.dispose();
  }
  const arms=[],feet=[];
  shape(body,coat,0,0,0,.314,.292,.395);
  shape(body,milk,0,-.044,.096,.27,.259,.34);
  // Paint one continuous muzzle so the two tones never intersect or flicker.
  const face = new THREE.SphereGeometry(1,32,24);
  shape(head,coat,0,0,0,.405,.34,.369,0,0,0,face);
  const cream = new THREE.Color(milk), pigment = new THREE.Color(coat);
  const colors = bins.get(head).c;
  for(let i=0;i<face.attributes.position.count;i++){
    const y=face.attributes.position.getY(i), z=face.attributes.position.getZ(i);
    const edge=-.37+.31*z;
    pigment.set(coat).lerp(cream,THREE.MathUtils.smoothstep(edge-y,-.07,.06)).toArray(colors,3*i);
  }
  face.dispose();
  const lure = fish && joint(head,'lure',0,.29,0);
  let glow;
  if(young){
    const thorn=(g,c,x,y,z,w,h,d,a=0,b=0)=>shape(g,c,x,y,z,w,h,d,a,b,0,gem);
    shape(tail,coat,0,0,-.13,.111,.098,.18);
    if(kind==='bramble'){
      shape(head,trim,0,-.106,.358,.148,.098,.076);
      for(const s of [-1,1]){
        shape(head,dark,s*.051,-.104,.427,.021,.034,.012);
        line(head,milk,.033,[[s*.136,-.16,.285],[s*.224,-.144,.372],[s*.267,-.046,.389]]);
        thorn(head,milk,s*.269,-.042,.389,.036,.075,.035,0,-s*.23);
      }
      for(let i=0;i<5;i++)thorn(head,dark,0,.321-i*.012,.13-i*.09,.093,.122,.112,-.46);
      for(let i=0;i<3;i++)thorn(body,dark,0,.31-i*.045,-.05-i*.125,.105,.17,.088,-.7);
    } else if(kind==='rhino'){
      thorn(head,trim,0,.094,.39,.104,.206,.105,.54);
      thorn(head,0xe9faff,0,.251,.22,.069,.128,.08,.39);
      for(let i=0;i<3;i++){
        shape(body,i===1?trim:dark,0,.145-.038*i,-.15*i,.341-.035*i,.21,.17,-.36);
        thorn(body,trim,0,.327-.04*i,-.13*i,.064,.12,.06,-.22);
      }
    } else if(kind==='stag'){
      shape(head,ink,0,-.079,.362,.054,.031,.022);
      for(const s of [-1,1]){
        line(head,dark,.037,[[s*.19,.238,0],[s*.249,.408,-.05],[s*.428,.506,-.04]]);
        line(head,dark,.028,[[s*.249,.408,-.05],[s*.211,.493,-.041],[s*.2,.566,.008]]);
        line(head,dark,.027,[[s*.332,.47,-.057],[s*.324,.549,-.02],[s*.334,.601,.03]]);
        for(let j=0;j<3;j++)shape(body,milk,s*.216,.198-j*.007,.032-.104*j,.046,.043,.048);
        shape(head,trim,s*.42,.51,-.04,.046,.078,.032,0,-s*.91);
      }
    } else if(kind==='basin'){
      shape(head,trim,0,-.157,.325,.272,.125,.148);
      for(const s of [-1,1])shape(head,dark,s*.121,-.092,.444,.037,.026,.026);
      shape(body,0x3ca576,0,.277,-.18,.365,.045,.318);
      for(let i=0;i<8;i++){
        const a=i*Math.PI/4;
        shape(body,i%2?0xff86c2:0xffd5f1,.142*Math.sin(a),.371,-.228+.142*Math.cos(a),.071,.068,.15,-.51,0,a);
      }
      shape(body,0xffc359,0,.418,-.228,.094,.079,.094);
    } else if(kind==='penguin'){
      thorn(head,trim,0,-.111,.363,.137,.08,.146,.026);
      shape(body,milk,0,.022,.211,.286,.228,.203);
      for(const s of [-1,1]){
        shape(head,trim,s*.265,.149,.206,.143,.04,.086,-.1,s*.53);
        for(let i=0;i<2;i++)thorn(head,i?trim:0x94efff,s*(.23+i*.067),.269-i*.039,-.11,.062,.232,.077,-1,-.5*s);
      }
    } else if(kind==='shrimp'){
      for(const s of [-1,1]){
        line(head,dark,.014,[[s*.09,.244,.154],[s*.253,.454,.176],[s*.498,.323,.005],[s*.61,.116,-.338]]);
        shape(head,trim,s*.61,.116,-.338,.033,.039,.042);
      }
      for(let i=0;i<3;i++)shape(tail,i%2?dark:coat,0,.029*i,-.084-i*.105,.204-i*.025,.133,.129);
      for(const s of [-1,0,1])shape(tail,trim,.125*s,.145,-.442,.091,.05,.182,.32,0,-s*.55);
    }
  } else if(fish){
    line(lure,dark,.022,[[0,0,0],[0,.18,.07],[0,.205,.25],[0,.10,.37]]);
    glow = new THREE.Mesh(new THREE.SphereGeometry(.105,14,10),new THREE.MeshBasicMaterial({color:0xffef84,transparent:true,opacity:0,depthWrite:false}));
    glow.position.set(0,.063,.375); lure.add(glow);
    shape(lure,0xff943d,0,.074,.37,.098,.105,.098);
    shape(lure,0xffec76,0,.052,.38,.094,.094,.094);
    shape(lure,0xfffee4,-.029,.088,.458,.03,.03,.021);
    for(let i=0;i<3;i++)shape(body,dark,0,.308-i*.06,-.045-i*.115,.057,.12,.09,-.54);
    shape(tail,coat,0,0,-.12,.17,.16,.25);
  } else if(scale){
    // Overlapping cobalt scales, gold rims and a tapered paddle tail.
    for(let i=0;i<4;i++){
      const y=.197-.017*i*i,z=.07-.15*i;
      for(const s of [-1,0,1]){
        const x=s*(.21-i*.014);
        shape(body,trim,x,y-.075*Math.abs(s),z-.022,.165,.126,.208,-.36,-s*.65);
        shape(body,i%2?0x4276c6:dark,x,y+.012-.075*Math.abs(s),z,.17,.13,.207,-.36,-s*.65);
      }
      shape(tail,i===3?trim:dark,0,-.035*i,-.09-i*.121,.194-.036*i,.157-.026*i,.19,-.38);
    }
    shape(head,dark,0,.18,-.043,.368,.207,.32);
    shape(head,trim,0,.252,.207,.08,.137,.064,.63,0,0,gem);
  } else {
    shape(tail,coat,0,-.03,-.156,.146,.134,.27);
    for(let i=-1;i<=1;i++)shape(tail,trim,i*.066,.063,-.395,.06,.157,.06,-.87,-i*.65,0,gem);
    for(let i=0;i<3;i++)shape(body,dark,0,.302-i*.06,-.075-i*.12,.085,.14,.08,-.61,0,0,gem);
    shape(head,dark,0,.253,.025,.191,.105,.188);
    shape(head,trim,0,.35,.062,.096,.163,.087,.24,0,0,gem);
  }
  for(const s of [-1,1]){
    // Ink outlines, low iris crescents and paired catchlights follow one eyelid.
    shape(eyes,ink,s*.174,0,.31,.09,.108,.049,0,0,s*.38);
    shape(eyes,fish?0x267ba2:scale?0x995432:0x743f99,s*.181,-.041,.33,.066,.057,.033,0,0,s*.38);
    shape(eyes,0x140f26,s*.18,.012,.332,.069,.08,.034,0,0,s*.38);
    shape(eyes,0xffffff,s*.18-.023,.046,.362+s*.009,.027,.028,.016);
    shape(eyes,0xfff9ef,s*.18+.019,-.04,.36-s*.008,.012,.012,.01);
    shape(head,0xff8792,s*.269,-.095,.258,.063,.03,.026,0,0,s*.71);
    if(!scale)line(head,ink,.009,[[0,-.089,.366],[s*.032,-.11,.365],[s*.065,-.087,.36]]);
    const arm=joint(body,'paddle'+s,s*.263,.016,.136); arms.push(arm);
    if(fish){
      for(let i=0;i<3;i++){
        shape(arm,[dark,coat,trim][i],s*.179,0,.04-i*.096,.231-i*.019,.047,.091,0,s*.21,s*.24);
        shape(tail,[dark,trim,dark][i],0,s*(.148-i*.052),-.394,.044,.076,.185,s*.67);
      }
      shape(head,dark,s*.342,.15,-.04,.105,.19,.078,-.63,-s*.67);
      shape(head,trim,s*.356,.157,.013,.071,.151,.055,-.63,-s*.67);
      shape(head,0xffffff,s*.299,.117,.204,.025,.024,.025);
    } else {
      const foot=joint(rig,'step'+s,s*.175,.106,-.147);feet.push(foot);
      shape(foot,coat,0,.053,0,.134,.15,.15);
      shape(foot,milk,0,0,.053,.131,.106,.174);
      shape(arm,coat,s*.042,-.082,.071,.093,.153,.11,-.48,s*.28);
      if(young){
        if(kind==='shrimp'){
          const r=s===1?1:.66;
          shape(arm,dark,s*.185,-.045,.207,.163*r,.157*r,.197*r,-.44);
          for(const sign of [-1,1])shape(arm,trim,s*.231,-.027+sign*.082*r,.353,.099*r,.061*r,.147*r,-.19-sign*.145);
        } else if(kind==='penguin'){
          shape(arm,dark,s*.14,-.025,-.04,.12,.079,.27,-.46,-s*.56,s*.21);
        } else {
          const leaf=kind==='stag';
          shape(head,dark,s*.342,.174,-.025,.109,leaf?.211:.119,.075,-.22,-s*.97);
          shape(head,leaf?trim:coat,s*.353,.184,.013,.074,leaf?.163:.078,.057,-.22,-s*.97);
          shape(arm,dark,s*.074,-.171,.141,.092,.082,.094);
        }
      } else if(scale){
        shape(head,dark,s*.328,.112,-.056,.12,.137,.071,0,-s*.36);
        shape(head,0xff9d79,s*.343,.123,-.012,.079,.097,.043,0,-s*.36);
        shape(arm,milk,s*.064,-.18,.119,.083,.083,.097);
      } else {
        shape(head,dark,s*.24,.208,-.006,.116,.215,.092,-.31,-s*.65,0,gem);
        shape(head,trim,s*.252,.253,.031,.086,.174,.066,-.31,-s*.65,0,gem);
        shape(arm,dark,s*.081,-.127,.118,.098,.097,.097);
        line(arm,trim,.043,[[s*.093,-.11,.123],[s*.166,-.176,.213],[s*.139,-.202,.293]]);
        shape(arm,trim,s*.101,-.184,.322,.058,.052,.109,0,0,-s*.81,gem);
      }
    }
  }
  if(scale){
    shape(head,milk,0,-.083,.312,.157,.113,.147);
    shape(head,ink,0,-.04,.447,.066,.045,.037);
    line(head,ink,.009,[[-.055,-.111,.446],[0,-.126,.451],[.055,-.111,.446]]);
  }
  const mat=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.64});
  for(const [pivot,b] of bins){
    const geo=new THREE.BufferGeometry();
    for(const [key,arr] of [['position',b.p],['normal',b.n],['color',b.c]])
      geo.setAttribute(key,new THREE.Float32BufferAttribute(arr,3));
    geo.setIndex(b.i);
    const mesh=new THREE.Mesh(geo,mat); mesh.castShadow=true; pivot.add(mesh);
  }
  ball.dispose(); gem.dispose(); bins.clear();
  if(young) root.scale.multiplyScalar(height/new THREE.Box3().setFromObject(root,true).max.y);
  let time=0, walk=0, fall=0;
  function sync(pose,dt){
    time+=dt;
    const down=pose.state==='topple', moving=pose.moving;
    fall+=((down?1:0)-fall)*(1-Math.exp(-14*dt));
    walk+=dt*(moving?14:3);
    const phase=pose.atk?THREE.MathUtils.clamp(pose.t/pose.atk.a,0,1):0;
    const pulse=Math.sin(phase*Math.PI), step=Math.sin(walk);
    const blink=THREE.MathUtils.clamp((Math.abs(time%3.15-1.36)-.025)*17,.045,1);
    eyes.scale.y=down ? .055:blink;
    rig.position.y=(fish ? .127+.05*Math.sin(time*3):moving ? .042*Math.abs(step):0)*(1-fall)+.105*pulse;
    const coil=pose.ak==='chain'?Math.sin(phase*Math.PI*2):0;
    rig.scale.y=1-.49*fall-.16*coil;
    if(glow){
      glow.material.opacity=.82*pulse;
      glow.scale.setScalar(1+.29*pulse);
    }
    rig.rotation.y=pose.ak==='spin'?phase*Math.PI*2:0;
    rig.rotation.x=pose.ak==='swipe' ? .23*pulse:0;
    body.scale.y=1+.026*Math.sin(time*3.8);
    head.rotation.z=down ? .26:moving ? .065*step:.17*Math.sin(time*2)*Math.max(0,Math.sin(time*1.35));
    head.rotation.x=-.087+.041*Math.sin(time*3.8)-.29*pulse+.19*coil;
    if(pose.ak==='swipe')head.rotation.x+=.54*pulse;
    tail.rotation.y=Math.sin(walk-.7)*(moving ? .46:.29);
    tail.rotation.x=.13*Math.cos(walk)+.32*pulse;
    if(lure)lure.rotation.x=.13*Math.sin(time*4)-.28*pulse;
    arms.forEach((arm,i)=>{
      const s=i?1:-1;
      arm.rotation.z=s*(fish ? .32*Math.sin(time*6):.076*Math.cos(time*3)) + s*.73*pulse;
      arm.rotation.x=moving?s*step*.55:-.52*pulse;
      if(!fish){
        feet[i].position.y=.106+(moving ? .084*Math.max(0,s*step):0);
        feet[i].position.z=-.147+(moving?s*.127*Math.cos(walk):0);
      }
    });
  }
  return {root,motion:{sync},dispose(){
    root.traverse(o=>o.geometry?.dispose());glow?.material.dispose();mat.dispose();root.clear();
  }};
}

export class PetView {
  constructor(scene) { this.scene = scene; this.pets = new Map(); this.fields = []; }
  update(rows, dt, smooth = false) {
    const seen = new Set();
    for (const row of rows || []) {
      if (row.x == null || !PETS[row.k]) continue;
      seen.add(row.id);
      let v = this.pets.get(row.id);
      if (!v || v.k !== row.k) { if (v) this.drop(row.id); v = this.make(row); }
      const k = smooth && dt > 0 ? 1 - Math.exp(-14 * dt) : 1;
      v.x += (row.x - v.x) * k; v.z += (row.z - v.z) * k;
      const dy = Math.atan2(Math.sin(row.yaw - v.yaw), Math.cos(row.yaw - v.yaw)); v.yaw += dy * k;
      v.actor.root.position.set(v.x, 0, v.z); v.actor.root.rotation.y = v.yaw;
      v.actor.motion?.sync(petPose(row), dt);
      v.ring.position.set(v.x, .05, v.z); v.ring.material.opacity = row.st === 'down' ? .15 : .55;
    }
    for (const id of [...this.pets.keys()]) if (!seen.has(id)) this.drop(id);
    for (const f of this.fields) {
      f.t += dt; const a = f.t / f.time;
      f.mesh.material.opacity = a < 1 ? .38 * Math.min(1, f.t * 4) * (1 - a * a) : 0;
      f.mesh.rotation.z += dt * .9; f.mesh.scale.setScalar(1 + .04 * Math.sin(f.t * 6));
    }
    this.fields = this.fields.filter((f) => { if (f.t < f.time) return true; this.scene.remove(f.mesh); f.mesh.geometry.dispose(); f.mesh.material.dispose(); return false; });
  }
  make(row) {
    const def = PETS[row.k], actor = whelp(row.k, def.h);
    const ring = new THREE.Mesh(new THREE.RingGeometry(.55, .72, 28), new THREE.MeshBasicMaterial({ color: def.col, transparent: true, opacity: .55, depthWrite: false }));
    ring.rotation.x = -Math.PI / 2; this.scene.add(actor.root, ring);
    const v = { k: row.k, actor, ring, x: row.x, z: row.z, yaw: row.yaw || 0 };
    this.pets.set(row.id, v); return v;
  }
  drop(id) { const v = this.pets.get(id); if (!v) return; this.scene.remove(v.actor.root, v.ring); v.actor.dispose(); v.ring.geometry.dispose(); v.ring.material.dispose(); this.pets.delete(id); }
  // The heal pet's field: a soft gold disc where the hunter stood.
  field(e) {
    const mesh = new THREE.Mesh(new THREE.RingGeometry(e.r * .15, e.r, 40, 1), new THREE.MeshBasicMaterial({ color: PETS.lantern.col, transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide }));
    mesh.rotation.x = -Math.PI / 2; mesh.position.set(e.x, .06, e.z); this.scene.add(mesh);
    this.fields.push({ mesh, t: 0, time: e.time });
  }
  dispose() { for (const id of [...this.pets.keys()]) this.drop(id); for (const f of this.fields) { this.scene.remove(f.mesh); f.mesh.geometry.dispose(); f.mesh.material.dispose(); } this.fields = []; }
}
