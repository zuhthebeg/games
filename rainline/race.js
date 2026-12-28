import {point,L,laps,limit,clamp,wrap,gates,pickups,pickupRadius} from './course.js?rev=rl10'
const end=L*laps,finalBoost=pickups.at(-1)
// Straight-line speeds in m/s. Throttle changes launch and recovery as well as top speed.
const cruiseSpeed=25.6,gasSpeed=35,turboSpeed=48
const pace=[0,34.2,34.7,35.8,36.1],proPace=[0,35,35.8,36.9,37.1]
const draftSpeed=3,wakeRange=26,turboRange=45
export const pulseRadius=1.8,shieldTime=.62
const counterBoost=.375
// One preferred alternate split per lap for the front pair (0 keeps their usual
// lines). The back pair tries the other opening branch on alternate races.
const splitPlans=[[0,0],[2,2],[3,3],[2,0],[2,3],[0,3]]
const damp=(a,b,r,dt)=>a+(b-a)*(1-Math.exp(-dt*r))
function kart(id,s,d){
  return {id,s,d,v:0,steer:0,braking:false,heading:0,slip:0,roll:0,boost:0,item:null,ready:0,immune:0,shock:0,shield:0,block:0,draft:0,tow:0,split:0,hit:0,spin:0,finish:0}
}
// Sample all wakes before anyone moves. Carry some speed while pulling out to pass.
function slipstream(c,cars,dt){
  let wake=0,tow=0
  if(c.v>18&&!c.hit&&!c.braking)for(const lead of cars){
    const gap=lead.s-c.s
    if(gap<2||gap>turboRange||lead.v<20||lead.finish)continue
    // Fast turbo spray leaves a longer wake. Fade back to normal drafting
    // in passing range. A follower riding it cannot relay it to the next kart.
    if(lead.boost&&lead.v>44&&gap>5){
      const spray=clamp((5-Math.abs(c.d-lead.d))*.4,0,1)
      tow=Math.max(tow,spray*clamp((turboRange-gap)/10,0,1)*clamp((gap-5)/4,0,1))
    }
    const alignment=clamp(2-Math.abs(c.d-lead.d),0,1)
    wake=Math.max(wake,alignment*clamp((wakeRange-gap)/12,0,1))
  }
  c.tow=clamp(tow,c.tow-dt*.8,c.tow+dt*1.7)
  c.draft=clamp(wake,c.draft-dt*1.35,c.draft+dt*1.7)
}
function draftTarget(c,base){
  return base+Math.max(draftSpeed*c.draft,(turboSpeed-base)*c.tow)
}
export class Race {
  constructor(pro=false,seed=0){
    this.seed=wrap(seed,splitPlans.length)
    this.pro=pro
    this.cars=[kart(0,0,0),kart(1,7,-2.7),kart(2,10,2.6),kart(3,16,-2),kart(4,20,2)]
    this.me=this.cars[0]
    this.me.contact=0
    this.time=0
    this.rank=5
    this.lapTimes=[]
    this.drift=0
    this.charge=0
    this.laneCharge=0
    this.lineBonus=false
    this.link=0 // Seconds until the follow-up boost window closes.
    this.flash=''
    this.flashTime=0
    this.hits=0
    this.turbos=0
    this.itemUses=0
    this.usingItem=false
    this.shieldPressed=false
    this.pulses=[]
    this.passes=0
    this.routes=[]
    this.events=[]
  }
  cue(name,msg){
    this.events.push(name)
    if(name==='bump'&&this.me.shock)return
    this.flash=msg
    this.flashTime=1
  }
  // A close pass or a tight apex during a slide pays out on a clean release.
  bankLine(){
    this.lineBonus=true
    this.cue('pass','라인 보너스!')
  }
  breakLine(){
    this.lineBonus=false
    this.link=0
  }
  get canLink(){
    return this.link>0&&this.me.boost<=.4&&this.me.item==='boost'&&!this.me.braking
  }
  impact(c,side){
    c.heading=side*.32
    c.steer=0
    c.slip=0
    if(c.hit>0)return
    c.hit=.65
    c.v*=.48
    c.boost=0
    c.tow=c.draft=0
    if(!c.id){
      this.charge=this.drift=this.laneCharge=0
      this.breakLine()
      this.hits++
      this.cue('hit','충돌  ·  속도 감소')
    }
  }
  turbo(duration,msg,event='turbo'){
    this.me.boost=Math.max(this.me.boost,duration)
    this.turbos++
    this.cue(event,msg)
  }
  // Lock one kart, never redirect a shot to another driver in a crowd.
  target(c){
    if(c.item!=='pulse'||c.finish)return
    let nearest
    for(const other of this.cars){
      const gap=other.s-c.s
      if(gap<1||gap>42||other.finish||other.hit||other.immune||Math.abs(c.d-other.d)>5)continue
      if(this.pulses.some(p=>p.target===other.id))continue
      if(!nearest||other.s<nearest.s)nearest=other
    }
    return nearest
  }
  canPick(c,gate){
    // The front pair commits to either the last lime gate or a strong tow.
    // Elsewhere the even-numbered drivers reserve their slots for pulses.
    if(c.id>2&&gate===finalBoost&&c.s>=L){
      if(c.tow>=.5)return false
    }else if(c.id&&gate.item==='boost'&&(c.id%2===0||c.s<pickups[1].s))return false
    return !c.item||gate.item==='boost'&&c.item==='pulse'&&!this.target(c)
  }
  fire(c){
    const target=this.target(c)
    if(!target){
      if(!c.id)this.cue('miss','조준할 앞차 없음')
      return
    }
    const gap=target.s-c.s
    if(c.id&&(gap<4||gap>32||Math.abs(c.d-target.d)>3||this.time<c.ready))return
    const duration=.88+gap*.012
    this.pulses.push({from:c.id,target:target.id,s:c.s,d:c.d,gap,aim:target.d,left:duration,duration})
    c.item=null
    if(!c.id){
      this.itemUses++
      this.cue('fire','펄스 발사')
    }
    if(!target.id)this.events.push('incoming')
  }
  // Convert the held pickup once per press. The shot still has to meet the shield.
  defend(c){
    if(!c.item||c.shield||c.finish)return
    const shot=this.pulses.find(p=>p.target===c.id)
    if(!shot)return
    if(c.id){
      // Rivals need time to react. A point-blank shot can beat their response.
      if(this.time<c.ready||shot.duration-shot.left<(this.pro?.78:.92))return
      if(Math.abs(c.d+Math.sin(c.heading)*c.v*shot.left-shot.aim)>pulseRadius)return
    }
    c.item=null
    c.shield=shieldTime
    if(!c.id){
      this.itemUses++
      this.events.push('shield')
    }
  }
  advancePulses(dt){
    for(let i=this.pulses.length-1;i>=0;i--){
      const shot=this.pulses[i],c=this.cars[shot.target]
      // Track distance along the circuit, but commit to the original lateral line.
      const step=Math.min(1,dt/shot.left)
      shot.d+=(shot.aim-shot.d)*step
      shot.left-=dt
      shot.s=c.s-shot.gap*Math.max(0,shot.left)/shot.duration
      if(shot.left>0&&!c.finish){
        c.shield=Math.max(0,c.shield-dt)
        continue
      }
      this.pulses.splice(i,1)
      const hit=!c.finish&&!c.hit&&!c.immune&&Math.abs(c.d-shot.aim)<=pulseRadius
      const blocked=hit&&c.shield>0
      c.shield=0
      c.immune=hit?5:2
      if(blocked){
        c.block=.48
        if(!c.id)this.turbo(counterBoost,'펄스 방어!  ·  터보','block')
        else{
          c.boost=Math.max(c.boost,counterBoost)
          if(!shot.from)this.cue('denied','상대가 펄스 방어')
        }
        continue
      }
      if(hit){
        if(!c.id)this.breakLine()
        c.shock=.48
        c.v-=Math.min(c.v*.35,10)
        c.tow=c.draft=0
      }
      if(!c.id)this.cue(hit?'shock':'evade',hit?'펄스 피격  ·  감속':'펄스 회피!')
      else if(!shot.from)this.cue(hit?'strike':'miss',hit?'펄스 명중!':'펄스 빗나감')
    }
  }
  drive(c,{steer=0,brake=false,gas=false},dt){
    c.braking=brake
    c.steer=damp(c.steer,clamp(steer,-1,1),steer?16:23,dt)
    const k=point(c.s+3).k
    if(brake&&!this.drift&&Math.abs(c.steer)>.32&&c.v>13&&c.hit<=0){
      this.breakLine()
      this.drift=Math.sign(c.steer)
      this.events.push('drift')
    }
    if(this.drift&&(!brake||c.v<10)){
      if(!brake&&this.charge>=.52&&this.charge<1){
        const perfect=this.charge>=.76
        this.turbo((perfect?2.25:1.1)+(this.lineBonus?.5:0),
          this.lineBonus?'라인 보너스  ·  터보':perfect?'퍼펙트 터보':'터보')
        if(perfect||this.lineBonus)this.link=c.boost+.25
      }else if(this.charge>=1) this.cue('miss','과열  ·  조금 더 빨리 놓으세요')
      this.lineBonus=false
      this.drift=this.charge=0
    }
    if(this.drift){
      const slip=this.drift*(.19+.14*c.steer*this.drift)
      c.slip=damp(c.slip,slip,5,dt)
      this.charge=clamp(this.charge+dt*(.19+Math.abs(c.slip)*.97+Math.abs(k)*4),0,1)
    }else c.slip=damp(c.slip,0,10,dt)
    const target=c.boost>0?turboSpeed:gas?draftTarget(c,gasSpeed):cruiseSpeed
    const power=c.boost>0?32:gas?16:11
    // Sliding after a turbo must still shed the excess speed, even with gas held.
    const drag=clamp((c.v-gasSpeed)*3.6,0,14)
    const slideBrake=this.charge>=1?8:2.5
    const accel=brake?(this.drift?-slideBrake-drag:-21):clamp((target-c.v)*3.6,-14,power)
    c.v=clamp(c.v+dt*accel,0,turboSpeed)
    // Partial yaw assist leaves a residual outward velocity in each turn.
    const traction=this.drift?4.6:steer||c.hit?7.5:10
    const yaw=c.steer*(this.drift?1.32:1.98)+c.slip*.68-k*c.v*.36
    c.heading=clamp(c.heading+dt*(yaw-traction*c.heading),-.55,.55)
    c.d+=Math.sin(c.heading)*c.v*dt
  }
  rival(c,dt){
    const s=wrap(c.s,L),k=point(s+10).k
    const gate=gates.find(g=>g.s-s<74&&g.s-s>-12)
    const apex=clamp(k*115,-2.5,2.5)+(c.id%2?-.8:.8)
    let line=apex,nearest=turboRange,lo=-6.2,hi=6.2,traffic=turboSpeed
    // Tuck in behind traffic, then move to the free side and hold it until clear.
    for(const other of this.cars){
      const gap=other.s-c.s
      if(other===c||other.finish||gap<-3||gap>(other.boost?turboRange:wakeRange))continue
      if(gap>8){
        if(gap<nearest&&Math.abs(other.d-apex)<4){
          nearest=gap
          line=other.d
        }
      }else{
        if(c.d>other.d)lo=Math.max(lo,other.d+2.25)
        else hi=Math.min(hi,other.d-2.25)
        if(gap>0&&gap<5&&Math.abs(c.d-other.d)<1.85)
          traffic=Math.min(traffic,other.v+(gap-4)*2)
      }
    }
    // Commit early enough to clear the divider, taking the open branch in traffic.
    if(gate){
      if(!c.split){
        const lap=Math.floor(c.s/L)
        const alternate=c.id>2?splitPlans[this.seed][lap]:lap===0?this.seed%2:0
        const usual=c.id%2?-gate.side:gate.side
        const preferred=gate===gates[alternate-1]?-usual:usual
        c.split=hi<4&&lo<=-4?-1:lo>-4&&hi>=4?1:preferred
      }
      line=c.split*4.5
    }else c.split=0
    // Set up for the last lime gate on the run home. Keep clear of traffic.
    if(c.id>2&&c.s>=L&&s>finalBoost.s-40&&s<=finalBoost.s&&this.canPick(c,finalBoost))line=finalBoost.d
    line=lo>hi?(lo+hi)/2:clamp(line,lo,hi)
    if(c.split)line=c.split*Math.max(4,c.split*line)
    line=clamp(line,-6.2,6.2)
    const travel=clamp((line-c.d)*3.5,-6,6)*Math.min(1,c.v/9)
    c.heading=damp(c.heading,Math.atan2(travel,c.v||1),14,dt)
    c.d+=Math.sin(c.heading)*c.v*dt
    const base=(this.pro?proPace:pace)[c.id]
    // Avoid overlapping a held boost with the fast part of a turbo wake.
    const waitForWake=c.s>=L&&c.id>2&&c.tow>.45
    if(!waitForWake&&c.item==='boost'&&this.time>=c.ready&&!c.boost&&!gate&&traffic>base+4){
      c.item=null
      c.boost=1.2
    }
    const speed=(c.boost>0?base+9:draftTarget(c,base))-Math.abs(k)*65
    const target=Math.max(0,Math.min(speed,traffic))
    c.braking=target<c.v-1
    c.v+=clamp((target-c.v)*3,-12,13+c.id*.38)*dt
    c.steer=clamp(k*23+c.heading,-1,1)
    c.slip=damp(c.slip,k*3,6,dt)
  }
  step(input,dt){
    const p=this.me
    if(p.finish)return
    this.time+=dt
    this.link=Math.max(0,this.link-dt)
    this.flashTime=Math.max(0,this.flashTime-dt)
    // Signed seconds of side contact, positive on the right.
    p.contact-=clamp(p.contact,-dt,dt)
    const before=this.cars.map(c=>c.s)
    for(const c of this.cars)slipstream(c,this.cars,dt)
    if(input.shield&&!this.shieldPressed)this.defend(p)
    this.shieldPressed=!!input.shield
    for(const shot of this.pulses)if(shot.target)this.defend(this.cars[shot.target])
    if(input.use&&!this.usingItem&&p.item==='pulse')this.fire(p)
    for(const c of this.cars)if(c.id&&c.item==='pulse')this.fire(c)
    for(const c of this.cars){
      if(c.finish){
        // Rivals clear the finish line before slowing on the straight.
        c.v=Math.max(0,c.v-5*dt)
        c.s+=c.v*dt
        c.spin+=c.v*dt/.245
        continue
      }
      c.hit=Math.max(0,c.hit-dt)
      c.immune=Math.max(0,c.immune-dt)
      c.shock=Math.max(0,c.shock-dt)
      c.block=Math.max(0,c.block-dt)
      c.boost=Math.max(0,c.boost-dt)
      if(c.id)this.rival(c,dt)
      else{
        if(input.use&&!this.usingItem&&c.item==='boost'){
          const linked=this.canLink&&!input.brake
          this.link=0
          c.item=null
          this.itemUses++
          this.turbo(linked?c.boost+1.65:1.2,linked?'연계 부스트!':'부스트!')
        }
        this.usingItem=!!input.use
        this.drive(c,input,dt)
      }
      const k=point(c.s).k
      c.roll=damp(c.roll,clamp(-c.steer*.09-k*2,-.15,.15)*Math.min(1,c.v/14),6,dt)
      c.s+=dt*c.v*Math.cos(c.heading)/(1-k*c.d)
      c.spin+=dt*c.v/.245
      const m=wrap(c.s,L)
      // A single crossing per lap, even if the player stops on the painted line.
      if(!c.hit){
        const lapStart=Math.floor(c.s/L)*L
        for(const gate of pickups){
          if(before[c.id]<lapStart+gate.s&&c.s>=lapStart+gate.s&&Math.abs(c.d-gate.d)<=pickupRadius&&this.canPick(c,gate)){
            c.item=gate.item
            if(c.id)c.ready=this.time+.9
            else this.cue('pickup',c.item==='pulse'?'펄스 획득':'부스트 획득')
          }
        }
      }
      for(const gate of gates){
        const distance=m-gate.s
        const offset=c.d-gate.side*.55
        if(!c.id&&distance>=-20&&distance<8&&c.d*gate.side< -2.8&&!c.hit){
          this.laneCharge=Math.min(1,this.laneCharge+(c.s-before[0])/22)
        }
        if(distance>=-1&&distance<=7&&Math.abs(offset)<2.94){
          const side=Math.sign(offset||-gate.side)
          c.d=side*2.96+gate.side*.55
          this.impact(c,side)
        }
        if(distance>=8&&distance<8+c.s-before[c.id]){
          const inner=gate.side*c.d>0
          if(!c.id){
            this.routes.push(c.hit?'hit':inner?'inside':'outside')
            if(!c.hit){
              if(inner&&this.drift)this.bankLine()
              else if(inner)this.cue('pass','인코스  ·  통과')
              else{
                this.turbo(.4+this.laneCharge,'아웃코스  ·  터보')
                if(!this.drift&&this.laneCharge===1)this.link=c.boost+.25
              }
            }
            this.laneCharge=0
          }else if(!inner)c.boost=1.2
        }
      }
      if(Math.abs(c.d)>limit){
        const side=-Math.sign(c.d)
        c.d=-side*limit
        this.impact(c,side)
      }
      if(!c.id&&Math.floor(c.s/L)>this.lapTimes.length){
        this.lapTimes.push(this.time-(this.lapTimes[0]||0))
        this.cue('lap','마지막 랩')
      }
      if(c.s>=end)c.finish=this.time
    }
    for(const c of this.cars.slice(1)){
      if(c.finish||p.finish)continue
      const dx=p.d-c.d,ds=p.s-c.s
      if(Math.abs(ds)<1.85&&Math.abs(dx)<1.52){
        const side=Math.sign(dx||1)
        c.d=clamp(c.d-side*(1.55-Math.abs(dx)),-limit,limit)
        p.d=clamp(c.d+side*1.56,-limit,limit)
        p.heading+=side*.018
        if(!c.hit&&!p.hit){
          if(before[0]<before[c.id])p.v*=.86
          c.v*=.92
          c.hit=.75
          p.contact=-side*.24
          this.breakLine()
          this.cue('bump','접촉')
        }
      }else if(ds>=0&&before[0]<before[c.id]&&Math.abs(dx)<2.45&&!c.hit){
        this.passes++
        if(this.drift)this.bankLine()
        else{
          this.cue('pass','아슬아슬 추월')
          p.boost=Math.max(.5,p.boost)
        }
      }
    }
    this.advancePulses(dt)
    // Resolve a shared finish tick by the fraction of each kart's step to the line.
    const crossing=c=>(end-before[c.id])/(c.s-before[c.id])
    this.rank=1+this.cars.slice(1).filter(c=>{
      if(!c.finish)return c.s>p.s
      return !p.finish||c.finish<p.finish||crossing(c)<crossing(p)
    }).length
  }
}
