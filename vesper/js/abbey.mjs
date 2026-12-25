// Layered ink wash. Static masonry and caustics live on the paver cache;
// only actors, flames, suspended dust and backlight move each frame.
import {unit,depth} from './sprites.mjs'
const {sin,cos,PI,abs,floor}=Math,TAU=PI*2
export function abbey(p,rand){
 const night='#090b15',gilt='#b68a50',ice='#8dc9bc'
 const flames=[]
 function shape(d,fill,stroke,width=1){
  let path=new Path2D(d)
  if(fill){p.fillStyle=fill;p.fill(path)}
  if(stroke){p.strokeStyle=stroke;p.lineWidth=width;p.stroke(path)}
 }
 function bar(x,y,w,h,c){p.fillStyle=c;p.fillRect(x,y,w,h)}
 function line(x,y,u,v,c,w=1){p.strokeStyle=c;p.lineWidth=w;p.beginPath();p.moveTo(x,y);p.lineTo(u,v);p.stroke()}
 function halo(x,y,w,h,c){
  p.save();p.translate(x,y);p.scale(w,h)
  let g=p.createRadialGradient(0,0,0,0,0,1);g.addColorStop(0,c);g.addColorStop(1,c.slice(0,7)+'00')
  bar(-1,-1,2,2,g);p.restore()
 }
 function metal(w,colors){
  let g=p.createLinearGradient(-w,0,w,0)
  colors.forEach((c,i)=>g.addColorStop(i/(colors.length-1),c));return g
 }
 const brass=['#221620','#68402b','#be8650','#604032','#301d24','#48312b','#8c6441','#261923']
 const stone=['#0a0d18','#323745','#505864','#212a37','#131622','#262a36','#0f101a']
 function rose(r,n){
  p.save();p.scale(r/100,r/100)
  for(let j=0;j<n;j++){
   p.rotate(TAU/n)
   const color=['#60fce4','#448fcf','#ebad61','#49b7c6','#3989a4'][floor(rand()*5)]
   shape('M0 -93Q-34 -64 0 -28Q34 -64 0 -93Z',color,night,3)
   shape('M0 -82L-7 -62L0 -38L7 -62Z','#c4fff5',night,1.7)
   shape('M0 -24L-6 -13L0 -6L6 -13Z','#ecad60',night,1.6)
   line(0,-86,0,-36,night,1)
   line(-11,-64,11,-64,night,1)
  }
  for(let r of [6,27,94,98]){
   p.beginPath();p.arc(0,0,r,0,TAU);p.strokeStyle=night;p.lineWidth=3;p.stroke()
   p.lineWidth=1;p.strokeStyle=gilt;p.stroke()
  }
  p.restore()
 }
 function lancet(x,y){
  p.save();p.translate(x,y)
  shape('M-83 0V-143Q-83 -225 0 -299Q83 -225 83 -143V0Z',metal(80,stone),'#070911',8)
  const arch='M-65 -12V-140Q-65 -224 0 -270Q65 -224 65 -140V-12Z'
  shape(arch,'#18405a','#53636d',4)
  p.save();p.clip(new Path2D(arch))
  halo(0,-117,110,164,'#55ebd9')
  for(let k=-3;k<=3;k++)for(let j=0;j<=6;j++){
   p.save();p.translate(22*k,j*-37+abs(k%2)*18)
   shape('M0 0L-11 -18L0 -37L11 -18Z',rand()<.16?night:rand()<.35?'#fff4c069':'#25659568',night,2)
   p.restore()
  }
  for(let i of [-1,1]){
   p.save();p.scale(i,1)
   shape('M0 0V-90Q0 -130 33 -139Q62 -117 62 -90V0',null,night,7)
   line(31,-105,31,0,night,4)
   p.restore()
  }
  p.translate(0,-178);rose(63,9);p.restore()
  halo(0,-115,158,202,'#60ffed55')
  for(let j=0;j<5;j++)bar(-80,-24+6*j,160,6,j%2?'#10121d':'#343743')
  p.restore()
 }
 function pillar(x,y,height){
  p.save();p.translate(x,y)
  halo(0,0,108,37,'#040410f0')
  bar(-34,-height,68,height,metal(34,stone))
  for(let j=-2;j<=2;j++){
   p.save();p.translate(j*13,0)
   bar(-5,-height,10,height,metal(5,stone));line(-3,-height,-3,0,'#a3ddd45c',1.3)
   p.restore()
  }
  for(let [base,w] of [[0,57],[-13,49],[-29,43],[-38,37],[-103,37],[-height+15,52]]){
   p.save();p.translate(0,base);p.scale(w/50,1)
   shape('M-50 -10L0 -4L50 -10V0L0 7L-50 0Z',metal(50,stone),night,2)
   shape('M-50 -10L0 -4L50 -10',null,base===-103?gilt:'#61747d',1.5)
   p.restore()
  }
  shape('M-19 -80L0 -117L19 -80L0 -44Z',night,gilt,1.6)
  shape('M-7 -82L0 -104L7 -82L0 -62Z','#e29556',night,2)
  halo(0,-83,36,54,'#ff722c51');p.restore()
 }
 function bell(){
  p.save();p.translate(0,-424)
  const profile='M-114 -50Q-73 -74 -70 -157Q-67 -214 -24 -227L-24 -245H24V-227Q67 -214 70 -157Q73 -74 114 -50L114 -36Q0 -2 -114 -36Z'
  shape(profile,metal(112,brass),night,5)
  for(let y of [-178,-163,-86,-76,-54,-43]){
   let w=y<-100?69:y<-55?86:111
   p.save();p.translate(0,y);p.scale(w/100,1)
   shape('M-100 0Q0 32 100 0',null,'#1b1016',7)
   shape('M-100 -2Q0 30 100 -2',null,'#d8a763',2)
   p.restore()
  }
  for(let i=-2;i<=2;i++){
   p.save();p.translate(i*27,-114-abs(i)*3)
   shape('M0 -31L-11 0L0 29L11 0Z',null,gilt,1.5)
   shape('M0 -18L-4 0L0 14L4 0Z','#180f18')
   p.restore()
  }
  shape('M-112 -35Q0 -51 112 -35Q-1 1 -112 -35Z',night,'#895441',2)
  shape('M-7 -34L-13 -12L0 1L13 -12L7 -34Z',metal(13,brass))
  shape('M38 -29L18 -86L38 -111L20 -143L28 -181L27 -145L48 -110L32 -82L55 -30Z',night,'#ed9953',1.2)
  halo(39,-56,63,102,'#ff712942')
  p.restore()
 }
 const Y=unit*depth*12,X=unit*12
 p.save();p.resetTransform();p.translate(p.canvas.width/2,p.canvas.height/2)
 // Shadow outside the walkable nave; the colonnade sits behind the boundary.
 bar(-1200,-848,2400,1696, 'rgba(8,9,19,0.12)')
 bar(-1200,-848,2400,848-Y,night)
 halo(0,-698,600,197,'#205360a4')
 for(let i=-4;i<=4;i++){
  p.save();p.translate(160*i,-704)
  rose(44,8)
  shape('M-80 36L-80 -30L0 -112L80 -30L80 36L64 -18L0 -86L-65 -18Z',metal(80,stone),night,3)
  p.restore()
 }
 for(let i=-4;i<=4;i++)lancet(160*i,-Y-32)
 for(let i=-4;i<4;i++)pillar(80+160*i,-Y-24,264)
 for(let i of [-1,1])for(let n=0;n<12;n++){
  p.save();p.translate(i*(14+n*5),-665-n*13);p.rotate(i*.34)
  p.beginPath();p.ellipse(0,0,n%2?7:3,12,0,0,TAU)
  p.lineWidth=8;p.strokeStyle=night;p.stroke();p.lineWidth=3;p.strokeStyle='#925d40';p.stroke()
  p.restore()
 }
 bell()
 for(let j=0;j<4;j++){
  bar(-X,-Y-26+j*7,X*2,7,'#1a1a25')
  bar(-X,-Y-26+j*7,X*2,2,'#555461')
 }
 bar(-1200,Y,2400,848-Y,night)
 for(let i=-6;i<=6;i++){
  halo(i*124,645,86,267,'#194255')
  for(let j=-1;j<=1;j++)line(i*124+39*j,458,i*124+47*j,820,'#090e18',13)
  pillar(i*124+62,785,283)
 }
 for(let i of [-1,1]){
  p.save();p.scale(i,1)
  bar(X,-848,1200-X,1696,night)
  for(let j=-4;j<=4;j++){
   let y=212*j
   halo(955,y,167,144,'#1c3643')
   pillar(942,y,218)
   pillar(849,y+104,193)
   line(700,y,870,y+133,night,26)
   line(700,y-10,870,y+123,'#343442',4)
  }
  for(let j=-2;j<=2;j++){
   let y=j*147
   halo(734,y,79,100,'#20566c7c')
   pillar(719,y,165)
   for(let t=0;t<3;t++)bar(X+4*t,y-74,3,150,t===1?'#9f7352':'#282631')
  }
  p.restore()
 }
 for(let i=-5;i<=5;i++){
  let x=i*124
  p.save();p.translate(x,Y)
  shape('M-62 0H62V198Q58 95 0 66Q-58 95 -62 198Z',metal(62,stone),night,3)
  bar(-62,2,124,3,'#736251')
  halo(0,145,73,94,'#2063746e')
  p.restore()
 }
 // Caustic casts from two sides, interrupted by the shadows of tracery.
 p.save();p.beginPath();p.rect(-X,-Y,2*X,2*Y);p.clip()
 p.globalCompositeOperation='screen'
 for(let i of [-1,1]){
  p.save();p.translate(i*314,-163);p.transform(1,0,-.55,.64,0,0)
  halo(0,0,331,373,'#38dbe32f')
  p.globalAlpha=.23;p.rotate(.2*i)
  rose(201,12)
  p.restore()
 }
 for(let j=0;j<33;j++){
  let x=rand()*1250-500,w=rand()*61+4
  p.save();p.translate(x,-Y);p.transform(1,0,-.38,1,0,0)
  let g=p.createLinearGradient(0,0,0,300+rand()*350)
  g.addColorStop(0,'#8ae8df24');g.addColorStop(1,'#4692ba00')
  bar(0,0,w,680,g);p.restore()
 }
 p.restore()
 function candles(x,y,n){
  halo(x,y,95,44,'#00020eef')
  p.save();p.globalCompositeOperation='screen'
  halo(x,y-15,140,107,'#ff651544')
  halo(x,y+4,74,34,'#ff821a62');p.restore()
  const batch=Array.from({length:n},()=>[x+rand()*57-29,y+rand()*20-10,7+rand()*29]).sort((a,b)=>a[1]-b[1])
  for(let [u,v,h] of batch){
   halo(u,v,15,4,'#1f0f13db')
   bar(u-3,v-h,6,h,'#80302a');bar(u-2,v-h,2,h-2,'#ec8a4a');bar(u-3,v-h,6,3,'#ffd080')
   bar(u+1,v-h,1,h*.53,'#ffbb70')
   line(u,v-h-3,u,v-h,night)
   if(rand()>.25){
    flames.push([u,v-h-3,rand()*6])
    halo(u,v-h-4,20,21,'#ff8d299a')
   }
  }
 }
 for(let i of [-1,1]){
  for(let z of [-1,1]){
   for(let [x,y] of [[153,321],[362,237],[539,124],[605,293],[198,211]]){
    for(let j=0;j<30;j++){
     let u=x*i+rand()*120-60,v=y*z+rand()*52-26
     p.save();p.translate(u,v);p.rotate(rand()*PI);p.scale(.15+rand()*.93,.24+rand()*.82)
     shape('M-9 -3L-5 -6L9 -4L5 4L-6 5Z',rand()<.3?'#684335':'#40414a',night,2)
     line(-8,-3,6,-4,'#9a8c75',1.4);p.restore()
    }
    candles(x*i,y*z,x===198?5:12)
   }
  }
  candles(i*610,0,15)
 }
 p.restore()
 return flames
}

export function motes(p,flames,x,z,u,W,H,t){
 const k=u/unit,dx=x*unit,dy=z*unit*depth
 p.save();p.scale(k,k);p.globalCompositeOperation='lighter'
 for(let [a,b,phase] of flames){
  if(abs(a-dx)>W*.5/k+10||abs(b-dy)>H*.5/k+20)continue
  let f=sin(t*12+phase)+sin(t*21+phase*3)
  p.fillStyle='#ff982daa';p.beginPath();p.ellipse(a,b-3,2,5+f,.17*f,0,TAU);p.fill()
  p.fillStyle='#fffcca';p.fillRect(a-.8,b-4,1.6,4)
 }
 for(let i=1;i<=170;i++){
  let a=(i*317.53)%1420-710+sin(t*.7+i)*11
  let b=460-((i*947.13+t*(9+i%23))%920)
  if(abs(a-dx)>W*.5/k||abs(b-dy)>H*.5/k)continue
  p.globalAlpha=.23+.23*sin(i+t*1.8)
  p.fillStyle=i%3?'#ffd28a':'#98fbf1'
  p.fillRect(a,b,1+i%2,1+i%3)
 }
 p.restore()
}
