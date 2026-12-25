// Azrael's blood resonance: two open wounds on one slow stroke seed
// ONE secondary shock at the bell. A partner can still break the seal.
export const fuse=43,linger=18,reach=2.74,skid=12,force=.037
export const threatened=(s,p)=>Math.hypot(s.x-p.x,s.z-p.z)<=reach
export function stain(w,f){
 if(!w.run||f.pattern===9||w.events.filter(e=>e.key==='hurt'&&e.by===f.id).length<2)return
 const at=w.tick+fuse
 // Avoid nearly simultaneous countdowns. A lunar mark already
 // committed to the floor wins priority over a new scar.
 const moon=w.run.eclipse
 if(w.moon&&w.run.nextMoon>=w.tick&&w.run.nextMoon<at)return
 if(moon&&moon.at>w.tick&&Math.abs(moon.at-at)<25)return
 w.run.scar={x:f.x,z:f.z,at}
 w.events.push({key:'stain',id:f.id,x:f.x,z:f.z})
}
export function detonate(w,wound){
 const r=w.run,s=r.scar
 if(!s)return
 if(!w.foes.length||w.tick>=(s.broken??s.at)+linger){delete r.scar;return}
 if(s.broken||w.tick>s.at)return
 if(r.unison?.hit===w.tick){
  r.scar={...s,broken:w.tick}
  return
 }
 if(w.tick!==s.at)return
 let swept=0
 w.events.push({key:'slam',id:0,x:s.x,z:s.z})
 // The second wave can be rolled but isn't another opening at the heart.
 for(const p of w.players)if(p.hp&&!p.away&&threatened(s,p)){
  const exposed=!p.iframes
  wound(w,{id:0},p,22)
  if(exposed&&p.hp){
   const a=Math.hypot(p.x-s.x,p.z-s.z)<.1?w.players.indexOf(p)*2.4:Math.atan2(p.x-s.x,p.z-s.z)
   swept|=1<<w.players.indexOf(p)
   p.repel={x:Math.sin(a),z:Math.cos(a),n:skid}
  }
 }
 r.scar={...s,swept}
}
export function validScar({t,run,p,f,b}){
 const s=run.scar
 if(s===undefined)return true
 return !!s&&run.stage===4&&p.length>=2&&f[0]?.[9]==='azrael'&&
  [s.x,s.z].every(x=>Number.isFinite(x)&&Math.abs(x)<=b)&&
  Number.isSafeInteger(s.at)&&s.at>t-linger&&s.at<=t+fuse&&s.at-fuse>run.since&&
  ((t<s.at||s.broken!==undefined)?s.swept===undefined:Number.isSafeInteger(s.swept)&&s.swept>=0&&s.swept<1<<p.length)&&
  (s.broken===undefined||Number.isSafeInteger(s.broken)&&s.broken>s.at-fuse&&s.broken<=s.at&&
   s.broken<=t&&s.broken>t-linger&&s.broken===run.unison?.hit)
}
