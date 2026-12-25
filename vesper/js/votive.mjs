import {gifts,rooms,recovery} from './pilgrimage.mjs'
const paths=[
 'M24 4L32 13L41 12L39 26L28 33L24 43L19 33L9 26L7 12L16 13Z M7 12L22 27L31 20L25 14L19 18L23 22 M41 12L32 24L24 32L13 24 M16 13L25 14L32 13',
 'M6 42L33 14M10 35L12 24L17 15L23 18L21 12L29 7L43 4L39 20L32 23L36 24L27 32L21 31L23 34L10 38 M18 29L29 27 M20 24L19 20 M27 21L37 16',
 'M24 3L34 22L24 45L14 22Z M14 22L24 27L34 22M24 3V45 M12 12Q1 22 12 33 M36 12Q47 22 36 33 M8 7Q-6 22 8 38 M40 7Q54 22 40 38',
 'M30 2L10 27H21L17 46L39 18H27Z M13 9L5 19L11 18L5 31 M35 38L43 28L37 29L43 16',
 'M24 3L40 11L36 31L24 38L12 31L8 11Z M24 3L31 14L24 38L17 14Z M8 11L17 14L24 22L31 14L40 11 M13 31L24 22L36 31 M20 36L24 46L28 36',
 'M24 3Q31 10 42 10L39 26Q35 37 24 45Q13 37 9 26L6 10Q17 10 24 3Z M24 10L27 18L35 16L30 22L35 28L27 26L24 35L21 26L13 28L18 22L13 16L21 18Z M24 18L27 22L24 26L21 22Z'
]
function seal(i){
 return '<svg viewBox="0 0 48 48" aria-hidden="true" style="color:'+gifts[i][3]+'"><path fill="currentColor" fill-opacity=".21" stroke="currentColor" stroke-linejoin="round" stroke-width="1.8" d="'+paths[i]+'"/></svg>'
}
const $=s=>document.querySelector(s)
export function altar(w,p,choose){
 const r=w.run,over=$('#over')
 over.innerHTML='<div id="altar"><small>◆ '+r.glass+'　 ·　 일행 회복 +'+recovery(w)+'</small><h2>'+rooms[r.stage]+' 확보</h2>'+
 '<section>'+gifts.map(([name,a,b,color],i)=>'<button '+(p.relics?.includes(i+1)?'disabled class="owned"':'data-gift="'+(i+1)+'"')+' style="--ink:'+color+'">'+seal(i)+'<div><strong>'+name+'</strong>'+(p.relics?.includes(i+1)?'<em>✓ 보유 중</em>':'<em>'+a+'</em><em>'+b+'</em>')+'</div></button>').join('')+
 '</section><div id="vow"></div><button id="leave">성당 나가기</button></div>'
 for(const b of over.querySelectorAll('[data-gift]')){
  b.setAttribute('aria-keyshortcuts',b.dataset.gift)
  b.onclick=()=>choose(+b.dataset.gift)
 }
 over.hidden=false
}
export function waiting(w,p,choice){
 if(!$('#vow'))return
 const group=w.players.filter(a=>!a.away)
 const count=group.filter(a=>a.pick).length
 const time=w.run.deadline?' · '+Math.ceil((w.run.deadline-w.tick)/60)+'초':''
 const title=rooms[w.run.stage+1]+' → '
 const label=title+(p.pick?'동료 대기 '+count+'/'+group.length:choice?'선택 중…':'축복 선택')+time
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
  if(e.kill&&e.kind==='cantor')this.drops.push({x:e.x,z:e.z,age:0})
 }
 draw(c,elapsed,w,h,u,cx,cz,depth,reduced){
  if(!this.drops.length)return
  const target=$('#glass').getBoundingClientRect()
  c.save()
  for(let d of this.drops){
   d.age+=elapsed
   if(d.age>.74)continue
   let x=w*.5+(d.x-cx)*u,y=h*.5+((d.z-cz)*depth-.8)*u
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
