import {lobby,color,name} from './lobby.mjs';
import * as T from 'three';
import {makeRace,active,bends,clamp,at,step,perfect,L,mix} from './race.mjs?v=2';
import {light,halo} from './light.mjs';
import {promenade} from './world.mjs';
import {racer,teams} from './rider.mjs?v=2';
import {rush} from './rush.mjs';
import * as audio from './sound.mjs';
const $=id=>document.getElementById(id), title=$('intro'),canvas=$('road'),hud=$('hud'),sheet=$('sheet'),cue=$('cue'),call=$('call'),tip=$('tip');
const touch=matchMedia('(pointer:coarse)').matches||navigator.maxTouchPoints>0;
const reduced=matchMedia('(prefers-reduced-motion:reduce)').matches;
let renderer;
try{renderer=new T.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance',alpha:false})}
catch(error){$('load').textContent='3D 화면을 열 수 없어. Chrome이나 Safari에서 다시 열어 줘.';throw error}
const scene=new T.Scene(),cam=new T.PerspectiveCamera(60,1,.055,1100);
const sky=light(scene),world=promenade(scene),glow=halo();
const pilots=teams.map((_,i)=>racer(scene,i,glow));
let race=makeRace(),state='title',prev='',dir=0,count=0,lastCount=4,flash=0,pass=0,clock=0,lag=0,last=0,boost=0,perf=0,quality=1,best=0;
const wind=rush($('rush'));
let idle=0,splitTimer=0;
let splits=[],gold=[];
function resize(){
 const w=innerWidth,h=innerHeight;cam.aspect=w/h;
 renderer.setPixelRatio(Math.min(devicePixelRatio,Math.sqrt((touch?1180000:2000000)/(w*h)))*quality);
 renderer.setSize(w,h,false);cam.updateProjectionMatrix()
}
resize();addEventListener('resize',resize);
const fmt=s=>[Math.floor(s/60),Math.floor(s%60),Math.floor(s*100)%100].map(n=>String(n).padStart(2,'0')).join(':').replace(/:(\d\d)$/,'.$1');
const store='ss.coast.v1';
try{
  best=Number(localStorage.getItem(store))||0;
  const times=JSON.parse(localStorage.getItem(store+'.splits'));
  if(Array.isArray(times)&&times.length===10&&times.every(Number.isFinite))gold=times
 }catch{}
let online;
const self=()=>race.racers[race.me||0];
function mode(s){
 state=document.body.dataset.state=s;title.hidden=s!=='title';hud.hidden=s==='title';
 $('exit').hidden=!online||s==='title';
 $('pause').hidden=!!online||!['race','count'].includes(s);
 if(s==='title')$('record').textContent=best?'BEST   '+fmt(best):'';
}
function modal(kind,heading,html,button){
 $('cap').textContent=kind;$('heading').textContent=heading;$('info').innerHTML=html;
 $('resume').textContent=button;if(!sheet.open)sheet.showModal()
}
const keys=new Map(),fingers=new Map();
function input(){
 dir=[...fingers.values(),...keys.values()].at(-1)||0;
 if(online&&state==='race')online.steer(dir);
 $('left').classList.toggle('on',dir<0);$('right').classList.toggle('on',dir>0)
}
function clear(){keys.clear();fingers.clear();input()}
function start(){
 clear();sheet.close();audio.enable(true);mode('count');race=makeRace();lastCount=4;count=2.55;
 flash=pass=lag=boost=splitTimer=0;splits=[];$('split').textContent='';last=performance.now();draw(0);
}
function begin(room){
 online=room;clear();sheet.close();$("info").replaceChildren();audio.enable(true);mode('count');race=room.line.state;
 $('total').textContent=' / '+room.team.length;flash=pass=lag=boost=splitTimer=0;
 splits=[];$('split').textContent='';lastCount=5;last=performance.now();draw(0)
}
function home(){
 online=null;net.close();$('total').textContent=' / 4';$('gap').textContent='';
 sheet.close();clear();mode('title');race=makeRace();audio.stop();idle=0;boost=pass=0;draw(0)
}
function pause(){
 if(online){clear();return}
 if(!['race','count'].includes(state))return;
 prev=state;mode('pause');clear();audio.stop();
 modal('PIT STOP','일시정지','좌우를 눌러 코너를 돌고<br><b>금빛 구간에서 손을 떼면</b> 급가속해.','계속 달리기')
}
function resume(){
 if(net.open)return net.action();
 if(state==='pause'){
  sheet.close();mode(prev);audio.enable();last=performance.now()
 }else start()
}
function finish(){
 const r=self(),pb=!best||r.done<best;
 if(pb){best=r.done;try{gold=splits.slice();localStorage.setItem(store,String(best));localStorage.setItem(store+'.splits',JSON.stringify(gold))}catch{}}
 clear();mode('result');audio.loop(0,0);
 modal(pb?'NEW BEST　/　COAST 01':'FINISH　/　COAST 01',race.rank+'위　'+fmt(r.done),
  '<div>최고 기록<b>'+fmt(best)+'</b></div><div>완벽한 코너<b>'+r.perfect+' / 10</b></div><div>가속판<b>'+r.pads+' / 10</b></div><div>벽 충돌<b>'+r.wall+'회</b></div>','다시 달리기')
}
$('exit').onclick=()=>{clear();if(confirm('대전에서 나갈까?'+(online.host?' 방도 닫혀.':'')))home()};
$('play').onclick=start;$('resume').onclick=resume;$('pause').onclick=pause;$('home').onclick=home;
$('sound').setAttribute('aria-pressed',String(!audio.muted));
$('sound').onclick=()=>{audio.mute();$('sound').setAttribute('aria-pressed',String(!audio.muted));if(!['race','count'].includes(state))audio.stop();$('sound').blur()};
$('how').onclick=()=>modal('HOW TO RIDE','코너에서 승부해','<b>①</b> 자동으로 달려. 화면 왼쪽·오른쪽 또는 ← → 키를 누르면 그쪽으로 기울어.<br><br><b>②</b> 화살표 방향을 꾹 누르다가 <b>놓기!</b>가 뜰 때 손을 떼면 부스트.<br><br><b>③</b> 민트색 가속판을 밟거나 라이벌 뒤에 붙어도 빨라져.','레이스 시작');
sheet.addEventListener('cancel',e=>{e.preventDefault();if(state==='pause')resume();else home()});
window.addEventListener('blur',pause);document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});
addEventListener('keydown',e=>{
 if(e.repeat||e.target instanceof HTMLInputElement)return;
 if(e.code==='Escape'&&!sheet.open)return pause();
 if(e.code==='KeyP')return state==='pause'?resume():pause();
 if(e.target instanceof HTMLButtonElement&&['Enter','Space'].includes(e.code))return;
 if(['Enter','Space'].includes(e.code)){if(sheet.open)resume();else if(state==='title')start();return}
 const d=({ArrowLeft:-1,KeyA:-1,ArrowRight:1,KeyD:1})[e.code];
 if(d&&['count','race'].includes(state)){keys.set(e.code,d);input();e.preventDefault()}
});
addEventListener('keyup',e=>{keys.delete(e.code);input()});
const side=e=>e.clientX<innerWidth/2?-1:1;
addEventListener('pointerdown',e=>{
 if(!['count','race'].includes(state)||e.target.closest('nav'))return;
 fingers.set(e.pointerId,side(e));input();e.preventDefault()
});
addEventListener('pointermove',e=>{if(fingers.has(e.pointerId)){fingers.set(e.pointerId,side(e));input()}});
for(const ev of ['pointerup','pointercancel'])addEventListener(ev,e=>{fingers.delete(e.pointerId);input()});
addEventListener('contextmenu',e=>e.preventDefault());
const ctx=$('map').getContext('2d'),line=new Path2D();
const project=s=>{const p=at(s);return [28+p.x*.245,43-p.z*.205]};
for(let i=0;i<=L;i+=4)line.lineTo(...project(i));
function map(){
 ctx.clearRect(0,0,340,240);ctx.lineWidth=11;ctx.strokeStyle='#161733ac';ctx.stroke(line);
 ctx.lineWidth=5;ctx.strokeStyle='#ffefe1';ctx.stroke(line);
 for(let i=race.racers.length-1;i>=0;i--){
  if(race.racers[i].out)continue;
  const [x,y]=project(race.racers[i].s);ctx.beginPath();ctx.arc(x,y,i===(race.me||0)?11:7,0,7);
  ctx.fillStyle='#'+teams[i].toString(16);ctx.fill();ctx.strokeStyle='#1a203b';ctx.lineWidth=3;ctx.stroke()
 }
}
function notice(text,color,duration){
 call.textContent=text;call.style.color=color;flash=duration
}
function ui(dt){
 const r=self(),s=r.s;
 $('speed').textContent=Math.round(r.v*3.6);$('clock').textContent=fmt(race.time);
 if(online){
  const left=Math.ceil(online.deadline-race.time);
  if(left<=35&&!r.done){$('split').textContent='남은 시간 '+Math.max(0,left)+'초';$('split').style.color='var(--gold)';splitTimer=2}
  const other=race.racers.filter(a=>a!==r&&!online.out.has(online.team[a.id])).sort((a,b)=>Math.abs(a.s-s)-Math.abs(b.s-s))[0];
  $('gap').textContent=other?'P'+(other.id+1)+' '+(other.done?'완주':(other.s>=s?'+':'−')+Math.abs(other.s-s).toFixed(0)+'m'):'';
  if(other)$('gap').style.color=color(other.id);
 }
 $('rank').textContent=race.rank;$('meter').firstChild.style.transform='scaleX('+s/L+')';
 $('energy').firstChild.style.transform='scaleX('+clamp(r.boost?r.boost/1.86:r.heat)+')';
 $('label').textContent=r.boost?'BOOST':r.draft>.56?'SLIPSTREAM':r.heat>.1?'CHARGE':'';
 map();flash-=dt;splitTimer-=dt;
 if(splitTimer<=0)$('split').textContent='';
 if(splits.length<10&&s>=bends[splits.length].end+15){
  const n=splits.length,latest=race.time-(s-bends[n].end-15)/r.v,delta=latest-gold[n];
  splits.push(latest);
  if(!online&&Number.isFinite(delta)){
   $('split').textContent=(delta>0?'+':'')+delta.toFixed(2)+' s';
   $('split').style.color=delta>0?'#ffb094':'#70ffdb';splitTimer=1.84;
  }
 }
 if(flash<=0)call.textContent='';
 cue.hidden=true;tip.textContent='';
 if(state==='count'){
  const n=Math.min(3,Math.ceil(count/(online?1.14:.85)));
  if(lastCount!==n){audio.fx('count');lastCount=n}
  notice(String(n),'white',.18);tip.textContent=touch?'화면 좌우를 눌러 기울이기':'←  →   눌러 기울이기';return
 }
 for(const e of race.events){
  if(e.what==='pass'){pass=.5;if(flash>0||s<102)continue}
  audio.fx(e.what);
  if(e.what==='finish')continue;
  const label=({perfect:'PERFECT ×'+e.val,pad:'BOOST',nice:'NICE!',wall:'벽 충돌',early:'조금 더 길게',late:'조금 더 빨리',pass:e.val+'위 진입'})[e.what];
  notice(label,['wall','early','late'].includes(e.what)?'#ffb99b':'var(--mint)',.74)
 }
 race.events.length=0;
 const b=active(s);
 if(b&&r.turn!==b.end&&s<b.end+14){
  const now=perfect(b,s),ready=s<b.start-16,arrow=b.dir<0?'◀':'▶';
  cue.hidden=false;cue.classList.toggle('now',now);
  cue.firstChild.textContent=now?'놓기!':ready?arrow+'　'+Math.ceil(b.start-s)+' m':arrow+'　꾹 누르기';
  cue.lastChild.firstChild.style.transform='scaleX('+clamp((s-b.start)/(b.len-24))+')'
 }else if(s<100)tip.textContent=touch?'방향을 누르고 금빛에서 놓기':'← → 방향을 누르고 금빛에서 놓기'
}
function watch(){
 return race.racers.filter(a=>!a.done&&!online.out.has(online.team[a.id])).sort((a,b)=>b.s-a.s)[0]
}
function draw(dt){
 const r=state==='waiting'?watch()||self():self(),intro=state==='title',portrait=cam.aspect<.88;
 if(intro){
  idle+=dt*(reduced?0:1);
  race.racers.forEach((a,i)=>{a.s=29+5*Math.sin(idle*.43)+[0,13,25,43][i];a.v=39;a.pose=idle*5+.55+i;a.lean=-.29+.06*Math.sin(idle*2+i);a.lane=[0,2.2,-5,4][i]})
 }
 const s=r.s,focus=at(s,r.lane),b=clamp(r.boost*3);
 boost=mix(boost,b,dt?1-Math.exp(-dt*7):1);
 const dist=intro?(portrait?3.38:2.73):3.82+.32*boost;
 const offset=intro?(portrait?.4:1.26):-.50*r.lean;
 const back=at(s-dist,r.lane+offset);
 const shake=reduced?0:clamp((r.hit-.61)*2.6);
 cam.position.set(back.x+shake*.045*Math.sin(clock*54),back.y+(intro?1.12:1.59-.15*boost)+shake*.082*Math.sin(clock*62),back.z);
 const look=at(s+(intro?0:7),r.lane+(intro?(portrait?-.07:-1.12):.64*r.lean));
 cam.fov=intro?(portrait?58:46):(portrait?74:62)+boost*(reduced?1:9);
 cam.updateProjectionMatrix();cam.up.set(0,1,0);
 cam.lookAt(look.x,look.y+(intro?(portrait?.24:.87):1.01),look.z);
 if(!reduced)cam.rotateZ(.068*r.lean+focus.bank*.52+pass*.08);
 for(let i=0;i<4;i++)pilots[i](race.racers[i]?.out?null:race.racers[i],clock,dt);
 world(s);sky(clock,cam);renderer.render(scene,cam);
 if(!reduced)wind(clock,boost,r.hit,r.lean)
}
function frame(t){
 requestAnimationFrame(frame);
 if(sheet.open||document.hidden){last=t;return}
 let dt=Math.min(.12,Math.max(0,(t-last)/1000));last=t;clock+=dt;pass=Math.max(0,pass-dt);
 if(online){
  const room=online;
  count=-room.elapsed;
  if(state==='count'&&count<=0){mode('race');room.steer(dir);notice('GO!','var(--gold)',.5);audio.fx('go')}
  race=room.advance();
  if(room.end)return
  const r=self();
  if(r.done){
   if(state!=='waiting'){mode('waiting');clear();$('split').textContent='';audio.loop(0,0);audio.fx('finish')}
   const next=watch();
   cue.hidden=true;call.textContent='';$('gap').textContent='완주';$('gap').style.color='var(--mint)';
   $('label').textContent=next?'P'+(next.id+1)+' '+name(next.id):'FINISH';
   $('energy').firstChild.style.transform='scaleX(0)';
   $('meter').firstChild.style.transform='scaleX(1)';
   tip.textContent=next?'관전 중 · P'+(next.id+1)+' '+name(next.id):'최종 순위 집계 중';
   $('clock').textContent=fmt(r.done);$('speed').textContent=Math.round((next?.v||0)*3.6);$('rank').textContent=race.rank;map();draw(dt);return
  }
  if(state==='waiting')mode('race');
  if(state==='race')audio.loop(r.v,boost);
  ui(dt);draw(dt);adapt(dt);return
 }
 if(state==='count'){
  count-=dt;
  if(count<=0){mode('race');notice('GO!','var(--gold)',.5);audio.fx('go')}
 }
 if(state==='race'){
  lag+=dt;
  while(lag>=1/120&&!race.racers[0].done){step(race,dir,1/120);lag-=1/120}
  audio.loop(race.racers[0].v,boost);
 }
 if(state!=='title')ui(dt);
 draw(dt);
 if(race.racers[0].done)finish();
 adapt(dt)
}
function adapt(dt){
 if(dt>.027)perf++;else perf=Math.max(0,perf-1);
 if(perf>=45&&quality>.68){quality-=.18;perf=0;resize()}
}
const net=lobby({modal,begin,exit:home,fmt:s=>fmt(s)+Math.floor(s*1000)%10,settle:()=>{mode('result');clear();audio.stop()}});
mode('title');draw(0);$('load').hidden=true;last=performance.now();requestAnimationFrame(frame);
