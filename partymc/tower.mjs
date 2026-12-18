// Inputs contain only elapsed animation time. The host recomputes the
// contact from the same trajectory, never the network arrival position.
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
    this.phase = 'count'
    this.rev = 1
    this.due = t + 3000
    this.people = players.map(({ name, key }) => ({
      name,
      key,
      score: 0,
      floor: 0,
      combo: 0,
      seq: 0,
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
    if (this.phase === 'count' && t >= this.due) {
      this.phase = 'play'
      this.due += 45000
      this.rev++
    }
    if (this.phase === 'play' && t >= this.due) {
      this.phase = 'result'
      this.due = 0
      this.rev++
    }
  }
  command(c, k, t) {
    this.tick(t)
    const p = this.people.find((q) => q.key === k)
    if (this.phase !== 'play' || !p || c.op !== 'drop' || c.seq !== p.seq) return '이미 지나간 블록이야.'
    if (!Number.isInteger(c.ms) || c.ms < 0 || c.ms > t - p.at + 80 || t - p.at < 100)
      return '블록을 다시 확인해 줘.'
    const [x, w] = p.layers.at(-1),
      drop = position(p, c.ms)
    const error = Math.abs(drop - x),
      perfect = error <= 5
    p.at = t
    p.seq++
    this.rev++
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
  view(k, t) {
    return {
      phase: this.phase,
      rev: this.rev,
      seconds: Math.max(0, Math.ceil((this.due - t) / 1000)),
      me: this.people.findIndex((p) => p.key === k),
      people: this.people.map(({ key, at, ...p }) => p),
    }
  }
}
