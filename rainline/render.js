import * as T from '../beasthunt/vendor/three.module.min.js'
import {L,point,clamp,angle,wrap,tunnel} from './course.js'
import {surface,panorama,radial,rng} from './textures.js'
import {makeKart} from './kart.js'
import {city} from './city.js'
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
    uniforms:{src:{value:full.texture},bloom:{value:a.texture},hurt:{value:0},boost:{value:0}},
    fragmentShader:`
    varying vec2 v;
    uniform sampler2D src,bloom;
    uniform float hurt,boost;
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
      grade.uniforms.hurt.value=Math.max(0,me.hit*4-1.6)
      grade.uniforms.boost.value=Math.min(me.boost*2,1)
      screen(grade,null)
    }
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
  const dummy=new T.Object3D()
  return (cars,cam,t)=>{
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
      const intensity=c.v/28+Math.abs(c.slip)*2.5
      for(let i=0;i<amount/5;i++){
        const [x,y,z]=seed[i+91],f=wrap(t*2.35+i*.371,1)
        const p=point(c.s-.82-f*(c.id?6:2.83),c.d+(i%2?1:-1)*(.74+f*.54)+f*x*.023-c.slip*(.98+f))
        dummy.position.set(p.x,.04+f*y*.054,p.z)
        dummy.quaternion.copy(cam.quaternion)
        const scale=(.08+f*(.59+z*.012))*intensity
        dummy.scale.set(scale,scale*(i%3?1:.37),1);dummy.updateMatrix();mist.setMatrixAt(n,dummy.matrix)
        const tint=c.boost?0x72ebff:i%4?0xb4cee8:0xff5040
        mist.setColorAt(n++,new T.Color(tint).multiplyScalar((1-f)*.53))
      }
    }
    mist.count=n;mist.instanceMatrix.needsUpdate=true
    if(n)mist.instanceColor.needsUpdate=true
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
  const models=Array.from({length:5},(_,i)=>makeKart(i,halo))
  for(const m of models)scene.add(m.root)
  const post=postProcess(renderer,low)
  let scale=1,frames=0,cost=0,kick=0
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
    kick+=((c.boost>0?1:0)-kick)*(1-Math.exp(-Math.min(.1,dt)*8))
    if(title){
      const portrait=cam.aspect<=1
      cam.fov=portrait?56:Math.max(39,61/cam.aspect)
      const a=.684+Math.sin(t*.197)*.068,dist=portrait?Math.max(4.18,3.03/cam.aspect):3.86
      cam.position.copy(local(Math.sin(a)*dist,.855+Math.sin(t*.38)*.063,Math.cos(a)*dist))
      focus.copy(local(0,portrait?.69:.604,0))
      cam.setViewOffset(innerWidth,innerHeight,portrait?-innerWidth*.027:-innerWidth*.179,portrait?innerHeight*.009:-innerHeight*.033,innerWidth,innerHeight)
    }else{
      cam.clearViewOffset()
      const look=angle(point(c.s+9).a-p.a)
      const rot=p.a+c.heading*.53+c.slip*.21+look*.26
      const back=(cam.aspect<1?4.76:4.34+Math.max(0,cam.aspect-1.75)*.74)+.37*kick
      const shake=Math.max(0,c.hit-.35)*.32
      cam.position.set(p.x-back*Math.sin(rot),1.644+Math.sin(t*80)*shake,p.z+back*Math.cos(rot))
      focus.set(p.x+7*Math.sin(rot+look*.29),1.117+shake*Math.cos(t*110),p.z-7*Math.cos(rot+look*.29))
      cam.fov=(cam.aspect<1?75:clamp(76-cam.aspect*9,54,66))+kick*7
    }
    cam.updateProjectionMatrix();cam.lookAt(focus)
    if(!title)cam.rotateZ(c.roll*.12)
    rain(race.cars.filter(car=>models[car.id].root.visible),cam,t)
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
  return {canMirror,draw,info:()=>({low,scale,width:canvas.width,height:canvas.height,calls:renderer.info.render.calls,triangles:renderer.info.render.triangles})}
}
