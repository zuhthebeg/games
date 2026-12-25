import assert from 'node:assert/strict'
import {test} from 'node:test'
import {world,player,spawn,step,combo,timing} from '../js/battle.mjs'
import {voice} from '../js/foley.mjs'
import {Strikes} from '../js/burst.mjs'
import {pack,unpack} from '../js/party.mjs'
import {contact} from '../js/tempera.mjs'
import {readFileSync} from 'node:fs'
const wire=(w,e)=>JSON.parse(JSON.stringify(pack(w,e,1)))
test('both weapons: hold near centre on each bearing without altering authority or delaying cancels',()=>{
 for(const maul of [true,false]){
  const clips=JSON.parse(readFileSync(new URL('../assets/'+(maul?'maul':'warden')+'.json',import.meta.url)))
  for(let d=0;d<8;d++)for(const [i,action] of combo.entries()){
   const w=world(),p=player(w,'keeper'),angle=d*Math.PI/4
   Object.assign(p,{maul,chain:(i+2)%3,link:3})
   spawn(w,Math.sin(angle)*1.65,Math.cos(angle)*1.65,'anvil')
   const effect=new Strikes(p.id,true)
   let hit=false,lastAge=0
   for(let n=0;n<timing(p)[action]-1;n++){
    const events=step(w,{keeper:{attack:true}})
    const frame=unpack(wire(w,events)),hero=frame.players[0]
    effect.tick(1/60)
    for(const e of frame.events){
     effect.event(e,hero)
     if(e.key!=='cut')continue
     hit=true
     const mark=contact(e,hero)
     assert.ok(Number.isFinite(mark.angle))
     assert.equal(voice(e,hero),maul?['knock','heave','cut'][i]:'shear')
     const count=clips[action].frames.length/8
     const cel=Math.round(mark.age/timing(p)[action]*(count-1))
     const f=clips[action].frames[d*count+cel]
     const [x,y]=[f[8],f[9]]
     assert.ok(Number.isFinite(x+y))
     assert.equal(cel,[7,5,6][i],action+' at '+d)
    }
    const pose=effect.pose(hero)
    assert.ok(pose.age>=lastAge,action+' backtracked')
    lastAge=pose.age
    assert.equal(hero.age,p.age)
    const cancel={...hero,action:'roll',age:1}
    assert.equal(effect.pose(cancel),cancel)
    assert.equal(effect.stop,0)
   }
   assert.ok(hit)
   assert.equal(effect.marks.length,0)
  }
 }
})
test('local impact always wins the effects mix; remote hits, lightning, and late packets never freeze',()=>{
 const w=world(),me=player(w,'me'),ally=player(w,'ally')
 me.action=ally.action='cleave'
 const hit={key:'cut',by:'ally',edge:15,id:1,action:'cleave',x:0,z:1,a:0}
 const fx=new Strikes('me',true)
 for(let i=0;i<20;i++)fx.event(hit,me)
 assert.equal(fx.shake,0);assert.equal(fx.marks.length,0)
 assert.equal(voice(hit,me),'cut')
 fx.event({...hit,by:'me',edge:undefined},me)
 fx.event({...hit,by:'me'},{...me,action:'roll'})
 assert.equal(fx.hold,undefined)
 for(let i=0;i<60;i++)fx.event({...hit,by:'me'},me)
 assert.equal(fx.marks.length,7);assert.equal(fx.stop,0)
 assert.ok(fx.hold.time>0)
 for(const bad of [{edge:-1},{action:'rush'},{by:'gone'},{loft:22},{a:null}]){
  assert.throws(()=>unpack(wire(w,[{...hit,...bad}])),/edge|loft/)
 }
})
test('blade catches a partner’s airborne victim; elevated spark survives relay encoding',()=>{
 const w=world(),a=player(w,'a'),b=player(w,'b')
 a.maul=true;a.link=3
 const f=spawn(w,0,1.6);f.hp=999
 let high
 for(let i=0;i<49;i++){
  const events=step(w,{a:{attack:!i},b:{attack:i===26}})
  for(const e of unpack(wire(w,events)).events)if(e.key==='cut'&&e.by===b.id)high=e.loft
 }
 assert.ok(high>1)
})
