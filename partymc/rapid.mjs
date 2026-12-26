import {draw} from '../lib/party/random.mjs'

export function twoLetters(input,prefix){
  if(typeof input!=='string'||input.length>36)return ''
  let s=input.normalize('NFC').replace(/[\s.,!?。]/g,'')
  if(s.length===4&&s.startsWith(prefix))s=s.slice(2)
  return /^[가-힣]{2}$/.test(s)?s:''
}
export const isRapid=k=>k==='zoom'||k==='relayword'||k==='faces'
export const normalizeGuess=s=>typeof s==='string'&&s.length<=64?s.normalize('NFKC').toLowerCase().replace(/[\s\p{P}]/gu,''):''
export const race=m=>m==='voice'||m==='zoom'
const reject='현재 경기에서 사용할 수 없어.'
export class Rapid {
  constructor(players,t,kind,items){
    this.people=players.map(({key,name})=>({key,name,score:0}))
    this.kind=kind
    this.mode=kind==='relayword'?'word':items.mode
    this.questions=items.questions
    this.rev=0
    this.round=0
    this.first=draw(this.people.length)
    this.next(t)
  }
  touch(){}
  stamp(){return this.rev}
  next(t){
    this.round++
    this.seat=this.mode==='word'?(this.first+this.round-1)%this.people.length:-1
    this.phase=this.mode==='buzz'?'buzz':'guess'
    this.due=t+(this.mode==='zoom'?20000:this.mode==='voice'?15000:this.mode==='word'?12000:9000)
    this.retry=this.people.map(()=>0)
    this.award=0
    this.votes=this.people.map(()=>null)
    this.reply=''
    this.rev++
  }
  value(t){
    return this.mode==='zoom'?Math.max(1,Math.min(5,Math.ceil((this.due-t)/4000))):1
  }
  reveal(t){
    const q=this.questions[this.round-1]
    if(this.mode==='word'&&q.tails.includes(this.reply))this.votes[this.seat]=true
    this.people.forEach((p,i)=>{
      if(this.mode==='pick'?this.votes[i]===q.index:this.votes[i]===true)p.score+=this.award||1
    })
    this.phase=this.mode==='buzz'&&this.seat>=0?'judge':'reveal'
    this.due=this.phase==='judge'?0:t+(this.mode==='word'?4500:3000)
    this.rev++
  }
  tick(t){
    if(!this.due||t<this.due)return
    if(this.phase!=='reveal')return this.reveal(t)
    if(this.round<this.questions.length)return this.next(t)
    this.phase='result'
    this.due=0
    this.rev++
  }
  command(c,key,t){
    this.tick(t)
    if(c.round!==this.round)return reject
    if(key===null){
      if(c.rev!==this.rev)return reject
      if(this.phase==='judge'&&c.op==='grade'&&typeof c.correct==='boolean'){
        this.votes[this.seat]=c.correct
        if(c.correct)this.people[this.seat].score++
        this.phase='reveal'
        this.due=t+1800
      }else if(this.phase==='reveal'&&this.mode==='word'&&c.op==='accept'&&!this.votes[this.seat]){
        this.people[this.seat].score++
        this.votes[this.seat]=true
      }else if(c.op==='check'&&this.phase==='speak')return this.reveal(t)
      else return reject
      this.rev++
      return
    }
    const me=this.people.findIndex(p=>p.key===key)
    if(me<0||this.votes[me]!==null)return reject
    if(this.phase==='guess'&&race(this.mode)&&c.op==='guess'){
      if(t<this.retry[me])return reject
      const text=normalizeGuess(c.text)
      if(!text)return reject
      const q=this.questions[this.round-1]
      if(!q.aliases.some(x=>normalizeGuess(x)===text)){
        this.retry[me]=t+1500
        this.rev++
        return
      }
      this.seat=me
      this.award=this.value(t)
      this.votes[me]=true
      this.reveal(t)
    }else if(this.phase==='buzz'&&c.op==='buzz'){
      this.phase='speak'
      this.due=t+5000
      this.seat=me
      this.rev++
    }else if(this.phase==='guess'&&this.mode==='word'&&me===this.seat&&c.op==='tail'){
      const tail=twoLetters(c.text,this.questions[this.round-1].prefix)
      if(!tail)return reject
      this.reply=tail
      this.reveal(t)
    }else if(this.phase==='guess'&&this.mode==='pick'&&c.op==='pick'&&Number.isInteger(c.i)&&c.i>=0&&c.i<4){
      this.votes[me]=c.i
      this.rev++
      if(!this.votes.includes(null))this.reveal(t)
    }else return reject
  }
  view(key,t){
    const {round,seat,mode,phase,rev}=this
    const q=this.questions[round-1], me=this.people.findIndex(p=>p.key===key)
    const show=['judge','reveal','result'].includes(phase)
    return {
      round,seat,mode,phase,rev,me,total:this.questions.length,
      ...(race(mode)?{value:show?this.award:this.value(t),retry:this.retry[me]||0,
        ...(mode==='zoom'?{focus:q.focus}:{}),...(!show&&round<this.questions.length?{preload:this.questions[round].photo}:{})}:{}),
      seconds:Math.max(0,Math.ceil((this.due-t)/1000)),
      people:this.people.map(({name,score},i)=>({name,score,ready:this.votes[i]!==null,
        ...(show?{right:mode==='pick'?this.votes[i]===q.index:this.votes[i]===true}:{})})),
      ...(mode==='word'?{prefix:q.prefix}:{photo:q.photo}),
      ...(mode==='pick'?{options:q.options.slice(),mine:this.votes[me]??null}:{}),
      ...(show?(mode==='word'?{answer:q.tails[0],reply:this.reply}:{answer:q.answer,credit:q.credit,index:q.index}):{})
    }
  }
}
