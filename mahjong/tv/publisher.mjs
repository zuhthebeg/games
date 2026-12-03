import qrcode from './qrcode.js';
import { publicFrame, settled } from './project.mjs';
import { root, openSocket, readKey, writeKey } from './socket.mjs';
import { strings } from './strings.mjs';
const el = id => document.getElementById(id);
const dialog = el('tv-pair');
let lang = document.documentElement.lang, handNo = 0, settlement = null;
let session, creating = false, generation = 0, latest = '';
const words = () => strings[lang] || strings.ko;
function tr() {
  const l = words();
  el('tv-launch').setAttribute('aria-label',l[0]);
  el('tv-dialog-title').textContent=l[0]; el('tv-close').textContent=l[3];
  el('tv-copy').textContent=l[2]; el('tv-end').textContent=l[4]; el('mj-local').textContent=l[11];
}
function active(n) {
  document.body.classList.toggle('tv-compact',n > 0);
  el('tv-launch').textContent = n ? 'TV ●' : 'TV';
}
function pairUI(status) {
  tr(); el('tv-status').textContent=status;
  for (const id of ['tv-link','tv-qr','tv-copy','tv-end']) el(id).hidden=!session;
}
function revoke({read, write}) {
  fetch(root,{method:'DELETE',headers:{'X-Watch-Key':read,'X-Watch-Publisher':write}, keepalive:true}).catch(()=>{});
}
function end() {
  generation++; creating=false; active(0);
  const s=session; session=null; latest="";
  if(s){ clearTimeout(s.retry); clearInterval(s.timer); s.ws?.close(); revoke(s); }
  pairUI(words()[7]); el('tv-link').value='';
  if(dialog.open)dialog.close();
}
function tick(s) {
  if (session!==s || s.ws?.readyState!==WebSocket.OPEN) return;
  if (performance.now()-s.lastAck>16000) { active(0); s.ws.close(); return; }
  if (s.wait || !latest || performance.now()-s.lastAck<130) return;
  if (latest!==s.sent || performance.now()-s.lastAck>=5000) {
    const frame=latest!==s.sent ? latest : 'h';
    s.wait=true; s.sent=latest; s.ws.send(frame);
  }
}
function connect(s) {
  if (session!==s) return;
  const ws=s.ws=openSocket(s.read,s.write);
  s.sent=''; s.wait=false; s.lastAck=performance.now()-131;
  const live=()=>session===s && s.ws===ws;
  ws.onopen=()=>{ if(live()) tick(s); };
  ws.onmessage=({data})=>{
    if(!live())return;
    if(data==='a'){s.wait=false; s.lastAck=performance.now();s.failures=0;}
    else if(/^n[0-4]$/.test(data)) {const was=document.body.classList.contains("tv-compact"); active(Number(data[1])); if(!was&&data!=="n0"&&dialog.open)dialog.close(); pairUI(data==='n0'?words()[1]:words()[5]);}
    else if(/^t\d+$/.test(data)) s.expires=Date.now()+Number(data.slice(1));
  };
  ws.onclose=({code})=>{
    if(!live())return;
    active(0);
    if([4000,4001,1008].includes(code)||Date.now()>=s.expires||++s.failures>=5){end();return;}
    pairUI(words()[6]); s.retry=setTimeout(()=>connect(s),Math.min(8000,500*2**(s.failures-1)));
  };
}
function drawQR(url) {
  const qr=qrcode(0,'M'); qr.addData(url); qr.make();
  const canvas=el('tv-qr'), count=qr.getModuleCount(), p=4;
  canvas.width=canvas.height=(count+8)*p;
  const ctx=canvas.getContext('2d'); ctx.fillStyle='#fff';ctx.fillRect(0,0,canvas.width,canvas.height);
  ctx.fillStyle='#000';
  for(let y=0;y<count;y++)for(let x=0;x<count;x++)if(qr.isDark(y,x))ctx.fillRect((x+4)*p,(y+4)*p,p,p);
}
el('tv-launch').onclick=async()=>{
  if(creating)return;
  pairUI(session?(document.body.classList.contains('tv-compact')?words()[5]:words()[1]):words()[6]);
  if(!dialog.open)dialog.showModal();
  if(session)return;
  creating=true; const id=++generation;
  try{
    const res=await fetch(root,{method:'POST',signal:AbortSignal.timeout(7000)});
    if(!res.ok)throw Error('admission');
    const pair=await res.json();
    if(!readKey(pair.read)||!writeKey(pair.write))throw Error('capabilities');
    if(id!==generation){revoke(pair);return;}
    const s=session={read:pair.read,write:pair.write,expires:Date.now()+1800000,failures:0};
    const url=new URL('/mahjong/watch/',location.href); url.hash=s.read;
    el('tv-link').value=url.href; drawQR(url.href); pairUI(words()[1]);
    connect(s); s.timer=setInterval(()=>tick(s),70);
  }catch(_){if(id===generation){end();pairUI(words()[10]);dialog.showModal();}}
  finally{if(id===generation)creating=false;}
};
el('tv-close').onclick=()=>dialog.close();
el('tv-end').onclick=end;
el('tv-copy').onclick=async()=>{const link=el('tv-link');link.select();try{await navigator.clipboard.writeText(link.value);}catch(_){document.execCommand('copy');}};
window.addEventListener('pagehide',()=>{if(session)end();});
window.MjTv={deal(){handNo++;settlement=null;}, won(...a){settlement=settled(...a);}, draw(){settlement={kind:'draw'};}, end,
  update(g,l){if(lang!==l){lang=l;tr();} if(!session)return; const frame=publicFrame(g,handNo,lang,settlement);latest=frame?JSON.stringify(frame):"";tick(session);}};
// Pairing can begin mid-turn without waiting for another game event.
const launch=el('tv-launch').onclick;
el('tv-launch').onclick=async()=>{await launch();if(session&&typeof G!=='undefined'&&G&&!MP.active)window.MjTv.update(G,LANG);};
window.addEventListener('load',()=>{lang=document.documentElement.lang;tr();}); tr();
