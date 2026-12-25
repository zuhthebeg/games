import {plating} from './sluice.mjs'
import {crowns,canChoose,family} from './corona.mjs'
import {gifts,rooms,recovery} from './pilgrimage.mjs'
export const colors=['#ffc978','#82d2ff','#d59aff','#a9ed82']
const paths=[
 'M24 4L32 13L41 12L39 26L28 33L24 43L19 33L9 26L7 12L16 13Z M7 12L22 27L31 20L25 14L19 18L23 22 M41 12L32 24L24 32L13 24 M16 13L25 14L32 13',
 'M6 42L33 14M10 35L12 24L17 15L23 18L21 12L29 7L43 4L39 20L32 23L36 24L27 32L21 31L23 34L10 38 M18 29L29 27 M20 24L19 20 M27 21L37 16',
 'M24 3L34 22L24 45L14 22Z M14 22L24 27L34 22M24 3V45 M12 12Q1 22 12 33 M36 12Q47 22 36 33 M8 7Q-6 22 8 38 M40 7Q54 22 40 38',
 'M30 2L10 27H21L17 46L39 18H27Z M13 9L5 19L11 18L5 31 M35 38L43 28L37 29L43 16',
 'M24 3L40 11L36 31L24 38L12 31L8 11Z M24 3L31 14L24 38L17 14Z M8 11L17 14L24 22L31 14L40 11 M13 31L24 22L36 31 M20 36L24 46L28 36',
 'M24 3Q31 10 42 10L39 26Q35 37 24 45Q13 37 9 26L6 10Q17 10 24 3Z M24 10L27 18L35 16L30 22L35 28L27 26L24 35L21 26L13 28L18 22L13 16L21 18Z M24 18L27 22L24 26L21 22Z'
]
paths[10]='M4 13L15 23L15 12L21 18L24 3L27 18L33 12L33 23L44 13L38 33L24 43L10 33Z M10 33L24 35L38 33 M24 19L30 26L24 34L18 26Z M6 25L14 29L13 24 M42 25L34 29L35 24'
paths[11]='M23 42L14 33L21 34L8 24L17 26L5 16L12 17L2 5Q24 10 24 24Q24 10 46 5L36 17L43 16L31 26L40 24L27 34L34 33L25 42Z M24 24V41 M13 15L21 27 M35 15L27 27'
paths[12]='M10 15H38Q37 28 26 31L27 38L36 43H12L21 38L22 31Q11 28 10 15Z M10 18H4Q6 28 17 28 M38 18H44Q42 28 31 28 M24 3L27 9L24 14L21 9Z M12 6L16 11 M36 6L32 11 M24 17L28 22L24 27L20 22Z'
function seal(i){
 return '<svg viewBox="0 0 48 48" aria-hidden="true" style="color:'+(gifts[i]||crowns[i+1])[3]+'"><path fill="currentColor" fill-opacity=".21" stroke="currentColor" stroke-linejoin="round" stroke-width="1.8" d="'+paths[i]+'"/></svg>'
}
const $=s=>document.querySelector(s)
export function altar(w,p,choose){
 const r=w.run,over=$('#over')
 const first=p.relics?.[0]
 const cards=gifts.map((gift,i)=>{
  const owned=i+1===first,rare=owned&&canChoose(r,p.relics,family(first))
  const id=rare?family(first):i+1
  const [name,a,b,color]=rare?crowns[id]:gift
  const attrs=owned&&!rare?'disabled class="owned"':'data-gift="'+id+'" aria-keyshortcuts="'+(i+1)+'"'+(rare?' class="crown"':'')
  return '<button '+attrs+' style="--ink:'+color+'">'+seal(id-1)+'<div><strong>'+name+'</strong>'+
   (owned&&!rare?'<em>✓ 보유 중</em>':'<em>'+a+'</em><em>'+b+'</em>')+'</div></button>'
 }).join('')
 over.innerHTML='<div id="altar"><small>'+(plating(r)?'방벽 +'+plating(r)+'　·　':first?gifts[first-1][0]+' 보유　·　':'')+'◆ '+r.glass+'　 ·　 일행 회복 +'+recovery(w)+'</small><h2>'+rooms[r.stage]+' 확보</h2>'+
 '<section>'+cards+'</section><div id="vow"></div><footer><div id="council"></div><button id="leave">성당 나가기</button></footer></div>'
 for(const b of over.querySelectorAll('[data-gift]')){
  b.onclick=()=>choose(+b.dataset.gift)
 }
 over.hidden=false
}
export function waiting(w,p,choice){
 if(!$('#vow'))return
 const group=w.players.filter(a=>!a.away||a.reserve)
 // Match the ally numbers and colors drawn at their feet. A delayed input
 // isn't a choice until the host has included it in a snapshot.
 if(w.players.length>1){
  const el=$('#council'),others=group.filter(a=>a.id!==p.id)
  const stamp=others.map(a=>w.players.indexOf(a)+':'+(a.reserve?-1:a.pick||0)).join(',')
  if(stamp!==el.dataset.picks){
   el.dataset.picks=stamp
   el.innerHTML=others.map(a=>{
    const i=w.players.indexOf(a),id=a.pick
    if(a.reserve)return '<b title="'+(i+1)+'P · 재접속 대기" style="color:#ebbd76">'+(i+1)+'<span>↻</span></b>'
    const name=id?(gifts[id-1]||crowns[id])[0]:'선택 중'
    return '<b title="'+(i+1)+'P · '+name+'" style="color:'+colors[i]+'">'+(i+1)+(id?seal(id-1):'<i>…</i>')+'</b>'
   }).join('')
  }
 }
 const count=group.filter(a=>a.pick).length
 const delay=Math.max(...group.map(a=>a.reserve||0))
 const reserved=delay&&group.every(a=>a.reserve||a.pick)
 const time=reserved?' · '+Math.ceil(Math.min(delay,w.run.deadline-w.tick)/60)+'초':w.run.deadline?' · '+Math.ceil((w.run.deadline-w.tick)/60)+'초':''
 const title=rooms[w.run.stage+1]+' → '
 const label=title+(reserved?'재접속 대기':p.pick?'동료 대기 '+count+'/'+group.length:choice?'선택 중…':'축복 선택')+time
 if($('#vow').textContent!==label)$('#vow').textContent=label
 for(const b of document.querySelectorAll('[data-gift]')){
  b.disabled=!!(p.pick||choice)
  b.classList.toggle('chosen',+b.dataset.gift===(p.pick||choice))
 }
}
export function icons(p){
 $('#seals').innerHTML=(p.relics||[]).map(x=>seal(x-1)).join('')
}

// Votive glass flies to the shared counter on each screen. The actual award
// is authoritative and independent of visibility or the animation finishing.
export class Offering{
 constructor(){this.drops=[]}
 event(e){
  if(e.key==='quench'||e.kill&&e.kind==='cantor')this.drops.push({x:e.x,z:e.z,age:0,high:e.key==='quench'})
 }
 draw(c,elapsed,w,h,u,cx,cz,depth,reduced){
  if(!this.drops.length)return
  const target=$('#glass').getBoundingClientRect()
  c.save()
  for(let d of this.drops){
   d.age+=elapsed
   if(d.age>.74)continue
   let x=w*.5+(d.x-cx)*u,y=h*.5+((d.z-cz)*depth-(d.high?2.34:.8))*u
   x=Math.max(20,Math.min(w-20,x));y=Math.max(60,Math.min(h-20,y))
   c.save()
   let t=Math.max(0,(d.age-.23)/.51)
   if(!reduced){
    const X=target.x+7,Y=target.y+7
    const locate=t=>[x+(X-x)*t*t+Math.sin(Math.PI*t)*27,y+(Y-y)*t*t-54*Math.sin(Math.PI*t)]
    c.beginPath()
    for(let i=0;i<12;i++)c.lineTo(...locate(Math.max(0,t-.012*(11-i))))
    c.strokeStyle='#65ffe781';c.lineWidth=2;c.stroke()
    c.translate(...locate(t));c.translate(0,-13*Math.sin(4*d.age)*(1-t))
   }else c.translate(x,y)
   let size=1.2-.55*t
   c.scale(size,size)
   c.globalAlpha=Math.min(1,(1-t)*4)
   const g=c.createRadialGradient(0,0,0,0,0,24)
   g.addColorStop(0,'#acffea');g.addColorStop(.27,'#13cfb999');g.addColorStop(1,'#14a1b000')
   c.fillStyle=g;c.fillRect(-24,-24,48,48)
   c.beginPath();c.moveTo(0,-12);c.lineTo(-6,0);c.lineTo(0,12);c.lineTo(6,0);c.closePath()
   c.fillStyle='#11afa4';c.fill();c.lineWidth=1.5;c.strokeStyle='#fff4c0';c.stroke()
   c.beginPath();c.moveTo(0,-12);c.lineTo(-6,0);c.lineTo(0,4);c.fillStyle='white';c.fill()
   c.restore()
  }
  this.drops=this.drops.filter(a=>a.age<.74)
  c.restore()
 }
}

// Render the same seals and stats the player chose, not a second catalogue.
export function restCard(w,p){
 const giftsHeld=(p.relics||[]).map(id=>{
  const [name,a,b,color]=gifts[id-1]||crowns[id]
  return '<section>'+seal(id-1)+'<strong style="color:'+color+'">'+name+'</strong><small>'+a+'<br>'+b+'</small></section>'
 }).join('')
 return '<div id="rest" role="region" aria-label="일시 정지"><small>'+(w.moon?'혈월':'순례')+'　·　'+rooms[w.run.stage]+'</small>'+
  '<h2>일시 정지</h2><div>'+(p.maul?'향로추':'성흔검')+'　 <b>♥ '+p.hp+' / '+p.maxHP+'</b></div>'+
  (giftsHeld?'<article>'+giftsHeld+'</article>':'')+
  '<button id="continue">계속하기</button><button id="retire">성당 나가기</button></div>'
}
