// The DJ's media never travels in room state. Only phases, seats and points do.
export class Chorus {
  constructor(players, rounds) {
    this.people=players.map(({key,name})=>({key,name,score:0}))
    this.total=rounds
    this.round=1
    this.rev=1
    this.phase='listen'
    this.seat=-1
    this.due=0
  }
  touch(){}
  stamp(){return this.rev}
  tick(t){
    if(this.due && t>=this.due){
      this.phase='judge'
      this.due=0
      this.rev++
    }
  }
  command(c,k,t){
    this.tick(t)
    const reject='현재 경기에서 사용할 수 없어.'
    if(c.rev!==this.rev||c.round!==this.round)return reject
    if(k!==null){
      const seat=this.people.findIndex(p=>p.key===k)
      if(c.op!=='buzz'||this.phase!=='buzz'||seat<0)return reject
      this.seat=seat
      this.phase='sing'
      this.due=t+5000
    }else if(c.op==='cut'&&this.phase==='listen'){
      this.phase='buzz'
      this.due=t+10000
    }else if(c.op==='check'&&['buzz','sing'].includes(this.phase)){
      this.phase='judge'
      this.due=0
    }else if(c.op==='grade'&&this.phase==='judge'&&typeof c.correct==='boolean'){
      if(c.correct&&this.seat<0)return reject
      if(c.correct)this.people[this.seat].score++
      this.correct=c.correct
      this.phase='scored'
    }else if(c.op==='advance'&&this.phase==='scored'){
      if(this.round===this.total || c.finish===true)this.phase='result'
      else{
        this.round++
        this.seat=-1
        this.phase='listen'
        delete this.correct
      }
    }else return reject
    this.rev++
  }
  view(k,t){
    const {phase,total,round,rev,seat,correct}=this
    return {phase,total,round,rev,seat,correct,seconds:Math.max(0,Math.ceil((this.due-t)/1000)),
      people:this.people.map(({name,score})=>({name,score}))}
  }
}
