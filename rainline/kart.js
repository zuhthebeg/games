import * as T from '../beasthunt/vendor/three.module.min.js'
import {canvas,lettering,surface} from './textures.js?rev=rl10'
const pi=Math.PI,v=(...args)=>new T.Vector3(...args)
const basic=(color,map)=>new T.MeshBasicMaterial({color,map:map||null})
function put(parent,geo,mat,x,y,z,rx=0,ry=0,rz=0){
  const obj=new T.Mesh(geo,mat)
  obj.position.set(x,y,z);obj.rotation.set(rx,ry,rz)
  parent.add(obj)
  return obj
}
const box=(p,m,x,y,z,w,h,l,...r)=>put(p,new T.BoxGeometry(w,h,l),m,x,y,z,...r)
const oval=(p,m,x,y,z,w,h,l,...r)=>{
  const obj=put(p,new T.SphereGeometry(1,24,16),m,x,y,z,...r)
  obj.scale.set(w,h,l)
  return obj
}
function bar(p,m,a,b,r,r2=r,n=12){
  const d=v(...b).sub(v(...a)),mid=v(...a).lerp(v(...b),.5)
  const obj=put(p,new T.CylinderGeometry(r2,r,d.length(),n),m,...mid.toArray())
  obj.quaternion.setFromUnitVectors(v(0,1,0),d.normalize())
  return obj
}
function pipe(p,m,r,...points){
  put(p,new T.TubeGeometry(new T.CatmullRomCurve3(points.map(a=>v(...a))),points.length*4,r,8),m,0,0,0)
}
function ring(p,m,x,y,z,r,t,axis=0){
  put(p,new T.TorusGeometry(r,t,6,36),m,x,y,z,axis===1?pi/2:0,axis===2?pi/2:0)
}
// Collapse rigid assemblies per material. Moving parts keep their own local frame.
function weld(p,compact=false){
  const alloy=compact?new T.MeshStandardMaterial({vertexColors:true,metalness:.34,roughness:.42}):null
  const sets=new Map()
  for(const mesh of p.children.filter(m=>m.isMesh)){
    mesh.updateMatrix()
    const geo=mesh.geometry.clone().applyMatrix4(mesh.matrix)
    let material=mesh.material
    if(compact&&material.isMeshStandardMaterial&&!material.map){
      const colors=new Float32Array(geo.attributes.position.count*3)
      for(let i=0;i<colors.length;i+=3)material.color.toArray(colors,i)
      geo.setAttribute('color',new T.BufferAttribute(colors,3))
      material=alloy
    }
    if(!sets.has(material))sets.set(material,[])
    sets.get(material).push(geo)
    p.remove(mesh)
  }
  for(const [mat,list] of sets){
    const merged=new T.BufferGeometry(),index=[]
    const attributes=[['position',3],['normal',3],['uv',2]]
    if(mat===alloy)attributes.push(['color',3])
    for(const [key,size] of attributes){
      const buffer=[]
      let base=0
      for(const g of list){
        if(key==='position'){
          for(const i of g.index.array)index.push(i+base)
          base+=g.attributes.position.count
        }
        for(const value of g.attributes[key].array)buffer.push(value)
      }
      merged.setAttribute(key,new T.Float32BufferAttribute(buffer,size))
    }
    merged.setIndex(index)
    put(p,merged,mat,0,0,0)
  }
}
function helmetMap(color,id){
  return canvas(1024,512,(c,w,h)=>{
    c.fillStyle='#ebece5';c.fillRect(0,0,w,h)
    for(const side of [-1,1]){
      c.save();c.translate(256,0);c.scale(side,1)
      for(const [col,d] of [['#14202b',90],[color,62],['#111a22',22]]){
        c.fillStyle=col;c.beginPath();c.moveTo(0,0);c.lineTo(135+d,0);c.lineTo(106+d,135)
        c.lineTo(d,252);c.lineTo(d+74,380);c.lineTo(0,380);c.fill()
      }
      c.restore()
    }
    c.fillStyle='#101722';c.fillRect(0,345,w,167)
    c.fillStyle=color;c.fillRect(0,350,w,21)
    c.fillStyle='#f2f8ff';c.font='italic 900 46px sans-serif';c.textAlign='center';c.fillText('0'+(id||7),256,274)
  })
}
export function makeKart(id,halo){
  const root=new T.Group(),body=new T.Group(),rider=new T.Group(),head=new T.Group()
  root.add(body);body.add(rider);rider.add(head)
  const hero=id===0
  const color=['#ff4016','#56b7ff','#ffad13','#9c64ff','#0ce3c2'][id]
  const paint=hero?surface('paint',128):{},steel=hero?surface('steel',128):{}
  const pbr=(color,metalness,roughness,maps={})=>new T.MeshStandardMaterial({color,metalness,roughness,...maps})
  const tire=pbr(0x202227,.06,.62,steel),rim=pbr(0x465064,.85,.34,steel)
  const silver=pbr(0xc1c8d0,.86,.35,steel),gold=pbr(0xd39154,.81,.38,steel)
  const black=pbr(0x141926,.42,.38),fabric=pbr(0x142131,.08,.74,paint)
  const red=pbr(color,.26,.27,paint),white=pbr(0xf2f1da,.24,.28)
  const led=basic(new T.Color(5,.018,.005)),hot=basic(new T.Color(4,.45,.12))
  const wheels=[]
  for(const side of [-1,1])for(const rear of [true,false]){
    const hub=new T.Group(),wheel=new T.Group()
    const z=rear?.64:-.72,x=(rear?.748:.68)*side,y=rear?.258:.224
    hub.position.set(x,y,z);root.add(hub);hub.add(wheel)
    wheels.push({hub,wheel,rear})
    const profile=[[.132,-.16],[.197,-.16],[.233,-.147],[.25,-.126],[.258,-.095]]
    for(const g of [-.078,.063]) profile.push([.258,g],[.249,g+.004],[.25,g+.01],[.258,g+.013])
    profile.push([.258,.095],[.25,.126],[.233,.147],[.197,.16],[.132,.16],[.132,-.16])
    put(wheel,new T.LatheGeometry(profile.map(([r,y])=>new T.Vector2(r,y)),hero?48:20),tire,0,0,0,0,0,-pi/2)
    if(!rear)wheel.scale.setScalar(.87)
    bar(wheel,black,[-.146,0,0],[.146,0,0],.139,.139,32)
    const edge=side*.161
    ring(wheel,silver,edge,0,0,.136,.009,2)
    if(hero){
      ring(wheel,tire,edge,0,0,.206,.003,2)
      ring(wheel,gold,edge,0,0,.15,.0025,2)
      for(let j=0;j<10;j++){
        const t=j*pi/5,b=Math.sin(t),a=Math.cos(t)
        bar(wheel,rim,[edge,.034*a,.034*b],[edge,.124*a,.124*b],.016,.009,6)
        bar(wheel,silver,[edge,.055*a,.055*b],[edge*1.06,.055*a,.055*b],.006,.006,6)
      }
      bar(wheel,gold,[edge,0,0],[edge*1.18,0,0],.041,.035,6)
      for(let j=0;j<44;j++){
        const t=j*pi/22
        box(wheel,black,0,.256*Math.cos(t),.256*Math.sin(t),.207,.002,.003,t,.06)
      }
      for(let i=0;i<2;i++)for(let j=0;j<8;j++){
        const t=j*.069+i*pi
        box(wheel,white,edge*1.013,.182*Math.cos(t),.182*Math.sin(t),.001,.017,.007,t)
      }
    }
    weld(wheel,!hero)
    bar(body,silver,[0,.24,z],[x,.24,z],.04)
    bar(body,red,[side*.32,.12,z-.24],[x,.23,z],.022)
    bar(body,rim,[side*.32,.16,z+.24],[x,.23,z],.022)
  }
  box(body,black,0,.138,-.04,1.09,.095,1.91)
  box(body,red,0,.21,-.99,1.53,.16,.22,-.18)
  box(body,black,0,.13,-1.08,1.59,.06,.18)
  box(body,red,0,.315,-.77,.53,.175,.59,-.31)
  box(body,white,0,.414,-.77,.18,.012,.56,-.31)
  for(const s of [-1,1]){
    pipe(body,red,.037,[.52*s,.16,-.91],[.51*s,.16,.47],[.47*s,.25,.86],[.65*s,.28,.96])
    box(body,red,.678*s,.267,-.115,.347,.24,.818,0,-s*.08,-s*.12)
    box(body,black,.7*s,.15,-.1,.35,.093,.9)
    box(body,white,.856*s,.28,-.125,.01,.069,.73,.127,-s*.08,-s*.12)
    bar(body,silver,[.25*s,.29,.21],[.395*s,.205,.86],.018)
    bar(body,black,[.36*s,.143,.885],[.59*s,.25,1.025],.028)
  }
  // Exposed power unit, cooling fins, braided pipes and exhaust.
  box(body,rim,.386,.399,.463,.255,.33,.45)
  for(let i=0;i<9;i++)box(body,silver,.393,.46+i*.016,.47,.27,.007,.29)
  bar(body,rim,[.402,.494,.56],[.402,.494,.73],.125,.125,24)
  ring(body,silver,.402,.494,.73,.114,.008)
  pipe(body,gold,.044,[.47,.565,.35],[.55,.57,.64],[.4,.456,.812],[.05,.451,.85],[-.37,.451,.8])
  bar(body,silver,[-.37,.45,.525],[-.37,.48,.98],.105,.091,28)
  ring(body,gold,-.37,.48,.977,.089,.01)
  bar(body,black,[-.37,.48,.98],[-.37,.48,.99],.078,.078,24)
  const flame=new T.Sprite(new T.SpriteMaterial({map:halo,color:0x40dfff,blending:T.AdditiveBlending,transparent:true,depthWrite:false}))
  flame.position.set(-.37,.479,1.023)
  body.add(flame)
  const throat=basic(new T.Color(.08,.016,.003))
  bar(body,throat,[-.37,.48,.99],[-.37,.48,.993],.065,.065,20)
  if(hero){
    for(let i=0;i<7;i++)ring(body,rim,-.37,.455+i*.004,.61+i*.047,.104-i*.0014,.005)
    for(const s of [-1,1])for(let j=0;j<3;j++)pipe(body,j?black:gold,.012,
      [s*.29,.24,.311],[s*(.405-.043*j),.68,.47],[s*.22,.39,.72],[s*.18,.148,.72])
    for(let i=0;i<5;i++)bar(body,rim,[-.19+i*.085,.46,.77],[-.19+i*.085,.2,.83],.015)
  }
  box(body,black,0,.235,1.015,1.7,.195,.127)
  box(body,red,0,.157,1.055,1.61,.049,.087)
  for(const s of [-1,1]){
    box(body,led,s*.492,.278,1.082,.62,.041,.013,0,0,s*.053)
    box(body,hot,s*.492,.283,1.09,.608,.009,.006,0,0,s*.053)
    box(body,led,s*.531,.224,1.082,.5,.014,.01,0,0,s*.052)
    for(let j=0;j<3;j++)box(body,black,s*(.654+j*.047),.26,1.099,.014,.102,.012,0,0,-.4)
    const glow=new T.Sprite(new T.SpriteMaterial({map:halo,color:0xff2006,blending:T.AdditiveBlending,transparent:true,depthWrite:false,opacity:.62}))
    glow.position.set(s*.5,.264,1.13);glow.scale.set(1.24,.49,1);body.add(glow)
  }
  if(hero){
    // Split rear diffuser, mesh radiator and bolted guard.
    box(body,rim,0,.119,1.008,1.28,.038,.169)
    for(let i=-4;i<=4;i++)box(body,black,i*.144,.115,1.023,.013,.084,.176,-.16)
    box(body,black,0,.337,.77,.48,.247,.14)
    for(let i=-7;i<=7;i++)box(body,rim,i*.028,.345,.842,.012,.217,.008)
    for(let i=0;i<4;i++)box(body,silver,0,.27+i*.049,.844,.41,.005,.008)
    for(const s of [-1,1]){
      for(const x of [.175,.824])bar(body,silver,[s*x,.219,1.064],[s*x,.219,1.094],.013,.013,6)
      bar(body,rim,[.37*s,.208,.804],[.6*s,.3,.968],.023)
      bar(body,rim,[.334*s,.196,.71],[.288*s,.47,.559],.032)
      ring(body,silver,s*.388,.49,.745,.075,.008)
      for(let j=0;j<4;j++)box(body,black,s*(.844+j*.006),.258,-.31+j*.093,.062,.123,.027,-.32,-.08*s)
      box(body,black,s*.68,.386,-.15,.24,.012,.68,0,-s*.08,-s*.12)
      box(body,white,s*.718,.398,-.14,.042,.013,.664,0,-s*.08,-s*.12)
    }
  }
  const badge=basic(0xffffff,lettering('0'+(id||7),'#0d1016','#ffbc33',1.42))
  box(body,badge,0,.285,1.109,.256,.177,.013)
  // Bucket seat and driver
  oval(body,black,0,.39,.11,.35,.153,.394)
  oval(body,black,0,.558,.355,.338,.359,.088,.15)
  if(hero){
    for(const s of [-1,1]){
      pipe(body,rim,.015,[.292*s,.397,.375],[.306*s,.638,.394],[.21*s,.824,.431],[.06*s,.911,.404])
      pipe(body,silver,.009,[.12*s,.39,.44],[.169*s,.6,.444],[.116*s,.812,.456])
      for(let j=0;j<3;j++)box(body,rim,s*.086,.661+j*.038,.464,.141,.016,.013,0,s*.092,s*.16)
    }
  }
  rider.position.set(0,.42,.115)
  oval(rider,fabric,0,.301,0,.325,.422,.222,-.22)
  const suit=hero?pbr(color,.05,.58,paint):red
  oval(rider,suit,0,.536,-.05,.37,.15,.208,-.16)
  box(rider,basic(0xffffff,lettering('RAINLINE','#f4ede2','#172232')),0,.528,.165,.32,.081,.014,-.18)
  bar(rider,black,[0,.57,-.08],[0,.76,-.107],.176)
  ring(rider,white,0,.665,-.09,.157,.018,1)
  for(const s of [-1,1]){
    bar(body,fabric,[s*.17,.411,.06],[s*.23,.46,-.45],.128,.112)
    bar(body,fabric,[s*.23,.46,-.45],[s*.17,.215,-.81],.112,.074)
    oval(rider,suit,s*.301,.49,-.04,.139,.151,.155)
    const elbow=[s*.424,.278,-.231]
    bar(rider,fabric,[s*.313,.482,-.055],elbow,.121,.091)
    oval(rider,fabric,...elbow,.094,.096,.098)
    bar(rider,suit,elbow,[s*.198,.372,-.56],.092,.069)
    bar(rider,white,[s*.287,.339,-.43],[s*.267,.349,-.459],.09)
    oval(rider,black,s*.185,.374,-.57,.084,.088,.088)
    if(hero){
      pipe(rider,black,.01,[s*.165,.62,.051],[s*.286,.607,.044],[s*.385,.565,.059],[s*.441,.487,-.016])
      pipe(rider,white,.008,[s*.174,.592,.102],[s*.302,.595,.068],[s*.385,.539,.072],[s*.434,.462,.006])
      pipe(rider,fabric,.032,[s*.427,.418,-.086],[s*.406,.387,-.038],[s*.344,.359,-.043])
    }
    pipe(rider,white,.012,[s*.246,.555,.094],[s*.34,.549,.08],[s*.42,.395,-.045],[s*.477,.284,-.192])
  }
  bar(body,rim,[0,.21,-.72],[0,.764,-.47],.028)
  put(body,new T.TorusGeometry(.185,.021,8,32),black,0,.77,-.461,-.55)
  box(body,silver,0,.77,-.46,.35,.047,.041,-.55)
  head.position.set(0,.905,-.114)
  oval(head,pbr(0xffffff,.24,.2,{map:helmetMap(color,id)}),0,0,0,.285,.293,.315)
  oval(head,pbr(0x16253c,.87,.12),0,-.008,-.158,.296,.167,.224)
  ring(head,black,0,-.196,0,.21,.021,1)
  for(const s of [-1,1]){
    bar(head,silver,[s*.275,-.016,-.086],[s*.299,-.016,-.086],.032)
    box(head,black,s*.106,.149,.249,.074,.024,.011,-.54,s*.36)
  }
  box(head,black,0,.046,.316,.128,.029,.009)
  if(hero){
    for(const s of [-1,1]){
      bar(head,rim,[s*.291,-.016,-.086],[s*.303,-.016,-.086],.022)
      pipe(head,black,.008,[s*.284,-.108,-.137],[s*.254,-.136,.034],[s*.193,-.137,.177],[s*.08,-.143,.262],[0,-.144,.277])
      oval(head,black,s*.219,.161,.101,.021,.018,.036)
      for(let j=0;j<3;j++)box(head,black,s*(.145+.018*j),-.13,.215-j*.016,.011,.046,.013,-.32,s*.68,s*-.26)
    }
  }
  weld(body,!hero);weld(rider,!hero);weld(head,!hero)
  const shadow=put(root,new T.PlaneGeometry(3.26,4),new T.MeshBasicMaterial({map:halo,color:0x000000,transparent:true,depthWrite:false,opacity:1.72}),0,.016,.05,-pi/2)
  shadow.layers.set(1)
  return {root,update(c,t){
    const burn=c.boost>0?Math.min(1,c.boost*4)*(.81+.17*Math.sin(t*58)):0
    flame.visible=burn>.01
    flame.scale.setScalar(burn*.74)
    throat.color.setRGB(.075+burn*.8,.012+burn*2,.003+burn*4)
    led.color.setRGB(c.braking?10:5,c.braking?.089:.018,.005)
    body.position.y=.006*Math.sin(t*31)*Math.min(1,c.v/26)
    body.rotation.z=-c.roll*.29
    body.rotation.x=(c.braking?-.025:burn*.012)*Math.min(c.v/10,1)
    rider.rotation.z=c.roll*1.25
    head.rotation.y=-c.steer*.3+Math.sin(t*1.3)*.066
    head.rotation.x=-.102+Math.sin(t*2.37)*.027
    for(const {hub,wheel,rear} of wheels){
      wheel.rotation.x=-c.spin
      if(!rear)hub.rotation.y=-.38*c.steer
    }
  }}
}
