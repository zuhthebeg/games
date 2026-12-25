'use strict';
const storeKey='skywake.1';
function read(){try{return JSON.parse(localStorage.getItem(storeKey))||{}}catch{return {}}}
const save=read();
function persist(){try{localStorage.setItem(storeKey,JSON.stringify(save))}catch{}}
let audio,master,hum,noiseBuf;
const track=new Audio('flight.mp3');track.loop=true;track.preload='auto';
function unlock(){
 if(save.mute)return;
 try{
 if(!audio){
  audio=new (window.AudioContext||window.webkitAudioContext)();
  master=audio.createGain();master.gain.value=.42;master.connect(audio.destination);
  noiseBuf=audio.createBuffer(1,audio.sampleRate*2,audio.sampleRate);
  const arr=noiseBuf.getChannelData(0);for(let i=0;i<arr.length;i++)arr[i]=rand(-1,1);
  let a=audio.createBufferSource();a.buffer=noiseBuf;a.loop=true;
  hum=audio.createBiquadFilter();hum.type='lowpass';hum.frequency.value=280;
  let amp=audio.createGain();amp.gain.value=.29;a.connect(hum);hum.connect(amp);amp.connect(master);a.start();
 }
 audio.resume().catch(()=>{});master.gain.value=.42;
 track.volume=.52;track.play().catch(()=>{})
 }catch{}
}
function tone(from,to,len,vol,type='sine',wait=0){
 if(!audio||save.mute)return;
 let t=audio.currentTime+wait,g=audio.createGain(),o,p;
 if(type==='air'){
  o=audio.createBufferSource();o.buffer=noiseBuf;
  let f=audio.createBiquadFilter();f.type='lowpass';p=f.frequency;o.connect(f);f.connect(g)
 }else{o=audio.createOscillator();o.type=type;p=o.frequency;o.connect(g)}
 p.setValueAtTime(from,t);p.exponentialRampToValueAtTime(to,t+len);
 g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(vol,t+.009);g.gain.exponentialRampToValueAtTime(.0001,t+len);
 g.connect(master);o.start(t);o.stop(t+len+.02)
}
function boom(q=1){
 tone(115/q,28,.61*q,.64,'triangle');tone(2300,72,.98*q,.82,'air');tone(74,32,.72*q,.4,'sine',.075)
}
function chime(){tone(600,1600,.29,.19);tone(1200,2400,.37,.1,'sine',.09)}
function roar(){tone(152,35,1.7,.21,'sawtooth');tone(1530,55,1.7,.67,'air');tone(72,39,1.6,.47,'triangle',.12)}
let W,H,dpr,quality=1,halfX,shipScale,enemyScale,portrait;
const pen=$('fx').getContext('2d'),reduced=matchMedia('(prefers-reduced-motion:reduce)').matches;
function resolution(){
 renderer.setPixelRatio(min(devicePixelRatio||1,1.7,sqrt(1900000/(W*H)))*quality);
 renderer.setSize(W,H,false)
}
function resize(){
 W=innerWidth;H=innerHeight;portrait=W<=H;
 cam.aspect=W/H;cam.fov=portrait?65:H<510?68:57;
 halfX=min(11,14*Math.tan(cam.fov*PI/360)*cam.aspect*.78);
 shipScale=clamp(halfX*.078,.26,.59);enemyScale=clamp(halfX*.18,.63,1);
 dpr=min(2,devicePixelRatio||1);$('fx').width=W*dpr;$('fx').height=H*dpr;pen.setTransform(dpr,0,0,dpr,0,0);
 resolution();cam.updateProjectionMatrix()
}
resize();addEventListener('resize',resize)
let state='home',G={},clock=0,phase=.38,hard=!!save.hard,drag,held=new Set(),shake=0,flash=0,redHit=0,stopTime=0;
let shotPool=[],particles=[],shells=[],warnings=[],messages=[],wake=[[],[]],beams=[];
const hero=skiff.g,chapters=[
 ['백야 군도','폭풍가오리 · 해연','파도가 하늘로 솟는다. 수평선에 적기 셋!'],
 ['낙조의 관문','천문 요새 · 금륜','해가 지기 전에 관문을 넘어야 해.'],
 ['흑일 해구','태양을 삼킨 용 · 흑린','저 용의 이마에 마지막 햇빛이 있어.']
];
const perks=[
 ['분광익','자동 사격 피해 +35%','power'],
 ['산호 장갑','최대 내구도 +40 · 즉시 수리','armor'],
 ['시간 날개','회피 재사용 35% 단축 · 반격 충전량 증가','time'],
 ['공명로','잔광포 피해 +45% · 충전 속도 +35%','core']
];
function shown(id,on){$(id).hidden=!on}
function ui(){
 shown('home',state==='home');shown('hud',['fight','arrival','down'].includes(state));
 shown('modal',['pause','lost','pick','help','end'].includes(state));
 shown('pause',state==='fight');shown('actions',state==='fight'&&G.stage!=='chase');
 shown('full',!!document.documentElement.requestFullscreen&&state==='home');
 shown('sound',!['lost','pick','end','help'].includes(state))
 $('waves').setAttribute('d',save.mute?'M16 9L22 15M16 15L22 9':'M16 9Q19 12 16 15M19 6Q24 12 19 18')
}
function dialog(type,tag,title,body,options){
 state=type;drag=null;held.clear();ui();
 $('eyebrow').textContent=tag;$('heading').textContent=title;$('content').innerHTML=body;
 $('options').replaceChildren();$('modal').scrollTop=0;
 options.forEach(([name,go,desc],i)=>{
 let b=document.createElement('button');b.className=desc?'pick':i===0?'cta':'';
 b.innerHTML=desc?'<i>0'+(i+1)+'</i>'+name+'<small>'+desc+'</small>':name;
 b.onclick=()=>{chime();go()};$('options').append(b)
 })
}
const key=()=>hard?'storm':'normal';
function title(){
 state='home';G={};clearFight();ui();hardware([]);
 let saved=save[key()];$('mode').textContent=(hard?'극한':'일반')+' 비행 ⇄';
 $('start').textContent=saved?'제 '+(saved.act+1)+' 해역 이어하기':'출격하기';
 shown('reset',!!saved);
 let score=save[key()+'Best'];
 $('best').textContent=score?'최고 기록   '+score.toLocaleString()+'  ·  '+(hard?'극한':'일반'):'태양을 삼킨 해룡을 추격하라'
}
function clearFight(){
 endPath();hardware([]);mist.length=0;
 bosses.forEach(b=>b.g.visible=false);scouts.forEach(g=>g.visible=false);hero.visible=true;
 for(const list of [shells,particles,warnings,messages,beams,...wake])list.length=0;
 shake=flash=redHit=stopTime=0;drag=null;held.clear();$('banner').style.opacity=0;$('radio').textContent='';shown('enemy',false)
}
function startRun(fresh){
 unlock();chime();
 let snapshot=(!fresh&&save[key()])||{act:0,score:0,perfect:0,damage:0,retries:0,perks:[],elapsed:0};
 save[key()]={...snapshot,perks:[...snapshot.perks]};persist();
 clearFight();
 let picks=snapshot.perks,hp=picks.includes('armor')?140:100;
 G={rings:0,...snapshot,hp,hpMax:hp,px:0,py:4.6,tx:0,ty:4.6,bank:0,roll:0,cool:0,iframe:0,burst:0,energy:40,streak:0,gun:0,tm:0,banner:0,radio:0,stage:'intro',boss:false,foes:[],locks:[],pattern:0,wait:1,slow:0};
 hardware(picks);state='arrival';ui();
 $('act').textContent='0'+(G.act+1)+' / 03';
 banner('SEA   0'+(G.act+1),chapters[G.act][0],2.55);
 say(G.act===0?'드래그 또는 방향키로 이동  ·  자동 사격':chapters[G.act][2],3.8);
 tone(120,720,1,.3,'triangle');tone(340,2520,1.7,.32,'air')
}
function banner(s,t,d=1.9){$('banner').innerHTML='<span>'+s+'</span><b>'+t+'</b>';$('banner').style.opacity=1;G.banner=d}
function say(s,d=2.5){$('radio').textContent=s;G.radio=d}
function pause(){
 if(state==='pause'){state='fight';ui();unlock();return}
 if(state!=='fight')return;
 track.pause();if(audio)audio.suspend().catch(()=>{});
 dialog('pause','PAUSED',chapters[G.act][0],'<p>드래그 / 방향키 이동 · 정면 조준 시 화력 상승</p><p>회피 Space · 잔광포 Shift</p><p>'+(G.perks.map(s=>perks.find(k=>k[2]===s)[0]).join(' · ')||'기본 기체')+'</p>',[['계속 비행',pause],['해역 처음부터',()=>startRun(false)],['타이틀로',title]])
}
$('start').onclick=()=>startRun(false);
$('reset').onclick=()=>dialog('help','RESTART','새로 출격할까?','현재 난이도의 이어하기 기록이 초기화돼.',[['처음부터 출격',()=>startRun(true)],['취소',title]])
$('mode').onclick=()=>{hard=!hard;save.hard=hard;persist();title();chime()}
$('guide').onclick=()=>dialog('help','FLIGHT MANUAL','비행 안내','<p><b>드래그 / 방향키 / WASD</b>로 이동해.<br>금빛 고리는 수리와 충전을 도와줘. 적과 좌우 위치를 맞추면 자동 사격이 강해져.</p><p>붉은 원이 닫힐 때 <b>회피 / Space</b>로 반격해.<br>정확히 피하면 주위 탄을 지우고 에너지를 얻어.</p><p>100%에서 <b>잔광포 / Shift</b>를 누르면<br>적탄을 지우고 강한 빛줄기를 발사해.</p><p>새 해역마다 자동 저장 · P로 일시 정지</p><p>극한 비행은 적의 체력과 탄속이 높아져.</p>',[['돌아가기',title]])
$('pause').onclick=pause;
$('full').onclick=()=>{if(document.fullscreenElement)document.exitFullscreen();else document.documentElement.requestFullscreen().catch(()=>{})}
$('sound').onclick=()=>{
 save.mute=!save.mute;persist();ui();
 if(save.mute){if(master)master.gain.value=0;track.pause()}else if(state!=='pause')unlock()
}
const pad=$('world');
function controlStart(e){
 if(state!=='fight'||drag)return;
 drag={id:e.pointerId,x:e.clientX,y:e.clientY,px:G.tx,py:G.ty};pad.setPointerCapture(e.pointerId)
}
pad.onpointerdown=controlStart;
pad.onpointermove=e=>{
 if(e.pointerId!==drag?.id||state!=='fight')return;
 const dx=(e.clientX-drag.x)*2.9*halfX/W,dy=(e.clientY-drag.y)*15/H;
 G.tx=clamp(drag.px+dx,-halfX,halfX);G.ty=clamp(drag.py-dy,2,7.3);
 drag.x=e.clientX;drag.y=e.clientY;drag.px=G.tx;drag.py=G.ty
}
pad.onlostpointercapture=()=>drag=null;
for(let id of ['dodge','pulse']){
 $(id).onpointerdown=e=>{e.preventDefault();if(id==='dodge')roll();else pulse()}
 $(id).onclick=e=>{if(!e.detail)(id==='dodge'?roll:pulse)()}
}
addEventListener('keydown',e=>{
 if(e.repeat)return;
 held.add(e.code);
 if(e.code==='Escape'||e.code==='KeyP')pause();
 if(e.code==='Enter'&&state==='home'&&e.target.tagName!=='BUTTON'){e.preventDefault();startRun(false)}
 if(state!=='fight')return;
 if(e.code==='Space'){e.preventDefault();roll()}
 if(e.code.startsWith('Shift')||e.code==='KeyX')pulse()
})
addEventListener('keyup',e=>held.delete(e.code))
addEventListener('resize',()=>{if(['help','lost','end','pick','pause'].includes(state))draw()});
document.addEventListener('visibilitychange',()=>{
 if(document.hidden){if(state==='fight')pause();track.pause();if(audio)audio.suspend().catch(()=>{})}
 else if(state!=='pause'&&audio)unlock()
})
addEventListener('blur',()=>{held.clear();drag=null;if(state==='fight')pause()})
