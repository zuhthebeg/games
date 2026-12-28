import {Timeline,Hz,limit,record,valid,tickOf} from './timeline.mjs';
const now=()=>performance.now();
const uid=()=>Array.from(crypto.getRandomValues(new Uint8Array(12)),n=>n.toString(16).padStart(2,'0')).join('');
export const code=()=>uid().slice(0,6).toUpperCase();
const legal=s=>typeof s==='string'&&/^[a-f0-9]{24}$/.test(s);
export class Link{
 constructor(room,host,ui){
  this.room=room;this.host=host;this.ui=ui;this.id=uid();
  this.team=host?[this.id]:[];this.live=new Set();this.ready=new Set();this.round=0;
  this.last=now();this.best=Infinity;this.serial=0;this.out=new Set();this.missing=new Map();
  const ws=this.ws=new MultiplayerWSClient({room:'SS-'+room,userId:this.id,gameType:'sunslip',workerBase:'wss://relay-do-poc.zuhejbeg.workers.dev'});
  ws.onPreStartFail=()=>{
   if(this.closed||this.retry)return;
   this.connected=false;this.paint();
   this.retry=setTimeout(()=>{this.retry=null;ws.connect()},850)
  }
  ws.onNotice=()=>this.fail('입장할 수 없는 방이야');
  ws.onRoomClosed=()=>this.fail('방이 닫혔어');
  ws.onRoster=d=>{
   if(this.closed)return;
   if(!this.owner){
    if(!legal(d.hostUser)||host!==(d.hostUser===this.id))return this.fail(host?'다시 방을 만들어 줘':'방 코드를 확인해 줘');
    this.owner=d.hostUser
   }
   this.connected=true;this.live=new Set(d.players.map(p=>p.user));
   if(host&&!this.line)this.team=this.team.filter(id=>this.live.has(id));
   this.pulse();this.paint()
  }
  ws.onRt=(from,d)=>{
   if(this.closed||!this.connected||!d||d.v!==2||!legal(from))return;
   if(host&&this.live.has(from)&&from!==this.id)this.guest(from,d);
   if(!host&&from===this.owner)this.update(d)
  }
  this.timer=setInterval(()=>this.pulse(),250)
 }
 send(data){
  const s=this.ws._ws;
  if(!this.closed&&this.connected&&s?.readyState===1&&s.bufferedAmount<32768)this.ws.sendRt({v:2,...data})
 }
 fail(reason){if(!this.closed){this.close();this.ui.fail(reason)}}
 close(){
  this.send(this.host?{bye:1}:{quit:1});this.closed=true;
  clearInterval(this.timer);clearTimeout(this.retry);this.ws.leaveRoom()
 }
 get me(){return this.team.indexOf(this.id)}
 get canStart(){return this.host&&this.connected&&(!this.line||this.end)&&this.team.filter(id=>this.live.has(id)&&!this.out.has(id)).length>=2&&this.team.every((id,i)=>!i||!this.live.has(id)||this.out.has(id)||this.ready.has(id))}
 get deadline(){
  return Math.min(limit/Hz,...this.line.state.racers.map(a=>a.done?a.done+35:Infinity))
 }
 get elapsed(){return (now()-this.start)/1000}
 paint(){if(!this.closed)this.ui.paint(this)}
 pulse(){
  if(this.closed)return;
  if(!this.connected||!this.host&&now()-this.last>2400){
   if(now()-this.last>15000)return this.fail('연결이 끊겼어. 방에 다시 들어와 줘');
   this.paint()
  }
  if(this.ws._ws?.readyState===2&&!this.retry){
   this.ws._ws.onclose=this.ws._ws.onmessage=null;this.ws.onPreStartFail()
  }
  if(!this.connected)return;
  if(this.host){
   this.last=now();
   if(this.line&&!this.end){
    for(const id of this.team.slice(1)){
     if(this.live.has(id))this.missing.delete(id);
     else if(!this.missing.has(id))this.missing.set(id,now());
     else if(now()-this.missing.get(id)>12000)this.drop(id)
    }
    this.advance()
   }
   this.broadcast()
  }else this.send({hello:now(),r:this.round,ready:this.wants?1:0,log:this.line&&!this.end?this.mine:[]})
 }
 drop(id){
  const i=this.team.indexOf(id);
  if(i<=0)return;
  this.out.add(id);this.ready.delete(id);
  if(!this.end)this.line.drop(i,this.line.tick)
 }
 guest(id,d){
  const i=this.team.indexOf(id);
  if(d.quit){
   this.ready.delete(id);
   if(this.line)this.drop(id);else if(i>=0)this.team.splice(i,1);
   this.paint();this.broadcast();return
  }
  if(!Number.isFinite(d.hello))return;
  if(i<0){
   if(this.line||this.team.length>=4)return this.send({full:id});
   this.team.push(id)
  }
  if(d.r===this.round){
   if(!this.line||this.end){
    if(d.ready===1)this.ready.add(id);else this.ready.delete(id)
   }else if(i>0&&!this.out.has(id)&&valid(d.log)){
    const old=this.line.logs[i];
    // Append only; a retry cannot rewrite an earlier steering decision.
    if(d.log.length>old.length&&old.every((v,j)=>v===d.log[j])&&
     tickOf(d.log.at(-1))<=(this.elapsed+.35)*Hz&&tickOf(d.log[old.length])>=(this.elapsed-12)*Hz){
     this.line.replace(i,d.log);this.broadcast()
    }
   }
  }
  this.send({pong:id,sent:d.hello,time:now()});this.paint()
 }
 broadcast(){
  if(!this.host)return;
  this.send({s:++this.serial,r:this.round,team:this.team,ready:[...this.ready],out:[...this.out],start:this.start,retire:this.line?.retire,logs:this.line?.logs,end:this.end})
 }
 update(d){
  if(d.bye)return this.fail('방장이 방을 닫았어');
  if(d.full===this.id)return this.fail('이미 출발했거나 방이 가득 찼어');
  this.last=now();
  if(d.pong===this.id&&Number.isFinite(d.time)&&Number.isFinite(d.sent)){
   const lag=now()-d.sent;
   if(lag>=0&&lag<this.best){
    this.best=lag;this.offset=now()-lag/2-d.time;
    if(this.line&&this.elapsed<0)this.start=this.remote+this.offset
   }
   return
  }
  if(!Number.isSafeInteger(d.s)||d.s<=this.serial||!Number.isSafeInteger(d.r)||d.r<this.round||
   !Array.isArray(d.team)||d.team.length>4||!d.team.every(legal)||d.team[0]!==this.owner||
   new Set(d.team).size!==d.team.length||!d.team.includes(this.id)||!Array.isArray(d.ready)||!Array.isArray(d.out))return;
  if(d.r&&(!Array.isArray(d.logs)||d.logs.length!==d.team.length||!d.logs.every(valid)||
   !Number.isFinite(d.start)||this.offset===undefined||d.team.length<2))return;
  this.serial=d.s;this.team=d.team;this.ready=new Set(d.ready);this.out=new Set(d.out);
  if(d.r>this.round){
   this.remote=d.start;this.begin(d.r,d.start+this.offset)
  }
  if(d.r){
   if(Array.isArray(d.retire)&&d.retire.length===d.logs.length)d.retire.forEach((t,i)=>this.line.drop(i,t));
   d.logs.forEach((log,i)=>{if(i!==this.me||d.end)this.line.replace(i,log)});
   if(!this.end&&Number.isInteger(d.end)&&d.end>0&&d.end<=limit){
    this.end=d.end;this.wants=false;this.line.rewind(d.end);this.line.run(d.end)
   }
  }
  this.paint()
 }
 begin(n,start){
  this.start=start;this.round=n;this.line=new Timeline(this.team.length,this.me);
  this.until=null;this.mine=[];this.end=0;this.wants=false;this.ready.clear();this.missing.clear();this.out.clear();
  this.ui.begin(this)
 }
 action(){
  if(!this.host){this.wants=!this.wants;this.pulse();this.paint();return}
  if(!this.canStart)return;
  this.team=this.team.filter(id=>this.live.has(id)&&!this.out.has(id));
  this.begin(this.round+1,now()+3400);this.broadcast()
 }
 steer(dir){
  if(!this.line||this.end)return;
  const t=Math.max(0,Math.floor(this.elapsed*Hz),tickOf(this.mine.at(-1)??-3)+1);
  if(!record(this.mine,t,dir))return;
  this.line.replace(this.me,this.mine);
  if(this.host)this.broadcast();else this.pulse()
 }
 advance(){
  const s=this.line.run(this.end||Math.min(this.elapsed,this.deadline)*Hz);
  if(this.host&&!this.end){
   const active=s.racers.filter(a=>!this.out.has(this.team[a.id]));

   if(active.every(a=>a.done)||this.elapsed>=this.deadline||this.line.tick>=limit){
    this.until??=now()+850;
    if(now()>=this.until){
     this.end=this.line.tick;this.ready.clear();this.broadcast();this.paint()
    }
   }else this.until=null
  }
  return s
 }
}
