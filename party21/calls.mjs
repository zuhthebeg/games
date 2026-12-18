import {five21,natural,total} from './round.mjs?v=up1'
// Only public events are voiced. Do not give away stakes or the down card.
export function calls(old,g){
 if(!g||g.phase==='lobby')return []
 if(!old||old.round!==g.round)old=null
 if(old?.rev===g.rev)return []
 const ps=g.people.filter(p=>p.hand.length)
 if(g.phase==='result'){
   if(old?.phase==='result')return []
   const win=ps.filter(p=>p.change>0)
   if(win.some(p=>five21(p.hand)))return ['five']
   const lines=[]
   if(natural(g.dealer)||ps.some(p=>natural(p.hand)))lines.push('blackjack')
   else if(ps.every(p=>total(p.hand)>21)||total(g.dealer)>21)lines.push('bust')
   lines.push(win.length?'win':ps.every(p=>p.change===0)?'push':ps.every(p=>p.change<0)?'lose':'mixed')
   return lines
 }
 if(g.phase==='bet')return old?.phase==='bet'?[]:['bet']
 if(g.phase==='deal'){
   const a=[]
   if(ps.some(p=>p.bet===p.chips))a.push('all')
   if(ps.some(p=>p.bet===Math.floor(p.chips/2)))a.push('half')
   return a.length?a:['deal']
 }
 if(old?.phase==='play'){
   const p=g.people[old.turn],q=old.people[old.turn]
   if(p.bet>q.bet)return ['double']
   if(p.hand.length>q.hand.length)return ['hit']
   return ['stand']
 }
 return g.phase==='play'?['turn']:[]
}
