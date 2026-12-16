import {test} from 'node:test'
import assert from 'node:assert/strict'
import {intent,allowed,publicLine,cues} from './dealer.mjs'
import {ranks,handName,helpTurn} from './guide.mjs'
import {Holdem} from './holdem.mjs'

test('all ten example hands agree with the actual evaluator',()=>{
 for(const [expected,,str] of ranks){
  const five=str.split(' ').map(c=>'♣♦♥♠'.indexOf(c.at(-1))*13+'23456789TJQKA'.indexOf(c.slice(0,-1).replace('10','T')))
  assert.equal(handName(five.slice(0,2),five.slice(2)),expected)
 }
 assert.equal(handName([12,25],[38,6,19,2,0]),'풀하우스')
 assert.equal(handName([2,4],[8,9,10,11,12]),'로열 플러시')
 assert.equal(handName([12,25],[]),'원페어')
 assert.equal(handName([12],[]),'')
})
test('no public voice wager or unprompted action',()=>{
 for(const text of ['딜러, 카드 돌려','딜러야 카드 돌려 줘','딜러님 게임 시작해 주세요'])assert.equal(intent(text),'start')
 for(const [a,b] of [['다음 판','next'],['족보 보여줘','ranks'],['규칙','flow'],['닫아','close'],['누구 차례야?','status'],['마이크 꺼','off']])assert.equal(intent('딜러 '+a),b)
 for(const text of ['딜러','다음판','딜러 올인','딜러 콜','딜러 리셋','딜러 다음 판 하지마','딜러 폴드','딜러 레이즈 50','시작해'])assert.equal(intent(text),'')
 const s={Phase:'lobby',Seats:[{Ready:true,Online:true},null,{Ready:false,Online:true}]}
 assert.equal(allowed('start',s),false)
 s.Seats[2].Ready=true
 assert.equal(allowed('start',s),true)
 assert.equal(allowed('next',s),false)
 assert.equal(allowed('next',{Phase:'result'}),true)
 assert.equal(allowed('next',{Phase:'champion'}),false)
 for(const op of ['fold','call','raise','reset','remove'])assert.equal(allowed(op,s),false)
})
test('deal has one sound per card, no repeats, no private narration',()=>{
 const r=new Holdem()
 for(const [Seat,key] of ['A','B','C'].entries()){
  r.command({Op:'join',Seat,Name:key},key,1)
  r.command({Op:'ready',Amount:1},key,1)
 }
 let last=r.view(null,10)
 r.command({Op:'start',Rev:last.Rev},null,10)
 let n=0
 for(let t=10;t<=2110;t+=100){
  r.tick(t)
  const s=r.view(null,t)
  n+=cues(last,s).dealt||0
  assert.ok(!cues(s,s).dealt)
  last=s
 }
 assert.equal(n,6)
 assert.ok(!last.Mine)
 assert.equal(publicLine({...last,Mine:[12,25]}),publicLine(last))
 assert.equal(helpTurn(last),'')
 const mine=r.view(['A','B','C'][last.Turn],2110)
 assert.match(helpTurn(mine),/콜|체크/)
})
test('a live board append triggers each public reveal exactly once',async()=>{
 const old={document:globalThis.document,window:globalThis.window}
 const el={setAttribute(){}}
 try{
  globalThis.document={hidden:false,querySelector:()=>el,addEventListener(){}}
  globalThis.window={}
  const {sound}=await import('./sound.js')
  const messages=[]
  const a=sound({caption:t=>messages.push(t)})
  const Board=[],s={Hand:1,Phase:'reveal',Board,Seats:[],Pot:100}
  a.update(s)
  for(const reveal of [[1,2,3],[4],[5]]){
   Board.push(...reveal)
   a.update(s)
   a.update(s)
  }
  assert.equal(messages.length,3)
  assert.match(messages[0],/플롭/)
  assert.match(messages[1],/턴/)
  assert.match(messages[2],/리버/)
 }finally{Object.assign(globalThis,old)}
})
