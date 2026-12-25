import * as T from 'three'
import { GLTFLoader } from '../../beasthunt/vendor/loaders/GLTFLoader.js'
const vec=(...a)=>new T.Vector3(...a), {cos,sin,PI}=Math
const dye=[0xb32736,0x198589,0x8046bf,0xe89f2e]
let loading=[]
// All the rigid plates share one indexed skin. Metal and roughness are interpolated per vertex,
// not divided into draw calls. Sources stay unmodified for inspection in the workshop.
async function compile(maul){
 const {scene}=await new GLTFLoader().loadAsync(new URL('../assets/keeper.glb',import.meta.url).href)
 if(maul){
  const w=scene.getObjectByName('Weapon')
  for(const c of [...w.children])if(c.name.includes('Plate'))w.remove(c)
  w.getObjectByName('BladeStart').position.z=.99
  w.getObjectByName('BladeTip').position.z=1.78
  ;(await import('../art/thurible.js')).mount(w)
 }
 scene.updateMatrixWorld(true)
 let joints=[],chunks=[],raw=0
 scene.traverse(o=>{
  if(!o.isMesh&&o.name&&!o.name.includes('Plate')&&o!==scene)joints.push(o)
  if(o.isMesh)chunks.push(o)
 })
 let coords=[],norm=[],rgb=[],props=[],bones=[],weights=[],index=[]
 let rig=joints.map(o=>({id:o.name,parent:joints.indexOf(o.parent),pos:o.position.clone()}))
 for(let obj of chunks){
  let parent=obj.parent
  while(parent&&!joints.includes(parent))parent=parent.parent
  if(!parent)throw Error('Orphan: '+obj.name)
  const g=obj.geometry,m=obj.material,slot=joints.indexOf(parent),off=coords.length/3
  const v=vec(),nm=new T.Matrix3().getNormalMatrix(obj.matrixWorld),att=g.attributes
  for(let i=0;i<att.position.count;i++){
   v.fromBufferAttribute(att.position,i).applyMatrix4(obj.matrixWorld).toArray(coords,coords.length)
   v.fromBufferAttribute(att.normal,i).applyNormalMatrix(nm).toArray(norm,norm.length)
   rgb.push(m.color.r,m.color.g,m.color.b)
   props.push(m.metalness,m.roughness,m.emissiveIntensity*m.emissive.g,/Madder|Carmine/.test(m.name)?1:0)
   bones.push(slot,0,0,0);weights.push(1,0,0,0)
  }
  for(let k=0;k<(g.index?.count??att.position.count);k++)index.push(off+(g.index?g.index.getX(k):k))
  raw++
 }
 const geometry=new T.BufferGeometry()
 for(const [name,array,size] of [['position',coords,3],['normal',norm,3],['color',rgb,3],['smith',props,4],['skinWeight',weights,4]]){
  geometry.setAttribute(name,new T.Float32BufferAttribute(array,size))
 }
 geometry.setAttribute('skinIndex',new T.Uint16BufferAttribute(bones,4))
 geometry.setIndex(index)
 geometry.boundingSphere=new T.Sphere(vec(0,1,0),3.6)
 for(const obj of chunks){obj.geometry.dispose();obj.material.dispose()}
 return {raw,geometry,rig}
}
function armour(id){
 const mat=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide})
 const tone={value:new T.Color(dye[id%4])}
 const flash={value:0};mat.userData.impact=flash;mat.userData.tint=tone
 mat.onBeforeCompile=shader=>{
  shader.uniforms.dyeTone=tone;shader.uniforms.hitFlash=flash
  shader.vertexShader='attribute vec4 smith; varying vec4 alloy; varying vec3 grainCoord;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nalloy=smith;grainCoord=position;')
  shader.fragmentShader='varying vec4 alloy;varying vec3 grainCoord;uniform vec3 dyeTone;uniform float hitFlash;\n'+shader.fragmentShader
   .replace('#include <color_fragment>',`#include <color_fragment>
     vec3 cells=fract(floor(grainCoord*370.)*.1031);cells+=dot(cells,cells.yzx+33.33);
     float grit=fract((cells.x+cells.y)*cells.z);
     diffuseColor.rgb=mix(diffuseColor.rgb,dyeTone*(.57+diffuseColor.r),alloy.w)*(.93+.10*grit);`)
   .replace('#include <metalnessmap_fragment>','float metalnessFactor=alloy.x;')
   .replace('#include <roughnessmap_fragment>','float roughnessFactor=clamp(alloy.y+.085*(grit-.35),.19,.91);')
   .replace('#include <emissivemap_fragment>','totalEmissiveRadiance=alloy.z*vec3(.25,1.,.84)+hitFlash*vec3(1.,.73,.44);')
 }
 return mat
}
export async function warden(id=0,maul=false){
 const {geometry,rig,raw}=await (loading[+maul]??=compile(maul))
 let root=new T.Group(),bones=rig.map(q=>{const b=new T.Bone();b.name=q.id;b.position.copy(q.pos);return b})
 const nodes=Object.fromEntries(bones.map(b=>[b.name,b]))
 rig.forEach((q,i)=>(bones[q.parent]||root).add(bones[i]))
 const skin=new T.SkinnedMesh(geometry,armour(id))
 root.add(skin);root.updateMatrixWorld(true)
 skin.bind(new T.Skeleton(bones))
 skin.castShadow=true;skin.receiveShadow=true;skin.boundingSphere=geometry.boundingSphere.clone()
 const bind={maul,root,nodes,skin,raw,base:vec(),tip:vec(),hand:vec(),idle:rig.find(q=>q.id==='Hips').pos.clone()}
 animate(bind,{})
 return bind
}
const ease=x=>(x=Math.max(0,Math.min(x,1)),x*x*(3-2*x))
// Angles measured in local plate axes. phase 0..1 is authoritative, not local wall time.
export function animate(a,{t=0,pace=0,stride=t*10,action='idle',phase=0,impact=0,heading=0,dead=false}){
 const {nodes:b,root,skin}=a
 root.rotation.y=heading
 const p=phase,cycle=sin(stride)*pace,breathe=sin(t*2.6),wave=sin(t*4.9)
 const r=(name,x=0,y=0,z=0)=>b[name].rotation.set(x,y,z,'YXZ')
 const roll=action==='roll'?sin(PI*p):0,charging=action==='dash'?sin(PI*p):0
 const slash=action==='slash'||action==='backhand'||action==='cleave'
 const heavy=action==='cleave',rev=action==='backhand'
 let coil=slash?ease(p/.24)*(1-ease((p-.26)/.26)):0
 let strike=slash?ease((p-.24)/.31)*(1-ease((p-.58)/.42)):0
 let sign=rev?-1:1
 const twist=sign*(strike-coil),dip=heavy?strike*.28:.07*strike
 const fall=dead?ease(p):0
 let hipY=.007*breathe-.043*pace-.038*pace*absCos(stride)-.08*coil-dip-.33*roll-.14*charging-.79*fall
 b.Hips.position.copy(a.idle);b.Hips.position.y+=hipY
 r('Hips',.085*pace+PI*2*(action==='roll'?ease(p):0)-1.45*fall,twist*.49+.11*cycle,0)
 r('Spine',.03*breathe+.14*pace+.59*roll+.31*charging+impact*-.35+(heavy?-.46*coil+.55*strike:.075*strike),.12+.61*twist-.19*cycle,.09*twist)
 r('Helm',-.05-.08*pace+.26*roll+.12*strike,-.21-.56*twist+.09*sin(t*1.52),.044*wave)
 for(const s of [-1,1]){
  let key=s===1?'L':'R'
  r('Thigh'+key,.087+s*(.185+.74*cycle)+.35*strike-.9*roll-(s===1?.53*charging:0)-.48*coil, .07*s,s*(.184+.06*strike-.067*pace))
  let bend=Math.max(0,s*cos(stride))*pace*.99
  r('Knee'+key,.1+bend+.48*coil+.88*roll+.38*charging)
  r('Foot'+key,-.16-s*.16-.43*bend,-.07*s,-.184*s)
  r(s===1?'MantleRight':'MantleLeft',.14+.74*pace+.047*sin(7*t+s)+.48*roll+.18*coil,-.18*twist,s*(.095+.14*strike))
 }
 r('Pennant',-.08-.4*pace-.22*coil-.12*sin(stride)*pace,-.23*cycle,.12*twist)
 r('ShoulderL',.21-.41*cycle-.45*roll+.44*strike,-.35*coil,.28+.27*strike+.05*breathe)
 r('ElbowL',-.85-.39*pace-.44*coil-.39*roll)
 r('HandL',0,0,-.2)
 r('ShoulderR',.25+.25*cycle-.42*roll-(heavy?1.83*coil+.7*strike:.81*(coil+strike))-.72*charging,-.55*coil*sign+strike*sign*.7,-.34-.02*breathe-.2*coil)
 r('ElbowR',-1.07-.15*pace+.74*strike-.21*coil+.75*charging)
 r('HandR',.09*sin(t*2),0,.04)
 // The blade always starts at the palm. Solve its direction in player space, then
 // convert to wrist-local space. This avoids a sweep crossing behind the camera.
 root.updateMatrixWorld(true)
 let u=ease((p-.235)/.34),a0=sign*(-1.67+3.42*u),m=slash?ease(p/.2)*(1-ease((p-.65)/.35)):0
 const v=vec(-.69,.49-.64*pace,.73).normalize()
 let atk=heavy?vec(-.26+.58*u,cos(PI*u)*1.48+.37,.68+.6*sin(PI*u)):vec(sin(a0),sign*(.48-u)*.72,cos(a0))
 if(a.maul){
  v.set(-.61,.96-.58*pace,.02+.54*pace).normalize()
  if(heavy)atk.set(-.47+.65*u,1.7*cos(PI*u)+.09,.64+.7*sin(PI*u))
  else atk.set(sin(a0),rev?1.33*(u-.39):.91*(.49-u),cos(a0))
 }
 v.lerp(atk.normalize(),m).lerp(vec(-.2,-.1,1),charging).normalize()
 let quat=b.HandR.getWorldQuaternion(new T.Quaternion()).invert()
 // Solve a sliding contact before the impact pose; never bury the tip under the floor.
 const origin=b.Weapon.getWorldPosition(a.hand)
 const floorY=Math.max(-.998,Math.min(.998,(root.position.y+(a.maul?.42:.026)-origin.y)/1.77))
 if(v.y<floorY){
  const scale=Math.sqrt(1-floorY*floorY)/Math.max(.000001,Math.hypot(v.x,v.z))
  v.set(v.x*scale,floorY,v.z*scale).normalize()
 }
 v.applyQuaternion(root.quaternion).applyQuaternion(quat)
 b.Weapon.quaternion.setFromUnitVectors(vec(0,0,1),v)
 b.Weapon.rotateZ(a.maul?.12+1.43*m*(heavy?0:sign):.15+1.17*m*(heavy?0:sign))
 b.Weapon.updateMatrixWorld(true)
 b.BladeStart.getWorldPosition(a.base);b.BladeTip.getWorldPosition(a.tip);b.HandR.getWorldPosition(a.hand)
 skin.material.userData.impact.value=impact
 return a
}
function absCos(q){return Math.abs(Math.cos(q))}
