export const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(x,b));
export const mix=(a,b,t)=>a+(b-a)*t;
export const smooth=x=>clamp(x)**2*(3-2*clamp(x));
export const bends=[];
let total=0;
// Each half turns 180°. The mirrored second half closes to sub-millimetre precision.
for(let side=0;side<2;side++){
 for(const [straight,len,degrees] of [[190,190,68],[155,165,-55],[160,215,101],[120,130,-39],[215,230,105]]){
  total+=straight;
  bends.push({start:total,end:total+len,len,dir:Math.sign(degrees),rad:degrees*Math.PI/180});
  total+=len;
 }
 total+=40;
}
export const L=total,WIDTH=8.6;
const path=[];
let x=0,z=0,yaw=0;
for(let i=0;i<=L;i++){
 let b=bends.find(b=>i>=b.start&&i<b.end);
 const turn=b?b.rad/b.len*(1-Math.cos(2*Math.PI*(i+.5-b.start)/b.len)*.64):0;
 const a=i/L*Math.PI*2;
 const y=8+5*Math.sin(3*a-.7)+2*Math.cos(7*a)+12*(.5-.5*Math.cos(a*2));
 path.push({x,y,z,yaw,bank:-turn*9});
 x+=Math.sin(yaw+turn/2);z-=Math.cos(yaw+turn/2);yaw+=turn;
}
export function at(s,lane=0,h=0){
 const v=(s%L+L)%L,i=Math.floor(v),f=v-i,p=path[i],q=path[i+1];
 const a=mix(p.yaw,q.yaw,f),bank=mix(p.bank,q.bank,f);
 return {x:mix(p.x,q.x,f)+lane*Math.cos(a),y:mix(p.y,q.y,f)+bank*lane+h,z:mix(p.z,q.z,f)+lane*Math.sin(a),yaw:a,bank,slope:q.y-p.y};
}
export const pads=bends.map((b,i)=>({s:b.start-78,lane:[-3,3,0,3,-3][i%5]}));
export function makeRace(){
 const racers=[0,1,2,3].map(i=>({id:i,s:[0,3,6,9][i],v:0,lane:[0,-3,3,1.45][i],dx:0,lean:0,heat:0,boost:0,hit:0,last:0,done:0,combo:0,perfect:0,wall:0,pads:0,draft:0,turn:0,pose:0}));
 return {racers,time:0,rank:4,events:[],sector:0};
}
export const timing=(b,s)=>(s-b.end);
export const active=s=>bends.find(b=>s>=b.start-85&&s<b.end+28);
export const perfect=(b,s)=>s>=b.end-24&&s<=b.end+14;
function pilot(r,b){
 if(!b||r.s<b.start-9)return 0;
 const err=Math.sin((b.start+5)*r.id)*[0,21,27,33][r.id];
 return r.s<b.end-7+err?b.dir:0;
}
export function step(state,dir,dt){
 state.time+=dt;
 const all=state.racers,online=Array.isArray(dir),me=state.me||0;
 for(const r of all){
  if(r.done||r.out)continue;
  const b=active(r.s), d=online?dir[r.id]:r.id?pilot(r,b):dir;
  const live=b&&r.s>=b.start&&r.s<b.end;
  const corner=live?b.dir:0;
  const emit=(what,val)=>{if(r.id===me)state.events.push({what,val})};
  r.hit=Math.max(0,r.hit-dt);r.boost=Math.max(0,r.boost-dt);
  if(b&&r.last===b.dir&&d!==b.dir&&r.heat>.26&&r.turn!==b.end){
   r.turn=b.end;
   if(perfect(b,r.s)&&r.heat>.61){
    r.perfect++;r.combo++;r.boost=1.65+Math.min(4,r.combo)*.14;
    r.v=Math.max(r.v,66);emit('perfect',r.combo);
   }else if(Math.abs(r.s-b.end+6)<48){
    r.boost=1.05;r.combo=0;emit('nice');
   }else{r.combo=0;emit('early')}
   r.heat=0;
  }
  if(live&&d===corner&&r.turn!==b.end)r.heat=clamp(r.heat+r.v*dt/b.len*1.4);
  else if(!b||r.turn===b.end||d!==b.dir)r.heat=clamp(r.heat-1.75*dt);
  if(!b)r.turn=0;
  if(b&&r.s>b.end+14&&d===b.dir&&r.turn!==b.end&&r.heat>.15){
    r.turn=b.end;r.combo=0;r.heat=0;r.v*=.77;emit('late');
  }
  const aim=!online&&r.id?[-1,-3.2,3.2,.45][r.id]+1.55*Math.sin(r.s*.016+r.id*2):0;
  const force=corner?(d*16-corner*13.3):d*8.75;
  r.dx=mix(r.dx,force+(aim-r.lane)*(corner?1.26:d?.86:1.45),1-Math.exp(-dt*5.8));
  r.lane+=r.dx*dt;
  if(Math.abs(r.lane)>WIDTH-.78){
   if(!r.hit){r.v*=.62;r.hit=.95;emit('wall');r.wall++;r.combo=0;r.boost=0;r.heat=0}
   r.lane=Math.sign(r.lane)*(WIDTH-.9);r.dx=-Math.sign(r.lane)*3;
  }
  const slip=all.some(o=>!o.out&&o!==r&&o.s>r.s+1&&o.s-r.s<17&&Math.abs(o.lane-r.lane)<1.65);
  r.draft=clamp(r.draft+dt*(slip?2:-1.5));
  const power=r.boost>0;
  const max=[56.8,55.5,55.3,54.9][online?0:r.id]+(power?22:0)-Math.abs(corner)*4+r.draft*4.2;
  r.v=mix(r.v,max,1-Math.exp(-dt*(power?3.1:.8)));
  r.lean=mix(r.lean,d*(corner?.99:.48),1-Math.exp(-dt*6.3));
  r.pose+=dt*(4+r.v*.117);
  const old=r.s;r.s+=r.v*dt;
  for(const p of pads)if(old<p.s&&r.s>=p.s&&Math.abs(r.lane-p.lane)<2.35){
   r.boost=Math.max(.82,r.boost);r.pads++;emit('pad')
  }
  r.last=d;
  if(r.s>=L){r.done=state.time-(r.s-L)/r.v;r.s=L;emit('finish')}
 }
 // Gentle shoulder separation; never let AI move the player.
 for(let i=1;i<all.length;i++)for(let j=0;j<i;j++){
  const a=all[i],b=all[j],gap=a.lane-b.lane;
  if(online){
   if(!a.out&&!b.out&&!a.done&&!b.done&&Math.abs(a.s-b.s)<2.4&&Math.abs(gap)<1.52){
    const push=(gap<0?-1:1)*Math.min(dt*5,(1.52-Math.abs(gap))/2);
    a.lane=clamp(a.lane+push,-7.8,7.8);b.lane=clamp(b.lane-push,-7.8,7.8)
   }
   continue
  }
  if(Math.abs(a.s-b.s)<2.4&&Math.abs(gap)<1.52)a.lane=clamp(a.lane+(gap<0?-1:1)*dt*6,-7.4,7.4);
 }
 const p=all[me],rank=1+all.filter(o=>!o.out&&o!==p&&(p.done?o.done&&o.done<p.done:o.s>p.s)).length;
 if(rank<state.rank&&state.time>4&&!p.done)state.events.push({what:'pass',val:rank});
 state.rank=rank;
}
