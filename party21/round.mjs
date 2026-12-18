import {shuffle,validName} from '../lib/party/random.mjs'
export const rounds=5
export const bets=[10,20,30]
export const five21=h=>h.length>=5&&total(h)===21
export function options(chips){
 const half=Math.floor(chips/2)
 return [...new Set([...bets,half,chips])].filter(n=>n>0&&n<=chips).sort((a,b)=>a-b).map(n=>({amount:n,label:n===chips?'올인 '+n:n===half?'하프 '+n:n+'칩',all:n===chips}))
}
export function total(cards){
  let n=0,ace=false
  for(const c of cards){
    n+=Math.min(c%13+1,10)
    if(c%13===0)ace=true
  }
  return ace&&n<=11?n+10:n
}
export const natural=h=>h.length===2&&total(h)===21
export const active=p=>p.side===2?p.other:p
export const wager=p=>p.bet+(p.other?.bet||0)
export const canDouble=p=>active(p).hand.length===2 && wager(p)+active(p).bet<=p.chips
export const canSplit=p=>!p.other&&canDouble(p)&&p.hand[1]!=null&&p.hand[0]%13===p.hand[1]%13
export function profit(hand,house,stake,split=false){
  const a=total(hand),b=total(house)
  if(a>21)return -stake
  if(five21(hand))return stake
  if(natural(house))return !split&&natural(hand)?0:-stake
  if(!split&&natural(hand))return Math.round(stake*1.5)
  if(b>21||a>b)return stake
  return a===b?0:-stake
}
const seat=(key,name,seen)=>({key,name,seen,ready:false,chips:300,hand:[],bet:0,change:0,note:''})
export class Party21{
  constructor(){
    Object.assign(this,{phase:'lobby',people:[],rev:0,round:0,dealer:[],deck:[],turn:-1,due:0,step:0})
  }
  touch(key,t){const p=this.people.find(x=>x.key===key);if(p)p.seen=t}
  stamp(t){return this.rev+':'+this.people.map(p=>+(t-p.seen<8500)).join('')}
  get over(){return this.phase==='result'&&(this.round>=rounds||!this.people.some(p=>p.chips))}
  view(key,t){
    const me=this.people.findIndex(p=>p.key===key)
    const people=this.people.map(({name,seen,ready,chips,hand,bet,change,note,other,side,firstChange},i)=>{
      const privateCard=this.phase!=='result'&&(me!==i||this.phase==='bet')
      const hide=h=>h.map((card,j)=>j===1&&privateCard?null:card)
      return {name,online:t-seen<8500,ready,chips,hand:hide(hand),change,
        note:privateCard&&['블랙잭','버스트','21점','다섯 장 이상 21'].includes(note)?'':note,
        bet:this.phase==='bet'&&i!==me?null:bet,locked:!!bet||!chips,
        ...(other?{side,firstChange,other:{hand:hide(other.hand),bet:other.bet,change:other.change}}:{})}
    })
    return {people,me,over:this.over,phase:this.phase,rev:this.rev,round:this.round,turn:this.turn,
      dealer:this.dealer.map((c,i)=>i===1&&this.phase!=='result'?null:c),
      left:Math.max(0,this.due-t)}
  }
  command(c,key,t){
    const host=key===null, ps=this.people,p=ps.find(q=>q.key===key)
    if(!c||typeof c.op!=='string')return '잘못된 요청'
    const {op}=c
    if(host&&op==='reset'){
      const rev=this.rev+1,people=ps.map(q=>seat(q.key,q.name,q.seen))
      Object.assign(this,new Party21(),{rev,people})
      return
    }
    if(this.phase==='lobby'){
      if(op==='join'&&!host&&!p){
        if(ps.length>=8)return '테이블이 가득 찼어요.'
        if(!validName(c.name))return '이름을 1~8자로 적어 주세요.'
        if(ps.some(q=>q.name===c.name.trim()))return '이미 사용 중인 이름이에요.'
        ps.push(seat(key,c.name.trim(),t))
      }else if(op==='ready'&&p)p.ready=!!c.ready
      else if(op==='remove'&&host&&c.rev===this.rev&&Number.isInteger(c.i)&&ps[c.i])ps.splice(c.i,1)
      else if(op==='start'&&host&&ps.length&&ps.every(q=>q.ready&&t-q.seen<8500))this.begin(t)
      else return '준비 상태를 확인해 주세요.'
    }else if(host&&op==='next'&&this.phase==='result'&&!this.over)this.begin(t)
    else if(!p||c.round!==this.round)return '이미 지난 판이에요.'
    else if(this.phase==='bet'&&op==='bet'&&options(p.chips).some(b=>b.amount===c.amount)&&!p.bet){
      p.bet=c.amount
      if(ps.every(q=>q.bet||!q.chips))this.deal(t)
    }else if(this.phase==='play'&&ps[this.turn]===p&&c.rev===this.rev){
      if(op==='split'&&canSplit(p)){
        const hidden=p.hand.pop()
        p.hand.push(this.deck.pop())
        p.other={hand:[this.deck.pop(),hidden],bet:p.bet,change:0}
        p.side=1
        p.note='스플릿'
        this.due=t+15000
        if(total(p.hand)===21)this.finishHand(p,t)
      }else{
        const h=active(p)
        if(op==='stand')p.note='스탠드'
        else if(op==='hit'||(op==='double'&&canDouble(p))){
          if(op==='double')h.bet*=2
          h.hand.push(this.deck.pop())
          const n=total(h.hand)
          p.note=n>21?'버스트':op==='double'?'더블':five21(h.hand)?'다섯 장 이상 21':n===21?'21점':'히트'
          if(n<21&&op==='hit'){this.due=t+15000;this.rev++;return}
        }else return '지금은 할 수 없는 선택이에요.'
        this.finishHand(p,t)
      }
    }else return '차례가 바뀌었어요.'
    this.rev++
  }
  finishHand(p,t){
    if(p.side===1){
      p.side=2
      if(total(p.other.hand)<21){p.note='두 번째 패';this.due=t+15000;return}
    }
    this.advance(t)
  }
  begin(t){
    this.round++
    this.phase='bet'
    this.due=t+15000
    this.turn=-1
    this.step=0
    this.dealer=[]
    this.deck=shuffle(Array.from({length:208},(_,i)=>i%52))
    for(const p of this.people)Object.assign(p,{other:null,side:0,firstChange:0,hand:p.chips?[this.deck.pop()]:[],bet:0,note:p.chips?'':'관전',change:0})
    this.dealer.push(this.deck.pop())
    for(const p of this.people)if(p.chips)p.hand.push(this.deck.pop())
    this.dealer.push(this.deck.pop())
  }
  deal(t){
    for(const p of this.people){
      if(!p.bet)p.bet=Math.min(p.chips,bets[0])
      if(natural(p.hand))p.note='블랙잭'
    }
    this.phase='deal'
    this.due=t+2200
  }
  advance(t){
    while(++this.turn<this.people.length){
      if(!this.people[this.turn].bet||natural(this.people[this.turn].hand))continue
      this.phase='play'
      this.due=t+15000
      return
    }
    this.turn=-1
    this.phase='dealer'
    this.due=t+1600
  }
  tick(t){
    if(!this.due||t<this.due)return
    const ps=this.people
    if(this.phase==='bet')this.deal(t)
    else if(this.phase==='deal'){
      this.advance(t)
    }else if(this.phase==='play'){
      ps[this.turn].note='자동 멈춤'
      this.finishHand(ps[this.turn],t)
    }else if(this.phase==='dealer'){
      if(total(this.dealer)<17&&ps.some(p=>p.bet&&(p.other?(total(p.hand)<=21||total(p.other.hand)<=21):total(p.hand)<=21&&!natural(p.hand)))){
        this.dealer.push(this.deck.pop())
        this.due=t+1450
      }else{
        for(const p of ps){
          p.firstChange=p.bet?profit(p.hand,this.dealer,p.bet,!!p.other):0
          if(p.other)p.other.change=profit(p.other.hand,this.dealer,p.other.bet,true)
          p.change=p.firstChange+(p.other?.change||0)
          p.chips+=p.change
        }
        this.due=0
        this.phase='result'
      }
    }else return
    this.rev++
  }
}
