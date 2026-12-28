import {point,L,laps,limit,clamp,angle,wrap,gates} from './course.js'
const end=L*laps
const damp=(a,b,r,dt)=>a+(b-a)*(1-Math.exp(-dt*r))
function kart(id,s,d){
  return {id,s,d,v:0,steer:0,braking:false,heading:0,slip:0,roll:0,boost:0,hit:0,spin:0,finish:0}
}
export class Race {
  constructor(pro=false){
    this.pro=pro
    this.cars=[kart(0,0,0),kart(1,7,-2.7),kart(2,10,2.6),kart(3,16,-2),kart(4,20,2)]
    this.me=this.cars[0]
    this.time=0
    this.rank=5
    this.lapTimes=[]
    this.drift=0
    this.charge=0
    this.laneCharge=0
    this.flash=''
    this.flashTime=0
    this.hits=0
    this.turbos=0
    this.passes=0
    this.routes=[]
    this.events=[]
  }
  cue(name,msg){
    this.events.push(name)
    this.flash=msg
    this.flashTime=1
  }
  impact(c,side){
    c.heading=side*.18
    c.slip=0
    if(c.hit>0)return
    c.hit=.65
    c.v*=.48
    c.boost=0
    if(!c.id){
      this.charge=this.drift=this.laneCharge=0
      this.hits++
      this.cue('hit','충돌  ·  속도 감소')
    }
  }
  turbo(duration,msg){
    this.me.boost=Math.max(this.me.boost,duration)
    this.turbos++
    this.cue('turbo',msg)
  }
  drive(c,{steer=0,brake=false,gas=false},dt){
    c.braking=brake
    c.steer=damp(c.steer,clamp(steer,-1,1),10,dt)
    const k=point(c.s+3).k
    if(brake&&!this.drift&&Math.abs(c.steer)>.32&&c.v>13&&c.hit<=0){
      this.drift=Math.sign(c.steer)
      this.events.push('drift')
    }
    if(this.drift&&(!brake||c.v<10)){
      if(!brake&&this.charge>=.52&&this.charge<1)
        this.turbo(this.charge>=.76?2.25:1.1,this.charge>=.76?'퍼펙트 터보':'터보')
      else if(this.charge>=1) this.cue('miss','과열  ·  조금 더 빨리 놓으세요')
      this.drift=this.charge=0
    }
    if(this.drift){
      const slip=this.drift*(.19+.14*c.steer*this.drift)
      c.slip=damp(c.slip,slip,5,dt)
      this.charge=clamp(this.charge+dt*(.19+Math.abs(c.slip)*.97+Math.abs(k)*4),0,1)
    }else c.slip=damp(c.slip,0,7,dt)
    const target=c.boost>0?38:gas?28.2:25.6
    const accel=brake?(this.drift?(this.charge>=1?-8:-2.5):-18):
      clamp((target-c.v)*2,-9,c.boost>0?21:10)
    c.v=clamp(c.v+dt*accel,0,38)
    // Partial yaw assist leaves a residual outward velocity in each turn.
    const traction=this.drift?3.7:5.2
    const yaw=c.steer*(this.drift?1.16:1.43)+c.slip*.68-k*c.v*(this.drift?.36:.31)
    c.heading=clamp(c.heading+dt*(yaw-traction*c.heading),-.55,.55)
    c.d+=Math.sin(c.heading)*c.v*dt
  }
  rival(c,dt){
    const s=wrap(c.s,L),k=point(s+10).k
    let line=clamp(k*91,-2,2)+Math.sin(s*.039+c.id*2)*1.4
    for(const other of this.cars){
      if(other.s<=c.s||other.s-c.s>10||Math.abs(c.d-other.d)>2)continue
      line=other.d+(c.d>=other.d?2.6:-2.6)
    }
    const gate=gates.find(g=>g.s-s<48&&g.s-s>-16)
    if(gate)line=gate.side*(c.id%2===0?4.25:-4.6)
    const delta=clamp(line,-5.5,5.5)-c.d
    const travel=clamp(delta*2.4,-4,4)*Math.min(1,c.v/9)
    c.heading=Math.atan2(travel,c.v||1)
    c.d+=travel*dt
    const target=(this.pro?27.4:24.5)+c.id*.66-Math.abs(k)*65+clamp((this.me.s-c.s)*.023,-1.8,2)+(c.boost>0?6:0)
    c.braking=target<c.v-1
    c.v+=clamp(target-c.v,-9,8+c.id*.38)*dt
    c.steer=clamp(k*23+c.heading,-1,1)
    c.slip=damp(c.slip,k*3,6,dt)
  }
  step(input,dt){
    const p=this.me
    if(p.finish)return
    this.time+=dt
    this.flashTime=Math.max(0,this.flashTime-dt)
    const before=this.cars.map(c=>c.s)
    for(const c of this.cars){
      if(c.finish){
        // Rivals clear the finish line before slowing on the straight.
        c.v=Math.max(0,c.v-5*dt)
        c.s+=c.v*dt
        c.spin+=c.v*dt/.245
        continue
      }
      c.hit=Math.max(0,c.hit-dt)
      c.boost=Math.max(0,c.boost-dt)
      if(c.id)this.rival(c,dt)
      else this.drive(c,input,dt)
      const k=point(c.s).k
      c.roll=damp(c.roll,clamp(-c.steer*.09-k*2,-.15,.15)*Math.min(1,c.v/14),6,dt)
      c.s+=dt*c.v*Math.cos(c.heading)/(1-k*c.d)
      c.spin+=dt*c.v/.245
      const m=wrap(c.s,L)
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
              if(inner)this.cue('pass','인코스  ·  통과')
              else this.turbo(.4+this.laneCharge,'아웃코스  ·  터보')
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
          this.cue('bump','접촉')
        }
      }else if(ds>=0&&before[0]<before[c.id]&&Math.abs(dx)<2.45&&!c.hit){
        this.passes++
        this.cue('pass','아슬아슬 추월')
        p.boost=Math.max(.5,p.boost)
      }
    }
    this.rank=1+this.cars.slice(1).filter(c=>c.finish?(!p.finish||c.finish<p.finish):c.s>p.s).length
  }
}
