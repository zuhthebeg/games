import * as T from '../beasthunt/vendor/three.module.min.js'
import {L,laps,point,clamp,angle,wrap,tunnel,pickups,pickupRadius} from './course.js?rev=rl10'
import {surface,panorama,radial,rng} from './textures.js?rev=rl10'
import {makeKart} from './kart.js?rev=rl10'
import {city} from './city.js?rev=rl10'
const vec=(...a)=>new T.Vector3(...a)
function road(scene,mirror,low){
  const geo=new T.BufferGeometry(),pos=[],uv=[],idx=[]
  for(let i=0;i<=L;i++){
    for(const d of [-7.72,7.72]){
      const p=point(i,d)
      pos.push(p.x,0,p.z);uv.push(d,i)
    }
    const j=i*2
    if(i<L)idx.push(j,j+1,j+2,j+1,j+3,j+2)
  }
  geo.setIndex(idx)
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  const {roughnessMap,normalMap}=surface('road',512)
  const uniforms={aggregate:{value:roughnessMap},bumps:{value:normalMap},mirror:{value:mirror.texture},
    projection:{value:new T.Matrix4()},clock:{value:0},tail:{value:vec()},axis:{value:new T.Vector2()}}
  const mat=new T.ShaderMaterial({
    uniforms,defines:low?{CHEAP:1}:{},
    vertexShader:`
      varying vec3 world;
      varying vec2 meters;
      void main(){
        world=position; meters=uv;
        gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);
      }`,
    fragmentShader:`
      uniform sampler2D aggregate,bumps,mirror;
      uniform mat4 projection;
      uniform float clock;
      uniform vec3 tail;
      uniform vec2 axis;
      varying vec3 world;
      varying vec2 meters;
      float stripe(float x,float w){return 1.-smoothstep(w,w+max(.004,fwidth(x)),abs(x));}
      void main(){
        vec3 V=cameraPosition-world;
        float depth=length(V);
        V/=depth;
        vec2 tex=world.xz;
        vec3 grain=texture2D(aggregate,tex*.214).rgb;
        vec3 pool=texture2D(aggregate,tex*.046).rgb;
        vec2 bump=texture2D(bumps,tex*.218).rg-.5;
        vec2 rain=texture2D(bumps,tex*.47+clock*vec2(.04,.13)).rg-.5;
        float water=smoothstep(.28,.71,pool.b*.65+grain.b*.35);
        float rough=(.15+.46*grain.g)*(1.-.72*water);
        float x=abs(meters.x);
        float edge=stripe(x-6.94,.089)+stripe(x-6.67,.046);
        float dash=stripe(x-2.43,.092)*step(5.,mod(meters.y,9.));
        float cracks=1.-.46*stripe(mod(meters.y,12.)-.07,.017);
        float wear=smoothstep(.21,.77,grain.r*.69+pool.r*.31);
        vec3 asphalt=vec3(.031,.047,.074)*(.44+grain.r*grain.r)*(.6+.4*pool.g);
        asphalt+=vec3(.55,.315,.066)*edge*wear+vec3(.35,.41,.46)*dash*wear;
        asphalt*=cracks*(1.-.31*water);
        vec2 perturb=(bump*.13+rain*.05+vec2(pool.b-.5,grain.b-.5)*.04)*rough;
        float fres=.065+.935*pow(1.-clamp(V.y,0.,1.),4.);
        vec3 reflected;
        #ifdef CHEAP
          float beam=pow(max(0.,cos((meters.y+x*1.81)*.224)),7.);
          reflected=mix(vec3(.049,.11,.19),vec3(1.,.46,.176),beam)*(.25+grain.b);
          float glint=pow(max(0.,cos((meters.y*.27+x*1.65+perturb.y*28.))),12.);
          reflected+=mix(vec3(.09,.61,.96),vec3(.99,.15,.06),pool.b)*smoothstep(1.,6.,x)*(pool.r*.58+glint*.89);
        #else
          vec4 project=projection*vec4(world,1.);
          vec2 ref=project.xy/project.w*.5+.5;
          vec2 st=ref+perturb*vec2(.65,2.2);
          float tap=.021*rough;
          vec2 bounds=smoothstep(vec2(0.),vec2(.04),min(ref,1.-ref));
          reflected=texture2D(mirror,st).rgb*.5;
          reflected+=texture2D(mirror,st+vec2(.0,tap)).rgb*.25;
          reflected+=texture2D(mirror,st-vec2(.0,tap)).rgb*.25;
          reflected=mix(vec3(.04,.085,.15),reflected,bounds.x*bounds.y);
        #endif
        vec3 color=asphalt+reflected*(.245+.62*fres+.24*water)*(.54+.51*grain.r)*(1.-rough*.84);
        vec2 diff=world.xz-tail.xz;
        float lateral=abs(dot(diff,axis)+perturb.x*3.);
        float along=dot(diff,vec2(-axis.y,axis.x));
        color*=1.-.92*exp(-lateral*lateral*1.83-along*along*.89);
        color+=vec3(1.65,.023,.004)*exp(-pow(abs(lateral-.46)*3.5,2.)-pow(abs(along-1.22)*1.44,2.))*(.28+grain.r*.75);
        gl_FragColor=vec4(mix(color,vec3(.05,.099,.164),1.-exp(-depth*depth*.000081)),1.);
      }`})
  const mesh=new T.Mesh(geo,mat)
  mesh.layers.set(1);scene.add(mesh)
  return uniforms
}
function postProcess(renderer,low){
  const options={type:low?T.UnsignedByteType:T.HalfFloatType}
  const full=new T.WebGLRenderTarget(1,1,options)
  const a=new T.WebGLRenderTarget(1,1,{...options,depthBuffer:false}),b=a.clone()
  const eye=new T.OrthographicCamera(-1,1,1,-1,0,1),quad=new T.Mesh(new T.PlaneGeometry(2,2))
  const vertexShader='varying vec2 v; void main(){ v=uv; gl_Position=vec4(position.xy,0.,1.); }'
  const blur=new T.ShaderMaterial({vertexShader,uniforms:{src:{value:null},stepUV:{value:new T.Vector2()},cut:{value:1}},
    fragmentShader:`
    varying vec2 v;
    uniform vec2 stepUV;
    uniform float cut;
    uniform sampler2D src;
    void main(){
      vec3 sum=vec3(0.);
      for(int i=-5;i<=5;i++){
        float x=float(i);
        vec3 c=texture2D(src,v+stepUV*x).rgb;
        float lum=max(max(c.r,c.g),c.b);
        sum+=c*mix(1.,smoothstep(.51,1.12,lum),cut)*exp(-.108*x*x);
      }
      gl_FragColor=vec4(sum*.187,1.);
    }`})
  const grade=new T.ShaderMaterial({vertexShader,
    uniforms:{src:{value:full.texture},bloom:{value:a.texture},hurt:{value:0},boost:{value:0},contact:{value:0}},
    fragmentShader:`
    varying vec2 v;
    uniform sampler2D src,bloom;
    uniform float hurt,boost,contact;
    void main(){
      vec2 d=v-.5;
      vec3 c=texture2D(src,v).rgb;
      vec3 light=texture2D(bloom,v).rgb;
      c+=light*.56;
      c*=vec3(1.06,1.02,.99);
      c+=vec3(.001,.004,.009);
      float r=dot(d,d);
      c*=1.-.94*r;
      c+=r*r*(hurt*vec3(2.,.11,.03)+boost*vec3(.0,.34,.66));
      float edge=smoothstep(.31,.51,d.x*sign(contact));
      c+=edge*abs(contact)*vec3(.38,.085,.006);
      c=(c*(2.51*c+.03))/(c*(2.43*c+.59)+.14);
      float grain=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.005837))));
      gl_FragColor=vec4(pow(clamp(c,0.,1.),vec3(.4545))+.024*(grain-.5),1.);
    }`})
  function screen(material,dest){
    quad.material=material
    renderer.setRenderTarget(dest);renderer.render(quad,eye)
  }
  return {
    resize(w,h){
      full.setSize(w,h);a.setSize(Math.ceil(w/4),Math.ceil(h/4));b.setSize(a.width,a.height)
    },
    draw(scene,camera,me){
      renderer.setRenderTarget(full);renderer.render(scene,camera)
      blur.uniforms.stepUV.value.set(1/a.width,0)
      blur.uniforms.src.value=full.texture;blur.uniforms.cut.value=1
      screen(blur,b)
      blur.uniforms.stepUV.value.set(0,1/a.height)
      blur.uniforms.src.value=b.texture;blur.uniforms.cut.value=0
      screen(blur,a)
      grade.uniforms.hurt.value=Math.max(0,me.hit*4-1.6,me.shock*2)
      grade.uniforms.contact.value=me.contact/.24
      grade.uniforms.boost.value=Math.min(me.boost*2,1)
      screen(grade,null)
    }
  }
}
// Tapered glints skim the road. Advance by metres travelled, with depth
// testing so even a kart passing very close cuts across them cleanly.
function roadStreaks(scene,low){
  const rand=rng(728),count=low?32:76
  const strips=Array.from({length:count},(_,i)=>({
    x:(i%2?1:-1)*(2.1+rand()*4.7),y:.04+.72*rand()**3,
    offset:rand()*13,length:1.4+rand()*3,width:.009+rand()*.027
  }))
  const geo=new T.BufferGeometry()
  const pos=new T.BufferAttribute(new Float32Array(count*9),3)
  const tint=new T.BufferAttribute(new Float32Array(count*9),3)
  geo.setAttribute('position',pos);geo.setAttribute('color',tint)
  const mesh=new T.Mesh(geo,new T.MeshBasicMaterial({
    vertexColors:true,transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide
  }))
  mesh.material.forceSinglePass=true
  mesh.layers.set(1);mesh.frustumCulled=false;scene.add(mesh)
  return (cam,yaw,s,rush)=>{
    mesh.visible=rush>.01
    if(!mesh.visible)return
    mesh.position.set(cam.position.x,0,cam.position.z)
    mesh.rotation.y=-yaw
    const halfWidth=1/cam.projectionMatrix.elements[0]
    for(let i=0;i<count;i++){
      const a=strips[i],j=i*3
      const x=a.x*Math.min(1,halfWidth*1.16),z=wrap(a.offset-s,13)
      const edge=Math.abs(x)/halfWidth
      const end=Math.min(z+a.length*(.48+rush),edge*2.45)
      const glow=rush*clamp((end-z)*.6,0,1)*clamp(1-z/11,0,1)
      pos.setXYZ(j,x,a.y,-end)
      pos.setXYZ(j+1,x,a.y-a.width,-z)
      pos.setXYZ(j+2,x,a.y+a.width,-z)
      tint.setXYZ(j+1,glow*(i%3?.48:1),glow*.79,glow*(i%3?1.2:.42))
      tint.setXYZ(j+2,glow*.26,glow*.48,glow*.72)
    }
    pos.needsUpdate=tint.needsUpdate=true
  }
}
function weather(scene,halo,low){
  const rand=rng(339),count=low?720:2200
  const rainGeo=new T.BufferGeometry(),rain=new Float32Array(count*6)
  const seed=Array.from({length:count},()=>[rand()*42-21,rand()*15,rand()*42-21])
  const attr=new T.BufferAttribute(rain,3)
  rainGeo.setAttribute('position',attr)
  const lines=new T.LineSegments(rainGeo,new T.LineBasicMaterial({color:0xb1d2e7,transparent:true,opacity:.185,depthWrite:false,blending:T.AdditiveBlending}))
  lines.layers.set(1);lines.frustumCulled=false;scene.add(lines)
  const amount=low?210:580
  const mist=new T.InstancedMesh(new T.PlaneGeometry(),new T.MeshBasicMaterial({map:halo,blending:T.AdditiveBlending,transparent:true,depthWrite:false}),amount)
  mist.layers.set(1);mist.frustumCulled=false;scene.add(mist)
  const dummy=new T.Object3D(),color=new T.Color()
  return (cars,cam,t,reduced)=>{
    for(let i=0;i<count;i++){
      const [u,y,v]=seed[i],h=wrap(y-t*(10+i%6),15)
      const x=wrap(u-cam.position.x-t*1.6,42)-21,z=wrap(v-cam.position.z,42)-21
      attr.setXYZ(i*2,x,h,z);attr.setXYZ(i*2+1,x+.046,h-.34,z+.031)
    }
    lines.visible=!tunnel(wrap(cars[0].s,L))
    attr.needsUpdate=true;lines.position.set(cam.position.x,0,cam.position.z)
    let n=0
    for(const c of cars){
      if(c.v<4)continue
      const spray=reduced?0:clamp((c.v-20)/26,0,1)
      const intensity=Math.min(1.9,c.v/28+Math.abs(c.slip)*2.5)
      for(let i=0;i<amount/5;i++){
        const [x,y,z]=seed[i+91],f=wrap(t*2.35+i*.371,1)
        const side=i%2?1:-1,jet=!c.id&&i%4<2&&!reduced
        const p=point(c.s-.82-f*(c.id?6:2.83),c.d+side*(.74+f*(.54+spray*.72))+f*x*.023-c.slip*(.98+f))
        dummy.position.set(p.x,.04+f*y*(.054+spray*.065*(1-f)),p.z)
        dummy.quaternion.copy(cam.quaternion)
        const scale=(.08+f*(.59+z*.012))*intensity*(1+spray*.28)
        if(jet){
          dummy.rotateZ(-side*(.68-y*.032))
          dummy.scale.set(scale*(.32+spray+z*.01),scale*(.075+.18*(1-spray)),1)
        }else dummy.scale.set(scale,Math.min(scale*(i%3?1:.37),dummy.position.y*2.6),1)
        dummy.updateMatrix();mist.setMatrixAt(n,dummy.matrix)
        const tint=c.boost?0x72ebff:i%4?0xb4cee8:0xff5040
        mist.setColorAt(n++,color.set(jet?0xc7edff:tint).multiplyScalar((1-f)*(.53+(jet?spray:0))))
      }
    }
    mist.count=n;mist.instanceMatrix.needsUpdate=true
    if(n)mist.instanceColor.needsUpdate=true
  }
}
// Reuse one illuminated arch. Switch the floating badge at the next crossing.
function pickupGate(scene){
  const box=new T.BoxGeometry(),dummy=new T.Object3D()
  const mat=new T.MeshBasicMaterial()
  const arch=new T.InstancedMesh(box,mat,20),badge=new T.InstancedMesh(box,mat,10)
  const root=new T.Group()
  root.add(arch,badge);scene.add(root)
  arch.count=badge.count=0
  function bar(mesh,color,x,y,z,w,h,depth,angle=0){
    dummy.position.set(x,y,z);dummy.scale.set(w,h,depth);dummy.rotation.z=angle
    dummy.updateMatrix()
    mesh.setMatrixAt(mesh.count,dummy.matrix)
    mesh.setColorAt(mesh.count++,color)
  }
  const lime=new T.Color(.66,1.7,.035),pink=new T.Color(2.4,.055,.55)
  const lit=new T.Color(0xffffff),dark=new T.Color(0x071b20)
  const edge=pickupRadius
  for(const side of [-1,1]){
    const x=side*edge
    bar(arch,dark,x,1.43,0,.21,2.86,.26)
    bar(arch,lit,x,1.43,.14,.13,2.8,.04)
    bar(arch,lit,x-side*.31,3.13,0,.99,.16,.22,side*-.79)
    bar(arch,lit,side*.91,3.46,0,1.18,.12,.19)
    bar(arch,lit,x*.98,.022,1.3,.14,.028,2.6)
    for(let i=0;i<3;i++)bar(arch,lit,x*.98,.022,3.4+i*.94,.14,.028,.57)
  }
  bar(arch,lit,0,.025,0,edge*2,.035,.35)
  const tilt=Math.PI/4
  bar(badge,lit,0,0,0,1.95,1.95,.29,tilt)
  bar(badge,dark,0,0,.08,1.68,1.68,.24,tilt)
  for(const side of [-1,1])for(const y of [-.25,.25]){
    bar(badge,lit,side*.29,y,.23,.8,.24,.09,-side*.54)
  }
  const bull=new T.Mesh(new T.RingGeometry(.49,.67,32),mat)
  const dot=new T.Mesh(new T.CircleGeometry(.23,16),mat)
  bull.position.z=dot.position.z=.24
  badge.add(bull,dot)
  return (race,t,title)=>{
    const c=race.me
    const gate=pickups.find(g=>wrap(g.s-c.s,L)<100)
    root.visible=!title&&!!gate&&c.s+wrap(gate.s-c.s,L)<L*laps
    if(!root.visible)return
    const p=point(gate.s,gate.d)
    root.position.set(p.x,0,p.z);root.rotation.y=-p.a
    badge.position.y=3.46+.09*Math.sin(5*t)
    const pulse=gate.item==='pulse'
    bull.visible=dot.visible=pulse
    badge.count=pulse?2:6
    mat.color.copy(pulse?pink:lime).multiplyScalar(race.canPick(c,gate)?1:.23)
  }
}
// One effect pool per target. A shot arcs above the helmets and drops onto
// the locked line. The expanding rings on impact follow the struck kart.
function pulseEffects(scene){
  const pink=new T.MeshBasicMaterial({color:new T.Color(3,.025,.54),side:T.DoubleSide})
  const cyan=new T.MeshBasicMaterial({color:new T.Color(.03,2.3,3),side:T.DoubleSide})
  // Bright rim, transparent centre so the driver can still see the braking line.
  const shell=new T.SphereGeometry(1,24,12,0,Math.PI*2,0,Math.PI*.59)
  const glass=new T.ShaderMaterial({
    transparent:true,depthWrite:false,blending:T.AdditiveBlending,
    vertexShader:`
      varying float edge;
      void main(){
        vec4 p=modelViewMatrix*vec4(position,1.);
        edge=1.-max(0.,dot(normalize(normalMatrix*normal),normalize(-p.xyz)));
        gl_Position=projectionMatrix*p;
      }`,
    fragmentShader:`
      varying float edge;
      void main(){gl_FragColor=vec4(.025,1.7,2.4,.045+.86*pow(edge,4.));}`
  })
  const white=new T.MeshBasicMaterial({color:new T.Color(3,1.6,2)})
  const ring=new T.RingGeometry(.87,1,32),core=new T.OctahedronGeometry(.22)
  const lock=new T.Mesh(ring,pink),dot=new T.Mesh(core,white)
  lock.add(dot);scene.add(lock)
  const pool=Array.from({length:5},()=>{
    const orb=new T.Mesh(core,white)
    const wave=new T.Mesh(ring,pink),echo=new T.Mesh(ring,pink)
    const dome=new T.Mesh(shell,glass)
    dome.scale.set(1.39,1.48,1.96)
    scene.add(orb,wave,echo,dome)
    return {orb,wave,echo,dome}
  })
  return (race,cam)=>{
    const target=race.target(race.me)
    lock.visible=!!target
    if(target){
      const p=point(target.s,target.d)
      lock.position.set(p.x,2.12,p.z)
      lock.scale.setScalar(.3+(target.s-race.me.s)*.014)
      lock.quaternion.copy(cam.quaternion)
      // Keep the entire ring in view even when the target is alongside on a phone.
      cam.worldToLocal(lock.position)
      const limit=Math.max(0,-lock.position.z*.95/cam.projectionMatrix.elements[0]-lock.scale.x)
      lock.position.x=clamp(lock.position.x,-limit,limit)
      cam.localToWorld(lock.position)
    }
    for(const c of race.cars){
      const {orb,wave,echo,dome}=pool[c.id]
      dome.visible=!!c.shield
      if(dome.visible){
        const p=point(c.s,c.d)
        dome.position.set(p.x,.43,p.z)
        dome.rotation.y=-(p.a+c.heading+c.slip)
      }
      const shot=race.pulses.find(p=>p.target===c.id)
      // A pursuer's shot can cross the chase camera. Keep the near plane clear.
      const visible=shot&&shot.s>race.me.s-1.8
      orb.visible=!!visible
      wave.visible=echo.visible=!!visible||!!c.shock||!!c.block
      wave.material=echo.material=c.block?cyan:pink
      if(shot){
        const p=point(shot.s,shot.d),f=1-shot.left/shot.duration
        orb.position.set(p.x,c.id?1.28+.86*Math.sin(f*Math.PI):.54,p.z)
        orb.rotation.y=f*10
        wave.position.copy(orb.position)
        wave.quaternion.copy(cam.quaternion)
        wave.scale.setScalar(.31+.07*Math.sin(f*16))
        echo.position.copy(orb.position)
        echo.quaternion.copy(cam.quaternion)
        echo.rotation.x=1.1
        echo.rotation.z=f*9
        echo.scale.setScalar(.51)
      }else if(c.shock||c.block){
        const p=point(c.s,c.d),f=1-(c.shock||c.block)/.48
        wave.position.set(p.x,.24+1.52*f,p.z)
        echo.position.set(p.x,.08,p.z)
        wave.rotation.set(-Math.PI/2,0,0)
        echo.rotation.copy(wave.rotation)
        wave.scale.setScalar(1.07+.71*f)
        echo.scale.setScalar(1.22+2.2*f)
      }
    }
  }
}
export function createView(canvas){
  const renderer=new T.WebGLRenderer({canvas,antialias:false,alpha:false,powerPreference:'high-performance'})
  const pref=new URLSearchParams(location.search).get('lowfx')
  const canMirror=renderer.extensions.has('EXT_color_buffer_float')
  const low=!canMirror||pref==='1'||(pref!=='0'&&matchMedia('(pointer:coarse)').matches)
  renderer.info.autoReset=false
  const scene=new T.Scene(),cam=new T.PerspectiveCamera(60,1,.057,280),refCam=cam.clone()
  cam.layers.enable(1)
  scene.background=new T.Color(0x395574)
  scene.fog=new T.FogExp2(0x405a75,.0093)
  scene.environment=panorama()
  scene.environmentIntensity=1.13
  const hemi=new T.HemisphereLight(0xc2e3ff,0x845667,1.08),sun=new T.DirectionalLight(0xffe6c1,2.28)
  const rim=new T.DirectionalLight(0x73caff,3.4)
  sun.position.set(5,7,3);rim.position.set(-5,4,-5)
  const brake=new T.PointLight(0xff1802,2.5,2.9),key=new T.PointLight(0xffcab0,7,6)
  scene.add(hemi,sun,rim,brake,key)
  const halo=radial()
  const mirror=new T.WebGLRenderTarget(1,1,{type:low?T.UnsignedByteType:T.HalfFloatType})
  const roadFX=road(scene,mirror,low),stream=city(scene,halo,low),rain=weather(scene,halo,low)
  const streaks=roadStreaks(scene,low),motion=matchMedia('(prefers-reduced-motion: reduce)')
  const showPickup=pickupGate(scene),showPulses=pulseEffects(scene)
  const models=Array.from({length:5},(_,i)=>makeKart(i,halo))
  for(const m of models)scene.add(m.root)
  const post=postProcess(renderer,low)
  let scale=1,frames=0,cost=0
  let speed=0,pull=0,kick=0,alongside=0,bend=0,rush=0,rear=0
  function resize(){
    const w=Math.max(innerWidth,1),h=Math.max(innerHeight,1)
    const dpr=Math.min(Math.max(low?1:1.19,devicePixelRatio),low?1.4:1.65,Math.sqrt((low?920000:2200000)/(w*h)))*scale
    renderer.setSize(Math.round(w*dpr),Math.round(h*dpr),false)
    cam.aspect=w/h
    post.resize(canvas.width,canvas.height)
    if(!low)mirror.setSize(Math.round(canvas.width*.61),Math.round(canvas.height*.61))
  }
  resize()
  window.addEventListener('resize',resize)
  function draw(race,t,title,dt){
    const c=race.me,p=point(c.s,c.d)
    if(dt>0&&dt<3&&!title){
      cost+=dt
      if(++frames===45){
        const next=clamp(scale+(cost>1.19?-.11:cost<.8?.04:0),.56,1)
        if(next!==scale){scale=next;resize()}
        frames=cost=0
      }
    }
    renderer.info.reset()
    stream(c.s)
    showPickup(race,t,title)
    for(const car of race.cars){
      const obj=models[car.id],v=point(car.s,car.d)
      obj.root.visible=!car.id||(!title&&Math.abs(wrap(car.s-c.s+L/2,L)-L/2)<(low?63:100))
      if(!obj.root.visible)continue
      obj.root.position.set(v.x,0,v.z)
      obj.root.rotation.y=-(v.a+car.heading+car.slip)
      obj.update(car,t)
    }
    const home=models[0].root
    const m=wrap(c.s,L)
    const shade=tunnel(m)?Math.min(1,(m-716)/9,(836-m)/9):0
    sun.intensity=2.28-shade*1.9
    rim.intensity=3.4+shade*Math.sin(m*.79)*2
    scene.environmentIntensity=1.13-shade*.56
    const local=(x,y,z)=>vec(x,y,z).applyAxisAngle(vec(0,1,0),home.rotation.y).add(home.position)
    brake.intensity=c.braking?5.5:2.5
    brake.position.copy(local(0,.445,1.39))
    key.position.copy(local(1.8,2.381,.71));key.color.set(c.boost?0x56deff:0xffcab0)
    roadFX.tail.value.copy(home.position)
    roadFX.axis.value.set(Math.cos(home.rotation.y),-Math.sin(home.rotation.y))
    roadFX.clock.value=t
    const focus=vec()
    const reduced=motion.matches
    if(title||!race.time||reduced)speed=pull=kick=alongside=bend=rush=rear=0
    if(title){
      const portrait=cam.aspect<=1
      cam.fov=portrait?56:Math.max(39,61/cam.aspect)
      const clock=reduced?0:t
      const a=.684+Math.sin(clock*.197)*.068,dist=portrait?Math.max(4.18,3.03/cam.aspect):3.86
      cam.position.copy(local(Math.sin(a)*dist,.855+Math.sin(clock*.38)*.063,Math.cos(a)*dist))
      focus.copy(local(0,portrait?.69:.604,0))
      cam.setViewOffset(innerWidth,innerHeight,portrait?-innerWidth*.027:-innerWidth*.179,portrait?innerHeight*.009:-innerHeight*.033,innerWidth,innerHeight)
    }else{
      cam.clearViewOffset()
      const portrait=cam.aspect<1,look=angle(point(c.s+14).a-p.a)
      if(!reduced){
        const ease=1-Math.exp(-Math.min(.15,dt)*8)
        // The lag in filtered velocity gives a brief extra pull on acceleration.
        speed+=(c.v-speed)*ease
        pull+=(clamp((c.v-speed)/3,0,1)-pull)*ease
        kick+=((c.boost?1:0)-kick)*ease
        bend+=(clamp(Math.abs(look)*3.4,0,1)-bend)*ease
        let near=0,behind=0
        for(const rival of race.cars){
          if(!rival.id)continue
          const gap=c.s-rival.s,side=rival.d-c.d
          const weight=clamp((4-Math.abs(gap))/2.8,0,1)*clamp(3.6-Math.abs(side),0,1)
          near+=clamp(side,-1,1)*weight
          // Lift above a helmet crossing under the chase camera.
          const tail=clamp(1.65-Math.abs(side),0,1)*clamp(2.4-Math.abs(gap-3.5),0,1)
          behind=Math.max(behind,tail)
        }
        alongside+=(clamp(near,-1,1)-alongside)*ease
        rear+=(behind-rear)*(1-Math.exp(-Math.min(.15,dt)*(behind>rear?12:5)))
        rush=clamp((speed-24)/29+kick*.25,0,1)
      }
      const pace=speed/48,pass=Math.abs(alongside)
      const rot=p.a+c.heading*.48+c.slip*.18+look*.14
      const aim=rot+look*.44+alongside*(portrait?.072:.045)
      const back=(portrait?4.85:4.34+Math.max(0,cam.aspect-1.75)*.74)-.24*pace+.24*kick+.15*pull
      const shake=reduced?0:Math.max(0,c.hit-.35)*.32
      const lift=.68*rear*(1-.55*bend)
      const height=reduced?1.644:1.55-.24*pace+.48*bend+lift
      cam.position.set(p.x-back*Math.sin(rot),height+Math.sin(t*80)*shake,p.z+back*Math.cos(rot))
      focus.set(p.x+7*Math.sin(aim),height-(reduced?.527:.26+.56*bend+lift*1.98)+shake*Math.cos(t*110),p.z-7*Math.cos(aim))
      const base=portrait?75:clamp(76-cam.aspect*9,54,66)
      cam.fov=base+(reduced?0:(portrait?.8:1)*(-3.5+11*pace*pace+2.8*pull+5*kick+3.5*pass))
    }
    cam.updateProjectionMatrix();cam.lookAt(focus)
    if(!title&&!reduced)cam.rotateZ(c.roll*.12)
    streaks(cam,p.a,c.s,rush)
    showPulses(race,cam)
    rain(race.cars.filter(car=>models[car.id].root.visible),cam,t,reduced)
    if(!low){
      refCam.projectionMatrix.copy(cam.projectionMatrix)
      refCam.position.copy(cam.position);refCam.position.y*=-1
      refCam.up.set(0,1,0).applyQuaternion(cam.quaternion);refCam.up.y*=-1
      focus.y*=-1;refCam.lookAt(focus)
      renderer.setRenderTarget(mirror);renderer.render(scene,refCam)
      roadFX.projection.value.multiplyMatrices(refCam.projectionMatrix,refCam.matrixWorldInverse)
    }
    post.draw(scene,cam,c)

  }
  return {canMirror,draw,info:()=>({low,scale,width:canvas.width,height:canvas.height,fov:cam.fov,eyeHeight:cam.position.y,rush,calls:renderer.info.render.calls,triangles:renderer.info.render.triangles})}
}
