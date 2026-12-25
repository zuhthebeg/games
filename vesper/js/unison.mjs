// One shared opening per actual boss impact. Bits correspond to stable
// party seats, not to input arrival order. Simultaneous dodges can pair.
export const windowTicks=54,afterglow=28
export const bonus=(from,by)=>from===by?37:88
export function prime(w,f,p){
 if(!w.run||!(f.kind==='azrael'||f.kind==='verena'&&f.open))return
 const old=w.run.unison
 const mask=old?.at===w.tick?old.mask:0
 w.run.unison={at:w.tick,mask:mask|1<<w.players.indexOf(p)}
}
export function partner(w,p){
 const u=w.run.unison
 if(!u||u.hit||w.tick-u.at>windowTicks||!p.hp||p.away)return -1
 const i=w.players.findIndex(a=>a.id===p.id)
 const other=w.players.findIndex((a,j)=>j!==i&&u.mask&1<<j)
 if(other!==-1)return other
 // A lone survivor can answer their own dodge, at reduced strength.
 return w.players.some((a,j)=>j!==i&&a.hp&&!a.away)?-1:i
}
export function answer(w,f,p){
 if(!w.run?.unison||f.phase!=='rest'||!(f.kind==='azrael'||f.kind==='verena'&&f.open))return 0
 const from=partner(w,p)
 if(from===-1)return 0
 const by=w.players.indexOf(p),amount=bonus(from,by)
 w.run.unison={...w.run.unison,from,by,hit:w.tick}
 w.events.push({key:'unison',id:f.id,x:f.x,z:f.z,amount})
 return amount
}
export function decay(w){
 const u=w.run?.unison
 if(u&&(u.hit?w.tick-u.hit>=afterglow:w.tick-u.at>=windowTicks||!w.foes.some(f=>f.hp&&f.phase==='rest')))delete w.run.unison
}
export function validUnison({run,t,p,f}){
 const u=run.unison
 if(u===undefined)return true
 if(!u||![2,4].includes(run.stage)||![u.at,u.mask].every(Number.isSafeInteger)||
  u.mask<1||u.mask>=1<<p.length||u.at<run.since||u.at>t)return false
 const body=f.find(a=>a[9]===(run.stage===4?'azrael':'verena')&&(run.stage===4||a[14]))
 if(u.hit===undefined)return u.by===undefined&&u.from===undefined&&t-u.at<windowTicks&&body?.[5]===2
 return [u.hit,u.by,u.from].every(Number.isSafeInteger)&&u.hit>u.at&&u.hit-u.at<=windowTicks&&u.hit<=t&&
  t-u.hit<afterglow&&u.by>=0&&u.by<p.length&&u.from>=0&&u.from<p.length&&!!(u.mask&1<<u.from)
}
