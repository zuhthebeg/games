import {codes,deal,modes,parseTicket,ticket,grade} from './engine.js';
const $=id=>document.getElementById(id);
const main=$('game'),stop=$('stop'),help=$('help');
const invitation=parseTicket(new URL(location.href).searchParams.get('play'));
const names=new Intl.DisplayNames(['ko'],{type:'region'});
const label=c=>names.of(c.toUpperCase());
const flag=c=>{
 const i=codes.indexOf(c);
 return '<span class="flag" style="background-position:'+((i%10)/9*100)+'% '+(Math.floor(i/10)/14*100)+'%"></span>';
};
let mode=invitation?.mode||'trip', seed, rounds, index, chosen, results;
let phase,deadline,remaining,raf,last,paused=false;
const timed=()=>['count','watch','pick'].includes(phase);
const current=()=>rounds[index];
const sum=()=>results.reduce((n,r)=>n+r.score,0);
const key=()=> 'flagtrip-v1-'+mode;
function best(){try{return Number(localStorage.getItem(key()))||0}catch{return 0}}
function view(name,body){
 cancelAnimationFrame(raf);phase=name;
 document.body.toggleAttribute('data-play',timed()||name==='review');
 help.hidden=timed();
 main.innerHTML=body;window.scrollTo(0,0);
}
function home(){
 const m=modes[mode], invite=invitation?.mode===mode;
 view('home',`<div class="hero"><h1>국기<span>특급</span></h1><p>스쳐 간 국기 10개, 얼마나 기억할까?</p><img class="scene" src="train.svg" alt=""></div>
 <div class="pad"><div class="modes">${Object.entries(modes).map(([k,v])=>`<button data-mode="${k}" aria-pressed="${k===mode}">${v.name}</button>`).join('')}</div>
 <div class="spec"><div>라운드<b>${m.rounds}회</b></div><div>국기 10개<b>${m.laps}바퀴</b></div><div>선택 시간<b>${m.seconds}초</b></div></div>
 <div class="tear"></div><div class="pad">
 <div class="best">${invite?'같은 문제 초대장 · '+ticket(invitation.seed,mode).split('-')[2].toUpperCase():best()?'최고 기록　'+best()+' / '+m.rounds*5+'점':'1초에 한 장씩 보고, 25개 중 5개 찾기'}</div>
 <button class="primary" id="start">${invite?'같은 문제 도전':'출발하기'}　→</button>
 ${invite?'<button class="quiet" id="fresh">새 문제로 시작</button>':'<a class="party-link" href="party/">같이 타기　·　TV + 폰 2~8대　›</a>'}</div>`);
}
function start(fresh){
 seed=(!fresh&&invitation?.mode===mode)?invitation.seed:crypto.getRandomValues(new Uint32Array(1))[0];
 rounds=deal(seed,mode);index=0;results=[];begin();
}
const strip=()=>`<div class="strip"><span>🚆　${index+1} / ${rounds.length} 라운드</span><b>${sum()}점</b><button id="pause" aria-label="일시 정지">Ⅱ</button></div>`;
const line='<div class="track"><i id="bar"></i></div>';
function clock(ms){
 deadline=performance.now()+ms;last=-1;tick();
}
function begin(){
 chosen=new Set();
 view('count',strip()+'<div class="count"><div><h2>국기 10개를 기억하세요</h2><b id="num"></b><div>1초에 한 장 · '+modes[mode].laps+'바퀴</div></div></div>');
 clock(3000);
}
function watch(){
 view('watch',strip()+line+`<div class="watching"><div class="row"><h2 id="lap"></h2><b class="digits" id="pos"></b></div><div class="big" id="card"></div><div class="stops">${'<i></i>'.repeat(10)}</div></div>`);
 clock(modes[mode].laps*10000);
}
function tile(c,i){
 return `<button class="tile" data-i="${i}" aria-label="${i+1}번 국기" aria-pressed="false">${flag(c)}</button>`;
}
function pick(){
 view('pick',strip()+line+`<div class="pad"><div class="row"><h2>봤던 국기 5개는?</h2><b id="timer" class="digits"></b></div>
 <div class="board">${current().board.map(tile).join('')}</div><div id="hint" role="status"></div><button id="submit" class="primary">정답 제출　0 / 5</button></div>`);
 clock(modes[mode].seconds*1000);
}
function tick(){
 if(paused||!timed())return;
 const left=deadline-performance.now(),m=modes[mode];
 if(left<=0){
   if(phase==='count')watch();else if(phase==='watch')pick();else finish(true);
   return;
 }
 if(phase==='count')$('num').textContent=Math.ceil(left/1000);
 else if(phase==='watch'){
   const n=m.laps*10-Math.ceil(left/1000),i=n%10;
   if(last!==n){
     last=n;$('lap').textContent=(1+Math.floor(n/10))+' / '+m.laps+' 바퀴';
     $('pos').textContent=(i+1)+' / 10';$('card').innerHTML=flag(current().seen[i]);
     document.querySelectorAll('.stops i').forEach((o,j)=>o.className=j<i?'past':j===i?'now':'');
   }
   $('bar').style.transform='scaleX('+((left-(Math.ceil(left/1000)-1)*1000)/1000)+')';
 }else{
   const secs=Math.ceil(left/1000);
   if(last!==secs){last=secs;$('timer').textContent=secs+'초';$('timer').classList.toggle('danger',secs<=10)}
   $('bar').style.transform='scaleX('+left/(m.seconds*1000)+')';
 }
 raf=requestAnimationFrame(tick);
}
function pause(){
 if(!timed()||paused)return;
 remaining=Math.max(0,deadline-performance.now());paused=true;cancelAnimationFrame(raf);
 main.style.visibility='hidden';stop.showModal();
}
function unpause(){
 if(!paused)return;
 paused=false;stop.close();main.style.visibility='';clock(remaining);
}
stop.oncancel=e=>{e.preventDefault();unpause()};
$('resume').onclick=unpause;
$('leave').onclick=()=>{stop.close();main.style.visibility='';paused=false;home()};
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});
help.onclick=()=>$('rules').showModal();
function choose(btn){
 const c=current().board[+btn.dataset.i];
 $('hint').textContent='';
 if(chosen.delete(c)){btn.querySelector('em').remove()}
 else{
   if(chosen.size>=5){$('hint').textContent='선택한 국기를 다시 눌러 바꿀 수 있어요.';return}
   chosen.add(c);btn.insertAdjacentHTML('beforeend','<em>✓</em>');
 }
 btn.setAttribute('aria-pressed',chosen.has(c));$('submit').textContent='정답 제출　'+chosen.size+' / 5';
}
function finish(timeout){
 if(phase!=='pick')return;
 const result=grade(current(),chosen);results.push(result);
 const end=index===rounds.length-1;
 if(end&&sum()>best())try{localStorage.setItem(key(),String(sum()))}catch{}
 view('review',`<div class="strip"><span>${index+1}라운드 · ${timeout?'시간 종료':result.score===5?'완벽해요!':'채점 완료'}</span><b>${result.score} / 5점</b></div>
 <div class="pad"><div class="prompt">✓ 정답　<span style="color:#925102">○ 놓침</span>　<span class="danger">× 오답</span></div>
 <div class="board">${current().board.map((c,i)=>{
  const yes=result.correct.includes(c),mine=chosen.has(c);
  const [kind,mark]=yes?(mine?['good','✓']:['miss','○']):mine?['bad','×']:['dim',''];
  return `<button class="tile ${kind}" data-i="${i}" aria-label="${label(c)} ${mark}">${flag(c)}${mark?'<em>'+mark+'</em>':''}</button>`;
 }).join('')}</div>
 <div id="names" aria-live="polite">국기를 누르면 나라 이름이 보여요.</div>
 <button id="next" class="primary">${end?'최종 결과':'다음 라운드'}　→</button></div>`);
}
function summary(){
 const total=rounds.length*5;
 view('result',`<div class="hero"><h2>${sum()===total?'전부 기억했어요!':'여행 완료'}</h2><div class="score">${sum()}<small> / ${total}점</small></div><img class="scene" src="train.svg" alt=""></div>
 <div class="pad"><div class="results">${results.map((r,i)=>`<div>${i+1}라운드<b>${r.score} / 5</b></div>`).join('')}</div>
 <div class="best">${modes[mode].name} · 내 최고 ${best()||sum()}점</div>
 <button class="primary" id="share">친구에게 같은 문제 보내기</button>
 <input id="copy" aria-label="같은 문제 링크" readonly hidden>
 <button class="secondary" id="again">새 문제로 한 판 더</button>
 <button class="quiet" id="main">처음으로</button></div>`);
}
async function share(){
 const url=new URL('./',location.href);url.searchParams.set('play',ticket(seed,mode));
 const btn=$('share'),field=$('copy');
 try{
   if(navigator.share)await navigator.share({title:'국기특급',text:'나는 '+sum()+' / '+rounds.length*5+'점! 같은 국기로 도전해 봐.',url:url.href});
   else {await navigator.clipboard.writeText(url.href);btn.textContent='같은 문제 링크 복사 완료 ✓'}
 }catch(err){
   if(err.name==='AbortError')return;
   field.hidden=false;field.value=url.href;field.select();
 }
}
main.onclick=e=>{
 const b=e.target.closest('button');if(!b||paused)return;
 if(phase==='pick'&&performance.now()>=deadline){finish(true);return}
 if(b.dataset.mode){mode=b.dataset.mode;home();return}
 if(b.dataset.i!==undefined){
   if(phase==='pick')choose(b);
   if(phase==='review'){
     const c=current().board[+b.dataset.i],n=current().seen.indexOf(c);
     $('names').textContent=label(c)+' · '+(n<0?'나오지 않은 국기':(n+1)+'번째로 나온 국기');
   }
   return;
 }
 switch(b.id){
  case 'start':start(false);break;
  case 'share':share();break;
  case 'again':case 'fresh':start(true);break;
  case 'pause':pause();break;
  case 'submit':
   if(chosen.size!==5){$('hint').textContent=(5-chosen.size)+'개를 더 골라 주세요.';return}
   finish(false);break;
  case 'next':if(index===rounds.length-1)summary();else{index++;begin()}break;
  case 'main':home();break;
 }
};
const img=new Image();img.src='flags.webp';
try{await img.decode();home()}catch{main.innerHTML='<p>국기를 불러오지 못했어요.</p><button class="quiet" id="retry">새로고침</button>';$('retry').onclick=()=>location.reload()}
