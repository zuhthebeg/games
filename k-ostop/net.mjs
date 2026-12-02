// The DO's `rt` transport broadcasts, and its coordinator can list room names.
// Never put an invite, a hand, or an unencrypted game message in either place.
const BASE = 'wss://relay-do-poc.zuhejbeg.workers.dev/room/';
const ec = {name:'ECDH', namedCurve:'P-256'};
const utf = new TextEncoder(), text = new TextDecoder();
const b64 = buf => btoa(String.fromCharCode(...new Uint8Array(buf)));
const bytes = str => Uint8Array.from(atob(str), c => c.charCodeAt(0));
const hex = buf => Array.from(new Uint8Array(buf), b => b.toString(16).padStart(2,'0')).join('');
const random = n => hex(crypto.getRandomValues(new Uint8Array(n)));
const hash = async s => hex(await crypto.subtle.digest('SHA-256', utf.encode(s)));

async function identity(room, host) {
  // Per-tab, per-room guest identity survives a reload. Host game state is volatile.
  const slot = 'k-ostop:identity:'+room;
  if (!host) try {
    const {priv,pub} = JSON.parse(sessionStorage.getItem(slot));
    return {priv:await crypto.subtle.importKey('jwk',priv,ec,false,['deriveKey']),pub};
  } catch {}
  const pair = await crypto.subtle.generateKey(ec,true,['deriveKey']);
  const pub = b64(await crypto.subtle.exportKey('raw',pair.publicKey));
  if (!host) try { sessionStorage.setItem(slot,JSON.stringify({pub,priv:await crypto.subtle.exportKey('jwk',pair.privateKey)})); } catch {}
  return {priv:pair.privateKey,pub};
}

export async function connect({code,host=false,onRoster,onAction,onView,onStatus}) {
  code = String(code || (host ? random(16) : '')).trim();
  if (!/^[A-Za-z0-9_-]{1,64}$/.test(code)) throw Error('초대 코드를 확인하세요.');
  const room = 'k-ostop-'+(await hash('room:'+code)).slice(0,40);
  const {priv,pub} = await identity(room,host);
  const id = (await hash(pub)).slice(0,32), nonce = random(16);
  const auth = await crypto.subtle.importKey('raw',utf.encode('k-ostop/invite:'+code),{name:'HMAC',hash:'SHA-256'},false,['sign','verify']);
  const ws = new WebSocket(`${BASE}${room}?g=k-ostop&u=${id}`);
  let owner,live=[],guests=[],dead=false,joined=false,helloSent=false;
  let done,fail;
  const ready = new Promise((r,j)=>{done=r;fail=j});
  const peers = new Map();
  const timeout = setTimeout(()=>stop('방장에게 연결할 수 없어요.'),15000);
  function stop(reason) {
    if(dead)return; dead=true; clearTimeout(timeout); ws.close(); peers.clear();
    if(!joined)fail(Error(reason)); else {onRoster?.([]);onStatus?.(reason)}
  }
  function admit(ids) {
    if(dead)return; joined=true; clearTimeout(timeout); done(); onRoster?.([...ids]);
  }
  function rt(data) {
    if(dead || ws.readyState!==1) throw Error('방 연결이 끊겼어요.');
    const packet=JSON.stringify({type:'rt',data});
    if(packet.length>32500)throw Error('전송할 데이터가 너무 커요.');
    ws.send(packet);
  }
  async function greeting(kind,to,reply='') {
    const fields=[kind,id,to,pub,nonce,reply];
    rt({kind,to,pub,nonce,reply,mac:b64(await crypto.subtle.sign('HMAC',auth,utf.encode(JSON.stringify(fields))))});
  }
  async function link(from,d) {
    const key = await crypto.subtle.deriveKey({name:'ECDH',public:await crypto.subtle.importKey('raw',bytes(d.pub),ec,false,[])},priv,{name:'AES-GCM',length:256},false,['encrypt','decrypt']);
    peers.set(from,{key,nonce:d.nonce,tx:0,rx:0,out:Promise.resolve()});
  }
  const aad=(from,to,a,b,n)=>utf.encode(JSON.stringify([room,from,to,a,b,n]));
  function send(to,kind,value) {
    const p=peers.get(to); if(!p)return Promise.reject(Error('상대가 방을 떠났어요.'));
    const plain=utf.encode(JSON.stringify([kind,value]));
    const job=p.out.then(async()=>{
      const n=++p.tx,iv=crypto.getRandomValues(new Uint8Array(12));
      const data=await crypto.subtle.encrypt({name:'AES-GCM',iv,additionalData:aad(id,to,nonce,p.nonce,n)},p.key,plain);
      if(data.byteLength>23900)throw Error('전송할 데이터가 너무 커요.');
      rt({kind:'box',to,n,iv:b64(iv),data:b64(data)});
    });
    p.out=job.catch(()=>{}); return job;
  }
  async function roster() {
    const ids=[id,...guests]; await Promise.all(guests.map(g=>send(g,'roster',ids))); admit(ids);
  }
  async function receive(m) {
    if(dead)return;
    if(m.type==='room_closed')return stop('방장이 방을 닫았어요.');
    if(m.type==='roster') {
      live=m.players.map(p=>p.user);
      if(owner && owner!==m.hostUser)return stop('방장이 방을 떠났어요.');
      owner=m.hostUser;
      if((owner===id)!==host)return stop(host?'이미 사용 중인 방이에요.':'방장을 찾을 수 없어요.');
      if(host){
        const left=guests.filter(g=>!live.includes(g));
        left.forEach(g=>peers.delete(g)); guests=guests.filter(g=>live.includes(g));
        if(!joined || left.length)await roster();
      } else if(!helloSent){helloSent=true;await greeting('hello',owner)}
      return;
    }
    const d=m.data,from=m.from;
    if(m.type!=='rt'||!d||d.to!==id||!live.includes(from))return;
    if(d.kind==='box') {
      const p=peers.get(from); if(!p||!Number.isSafeInteger(d.n)||d.n<=p.rx)return;
      const buf=await crypto.subtle.decrypt({name:'AES-GCM',iv:bytes(d.iv),additionalData:aad(from,id,p.nonce,nonce,d.n)},p.key,bytes(d.data));
      const [kind,value]=JSON.parse(text.decode(buf)); p.rx=d.n;
      if(host && kind==='action' && guests.includes(from))onAction?.(from,value);
      if(!host && from===owner){if(kind==='roster')admit(value);else if(kind==='view' && joined)onView?.(value)}
      return;
    }
    if(host ? d.kind!=='hello' : (from!==owner || d.reply!==nonce || !['welcome','full'].includes(d.kind)))return;
    if(typeof d.pub!=='string'||d.pub.length!==88||(await hash(d.pub)).slice(0,32)!==from)return;
    const fields=[d.kind,from,id,d.pub,d.nonce,d.reply];
    if(!await crypto.subtle.verify('HMAC',auth,bytes(d.mac),utf.encode(JSON.stringify(fields))))return;
    if(d.kind==='full')return stop('방이 가득 찼어요.');
    if(peers.has(from))return;
    if(host && guests.length>=3)return greeting('full',from,d.nonce);
    await link(from,d);
    if(host){guests.push(from);await greeting('welcome',from,d.nonce);await roster()}
  }
  let inbox=Promise.resolve();
  ws.onmessage=e=>{inbox=inbox.then(()=>receive(JSON.parse(e.data))).catch(()=>{})};
  ws.onerror=ws.onclose=()=>stop('방 연결이 끊겼어요.');
  await ready;
  return {code,id,sendAction:action=>host?onAction?.(id,action):send(owner,'action',action),
    sendView:(to,view)=>host?send(to,'view',view):Promise.reject(Error('방장만 판을 보낼 수 있어요.')),
    close:()=>stop('방을 나왔어요.')};
}
