import { shuffle, validName } from '../../lib/party/random.mjs'
export class Flags {
  roster = []
  phase = 'lobby'
  rev = 0
  num = 0
  uid = 0
  end = 0
  stamp() {
    return this.rev + ':' + this.phase
  }
  best() {
    return Math.max(0, ...this.roster.map((p) => p.Score))
  }
  leaders() {
    const top = this.roster.filter((p) => p.Score === this.best())
    return top.filter((p) => p.Bonus === Math.max(...top.map((p) => p.Bonus))).map((p) => p.ID)
  }
  start(t) {
    if (!this.num) this.deck = shuffle(Array.from({ length: 150 }, (_, i) => i))
    this.num++
    this.phase = 'count'
    this.end = t + 3000
    this.seen = this.deck.splice(0, 10)
    this.board = shuffle(this.deck.splice(0, 20).concat(shuffle([...this.seen]).slice(0, 5)))
    this.answer = this.seen.filter((v) => this.board.includes(v))
    for (const p of this.roster)
      Object.assign(p, { picks: [], seq: 0, Done: false, Active: this.num <= 3 || p.Score === this.best() })
  }
  hits(p) {
    return p.picks.filter((i) => this.answer.includes(this.board[i])).length
  }
  finish() {
    this.phase = 'review'
    this.end = 0
    this.rev++
    for (const p of this.roster)
      if (p.Active) {
        p.Done = true
        p[this.num === 4 ? 'Bonus' : 'Score'] += this.hits(p)
      }
  }
  tick(t) {
    while (this.end && t >= this.end) {
      if (this.phase === 'count') {
        this.phase = 'watch'
        this.end += this.num === 4 ? 10000 : 30000
      } else if (this.phase === 'watch') {
        this.phase = 'pick'
        this.end += this.num === 4 ? 30000 : 60000
      } else this.finish()
    }
  }
  command(c, key, t) {
    let p = this.roster.find((p) => p.key === key)
    const lobby = this.phase === 'lobby'
    if (key === null) {
      if (c.Revision !== this.rev) return
      if (c.Action === 'remove' && lobby) this.roster = this.roster.filter((q) => q.ID !== c.ID)
      if (c.Action === 'start' && lobby) {
        if (this.roster.length < 2 || this.roster.some((q) => !q.Ready || t - q.last > 7500))
          return '두 명 이상 모두 준비해 주세요.'
        this.start(t)
      }
      if (c.Action === 'next' && this.phase === 'review') {
        if (this.num < 3 || (this.num === 3 && this.leaders().length > 1)) this.start(t)
        else this.phase = 'result'
      }
      if (c.Action === 'reset') {
        this.phase = 'lobby'
        this.num = 0
        this.end = 0
        for (const q of this.roster)
          Object.assign(q, {
            Score: 0,
            Bonus: 0,
            Ready: false,
            Done: false,
            Active: true,
            picks: [],
            seq: 0,
          })
      }
      this.rev++
      return
    }
    if (!p && c.Action === 'join') {
      if (!lobby) return '이미 출발했어요. 다음 판에 탑승해 주세요.'
      if (this.roster.length >= 8) return '만석이에요.'
      if (!validName(c.Name)) return '별명은 1~8글자예요.'
      if (this.roster.some((q) => q.Name.toLowerCase() === c.Name.trim().toLowerCase()))
        return '이미 있는 별명이에요.'
      this.roster.push({
        key,
        Name: c.Name.trim(),
        ID: ++this.uid,
        Ready: false,
        Active: true,
        Done: false,
        Score: 0,
        Bonus: 0,
        picks: [],
        seq: 0,
        last: t,
      })
      return
    }
    if (!p) return
    if (lobby && c.Action === 'ready') p.Ready = true
    if (lobby && c.Action === 'leave') this.roster = this.roster.filter((q) => q !== p)
    if (
      ['save', 'submit'].includes(c.Action) &&
      this.phase === 'pick' &&
      c.Round === this.num &&
      !p.Done &&
      p.Active &&
      Number.isSafeInteger(c.Seq) &&
      c.Seq > p.seq
    ) {
      const a = c.Picks
      if (
        !Array.isArray(a) ||
        a.length > 5 ||
        new Set(a).size !== a.length ||
        a.some((i) => !Number.isInteger(i) || i < 0 || i > 24) ||
        (c.Action === 'submit' && a.length !== 5)
      )
        return '선택을 다시 확인하세요.'
      p.picks = a
      p.seq = c.Seq
      p.Done = c.Action === 'submit'
      if (this.roster.every((q) => !q.Active || q.Done)) this.finish()
    }
  }
  touch(key, t) {
    const p = this.roster.find((q) => q.key === key)
    if (p) p.last = t
  }
  view(key, t) {
    const me = this.roster.find((p) => p.key === key),
      phase = this.phase
    if (key && !me) return { Phase: 'join' }
    const s = {
      Phase: phase,
      Revision: this.rev,
      Round: this.num,
      Left: Math.max(0, this.end - t),
      Seq: 0,
      People: this.roster.map(({ ID, Name, Score, Bonus, Done, Ready, Active, last, ...q }) => ({
        ID,
        Name,
        Score,
        Bonus,
        Done,
        Ready,
        Active,
        Online: t - last < 7500,
        Hits: phase === 'review' ? this.hits(q) : 0,
      })),
    }
    if (!key && ['watch', 'count'].includes(phase)) s.Seen = this.seen
    if (me) Object.assign(s, { Me: me.ID, Picks: me.picks, Seq: me.seq })
    if (['pick', 'review'].includes(phase)) s.Board = this.board
    if (phase === 'review') {
      s.Answer = this.answer
      s.Counts = this.answer.map(
        (v) => this.roster.filter((p) => p.picks.includes(this.board.indexOf(v))).length,
      )
    }
    if (phase === 'result') s.Winners = this.leaders()
    return s
  }
}
