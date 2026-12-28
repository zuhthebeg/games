import {Race} from '../race.js'
import {point,L,wrap,clamp,gates} from '../course.js'
export function driver(r,inside=true){
  const c=r.me,s=wrap(c.s,L),k=point(s+6).k
  const gate=gates.find(g=>g.s-s<52&&g.s-s>-17)
  let line=gate?gate.side*(inside?4.55:-4.6):clamp(k*122,-3,3)
  if(!gate)for(const o of r.cars.slice(1)){
    if(o.s>c.s&&o.s-c.s<16&&Math.abs(o.d-line)<1.85)line=o.d+(c.d>=o.d?2.3:-2.3)
  }
  const err=line-c.d-c.heading*c.v*.24
  return {steer:Math.sign(err+.5*k*c.v)*Number(Math.abs(err+.5*k*c.v)>.47),gas:true}
}
export function run(control){
  const r=new Race()
  for(let n=0;!r.me.finish&&n<240*120;n++){
    if(n%6===0)r.control=control(r)
    r.step(r.control,1/120)
  }
  return r
}
