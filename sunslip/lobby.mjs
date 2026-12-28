import * as sound from './sound.mjs';
function audioWarm(){sound.enable();sound.stop()}
import {Link,code} from './link.mjs';
import {teams} from './rider.mjs?v=2';
const $=id=>document.getElementById(id);
const resume=$('resume'),home=$('home');
export const color=i=>'#'+teams[i].toString(16);
export const name=i=>['민트','코랄','골드','라일락'][i];
function row(i,me,text,rank=''){
 return '<div><b style="color:'+color(i)+'">'+rank+' P'+(i+1)+' · '+name(i)+(i===me?' (나)':'')+'</b>'+text+'</div>'
}
let loading;
function relay(){
 if(window.MultiplayerWSClient)return Promise.resolve();
 return loading??=new Promise((ok,no)=>{
  const s=document.createElement('script');s.src='../lib/multiplayer.js';
  s.onload=()=>window.MultiplayerWSClient?ok():no();s.onerror=no;
  document.head.append(s)
 }).catch(err=>{loading=null;throw err})
}
export function lobby({modal,begin,exit,fmt,settle}){
 let room,open=false,generation=0;
 function close(){
  generation++;room?.close();room=null;open=false;
  home.textContent='처음으로';resume.disabled=false;$('signal').textContent='';
  if(location.hash.startsWith('#join='))history.replaceState(null,'',location.pathname+location.search)
 }
 function menu(msg='',invite=''){
  open=true;
  modal('ONLINE　/　2–4 RIDERS','친구 대전',
   '<div class="enter"><input id="pin" aria-label="방 코드" placeholder="방 코드 6자리" maxlength="6" autocomplete="off" spellcheck="false"><button id="join">입장</button></div><output id="note"></output>','방 만들기');
  $('note').textContent=msg;
  const field=$('pin');field.value=invite;
  $('join').onclick=()=>{
   const id=field.value.trim().toUpperCase();
   if(!/^[0-9A-F]{6}$/.test(id))return $('note').textContent='영문 A–F와 숫자 6자리를 확인해 줘';
   connect(id,false)
  };
  field.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();$('join').click()}};
  if(invite)$('join').focus()
 }
 function fail(reason){exit();menu(reason)}
 async function connect(id,host){
  const gen=++generation;
  $('info').textContent='해안도로에 연결 중…';resume.disabled=true;
  try{
   await relay();if(gen!==generation)return;
   room=new Link(id,host,{begin,paint,fail});
   $('heading').textContent='방 '+id;home.textContent='방 나가기';
   $('info').innerHTML='<button id="copy">초대 링크 복사</button><section id="grid"></section><output id="note"></output>';
   $('copy').onclick=async()=>{
    const url=new URL(location.href);url.hash='join='+id;
    const b=$('copy');
    try{await navigator.clipboard.writeText(url.href);b.textContent='복사 완료 ✓'}
    catch{prompt('초대 링크 복사',url.href)}
   };
   paint(room)
  }catch{if(gen===generation)fail('중계 연결 실패 · 다시 시도해 줘')}
 }
 function paint(r){
  if(r!==room)return;
  const bad=!r.connected||!r.host&&performance.now()-r.last>2400;
  $('signal').textContent=bad?'연결 복구 중…':'';
  if(r.line&&!r.end)return;
  const n=r.team.length,i=r.me;
  if(r.end&&!$('grid')){
   settle();modal('FINISH　/　ROUND '+r.round,'최종 순위','<section id="grid"></section><output id="note"></output>','재대결')
  }
  const status=(id,j)=>r.out.has(id)?'기권':!r.live.has(id)?'연결 중':!j?'방장':r.ready.has(id)?'준비 완료':'대기 중';
  let rows=r.team.map((id,j)=>row(j,i,status(id,j))).join('');
  if(r.end){
   const list=r.line.state.racers.slice().sort((a,b)=>(a.done||Infinity)-(b.done||Infinity));
   rows=list.map(a=>row(a.id,i,a.done?fmt(a.done):a.out?'기권':'미완주',a.done?(1+list.filter(b=>b.done&&b.done<a.done).length)+'위 ·':'')).join('');
   const me=list.find(a=>a.id===i);
   $('heading').textContent=me.done?(1+list.filter(a=>a.done&&a.done<me.done).length)+'위　'+fmt(me.done):'미완주';
  }
  if($('grid').dataset.last!==rows){$('grid').innerHTML=rows;$('grid').dataset.last=rows}
  const count=r.team.filter((id,j)=>j&&r.live.has(id)&&!r.out.has(id));
  const have=count.filter(id=>r.ready.has(id)).length;
  $('note').textContent=bad?'연결 중…':!count.length?'친구를 기다리는 중':r.end?'재대결 준비 '+have+' / '+count.length:
   n+' / 4명　·　'+(r.host?(r.canStart?'출발 가능':'친구의 준비 대기 중'):r.wants?'방장이 출발을 결정해':'준비를 눌러 줘');
  resume.disabled=bad||i<0||r.host&&!r.canStart;
  resume.textContent=r.host?(r.end?'재대결 출발':'함께 출발'):r.wants?'준비 취소':r.end?'재대결 준비':'준비'
 }
 $('online').onclick=()=>menu();
 const invite=location.hash.match(/^#join=([0-9A-F]{6})$/);
 if(invite)menu('초대받은 방에 입장해 줘',invite[1]);
 return {get room(){return room},get open(){return open},close,action(){
  if(!resume.disabled){if(room){audioWarm();room.action()}else connect(code(),true)}
 }}
}
