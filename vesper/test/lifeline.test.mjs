import {progress} from '../js/pilgrimage.mjs'
import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Lifeline} from '../js/lifeline.mjs'
import {world,player,spawn,step} from '../js/battle.mjs'
import {pack,unpack} from '../js/party.mjs'
function lobby(){
 const line=new Lifeline(),w=world(),h=player(w,'h'),g=player(w,'g')
 const f=spawn(w,0,1.8,'cantor')
 w.tick=119;h.hp=0;h.revive=49
 f.phase='wind';f.wait=3;f.tx=f.tz=0
 const frames=new Map(),live=new Set(['h'])
 const hold=t=>line.check(w,live,t,frames)
 return {line,w,h,g,f,live,hold,frames}
}
test('a roster cannot resume a last keeper before that seat sees this exact frozen tick',()=>{
 const {line,w,h,g,f,live,hold}=lobby()
 assert.ok(hold(0));assert.equal(w.pause,12)
 live.add('g')
 line.reply('h',119,100);line.reply('g',118,100)
 assert.ok(hold(3001));assert.equal(w.pause,9)
 const snap=unpack(pack(w,[],1))
 assert.equal(snap.pause,9);assert.equal(snap.players[0].aid,0)
 line.reply('g',119,3500)
 assert.ok(!hold(3501));assert.ok(!w.pause)
 assert.equal(f.wait,3);assert.equal(h.revive,49)
 step(w)
 assert.equal(h.revive,50);assert.equal(g.hp,120)
})
test('repeated outages share one wall-clock budget, no late release',()=>{
 const {line,w,hold,live}=lobby()
 hold(100);live.add('g');line.reply('g',119,7100)
 assert.ok(!hold(7100))
 w.tick++;live.delete('g')
 assert.ok(hold(12000));assert.equal(w.pause,5)
 live.add('g');line.reply('g',120,17000)
 assert.ok(hold(17000));assert.ok(!w.pause)
})
test('a long-gone peer, voluntary departure or true wipe never extends a fight',()=>{
 const {w,h,hold,line,g}=lobby()
 h.hp=120
 assert.ok(!hold(0))
 h.hp=0
 assert.ok(hold(8700));assert.equal(w.pause,4)
 assert.ok(hold(12000));assert.ok(!w.pause)
 const b=lobby()
 b.line.quit.add('g')
 assert.ok(b.hold(0));assert.ok(!b.w.pause)
 g.hp=0
 assert.ok(hold(13000));assert.ok(!w.pause)
 assert.equal(line.remaining,8700)
})
test('a suspended tab only freezes play when no other player can act',()=>{
 const {w,h,hold,line,frames,live,g}=lobby()
 live.add('g');frames.set('g',{now:5})
 h.hp=1
 assert.ok(!hold(1300));assert.ok(!g.away)
 h.hp=0
 assert.ok(hold(1317));assert.equal(w.pause,12)
 frames.set('g',{now:1320})
 assert.ok(hold(1321))
 line.reply('g',119,1322)
 assert.ok(!hold(1324))
})
test('an empty garden permits reconnection, a mutual wipe or altar does not',()=>{
 const {w,hold}=lobby()
 w.foes=[];w.run={stage:3,site:3}
 assert.ok(hold(0));assert.ok(!w.pause)
 w.run.site=0
 assert.ok(hold(400));assert.equal(w.pause,12)
 w.run={stage:0,altar:101}
 assert.ok(!hold(450));assert.ok(!w.pause)
})
test('countdown requires absent living peers, not an active host, ally or full wipe',()=>{
 const {w,g,h,hold}=lobby()
 hold(0)
 for(const pause of [0,-1,1.2,13,null,true])assert.throws(()=>unpack({...pack(w,[],1),pause}),/pause/)
 h.hp=5;h.revive=0
 assert.throws(()=>unpack(pack(w,[],1)),/pause/)
 h.hp=0;g.away=false
 assert.throws(()=>unpack(pack(w,[],1)),/pause/)
 g.hp=0
 assert.throws(()=>unpack(pack(w,[],1)),/pause/)
})

function council(){
 const room=lobby(),{w,h}=room
 h.hp=90;h.revive=0
 w.foes=[]
 w.run={stage:0,since:0,glass:1,altar:w.tick,deadline:0}
 return room
}
test('reserve a dropped council seat for six seconds, not past the original deadline',()=>{
 for(const n of [360,119]){
  const {w,hold,h,g}=council()
  if(n<360){h.pick=4;w.run.deadline=w.tick+n}
  for(let i=0;i<n;i++){
   assert.ok(!hold(i*17))
   assert.equal(w.run.stage,0)
   progress(w,{h:{pick:4,stage:0}})
  }
  assert.equal(w.run.stage,1)
  assert.deepEqual(w.players.map(p=>p.relics),[[4],[1]])
  assert.ok(g.away)
  assert.ok(!pack(w,[],1).seats)
 }
})
test('voter returns, spends their own blessing; reject false seats',()=>{
 const {w,hold,live}=council()
 hold(2);progress(w,{h:{pick:4,stage:0}})
 const d=pack(w,[],1)
 assert.equal(unpack(d).players[1].reserve,359)
 for(const seats of [[1,1],[0,361],[0,-1],[0,.5],[0],[0,null]])assert.throws(()=>unpack({...d,seats}),/seats/)
 live.add('g');hold(50)
 assert.ok(!pack(w,[],1).seats)
 progress(w,{g:{pick:6,stage:0}})
 assert.deepEqual(w.players.map(p=>p.relics),[[4],[6]])
 assert.ok(w.players.every(a=>!a.away))
})
test('no reservation for a voluntary exit, a locked choice, or an earlier vacancy',()=>{
 for(const reason of ['quit','locked','vacant']){
  const {w,g,line,hold}=council()
  if(reason==='quit')line.quit.add('g')
  if(reason==='locked')g.pick=3
  if(reason==='vacant')g.away=true
  hold(0);progress(w,{h:{pick:4,stage:0}})
  assert.equal(w.run.stage,1)
  assert.equal(w.players[1].relics[0],reason==='locked'?3:1)
 }
})
test('only a missing survivor can resume a group, including before its first command',()=>{
 const {w,g,live,frames}=lobby()
 const line=new Lifeline(10)
 const observer=player(w,'watch'),other=player(w,'other')
 observer.hp=0
 live.add('watch');live.add('g')
 const hold=t=>line.check(w,live,t,frames)
 assert.ok(!hold(810))
 assert.ok(hold(811))
 line.reply('watch',119,860)
 frames.set('watch',{now:860})
 assert.ok(hold(870));assert.ok(w.pause)
 live.add('other');frames.set('other',{now:880})
 line.reply('other',119,880)
 assert.ok(!hold(890))
 assert.ok(!other.away);assert.ok(!w.pause)
 assert.ok(g.away)
})
