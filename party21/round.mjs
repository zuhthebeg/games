import {shuffle,validName} from '../lib/party/random.mjs'
export const rounds=5
export const bets=[10,20,30]
export function total(cards){
  let n=0,ace=false
  for(const c of cards){
    n+=Math.min(c%13+1,10)
    if(c%13===0)ace=true
  }
  return ace&&n<=11?n+10:n
}
export const natural=h=>h.length===2&&total(h)===21
export function profit(hand,house,stake){
  const a=total(hand),b=total(house)
  if(a>21)return -stake
  if(natural(house))return natural(hand)?0:-stake
  if(natural(hand))return stake*1.5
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
  view(key,t){
    const me=this.people.findIndex(p=>p.key===key)
    const people=this.people.map(({name,seen,ready,chips,hand,bet,change,note},i)=>({
      name,online:t-seen<8500,ready,chips,hand:[...hand],change,note,
      bet:this.phase==='bet'&&i!==me?null:bet,locked:!!bet
    }))
    return {people,me,phase:this.phase,rev:this.rev,round:this.round,turn:this.turn,
      dealer:this.dealer.map((c,i)=>i===1&&['deal','play'].includes(this.phase)?null:c),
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
    }else if(host&&op==='next'&&this.phase==='result'&&this.round<rounds)this.begin(t)
    else if(!p||c.round!==this.round)return '이미 지난 판이에요.'
    else if(this.phase==='bet'&&op==='bet'&&bets.includes(c.amount)&&!p.bet){
      p.bet=c.amount
      if(ps.every(q=>q.bet))this.deal(t)
    }else if(this.phase==='play'&&ps[this.turn]===p&&c.rev===this.rev){
      if(op==='stand')p.note='스탠드'
      else if(op==='hit'||(op==='double'&&p.hand.length===2)){
        if(op==='double')p.bet*=2
        p.hand.push(this.deck.pop())
        const n=total(p.hand)
        p.note=n>21?'버스트':op==='double'?'더블':n===21?'21점':'히트'
        if(n<21&&op==='hit'){this.due=t+15000;this.rev++;return}
      }else return '지금은 할 수 없는 선택이에요.'
      this.advance(t)
    }else return '차례가 바뀌었어요.'
    this.rev++
  }
  begin(t){
    this.round++
    this.phase='bet'
    this.due=t+15000
    this.step=0
    this.dealer=[]
    this.deck=shuffle(Array.from({length:208},(_,i)=>i%52))
    for(const p of this.people)Object.assign(p,{hand:[],bet:0,note:'',change:0})
  }
  deal(t){
    for(const p of this.people)if(!p.bet)p.bet=bets[0]
    this.phase='deal'
    this.due=t+350
  }
  advance(t){
    while(++this.turn<this.people.length){
      if(natural(this.people[this.turn].hand))continue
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
      const count=ps.length+1
      if(this.step<2*count){
        const i=this.step++%count
        const h=ps[i]?.hand||this.dealer
        h.push(this.deck.pop())
        if(ps[i]&&natural(h))ps[i].note='블랙잭'
        this.due=t+(this.step===2*count?900:320)
      }else{
        if(natural(this.dealer))this.turn=ps.length-1
        this.advance(t)
      }
    }else if(this.phase==='play'){
      ps[this.turn].note='자동 멈춤'
      this.advance(t)
    }else if(this.phase==='dealer'){
      if(total(this.dealer)<17&&ps.some(p=>total(p.hand)<=21&&!natural(p.hand))){
        this.dealer.push(this.deck.pop())
        this.due=t+1450
      }else{
        for(const p of ps){
          p.change=profit(p.hand,this.dealer,p.bet)
          p.chips+=p.change
        }
        this.due=0
        this.phase='result'
      }
    }else return
    this.rev++
  }
}
