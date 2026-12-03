import { I18N, locale, wind, tileClass, suitCls, tileFace, yName } from './original.mjs';
import { strings } from './strings.mjs';
import { openSocket, readKey } from './socket.mjs';
import { valid } from './schema.mjs';
const el=id=>document.getElementById(id);
const read=location.hash.slice(1);
// The capability stays in the fragment to support reload. No local/session storage.
let lang=navigator.language.startsWith('zh')?'zh-TW':navigator.language.startsWith('ko')?'ko':'en';
let prev=null, lastSeat=null, expires=Infinity, socket, failures=0, watchdog, retry, halted=false, popTimer;
const reduced=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
const zones=['dz-bottom','dz-left','dz-top','dz-right'];
const gold=n=>n.toLocaleString(lang)+'G';
const label=i=>i ? 'CPU '+i : strings[lang][9];
const l=()=>I18N[lang];
function tile(id, anim) {
  const d=document.createElement('div');
  d.className='tile-sm '+(id===null?'hidden':tileClass(id)+suitCls(id));
  if(id!==null)d.innerHTML=tileFace(id).replace('src="tiles/','src="/mahjong/tiles/');
  if(anim&&!reduced())d.classList.add(anim);
  return d;
}
const equal=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
function call(seat,m) {
  clearTimeout(popTimer);
  const pop=el('claim-pop'); pop.classList.remove('on'); pop.replaceChildren();
  const title=document.createElement('div'); title.className='cp-label';title.textContent=l()[['chi','pon'].includes(m.kind)?m.kind:'kan'];title.style.color='var(--accent)';
  const name=document.createElement('div'); name.className='cp-name';name.textContent=label(seat);
  pop.append(title,tile(m.tiles[0]),name);void pop.offsetWidth;pop.classList.add('on');
  popTimer=setTimeout(()=>pop.classList.remove('on'),1050);
}
function result(s, live, refresh) {
  const r=s.result, ov=el('result-overlay'), detail=el('result-detail');
  if(!r){ov.classList.remove('on','win-fanfare');return;}
  if(!refresh)return;
  ov.classList.toggle('win-fanfare',live && r.kind!=='draw' && !reduced());
  ov.classList.add('on');detail.replaceChildren();
  el('result-title').textContent=r.kind==='draw'?l().draw:`${label(r.winner)} ${l().win}! (${l()[r.kind+'Win']})`;
  const line=(text,color)=>{const d=document.createElement('div');d.textContent=text;if(color)d.style.color=color;detail.append(d);};
  if(r.kind!=='draw'){
    line(`${r.tai}台 · ${l().betLabel} ${gold(r.bet)} · 1台 = ${gold(Math.round(r.bet/5))}`,'var(--accent)');
    if(r.yaku.length)line(r.yaku.map(([name,tai])=>{const base=name.replace(/\(.*\)|×\d+/g,'');return yName(base)+name.slice(base.length)+' '+tai+'台';}).join(' / '));
  }
  s.seats.forEach((p,i)=>{const delta=r.delta?.[i];line(`${wind(p.wind)} · ${label(i)}${i===r.winner?' 🏆':i===r.from?' '+l().dealInTag:''} · ${gold(p.score)}${delta===undefined?'':` (${delta>0?'+':''}${gold(delta)})`}`,delta>0?'var(--green)':delta<0?'#ff9292':null);});
}
function paint(s, update) {
  const old=update&&prev?.handNo===s.handNo?prev:null;
  if(!old){lastSeat=null;el('claim-pop').classList.remove('on');}
  lang=s.lang;locale(lang);document.documentElement.lang=lang;
  el('game-container').hidden=false;el('tv-connection').hidden=true;
  el('tv-title').textContent=l().title.replace('🀄 ',''); el('tv-fullscreen').textContent=strings[lang][8];
  el('label-round').textContent=l().kuk;el('label-wall').textContent=l().remain;el('label-honba').textContent=l().honbaL;
  el('ri-round').textContent=wind(s.wind)+(s.dealer+1)+l().kuk; el('ri-wall').textContent=s.remain;el('ri-honba').textContent=s.honba;
  if(old)s.seats.forEach((p,i)=>{if(p.discards.length>old.seats[i].discards.length)lastSeat=i;});
  let latestMeld;
  s.seats.forEach((p,i)=>{
    const o=old?.seats[i], active=s.turn===i, name=el('name-p'+i), dz=el(zones[i]);
    el('area-p'+i).classList.toggle('turn',active);name.classList.toggle('active',active);
    if(active)name.setAttribute('aria-current','true');else name.removeAttribute('aria-current');
    name.textContent=`${wind(p.wind)}${s.dealer===i?' ◆':''} · ${label(i)} · ${gold(p.score)}`;
    dz.setAttribute('aria-label',name.textContent+' · '+l().discard);
    dz.classList.toggle('crowded',p.discards.length>18);
    let common=0;
    if(o)while(common<p.discards.length && p.discards[common]===o.discards[common])common++;
    while(dz.children.length>common)dz.lastElementChild.remove();
    p.discards.slice(common).forEach((id,j)=>{
      const d=tile(id,o?'disc-anim':null);
      d.style.setProperty('--dx',i===1?'-50px':i===3?'50px':'0px'); d.style.setProperty('--dy',i===2?'-44px':i===0?'44px':'0px');
      if(o)d.style.animationDelay=(Math.min(j,2)*.07)+'s'; dz.append(d);
    });
    Array.from(dz.children).forEach((d,j)=>d.classList.toggle('disc-last',lastSeat===i&&j===dz.children.length-1));
    if(!o||!equal(p.flowers,o.flowers))el('flowers-p'+i).replaceChildren(...p.flowers.map(f=>tile(f)));
    const melds=el('melds-p'+i);
    if(!o)melds.replaceChildren();
    p.melds.forEach((m,j)=>{
      if(o&&equal(m,o.melds[j]))return;
      const g=document.createElement('div');g.className='meld-group';
      m.tiles.forEach((id,k)=>{const d=tile(id,o?(m.kind==='ankan'?'ankan-anim':'meld-anim'):null);if(o)d.style.animationDelay=k*.07+'s';g.append(d);});
      if(melds.children[j])melds.children[j].replaceWith(g);else melds.append(g);
      if(o)latestMeld=[i,m];
    });
    while(melds.children.length>p.melds.length)melds.lastElementChild.remove();
  });
  if(latestMeld)call(...latestMeld);
  result(s,!!old&&!old.result,!old||!equal(s.result,old.result)||s.lang!==old.lang);
  prev=s;
}
function waiting(done=false) {
  prev=null; lastSeat=null; el('game-container').hidden=true; el('tv-connection').hidden=false;
  el('tv-connection').textContent=strings[lang][done?7:6];
}
function stop(){halted=true;clearTimeout(retry);clearTimeout(watchdog);socket?.close();waiting(true);}
function connect(){
  if(halted||Date.now()>=expires){stop();return;}
  const ws=socket=openSocket(read);
  const arm=()=>{clearTimeout(watchdog);watchdog=setTimeout(()=>ws.close(),17000);};arm();
  ws.onmessage=({data})=>{
    if(ws!==socket||halted||typeof data!=='string')return;
    arm();
    if(data==='w'){waiting();return;}
    if(/^t\d+$/.test(data)){expires=Date.now()+Number(data.slice(1));return;}
    if(data==='h')return;
    if(data[0]!=='s'&&data[0]!=='u')return;
    try{const s=JSON.parse(data.slice(1));if(valid(s)){failures=0;paint(s,data[0]==='u');}}catch(_){}
  };
  ws.onclose=({code})=>{
    if(ws!==socket||halted)return;
    clearTimeout(watchdog);waiting();
    if([4000,1008].includes(code)||Date.now()>=expires||++failures>=5){stop();return;}
    retry=setTimeout(connect,Math.min(8000,500*2**(failures-1)));
  };
}
el('tv-fullscreen').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen();}catch(_){}};
window.addEventListener('pagehide',()=>socket?.close());
waiting(!readKey(read));if(readKey(read))connect();
