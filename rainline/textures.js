import * as T from '../beasthunt/vendor/three.module.min.js'
export function rng(seed){
  return ()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
}
export function canvas(w,h,paint,linear=false){
  const el=document.createElement('canvas')
  el.width=w;el.height=h
  paint(el.getContext('2d'),w,h)
  const t=new T.CanvasTexture(el)
  if(!linear)t.colorSpace=T.SRGBColorSpace
  return t
}
export function tile(t){
  t.wrapS=t.wrapT=T.RepeatWrapping
  t.anisotropy=4
  return t
}
export function radial(){
  return canvas(128,128,c=>{
    const g=c.createRadialGradient(64,64,0,64,64,64)
    for(const [p,a] of [[0,1],[.1,.81],[.35,.34],[.65,.085],[1,0]])g.addColorStop(p,'rgba(255,255,255,'+a+')')
    c.fillStyle=g;c.fillRect(0,0,128,128)
  })
}
// Tileable multi-scale aggregate, pores, tool marks and worn patches. G = roughness.
export function surface(type,n=256){
  const rand=rng(396),height=new Float32Array(n*n)
  function noise(scale,sy=scale){
    const grid=Float32Array.from({length:scale*sy},()=>rand()-.5)
    return (i,j)=>{
      const u=i*scale/n,v=j*sy/n,x=Math.floor(u),y=Math.floor(v)
      const a=(x+1)%scale,b=(y+1)%sy,t=u-x,q=v-y
      return (grid[x+y*scale]*(1-t)+grid[a+y*scale]*t)*(1-q)+(grid[x+b*scale]*(1-t)+grid[a+b*scale]*t)*q
    }
  }
  const coarse=noise(7), grit=noise(n/2),pool=noise(4,6),stria=noise(8,n)
  const data=new Uint8Array(n*n*4),normal=new Uint8Array(data.length)
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){
    const i=y*n+x,g=grit(x,y),f=rand()-.5,l=coarse(x,y),m=pool(x,y)
    let h=.44*g+.25*f+.22*l
    if(type==='steel')h=stria(x,y)*.19+f*.06
    if(type==='paint')h=.06*f+.08*g-(f+g+l>.84?.48:0)
    if(type==='road')h=g*.8+f*.4+l*.18-(rand()<.042?.44:0)
    height[i]=h
    data[4*i]=Math.max(8,Math.min(255,176+195*h+42*l))
    data[4*i+1]=Math.max(6,Math.min(255,154-140*h+80*m))
    data[4*i+2]=Math.min(255,Math.max(0,125+240*m+75*l+38*h))
    data[4*i+3]=255
  }
  for(let i=0;i<n*n;i++){
    const dx=height[(i+1)%(n*n)]-height[i],dy=height[(i+n)%(n*n)]-height[i]
    const k=127/Math.hypot(dx,dy,1)
    normal.set([128-dx*k,128-dy*k,128+k,255],i*4)
  }
  function texture(buf){
    const t=tile(new T.DataTexture(buf,n,n))
    t.generateMipmaps=true;t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;t.needsUpdate=true
    return t
  }
  const map=texture(data)
  const gray=data.slice()
  for(let i=0;i<gray.length;i+=4)gray[i+1]=gray[i+2]=gray[i]
  return {map:texture(gray),normalMap:texture(normal),roughnessMap:map}
}
export function panorama(){
  const rand=rng(12)
  const t=canvas(1024,512,(c,w,h)=>{
    const sky=c.createLinearGradient(0,0,0,h)
    ;['#324058','#779cbe','#acbcc9','#151c2a','#070b12'].forEach((col,i)=>sky.addColorStop(i/4,col))
    c.fillStyle=sky;c.fillRect(0,0,w,h)
    for(let i=0;i<54;i++){
      const x=rand()*w,y=70+rand()*142
      c.fillStyle='#131c2a';c.fillRect(x,y,28,270-y)
      for(let j=y;j<243;j+=10)if(rand()>.52){
        c.fillStyle=rand()>.4?'#9accff':'#ffd6a1';c.fillRect(x+3,j,18,3)
      }
    }
    for(let i=0;i<18;i++){
      c.fillStyle=['#fc4720','#67edff','#fff2da'][i%3]
      c.fillRect(rand()*w,165+rand()*60,8+rand()*26,60)
    }
    c.fillStyle='white';c.fillRect(180,77,240,22);c.fillRect(620,108,190,30)
  })
  t.mapping=T.EquirectangularReflectionMapping
  return t
}
export function lettering(text,fg,bg,ratio=4,vertical=false){
  return canvas(512,Math.round(512/ratio),(c,w,h)=>{
    c.fillStyle=bg;c.fillRect(0,0,w,h)
    c.fillStyle=fg;c.textAlign='center';c.textBaseline='middle'
    c.font='900 '+Math.floor(vertical?h/(text.length+.5):h*.76)+'px sans-serif'
    if(vertical)[...text].forEach((ch,i)=>c.fillText(ch,w/2,h*(i+.53)/text.length,w*.9))
    else c.fillText(text,w*.5,h*.53,w*.92)
  })
}
