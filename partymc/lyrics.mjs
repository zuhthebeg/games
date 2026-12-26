import { shuffle } from '../lib/party/random.mjs'

// Each line contains a single bracketed answer and three alternatives.
export function parseLyrics(text) {
  if (typeof text !== 'string' || text.length > 3000) return null
  const lines = text.normalize('NFC').split(/\r?\n/).map(l=>l.trim()).filter(Boolean)
  if (!lines.length || lines.length > 10) return null
  const out = []
  for (const line of lines) {
    const [lyric,...wrong] = line.split('|').map(x=>x.trim())
    const parts = /^([^\x5b\x5d]*)\[([^\x5b\x5d]+)\]([^\x5b\x5d]*)$/u.exec(lyric)
    if (!parts || !(parts[1]+parts[3]).trim() || lyric.length > 100 || wrong.length !== 3 ||
        /[\p{Cc}\p{Cf}]/u.test(line)) return null
    const options = [parts[2].trim(), ...wrong]
    if (options.some(x=>!x || x.length>24) ||
        new Set(options.map(x=>x.toLowerCase().replace(/\s/g,''))).size !== 4) return null
    out.push({before:parts[1],after:parts[3],options})
  }
  return out
}

export class Lyrics {
  constructor(players, t, items) {
    this.people = players.map(({key,name})=>({key,name,score:0}))
    this.questions = shuffle(items.slice()).map(({before,after,options})=>{
      const choices = shuffle(options.slice())
      return {before,after,choices,answer:choices.indexOf(options[0])}
    })
    this.rev = 0
    this.round = 0
    this.next(t)
  }
  touch() {}
  stamp() {return this.rev}
  next(t) {
    this.round++
    this.phase = 'guess'
    this.due = t + 15000
    this.votes = this.people.map(()=>null)
    this.rev++
  }
  reveal(t) {
    const correct = this.questions[this.round-1].answer
    this.people.forEach((p,i)=>{if (this.votes[i] === correct) p.score++})
    this.phase = this.round === this.questions.length ? 'result' : 'reveal'
    this.due = this.phase === 'result' ? 0 : t+3500
    this.rev++
  }
  tick(t) {
    if (this.phase === 'result' || t < this.due) return
    if (this.phase === 'guess') this.reveal(t)
    else this.next(t)
  }
  command(c,key,t) {
    this.tick(t)
    const me = this.people.findIndex(p=>p.key===key)
    if (this.phase !== 'guess' || c.op !== 'lyric' || c.round !== this.round ||
        me < 0 || this.votes[me] !== null || !Number.isInteger(c.choice) ||
        c.choice < 0 || c.choice > 3) return '현재 경기에서 사용할 수 없어.'
    this.votes[me] = c.choice
    this.rev++
    if (!this.votes.includes(null)) this.reveal(t)
  }
  view(key,t) {
    const me = this.people.findIndex(p=>p.key===key)
    const {before,after,choices,answer} = this.questions[this.round-1]
    const show = this.phase !== 'guess'
    return {
      rev:this.rev, phase:this.phase, round:this.round, total:this.questions.length,
      seconds:Math.max(0,Math.ceil((this.due-t)/1000)),
      people:this.people.map(({name,score},i)=>({
        name, score, ready:this.votes[i] !== null, ...(show ? {correct:this.votes[i]===answer} : {})
      })),
      before,after,choices:[...choices], mine:this.votes[me]??null,
      ...(show ? {answer} : {})
    }
  }
}
