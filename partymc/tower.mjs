export const turnMs = 20000
export const countdown = 3000
const base = () => [60, 180]
export function position(p, ms) {
  const [x, w] = p.layers.at(-1),
    range = w + 12
  const travel = (ms * Math.min(420, 195 + 10 * p.floor)) / 1000
  const offset = range - Math.abs((travel % (4 * range)) - 2 * range)
  return Math.round((x + (p.floor % 2 ? -offset : offset)) * 10) / 10
}
export class Tower {
  constructor(players, t) {
    this.turn = 0
    this.phase = 'count'
    this.rev = 1
    this.due = t + countdown
    this.people = players.map(({ name, key }) => ({
      name,
      key,
      score: 0,
      floor: 0,
      combo: 0,
      seq: 0,
      elapsed: 0,
      at: this.due,
      layers: [base()],
      last: '',
    }))
  }
  touch() {}
  stamp() {
    return this.rev
  }
  tick(t) {
    // Safely restart only an in-flight tower when resuming an older simultaneous room.
    if (this.turn == null || this.people[0].elapsed == null) {
      this.turn = 0
      if (this.phase !== 'result') Object.assign(this, new Tower(this.people, t))
    }
    if (this.phase === 'count' && t >= this.due) {
      this.phase = 'play'
      this.people[this.turn].at = t
      this.due = t + turnMs
      this.rev++
    }
    if (this.phase === 'play' && t >= this.due + 650) {
      if (this.turn + 1 === this.people.length) {
        this.phase = 'result'
        this.due = 0
      } else {
        this.turn++
        this.phase = 'count'
        this.due = t + countdown
      }
      this.rev++
    }
  }
  command(c, k, t) {
    this.tick(t)
    const p = this.people[this.turn]
    if (c.turn !== this.turn || p.key !== k) return '지금은 다른 사람 차례야.'
    if (this.phase !== 'play' || c.op !== 'drop' || c.seq !== p.seq) return '이미 지나간 블록이야.'
    if (
      !Number.isInteger(c.ms) ||
      c.ms < 100 ||
      c.ms > turnMs ||
      p.elapsed + c.ms > turnMs ||
      p.elapsed + c.ms > t - (this.due - turnMs) + 150
    )
      return '블록 시간을 다시 확인해 줘.'
    place(p, c.ms, t)
    this.rev++
  }
  view(k, t) {
    return {
      phase: this.phase,
      turn: this.turn,
      now: t,
      remaining: Math.max(0, this.due - t),
      rev: this.rev,
      seconds: Math.max(0, Math.ceil((this.due - t) / 1000)),
      me: this.people.findIndex((p) => p.key === k),
      people: this.people.map(({ name, score, seq, floor, combo, last, at, layers, elapsed }, i) =>
        i === this.turn
          ? {
              name,
              score,
              seq,
              floor,
              combo,
              last,
              ...(k === null || k === this.people[i].key ? { at, layers, elapsed } : {}),
            }
          : { name, score },
      ),
    }
  }
}

export function place(p, ms, t) {
  const [x, w] = p.layers.at(-1),
    drop = position(p, ms)
  const error = Math.abs(drop - x),
    perfect = error <= 5
  p.at = t
  p.seq++
  p.elapsed += ms

  p.combo = perfect ? p.combo + 1 : 0
  if (!perfect && error >= w) {
    p.last = 'miss'
    p.floor = 0
    p.layers = [base()]
    return
  }
  const extra = p.combo >= 3 ? Math.min(6, 180 - w) : 0
  p.last = perfect ? 'perfect' : 'cut'
  p.layers.push(
    perfect
      ? [Math.max(0, Math.min(300 - w - extra, x - extra / 2)), w + extra]
      : [Math.max(x, drop), Math.max(1, Math.round((w - error) * 10) / 10)],
  )
  if (p.layers.length > 13) p.layers.shift()
  p.score = Math.max(p.score, ++p.floor)
}
