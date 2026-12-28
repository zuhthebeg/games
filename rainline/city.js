import * as T from '../beasthunt/vendor/three.module.min.js'
import {point,L,tunnel,district,gates,wrap,angle} from './course.js?rev=rl10'
import {rng,canvas,surface} from './textures.js?rev=rl10'
const pi=Math.PI
const palette=['#ff562a','#00dcff','#ffac47','#efebcf','#ff365e','#80b8ff','#60ffe2','#eb5941']
const names=['한빛 전자','서울 24시','동해약국','청운식당','밤거리','은하호텔','스피드 세차','대성모터스',
  '고기마을','국수집','꽃시장','다복상회','다온문고','별빛노래방','세탁소','문방구',
  '해진수산','대교물류','항구횟집','오션타워','진성산업','바다마트','합동운수','서해창고']
function atlas(w,h,n,paint){
  return canvas(w*n,h*n,c=>{
    for(let i=0;i<n*n;i++){
      c.save();c.translate(i%n*w,Math.floor(i/n)*h)
      c.beginPath();c.rect(0,0,w,h);c.clip()
      paint(c,i,w,h);c.restore()
    }
  })
}
function signs(vertical){
  return atlas(vertical?112:512,vertical?416:112,6,(c,i,w,h)=>{
    let str=names[i]||['한빛대로  ↑','청운시장  ↗','달빛터널','해진부두  ↑','RAINLINE','인코스','터보','07','출구   EXIT','차량 진입 금지','한빛역','결승선'][i-24]
    const col=i===29?'#b14609':i===30?'#007e9d':i>=24?'#166977':palette[i%8],lit=i%3===1||i>=24
    c.fillStyle=lit?col:'#131b27';c.fillRect(0,0,w,h)
    c.lineWidth=3;c.strokeStyle=c.fillStyle=lit?'#fff3d6':col
    c.strokeRect(5,5,w-10,h-10)
    c.textAlign='center';c.textBaseline='middle'
    if(vertical){
      str=str.replace(/ /g,'').slice(0,4)
      c.font='900 85px sans-serif'
      ;[...str].forEach((ch,i)=>c.fillText(ch,w/2,h*(i+.49)/str.length,w*.84))
    }else{
      c.font='900 76px sans-serif';c.fillText(str,w*.5,h*.505,w*.9)
    }
  })
}
function facades(rand){
  return atlas(384,512,4,(c,i,w,h)=>{
    c.fillStyle=['#263449','#394454','#302f3b','#172638'][i%4];c.fillRect(0,0,w,h)
    const dx=[48,24,32,64][i%4],dy=[32,64,32,32][i%4]
    for(let y=0;y<h;y+=dy){
      c.fillStyle='#101927';c.fillRect(0,y,w,dy*.88)
      c.fillStyle='#526170';c.fillRect(0,y+dy-1,w,1)
      for(let x=0;x<w;x+=dx){
        const lit=rand()<[.32,.62,.18,.41][i%4]
        c.fillStyle=lit?['#ffdda7','#a5c8da','#748faa','#db955e','#e1f1f7'][Math.floor(rand()*5)]:'#273547'
        c.fillRect(x+2,y+3,dx-5,dy*.64)
        c.fillStyle='rgba(10,20,34,'+(rand()*.67)+')';c.fillRect(x+2,y+4,dx-4,dy*.66)
        c.fillStyle='#132239';c.fillRect(x+dx*.46,y+1,2,dy*.75)
        if(rand()<.5)c.fillRect(x+1,y+6,dx-2,3)
        if(rand()<.31)c.fillRect(x+6,y+dy*.32,dx*.33,dy*.37)
      }
    }
    for(let j=0;j<8000;j++){
      c.fillStyle='rgba(1,13,21,.21)';c.fillRect(rand()*w,rand()*h,2,7)
    }
  })
}
function shops(rand){
  return atlas(512,224,4,(c,i,w,h)=>{
    c.fillStyle='#101622';c.fillRect(0,0,w,h)
    if(i===4||i===9||i===14){
      c.fillStyle='#434958';c.fillRect(6,0,w-12,h)
      for(let j=0;j<h;j+=9){
        c.fillStyle='#1e2332';c.fillRect(6,j,w-12,3)
        c.fillStyle='#646979';c.fillRect(6,j+3,w-12,1)
      }
      c.fillStyle='#c4beb5';c.font='900 48px sans-serif';c.fillText('주차 금지',146,121)
      return
    }
    const col=['#ffd399','#77acbd','#f3d8ac','#78a4c0'][i%4]
    for(let x=6;x<w;x+=84){
      const g=c.createLinearGradient(0,0,0,h)
      g.addColorStop(0,col);g.addColorStop(1,'#292e39')
      c.fillStyle=g;c.fillRect(x,6,78,204)
      c.fillStyle='#fff9db';c.fillRect(x,14,78,5)
      for(let y=84;y<198;y+=38){
        c.fillStyle='#23212c';c.fillRect(x,y,78,6)
        for(let j=0;j<10;j++){
          c.fillStyle=['#554041','#334656','#d56e4a','#998777','#d4aa78'][Math.floor(rand()*5)]
          c.fillRect(x+j*8,y-4,6,-rand()*24)
        }
      }
      c.fillStyle='#0e172790';c.fillRect(x+4,21,rand()*40,181)
      if(rand()<.42){
        c.fillStyle=palette[i%8];c.fillRect(x+20,61,49,75)
        c.fillStyle='#fff7e5';c.font='900 19px sans-serif';c.fillText('영업',x+23,85)
        c.fillRect(x+23,94,38,4);c.fillRect(x+23,104,24,3)
      }
    }
  })
}
export function city(scene,halo,low){
  const random=rng(721)
  const plain=new T.MeshBasicMaterial()
  const concrete=new T.MeshStandardMaterial({roughness:.93,metalness:.08,...surface('concrete')})
  const steel=new T.MeshStandardMaterial({roughness:.56,metalness:.63,...surface('steel',128)})
  const light=new T.MeshBasicMaterial()
  const additive=map=>new T.MeshBasicMaterial({map,transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide})
  const glow=additive(halo)
  const shaft=additive(canvas(128,256,(c,w,h)=>{
    for(let y=0;y<h;y++){
      const r=4+60*y/h,g=c.createLinearGradient(64-r,0,64+r,0)
      g.addColorStop(0,'#fff0');g.addColorStop(.5,'rgba(255,255,255,'+(.49*(1-y/h)**1.8)+')');g.addColorStop(1,'#fff0')
      c.fillStyle=g;c.fillRect(0,y,w,1)
    }
  }))
  function mapped(map,n){
    const m=new T.MeshBasicMaterial({map})
    m.userData.n=n
    m.onBeforeCompile=shader=>{
      shader.vertexShader='attribute vec2 cell;\n'+shader.vertexShader.replace('#include <uv_vertex>',
        '#include <uv_vertex>\nvMapUv=(cell+0.006+uv*0.988)/'+n+'.0;')
    }
    m.customProgramCacheKey=()=>String(n)
    return m
  }
  const wall=mapped(facades(random),4),shop=mapped(shops(random),4)
  const sign=mapped(signs(false),6),vertical=mapped(signs(true),6)
  const batches=new Map(),chunks=[]
  const cube=new T.BoxGeometry(),quad=new T.PlaneGeometry(),dummy=new T.Object3D()
  let group
  function add(m,p,y,w,h,l,color,rotation=0,cell=0,roll=0,pitch=0){
    const key=m.uuid+(l?'b':'p')
    if(!batches.has(key))batches.set(key,{m,geo:l?cube:quad,items:[]})
    dummy.position.set(p.x,y,p.z)
    dummy.rotation.set(pitch,rotation-p.a,roll,'YXZ')
    dummy.scale.set(w,h,l||1)
    dummy.updateMatrix()
    batches.get(key).items.push([dummy.matrix.clone(),new T.Color(color),cell])
  }
  function flush(){
    for(const {m,geo,items} of batches.values()){
      const mesh=new T.InstancedMesh(m.userData.n?geo.clone():geo,m,items.length)
      const cells=[],n=m.userData.n
      items.forEach(([matrix,color,id],i)=>{
        mesh.setMatrixAt(i,matrix);mesh.setColorAt(i,color)
        if(n)cells.push(id%n,n-1-Math.floor(id/n))
      })
      if(n)mesh.geometry.setAttribute('cell',new T.InstancedBufferAttribute(new Float32Array(cells),2))
      group.add(mesh)
    }
    batches.clear()
  }
  const bright=(col,k=2)=>new T.Color(col).multiplyScalar(k)
  function bridge(s,id){
    for(const q of [-1,1])add(steel,point(s,8.22*q),3.9,.24,7.8,.33,0xa7b0b5)
    add(steel,point(s),7.35,16.9,.33,.34,0xc3c4bb)
    add(sign,point(s+.25),6.91,8.9,1.99,0,bright(0xffffff,1.36),0,id)
    add(plain,point(s+.35),6.89,9,2.06,.16,0x172130)
    for(let j=-1;j<=1;j++){
      const p=point(s,j*1.12)
      add(plain,p,5.46,.99,.384,.21,0x12161c)
      for(let i=-1;i<=1;i++)add(light,point(s-.12,j*1.12+i*.298),5.46,.204,.2,.036,i===1?bright(0x22ff9c,4):0x67332a)
      add(glow,point(s-.21,j*1.12+.3),5.46,2,1.87,0,0x158963)
    }
  }
  function lamp(s,q){
    const x=8.48*q,warm=(s%4===0||district(s)===1),col=warm?0xffb262:0xbbeaff
    add(steel,point(s,x),4.34,.145,8.68,.145,0x818993)
    add(steel,point(s,x-q*1.56),8.61,3.29,.104,.124,0x818993)
    add(light,point(s,x-q*3),8.515,1.53,.136,.36,bright(col,5))
    add(glow,point(s-.4,x-q*3),8.43,7.6,6.6,0,bright(col,.66))
    add(shaft,point(s,x-q*3.44),4.16,6.3,8.7,0,bright(col,.41),0,0,-q*.122)
    add(glow,point(s,q*5),.025,7.8,15,0,bright(col,.085),0,0,0,-pi/2)
  }
  function street(s,q){
    const p=point(s),zone=district(s)
    if(q*p.k>.029)return
    const span=14*(1-q*p.k*12),x=q*(12.7+random()*1.5),rot=-q*pi/2
    const height=(zone===1?9:zone===3?16:29)+random()*(zone===1?19:48)
    const id=(zone===1?8:zone===3?16:0)+Math.floor(random()*8)
    add(plain,point(s,x+q*6),height/2,12,height,span,0x182331)
    for(let y=5;y<height;y+=22){
      const h=Math.min(22,height-y)
      add(wall,point(s,x-q*.056),y+h/2,span,h,0,bright(0xffffff,1.15),rot,Math.floor(random()*16))
      add(concrete,point(s,x-q*.22),y,1,.49,span,0x5d6169)
    }
    for(let j=-1;j<=1;j++)add(steel,point(s+j*6.4,x-q*.25),height*.5,.38,height,.34,0x45586c)
    add(shop,point(s,x-q*.14),1.89,span*.95,3.37,0,bright(0xffffff,1.5),rot,id%16)
    add(plain,point(s,x-q*.59),4.1,.65,1.5,span,0x1c242b)
    add(sign,point(s,x-q*.94),4.1,Math.min(span*.88,9),1.37,0,bright(0xffffff,2.24),rot,id)
    if(zone===1||id%3===1){
      const fabric=zone===1?0x993926:0x1b424b
      add(plain,point(s,x-q*1.14),3.09,1.82,.138,span*.96,fabric,0,0,q*.199)
      add(plain,point(s,x-q*2.02),2.79,.082,.31,span*.96,fabric)
      for(let i=0;i<7;i++)add(plain,point(s-5.85+1.91*i,x-q*2.074),2.79,.052,.31,.265,0xcfb89c)
    }
    add(light,point(s,x-q*.86),3.32,.16,.064,span*.97,bright(palette[id%8],2))
    for(let j=0;j<(zone===1?3:2);j++){
      const ss=s-5+j*4.9,px=x-q*(1.44+random()*.5),y=6.92+random()*6
      const num=(id+j*3)%24
      add(plain,point(ss,px),y,1.56,5.73,.34,0x202335)
      add(vertical,point(ss-.194,px),y,1.47,5.6,0,bright(0xffffff,2.42),q*.17,num)
      add(glow,point(ss-.51,px),y,4.5,10,0,bright(palette[num%8],.24))
    }
    for(let i=0;i<3;i++){
      const ss=s-5+i*4
      add(concrete,point(ss,x-q*.44),1.78,.66,3.4,.34,0x6f7581)
      add(steel,point(ss,q*9.66),.57,.14,.86,.14,0x8b9391)
      add(light,point(ss,q*9.66),.88,.16,.08,.16,0xffb768)
    }
    // Parcels, utility cabinets and cable spans over the shop awnings.
    add(concrete,point(s+4,q*10.69),.866,1.05,1.4,1.8,0x696973)
    add(steel,point(s+4,q*10.69),1.63,1.16,.105,1.94,0x515f62)
    for(let i=0;i<3;i++){
      const y=7+i*.34
      add(plain,point(s-3.5,q*9.35),y,.045,.047,7.4,0x101421,0,0,0,-.111)
      add(plain,point(s+3.5,q*9.35),y,.045,.047,7.4,0x101421,0,0,0,.111)
    }
    add(steel,point(s+7,q*9.35),4.48,.16,8.96,.16,0x56606a)
  }
  function arrow(s,q){
    const x=q*7.28
    add(plain,point(s,x),1.54,1.63,1.68,.197,0x121923,q*.52)
    for(const j of [-1,1]){
      add(light,point(s-.161,x),1.54+j*.29,.295,.963,.068,bright(0xff9930,4),q*.52,0,-j*q*.778)
    }
    add(glow,point(s-.44,x),1.54,2.2,2.2,0,0x9e4e16)
  }
  for(let start=0;start<L;start+=112){
    group=new T.Group();scene.add(group);chunks.push({start,group})
    for(let s=start;s<Math.min(start+112,L);s+=2){
      const t=tunnel(s)
      if(t||s%14===0&&s>0&&s<130||s%14===0&&s>=1430){
        const rail=!t
        if(!rail||s%14===0){
          add(concrete,point(s),rail?11.9:6.67,rail?10:19,rail?1.46:.8,rail?15:2.56,0x585967)
          for(const q of [-1,1]){
            if(rail){
              add(steel,point(s,q*4.7),13,.17,.69,14.6,0x797e88)
              add(concrete,point(s,q*3.5),10.91,.88,.89,15,0x686976)
              if(s%28===0){
                add(concrete,point(s,q*9.18),5.4,1.15,11,1.28,0x626777)
                add(concrete,point(s,q*5),10,10,.88,1.3,0x696d76)
                add(light,point(s-.71,q*4.5),9.89,8.93,.105,.07,bright(0x9ff4ff,3))
              }
            }else{
              add(concrete,point(s,q*8.46),3.2,1.4,6.4,2.58,0x67727b)
              add(light,point(s,q*7.72),1.87,.08,.16,2.45,bright(0x00cdff,3))
              add(light,point(s,q*4.6),6.13,.41,.15,1.9,bright(s%8?0xffa057:0xf7f8e4,4))
              if(s%32===4){
                add(sign,point(s,q*7.63),3.64,5.81,1.35,0,0xb2bec7,-q*pi/2,32)
                add(plain,point(s,q*7.698),3.63,.087,1.47,6,0x0e1c2d)
              }
              if(s%8===0){
                add(glow,point(s,q*4.6),6,6,4,0,0xcd7a40)
                add(steel,point(s,q*7.8),3.14,.34,6.28,.41,0x35485a)
              }
            }
          }
        }
      }
      for(const q of [-1,1]){
        const k=point(s).k,seg=2.04*(1-k*q*7.6)
        add(concrete,point(s,q*7.66),.327,.46,.654,seg,0x787884)
        add(plain,point(s,q*7.402),.36,.063,.29,seg,s%4===0?0xe36832:0xd3dad4)
        if(s%6===0)add(light,point(s,q*7.39),.59,.082,.09,.38,bright(0xffd496,3))
        if(t)continue
        add(concrete,point(s,q*11.65),.012,8,.28,2.13*(1-k*q*11),0x656873)
        add(steel,point(s,q*7.84),.973,.056,.065,seg,0x92a0a7)
        add(steel,point(s,q*7.84),.816,.067,.48,.068,0x899fa3)
        if(s%14===0){
          if(district(s)===3&&q===-1&&s<1250){
            const height=20+random()*49
            add(wall,point(s,-52),height/2,26,height,0,0xbabfc9,pi/2,Math.floor(random()*16))
            add(plain,point(s,-28),-.35,34,.4,32,0x193d57)
            for(let j=0;j<5;j++){
              add(steel,point(s+j*2.8,-8.15),1.36,.063,2.58,.063,0x677686)
            }
            for(let j=0;j<6;j++)add(steel,point(s,-8.15),1.19+j*.287,.033,.033,16,0x7a8991)
          }else street(s,q)
        }
        if(s%28===(q>0?14:0))lamp(s,q)
      }
      if(s%6===0){
        const bend=angle(point(s+20).a-point(s-14).a)
        if(Math.abs(bend)>.47)arrow(s,-Math.sign(bend))
      }
      if(s===38||s===318||s===706||s===988||s===L-28)bridge(s,[38,318,706,988].includes(s)?24+[38,318,706,988].indexOf(s):28)
      if(s===0){
        for(let i=0;i<21;i++)for(let j=0;j<3;j++)
          add(plain,point(j*.62,(i-10)*.62),.013,.62,.013,.62,(i+j)%2?0xbac3bb:0x14212b)
      }
      // Market strings and paper lanterns
      if(s>325&&s<685&&s%18===0){
        for(let q of [-1,1]){
          add(plain,point(s,5.3*q),7.25,10.9,.054,.054,0x0c111e,0,0,.144*q)
          for(let j=0;j<5;j++){
            const x=(.84+1.88*j)*q,y=5.96+.145*Math.abs(x)
            add(plain,point(s,x),y+.44,.034,.45,.034,0x12151b)
            add(light,point(s,x),y,.458,.611,.458,bright(j%2?0xff4917:0xffba53,2.2))
            add(plain,point(s,x),y-.343,.396,.066,.396,0x211419)
            add(glow,point(s-.314,x),y,2.5,2.5,0,0x984721)
          }
        }
      }
      // Port gantries
      if(s>=1000&&s<1140&&s%32===0){
        for(const q of [-1,1]){
          add(steel,point(s,q*10),8,1,16,1,0xe35114)
          add(light,point(s,q*10),16.77,.29,.43,.29,bright(0xff1311,5))
        }
        add(steel,point(s),15,28,1.42,1.48,0xff7126)
        for(let j=-6;j<=6;j++)add(light,point(s-.77,j*2),15,.7,.73,.07,0xff8715)
      }
    }
    for(const {s,side} of gates.filter(g=>g.s>=start&&g.s<start+112)){
      add(concrete,point(s+3,side*.55),.67,4.22,1.34,6.5,0x505465)
      for(let j=-3;j<=3;j++)add(light,point(s-.33,j*.535+side*.55),.664,.22,1.05,.03,bright(0xff6315,2),0,0,-.43)
      for(const q of [-1,1]){
        const inside=q===side
        add(steel,point(s,q*1.95+side*.55),2.64,.19,5.28,.21,0xe4e8e0)
        add(sign,point(s-.42,q*4.52),4.75,4.89,1.32,0,bright(0xffffff,2),0,inside?29:30)
        for(let j=0;j<7;j++)for(const d of [-1,1])
          add(light,point(s-20+j*2.62,q*4.52+d*.61),.024,1.46,.018,.255,bright(inside?0xff8023:0x1bdff7,2),-d*.49)
      }
    }
    flush()
  }
  return s=>{
    for(const chunk of chunks){
      const dist=wrap(chunk.start+56-s+L/2,L)-L/2
      chunk.group.visible=dist> -86&&dist<(low?194:254)
    }
  }
}
