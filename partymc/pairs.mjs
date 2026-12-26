import { shuffle, draw } from '../lib/party/random.mjs'

export class Pairs {
  constructor(players, t, size=4) {
    this.people = players.map(({key, name}) => ({key, name, score: 0}))
    this.turn = draw(players.length)
    const count = size===5 ? 12 : 8
    this.deck = shuffle(Array.from({length:count*2}, (_,i)=>i%count))
    if (size===5) this.deck.splice(12,0,null)
    this.claimed = this.deck.map(face=>face===null ? -2 : -1)
    this.open = []
    this.phase = 'pick'
    this.rev = 1
    this.due = t + 20000
  }
  touch() {}
  stamp() { return this.rev }
  tick(t) {
    if (this.phase === 'result' || t < this.due) return
    if (this.phase !== 'hit') this.turn = (this.turn + 1) % this.people.length
    this.phase = 'pick'
    this.open = []
    this.due = t + 20000
    this.rev++
  }
  command(c, key, t) {
    this.tick(t)
    const i = c.index
    if (c.op !== 'flip' || this.phase !== 'pick' || this.people[this.turn].key !== key ||
        c.rev !== this.rev || !Number.isInteger(i) || i < 0 || i >= this.deck.length ||
        this.claimed[i] !== -1 || this.open.includes(i)) return '현재 경기에서 사용할 수 없어.'
    this.rev++
    this.open.push(i)
    if (this.open.length !== 2) return
    if (this.deck[this.open[0]] !== this.deck[i]) {
      this.phase = 'miss'
      this.due = t + 1600
      return
    }
    this.people[this.turn].score++
    for (const id of this.open) this.claimed[id] = this.turn
    this.phase = this.claimed.includes(-1) ? 'hit' : 'result'
    this.due = this.phase === 'hit' ? t + 950 : 0
  }
  view(key,t) {
    return {
      me: this.people.findIndex(p=>p.key===key), turn:this.turn, phase:this.phase, rev:this.rev,
      seconds: Math.max(0,Math.ceil((this.due-t)/1000)),
      people:this.people.map(({name,score})=>({name,score})),
      cards:this.deck.map((face,i)=>({
        face: this.claimed[i] >= 0 || this.open.includes(i) ? face : null,
        owner: this.claimed[i], recent:this.open.includes(i)
      }))
    }
  }
}
