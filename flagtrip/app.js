import {t,locale} from './i18n.js?v=2';
import {codes,deal,modes,parseTicket,ticket,grade} from './engine.js';
const $=id=>document.getElementById(id);
const main=$('game'),stop=$('stop'),help=$('help');
const invitation=parseTicket(new URL(location.href).searchParams.get('play'));
const names=new Intl.DisplayNames([locale],{type:'region'});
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
 help.hidden=timed();$('lang').hidden=phase!=='home';
 main.innerHTML=body;window.scrollTo(0,0);
}
function home(){
 const m=modes[mode], invite=invitation?.mode===mode;
 view('home',`<div class="hero"><h1>${t('headline')}</h1><p>${t('intro')}</p><img class="scene" src="train.svg" alt=""></div>
 <div class="pad"><div class="modes">${Object.entries(modes).map(([k,v])=>`<button data-mode="${k}" aria-pressed="${k===mode}">${t(k)}</button>`).join('')}</div>
 <div class="spec"><div>${t('rounds')}<b>${t('roundCount',m.rounds)}</b></div><div>${t('ten')}<b>${t('laps',m.laps)}</b></div><div>${t('pickTime')}<b>${t('seconds',m.seconds)}</b></div></div>
 <div class="tear"></div><div class="pad">
 <div class="best">${invite?t('invite')+' · '+ticket(invitation.seed,mode).split('-')[2].toUpperCase():best()?t('best')+' '+best()+' / '+m.rounds*5:t('tip')}</div>
 <button class="primary" id="start">${invite?t('challenge'):t('start')}　→</button>
 ${invite?'<button class="quiet" id="fresh">'+t('fresh')+'</button>':'<a class="party-link" href="party/">'+t('partyLink')+'　›</a>'}</div>`);
}
function start(fresh){
 seed=(!fresh&&invitation?.mode===mode)?invitation.seed:crypto.getRandomValues(new Uint32Array(1))[0];
 rounds=deal(seed,mode);index=0;results=[];begin();
}
const strip=()=>`<div class="strip"><span>🚆　${t('roundOf',index+1,rounds.length)}</span><b>${t('points',sum())}</b><button id="pause" aria-label="${t('pause')}" >Ⅱ</button></div>`;
const line='<div class="track"><i id="bar"></i></div>';
function clock(ms){
 deadline=performance.now()+ms;last=-1;tick();
}
function begin(){
 chosen=new Set();
 view('count',strip()+'<div class="count"><div><h2>'+t('remember')+'</h2><b id="num"></b><div>'+t('pace',modes[mode].laps)+'</div></div></div>');
 clock(3000);
}
function watch(){
 view('watch',strip()+line+`<div class="watching"><div class="row"><h2 id="lap"></h2><b class="digits" id="pos"></b></div><div class="big" id="card"></div><div class="stops">${'<i></i>'.repeat(10)}</div></div>`);
 clock(modes[mode].laps*10000);
}
function tile(c,i){
 return `<button class="tile" data-i="${i}" aria-label="${t('tile',i+1)}" aria-pressed="false">${flag(c)}</button>`;
}
function pick(){
 view('pick',strip()+line+`<div class="pad"><div class="row"><h2>${t('find')}</h2><b id="timer" class="digits"></b></div>
 <div class="board">${current().board.map(tile).join('')}</div><div id="hint" role="status"></div><button id="submit" class="primary">${t('submit')}　0 / 5</button></div>`);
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
     last=n;$('lap').textContent=t('lap',1+Math.floor(n/10),m.laps);
     $('pos').textContent=(i+1)+' / 10';$('card').innerHTML=flag(current().seen[i]);
     document.querySelectorAll('.stops i').forEach((o,j)=>o.className=j<i?'past':j===i?'now':'');
   }
   $('bar').style.transform='scaleX('+((left-(Math.ceil(left/1000)-1)*1000)/1000)+')';
 }else{
   const secs=Math.ceil(left/1000);
   if(last!==secs){last=secs;$('timer').textContent=t('seconds',secs);$('timer').classList.toggle('danger',secs<=10)}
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
   if(chosen.size>=5){$('hint').textContent=t('change');return}
   chosen.add(c);btn.insertAdjacentHTML('beforeend','<em>✓</em>');
 }
 btn.setAttribute('aria-pressed',chosen.has(c));$('submit').textContent=t('submit')+'　'+chosen.size+' / 5';
}
function finish(timeout){
 if(phase!=='pick')return;
 const result=grade(current(),chosen);results.push(result);
 const end=index===rounds.length-1;
 if(end&&sum()>best())try{localStorage.setItem(key(),String(sum()))}catch{}
 view('review',`<div class="strip"><span>${t('round',index+1)} · ${timeout?t('timeout'):result.score===5?t('perfect'):t('scored')}</span><b>${result.score} / 5</b></div>
 <div class="pad"><div class="prompt">✓ ${t('right')}　<span style="color:#925102">○ ${t('miss')}</span>　<span class="danger">× ${t('wrong')}</span></div>
 <div class="board">${current().board.map((c,i)=>{
  const yes=result.correct.includes(c),mine=chosen.has(c);
  const [kind,mark]=yes?(mine?['good','✓']:['miss','○']):mine?['bad','×']:['dim',''];
  return `<button class="tile ${kind}" data-i="${i}" aria-label="${label(c)} ${mark}">${flag(c)}${mark?'<em>'+mark+'</em>':''}</button>`;
 }).join('')}</div>
 <div id="names" aria-live="polite">${t('tap')}</div>
 <button id="next" class="primary">${end?t('final'):t('next')}　→</button></div>`);
}
function summary(){
 const total=rounds.length*5;
 view('result',`<div class="hero"><h2>${sum()===total?t('all'):t('finish')}</h2><div class="score">${sum()}<small> / ${total}</small></div><img class="scene" src="train.svg" alt=""></div>
 <div class="pad"><div class="results">${results.map((r,i)=>`<div>${t('round',i+1)}<b>${r.score} / 5</b></div>`).join('')}</div>
 <div class="best">${t(mode)} · ${t('mybest')} ${t('points',best()||sum())}</div>
 <button class="primary" id="share">${t('share')}</button>
 <input id="copy" aria-label="${t('sameLink')}"  readonly hidden>
 <button class="secondary" id="again">${t('again')}</button>
 <button class="quiet" id="main">${t('home')}</button></div>`);
}
async function share(){
 const url=new URL('./',location.href);url.searchParams.set('play',ticket(seed,mode));
 const btn=$('share'),field=$('copy');
 try{
   if(navigator.share)await navigator.share({title:t('title'),text:t('shareText',sum(),rounds.length*5),url:url.href});
   else {await navigator.clipboard.writeText(url.href);btn.textContent=t('copied')}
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
     $('names').textContent=label(c)+' · '+(n<0?t('notSeen'):t('shown',n+1));
   }
   return;
 }
 switch(b.id){
  case 'start':start(false);break;
  case 'share':share();break;
  case 'again':case 'fresh':start(true);break;
  case 'pause':pause();break;
  case 'submit':
   if(chosen.size!==5){$('hint').textContent=t('choose',5-chosen.size);return}
   finish(false);break;
  case 'next':if(index===rounds.length-1)summary();else{index++;begin()}break;
  case 'main':home();break;
 }
};
const img=new Image();img.src='flags.webp';
try{await img.decode();home()}catch{main.innerHTML='<p>'+t('loadFail')+'</p><button class="quiet" id="retry">'+t('retry')+'</button>';$('retry').onclick=()=>location.reload()}
