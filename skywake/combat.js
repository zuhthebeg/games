'use strict';
function burstAt(p,count,col='#ffca65',speed=7){
 for(let i=0;i<count&&particles.length<310;i++){
  let d=V(rand(-1,1),rand(-1,1),rand(-1,1)).normalize().multiplyScalar(rand(.3,1.4)*speed);
  let t=rand(.19,.85);
  particles.push({p:p.clone(),d,t,life:t,col:i%3?col:'#ffffdc',r:rand(1,3)})
 }
}
function msg(p,text,col='#fff4af'){messages.push({p:p.clone(),text,col,t:.95})}
function shot(a,b,color,size,life=.084){
 beams.push({a:a.clone(),b:b.clone(),t:life,life,color,size})
}
function coolFX(dt){
 for(let list of [particles,messages,beams]){
 for(let i=list.length-1;i>=0;i--){
  let a=list[i];a.t-=dt;
  if(a.d){a.p.addScaledVector(a.d,dt);a.d.y-=dt*8;a.d.z+=dt*17}
  if(a.t<=0)list.splice(i,1)
 }}
 shake=max(0,shake-dt*2.4);redHit=max(0,redHit-dt*1.9);flash=max(0,flash-1.9*dt)
}
const perk=k=>G.perks.includes(k);
function charge(v){
 const old=G.energy;G.energy=clamp(old+v*(perk('core')?1.35:1),0,100);
 if(old<100&&G.energy>=100){chime();if(!G.readyOnce){say('잔광포 준비 완료  ·  금빛 버튼 또는 Shift',3);G.readyOnce=true}}
}
function score(v){G.score+=Math.round(v*(1+min(10,G.streak)*.1))}
function roll(){
 if(state!=='fight'||G.stage==='chase'||G.cool>0)return;
 G.roll=.55;G.cool=perk('time')?1.12:1.75;G.iframe=max(.56,G.iframe);G.parried=false;
 G.spin=G.bank>0?1:-1;
 tone(1800,80,.63,.48,'air');tone(290,40,.48,.29,'triangle');
 burstAt(hero.position,12,'#80fdf7',5)
}
function perfect(){
 if(G.parried)return;
 G.parried=true;G.perfect++;G.streak++;score(450);charge(perk('time')?43:30);
 G.slow=.46;flash=.21;shake=.25;chime();
 msg(hero.position,'극한 회피  ×'+G.streak,'#97fffc');
 shells.length=0;
 if(G.target?.active){shot(hero.position,G.target.pos,'#44ffff',6,.24);hit(G.target,62)}
}
function hurt(v){
 if(G.roll>0){perfect();return}
 if(G.iframe>0||state!=='fight')return;
 let d=hard?Math.round(v*1.32):v;
 G.hp=max(0,G.hp-d);G.damage+=d;G.iframe=1.14;G.streak=0;redHit=.68;shake=.78;boom(.72);
 msg(hero.position,'−'+d,'#ff9885');burstAt(hero.position,31,'#ff5427',8);
 if(!G.hp){
  hero.visible=false;state='down';G.tm=0;G.stage='crash';ui();boom(1.55);flash=.8;
  burstAt(hero.position,110);G.retries++;save[key()].retries=G.retries;persist()
 }
}
function pulse(){
 if(state!=='fight'||G.stage==='chase'||G.stage==='special'||G.burst>0)return;
 if(G.energy<100){say('잔광포 충전 중  ·  '+Math.floor(G.energy)+'%',1);return}
 G.energy=0;G.burst=1.7;G.iframe=2;shake=.67;flash=.59;
 shells.length=0;warnings.length=0;
 tone(400,45,1.8,.29,'sawtooth');tone(2300,118,1.78,.57,'air');tone(89,39,1.7,.55);
 say('잔광포  /  발사',1.4)
}
function foe(g,i,hp){
 g.visible=true;g.scale.setScalar(enemyScale);
 return {g,i,pos:g.position,hp:hp*(hard?1.23:1),cap:hp*(hard?1.23:1),active:true}
}
function hit(f,amount){
 if(!f.active||state!=='fight')return;
 f.hp-=amount*(G.stun>0?1.5:1);
 if(amount>=10)burstAt(f.pos,5,'#ffec77',5);
 if(f.hp>0)return;
 f.active=false;score(G.boss?4000:500);
 burstAt(f.pos,G.boss?92:40,'#ff8e39',14);
 if(G.boss){
  G.stage='fall';state='down';G.tm=0;G.burst=0;ui();shells.length=warnings.length=0;
  shake=.84;flash=.77;stopTime=.085;boom(1.9);roar();say('',0);
  score(Math.floor(G.hp*10));shown('enemy',false)
 }else{
  f.g.visible=false;msg(f.pos,'격파  +'+Math.round(500*(1+min(10,G.streak)*.1)));
  shake=.28;boom(.7);charge(10)
 }
}
function wave(){
 let count=3+G.act;
 G.foes=scouts.slice(0,count).map((g,i)=>foe(g,i,75+G.act*10));
 G.stage='scouts';state='fight';G.tm=0;G.wait=.9;G.pattern=0;ui();
 say(G.act===0?'적과 좌우 위치를 맞추면 공격력 상승':'적 편대 접근  ·  '+count+'기',2.55)
}
function summon(){
 G.boss=true;G.stage='rise';G.tm=0;G.pattern=0;G.enrage=false;
 G.foes=[foe(bosses[G.act].g,0,[1380,2080,2690][G.act])];
 if(G.seaRings>=4){G.foes[0].hp*=.9}
 shells.length=warnings.length=0;state='arrival';G.burst=0;G.target=null;ui();
 banner('GUARDIAN   0'+(G.act+1),chapters[G.act][1],2.47);roar();
 $('threat').textContent=chapters[G.act][1];say(['날개 아래에서 붉은 탄이 쏟아진다.','빛의 장벽 사이로 통과해.','용의 숨결을 조심해.'][G.act],2.55)
}
function hatch(from,x,y,duration=1.35,r=.82,arc=0){
 let a=from.clone(),b=V(x,y,0);
 shells.push({a,b,pos:a.clone(),r,t:0,life:duration*(hard?.82:1),arc})
}
function warning(type,x,y,r,delay=1.5){
 let p=V(x,y,0);
 warnings.push({type,p,r,t:0,life:delay*(hard?.86:1)});
 tone(420,535,.32,.095,'triangle')
}
function turret(dt){
 const f=G.foes[0],p=f.pos;
 let rage=f.hp<f.cap*.49;
 if(rage&&!G.enrage&&G.burst<=0){
  special();return;
 }
 if(G.wait>0)return;
 let n=G.pattern++,dir=n%2===0?1:-1;
 const fan=(count,spread,arc=0)=>{
  for(let j=0;j<count;j++){
   let i=j-(count-1)/2;
   hatch(p,G.px+i*spread,G.py+sin(i*1.7)*1.39,1.36+abs(i)*.044,.79,arc*i)
  }
 };
 const wheel=(count,tw)=>{
 for(let i=0;i<count;i++){
  let a=TAU*i/count+n*.55;
  let u=V(p.x+cos(a)*4,p.y+sin(a)*4,p.z);
  hatch(u,cos(a+tw)*halfX*.86,4.5+2.45*sin(a+tw),1.54,.75,sin(a)*1.5)
 }}
 const fence=()=>{
  let gap=(Math.floor(n/2)%3-1);
  for(let i=-1;i<=1;i++)if(i!==gap)warning('wall',i*halfX*.7,4.65,halfX*.345,1.62);
 };
 const sweep=()=>warning('line',0,clamp(G.py,2.7,6.8),1.23,1.56);
 const blast=()=>warning('blast',G.px,G.py,min(halfX*.62,2.4),1.47);
 G.wait=(rage?1.68:2.18)*(hard?.88:1);
 tone(240,69,.24,.15,'triangle')
 if(G.act===0){
  if(n%4===1||n%4===3){
   for(let i=-2;i<=2;i++)hatch(V(p.x+i*3,p.y,p.z),halfX*i*.45,G.py,1.43,.77,-i*.55);
   if(rage)hatch(p,G.px,9-G.py,1.8)
  }else if(n%4===2&&rage)sweep();
  else fan(rage?7:5,max(1.63,halfX*.49),.74)
 }else if(G.act===1){
  if(n%4===1||n%4===3){fence();if(rage)hatch(p,G.px,G.py,1.09)}
  else if(n%4===0){wheel(rage?13:8,1.53);hatch(p,G.px,G.py,1.47)}
  else sweep()
 }else{
  switch(n%6){
   case 0:blast();break;
   case 1:fan(rage?9:5,max(1.62,halfX*.41),-.93);break;
   case 2:sweep();if(rage)hatch(p,G.px,9-G.py,1.25);break;
   case 3:wheel(12,.76*dir);break;
   case 4:if(rage){fence();G.wait+=.21}else blast();break;
   case 5:if(rage){blast();wheel(9,.47)}else fan(7,max(1.68,halfX*.43))
  }
 }
}
function danger(dt){
 for(let i=shells.length-1;i>=0;i--){
  let q=shells[i];q.t+=dt;let t=clamp(q.t/q.life);
  q.pos.lerpVectors(q.a,q.b,t);q.pos.x+=sin(t*PI)*q.arc;
  if(q.t<q.life)continue;
  shells.splice(i,1);
  let d=q.b.distanceTo(hero.position);
  if(d<(G.roll>0?1.68:q.r)){hurt(15);if(!shells.length||state!=='fight')break}
  else if(d<1.38){charge(8);score(65);msg(q.b,'스침 +8','#c2f8ff')}
 }
 for(let i=warnings.length-1;i>=0;i--){
  let a=warnings[i];a.t+=dt;
  if(a.t>=a.life&&!a.fired){
   a.fired=true;let d=a.type==='blast'?a.p.distanceTo(hero.position):a.type==='line'?abs(G.py-a.p.y):abs(G.px-a.p.x);
   shot(G.foes[0].pos,a.p,'#ff4210',15,.34);boom(.88);shake=max(shake,.29);
   if(d<=a.r+(G.roll>0?.6:0)){hurt(24);if(!warnings.length||state!=='fight')break}
  }
  if(a.t>a.life+.32)warnings.splice(i,1)
 }
}
function move(dt){
 let dx=Number(held.has('ArrowRight')||held.has('KeyD'))-Number(held.has('ArrowLeft')||held.has('KeyA'));
 let dy=Number(held.has('ArrowUp')||held.has('KeyW'))-Number(held.has('ArrowDown')||held.has('KeyS'));
 G.tx=clamp(G.tx+dx*dt*halfX*2.45,-halfX,halfX);G.ty=clamp(G.ty+dy*dt*8,2,7.3);
 G.bank=mix(G.bank,clamp((G.px-G.tx)/halfX*2.9,-.86,.86),1-exp(-dt*9));
 G.px=mix(G.px,G.tx,1-exp(-dt*12));G.py=mix(G.py,G.ty,1-exp(-dt*12));
 hero.position.set(G.px,G.py,0);
 for(let k of ['cool','roll','iframe','burst','slow'])G[k]=max(0,G[k]-dt)
}
function auto(dt){
 let f=G.target=G.foes.filter(f=>f.active).sort((a,b)=>abs(a.pos.x-G.px)-abs(b.pos.x-G.px))[0];
 if(!f)return;
 G.lock=abs(f.pos.x-G.px)<max(1.2,halfX*.29);
 if(G.burst>0){
  shells.length=warnings.length=0;hit(f,dt*(perk('core')?246:170));if(state!=='fight')return;
 }
 if((G.gun-=dt)>0)return;
 G.gun=.142;charge(.78);
 for(let s of [-1,1]){
  let p=hero.position.clone();p.x+=s*shipScale*1.76;p.y+=.11;
  shot(p,f.pos.clone().add(V(rand(-.62,.62),rand(-.59,.59),1.1)),G.lock?'#b8ffff':'#52d5f5',G.lock?1.6:1)
 }
 tone(G.lock?1040:850,139,.088,.085,'triangle');
 burstAt(f.pos,2,'#8dffff',4);hit(f,(G.lock?9.2:5.45)*(perk('power')?1.35:1))
}
function enemyMotion(dt){
 if(G.stage==='scouts'){
  for(let f of G.foes){
   if(!f.active)continue;
   let g=f.g,i=f.i,t=G.tm;
   let a=(i-(G.foes.length-1)/2)/((G.foes.length-1)/2);
   g.position.set(halfX*(.81*a+.34*sin(t*1.4+i*.93)),10.8+sin(t*2+i*2)*1.35+abs(a)*2,-23-3.3*cos(i+t*1.6)-48*max(0,1-t)**2);
   g.rotation.z=sin(t*1.86+i)*.35;
  }
  if(G.wait<=0){
   let arr=G.foes.filter(f=>f.active);
   if(!arr.length)return;
   hatch(arr[G.pattern%arr.length].pos,G.px,G.py,1.56);
   if(G.act>0&&arr.length>1)hatch(arr[(G.pattern+1)%arr.length].pos,-G.px,G.py,1.56)
   if(!G.pattern&&!G.act)say('붉은 원이 닫힐 때 회피  ·  Space',2.95);
   G.wait=(2-G.act*.25)*(hard?.78:1);G.pattern++
  }
 }else if(G.boss){
  let b=bosses[G.act],t=G.flight;
  let r=G.stage==='rise'?pow(max(0,1-G.tm/2.55),2):0;
  b.g.position.set(halfX*.82*sin(t*(.56+G.act*.06)),12.1+sin(t*1.17)*1.45-12*r,-24+sin(t*.9)*3.1-55*r);
  b.g.rotation.set(.04*cos(t),sin(t*1.4)*.19,-.14*cos(t*.8));pose(G.act,t,warnings.length?1:.25);
  if(G.stage==='boss'){if(G.stun>0)G.stun-=dt;turret(dt)}
 }
}
function nextSea(){
 let options=perks.filter(p=>!perk(p[2])).map(([name,desc,id])=>[name,()=>{
  save[key()]={act:G.act+1,score:G.score,damage:G.damage,perfect:G.perfect,retries:G.retries,elapsed:G.elapsed,rings:G.rings,perks:[...G.perks,id]};
  persist();startRun(false)
 },desc])
 dialog('pick','SEA 0'+(G.act+1)+'   /   CLEAR','날개를 강화하세요','<b>'+chapters[G.act][0]+' 돌파</b>　'+G.score.toLocaleString()+'점<br>빛의 고리 '+G.rings+' / 21  ·  모두 모으면 금오 해금<br>다음 해역에서 내구도가 전부 회복돼.',options)
}
function ending(){
 const value=G.score,old=save[key()+'Best']||0;
 let unlockNow=!save.unlocked&&G.rings===21;
 if(unlockNow){save.unlocked=true;save.crow=true;livery(true)}
 save[key()+'Best']=max(old,value);delete save[key()];persist();
 let rank=G.retries?'B':G.damage<=45?'S':G.damage<150?'A':'B';
 dialog('end','DAYBREAK   /   '+(hard?'EXTREME':'NORMAL'),'바다에 다시, 아침이 왔다','<p>흑린이 놓친 마지막 햇빛이 군도를 비춘다.<br>긴 밤을 건넌 날개가 집으로 돌아온다.</p><em>'+rank+'</em><b>'+(value>old?'최고 기록  ·  ':'')+value.toLocaleString()+'점</b><p>극한 회피 '+G.perfect+ '회　고리 '+G.rings+'/21　재도전 '+G.retries+'회<br>비행 시간 '+Math.round(G.elapsed)+'초</p>'+(unlockNow?'<b>금오 해금  ·  타이틀 왼쪽 위에서 교체</b>':!save.unlocked?'고리 21개를 모두 통과하면 금오 해금':''),[[hard?'다시 도전':'극한 비행 도전',()=>{hard=true;save.hard=true;startRun(false)}],['타이틀로',title]])
}
function aftermath(dt){
 if(G.stage==='crash'){
  if(G.tm>1.45)dialog('lost','SIGNAL LOST','날개가 꺾였다','<b>'+chapters[G.act][0]+'</b><p>날개 끝은 안전해. 기체 중앙의 작은 점만 피하면 돼.<br>회피는 원이 닫히기 직전에, 잔광포는 탄이 몰릴 때.</p>',[['이 해역 재도전',()=>startRun(false)],['타이틀로',title]])
  return
 }
 let b=bosses[G.act],t=G.tm;
 b.g.position.y-=t*dt*3.6;b.g.rotation.z+=dt*t*.41;b.g.rotation.x-=dt*t*.2;
 pose(G.act,G.flight+t*.37,0);
 if(t<2.25&&Math.floor(t*4)>Math.floor((t-dt)*4)){
  burstAt(b.g.position.clone().add(V(rand(-4,4),rand(-2,2),1)),48,'#ff7328',11);
  boom(rand(.5,.85));shake=.32
 }
 if(t>=2.25&&!G.destroyed){
  G.destroyed=true;burstAt(b.g.position,180,'#78fbff',24);b.g.visible=false;
  flash=1.2;shake=1;boom(1.85);
  banner('GUARDIAN   /   SILENCED',G.act===2?'어둠의 끝':'해역 돌파',2.4)
 }
 if(t>(G.act===2?5.35:4.5))G.act===2?ending():nextSea()
}
function tick(dt){
 if(['pause','help','end','lost','pick'].includes(state))return;
 clock+=dt;coolFX(dt);
 let goal=state==='home'?.42:G.act===2&&G.destroyed?0:G.act;
 phase=mix(phase,goal,1-exp(-dt*1.75));
 let speed=state==='home'?9:state==='arrival'?53:G.stage==='chase'?35:G.roll>0?75:32;horizon(dt,clock,speed,phase);scenery(dt,speed);water(dt);
 if(state==='home')return;
 G.tm+=dt;G.flight=(G.flight||0)+dt;
 if(G.banner>0&&(G.banner-=dt)<=0)$('banner').style.opacity=0;
 if(G.radio>0&&(G.radio-=dt)<=0)$('radio').textContent='';
 if(state==='down'){aftermath(dt);return}
 move(dt);
 if(G.stage==='intro'){if(G.tm>=2.7){bosses[2].g.visible=false;wave()}return}
 if(G.stage==='chase'){G.elapsed+=dt;chase(dt);return}
 if(G.stage==='special'){G.elapsed+=dt;signature(dt);danger(dt);return}
 G.wait-=dt;enemyMotion(dt);if(G.stage==='special')return;
 if(G.stage==='rise'){
  if(G.tm>=2.66){G.stage='boss';G.tm=0;state='fight';G.wait=.74;ui();shown('enemy',true)}
  return
 }
 G.elapsed+=dt;
 danger(dt);if(state!=='fight')return;
 auto(dt);
 if(!G.boss&&!G.foes.some(a=>a.active))beginPath()
}
