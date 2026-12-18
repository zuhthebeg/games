import { Holdem } from '../pockettable/holdem.mjs'
import { shuffle, draw } from '../lib/party/random.mjs'

// Compare only exposed pairs/trips/quads, then their ranks, then kickers.
export function exposed(cards) {
  const counts = Array(15).fill(0)
  for (const c of cards) counts[(c % 13) + 2]++
  const ranks = counts
    .map((_, i) => i)
    .filter((i) => counts[i])
    .sort((a, b) => counts[b] - counts[a] || b - a)
  let key = counts[ranks[0]] * 5 + (counts[ranks[1]] || 0)
  for (let i = 0; i < 4; i++) key = key * 15 + (ranks[i] || 0)
  return key
}
export class Seven extends Holdem {
  start(t) {
    this.hand++
    this.button =
      this.hand === 1 ? this.all[draw(this.all.length)].Seat : this.next(this.button, (p) => p.Stack > 0)
    this.turn = -1
    this.blind = this.hand === 5 ? 40 : 20
    this.street = 3
    this.board = []
    this.deck = shuffle(Array.from({ length: 52 }, (_, i) => i))
    for (const p of this.all) {
      const ante = Math.min(this.blind, p.Stack)
      Object.assign(p, {
        Stack: p.Stack - ante,
        Total: ante,
        Bet: 0,
        Won: 0,
        Fold: !ante,
        Action: '',
        Rank: '',
        score: 0,
        acted: -1,
        cards: [],
        Best: null,
        picked: false,
      })
    }
    const count = this.live.length <= 6 ? 4 : 3
    for (const p of this.live) p.cards = this.deck.splice(0, count)
    this.phase = count === 4 ? 'discard' : 'open'
    this.end = t + 15000
  }
  pick(p, i) {
    const [card] = p.cards.splice(i, 1)
    if (this.phase === 'open') p.cards.push(card)
    p.picked = true
  }
  finishChoice(t) {
    if (this.live.some((p) => !p.picked)) return
    for (const p of this.live) p.picked = false
    if (this.phase === 'discard') {
      this.phase = 'open'
      this.end = t + 15000
    } else this.nextStreet(t)
  }
  choose(op, i, key, t) {
    const p = this.live.find((p) => p.key === key)
    if (
      !p ||
      p.picked ||
      op !== this.phase ||
      !['discard', 'open'].includes(op) ||
      !Number.isInteger(i) ||
      i < 0 ||
      i >= p.cards.length ||
      t >= this.end
    )
      return '이번 선택은 끝났어.'
    this.pick(p, i)
    this.finishChoice(t)
    this.rev++
  }
  autoPick(p) {
    const ranks = p.cards.map((v) => v % 13)
    const values = ranks.map((x) => ranks.filter((y) => y === x).length * 13 + x)
    this.pick(
      p,
      this.phase === 'discard' ? values.indexOf(Math.min(...values)) : ranks.indexOf(Math.max(...ranks)),
    )
  }
  nextStreet(t) {
    this.street++
    const shared = this.street === 7 && this.deck.length < this.live.length
    if (shared) this.board.push(this.deck.shift())
    this.price = 0
    this.step = this.blind
    let first = this.button,
      max = -1
    for (const p of this.live) {
      if (!shared) p.cards.push(this.deck.shift())
      p.Bet = 0
      p.acted = -1
      if (!p.Stack) continue
      p.Action = ''
      const strength = exposed(p.cards.slice(2, 6).concat(this.board))
      if (strength > max) {
        max = strength
        first = p.Seat
      }
    }
    this.advance((first + 7) % 8, t)
  }
  advance(after, t) {
    super.advance(after, t)
    if (this.phase === 'reveal' && this.street === 7) this.settle()
  }
  tick(t) {
    if (t < this.end) return
    if (this.phase === 'discard' || this.phase === 'open') {
      for (const p of this.live) if (!p.picked) this.autoPick(p)
      this.finishChoice(t)
    } else if (this.phase === 'reveal') this.nextStreet(t)
    else return super.tick(t)
    this.rev++
  }
  view(key, t) {
    const v = super.view(key, t)
    v.Stud = true
    v.Street = this.street
    for (const s of v.Seats.filter(Boolean)) {
      const p = this.seats[s.Seat]
      s.Picked = p.picked
      s.Up = p.cards.map((x, i) => (this.street >= 4 && i >= 2 && i < 6 ? x : null))
    }
    return v
  }
}
