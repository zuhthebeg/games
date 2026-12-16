import { draw, shuffle, validName } from '../lib/party/random.mjs'
const names = [
  '하이 카드',
  '원페어',
  '투페어',
  '트리플',
  '스트레이트',
  '플러시',
  '풀하우스',
  '포카드',
  '스트레이트 플러시',
]
export function five(a) {
  const count = new Uint8Array(15),
    key = [0, 0, 0, 0, 0]
  let flush = true,
    n = 0,
    k = 0
  for (const v of a) {
    count[(v % 13) + 2]++
    if (((v / 13) | 0) !== ((a[0] / 13) | 0)) flush = false
  }
  for (let m = 4; m >= 1; m--) for (let i = 14; i >= 2; i--) if (count[i] === m) key[n++] = i
  switch (count[key[0]]) {
    case 4:
      k = 7
      break
    case 3:
      k = count[key[1]] === 2 ? 6 : 3
      break
    case 2:
      k = count[key[1]] === 2 ? 2 : 1
      break
    default:
      if (flush) k = 5
      if (key[0] - key[4] === 4 || (key[0] === 14 && key[1] === 5)) {
        if (key[0] === 14 && key[1] === 5) key.push(key.shift())
        k = flush ? 8 : 4
      }
  }
  for (const v of key) k = k * 15 + v
  return k
}
function best(p, board) {
  const a = p.cards.concat(board)
  for (let i = 0; i < 7; i++)
    for (let j = i + 1; j < 7; j++) {
      const list = a.filter((_, x) => x !== i && x !== j),
        score = five(list)
      if (score > p.score) {
        p.Best = list
        p.score = score
      }
    }
  p.Rank = names[Math.floor(p.score / 759375)]
  if (p.score >= 8 * 759375 + 14 * 50625) p.Rank = '로열 플러시'
}
function pay(p, n) {
  n = Math.min(n, p.Stack)
  p.Stack -= n
  p.Total += n
  p.Bet += n
}
const playing = (p) => !p.Fold
function fresh(p) {
  return {
    ...p,
    Total: 0,
    Bet: 0,
    Won: 0,
    Fold: !p.Stack,
    Action: '',
    Rank: '',
    score: 0,
    acted: -1,
    cards: [],
    Best: null,
  }
}
export class Holdem {
  seats = Array(8).fill(null)
  phase = 'lobby'
  board = []
  hand = 0
  rev = 0
  blind = 0
  turn = -1
  button = -1
  end = 0
  get all() {
    return this.seats.filter(Boolean)
  }
  get live() {
    return this.all.filter(playing)
  }
  next(i, test = playing) {
    for (let k = 0; k < 8; k++) {
      i = (i + 1) % 8
      if (this.seats[i] && test(this.seats[i])) return i
    }
    return -1
  }
  start(t) {
    this.hand++
    this.blind = 20 << Math.min(9, ((this.hand - 1) / 4) | 0)
    this.price = this.step = this.blind
    this.board = []
    this.deck = shuffle(Array.from({ length: 52 }, (_, i) => i))
    this.seats = this.seats.map((p) => p && fresh(p))
    this.button = this.hand === 1 ? this.live[draw(this.live.length)].Seat : this.next(this.button)
    let sb = this.next(this.button)
    if (this.live.length === 2) {
      if (this.hand > 1) this.button = this.next(this.next(this.bb))
      sb = this.button
    }
    this.bb = this.next(sb)
    this.order = []
    for (let k = 0; k < 2; k++) {
      let i = this.button
      for (let n = 0; n < this.live.length; n++) {
        i = this.next(i)
        this.seats[i].cards.push(this.deck.shift())
        this.order.push(i)
      }
    }
    pay(this.seats[sb], this.blind / 2)
    this.seats[sb].Action = 'SB'
    pay(this.seats[this.bb], this.blind)
    this.seats[this.bb].Action = 'BB'
    this.phase = 'deal'
    this.turn = -1
    this.end = t + (this.order.length + 1) * 300
  }
  others(p) {
    return this.live.some((q) => p !== q && q.Stack)
  }
  limits(p) {
    const Call = Math.min(this.price - p.Bet, p.Stack),
      Max = p.Bet + p.Stack
    if (!this.others(p) || Max <= this.price || (p.acted >= 0 && this.price - p.acted < this.step))
      return { Call, Min: 0, Max: 0 }
    return { Call, Min: Math.min(this.price + this.step, Max), Max }
  }
  advance(after, t) {
    if (this.live.length === 1) return this.settle()
    this.turn = this.next(
      after,
      (p) => !p.Fold && p.Stack && (p.Bet < this.price || (p.acted < 0 && this.others(p))),
    )
    if (this.turn >= 0) {
      this.phase = 'play'
      this.end = t + 20000
      return
    }
    if (this.board.length === 5) return this.settle()
    this.phase = 'reveal'
    this.end = t + 1500
  }
  act(op, n, t) {
    const p = this.seats[this.turn],
      { Call, Min, Max } = this.limits(p)
    if (op === 'fold') {
      p.Fold = true
      p.Action = '폴드'
    } else if (op === 'call') {
      pay(p, Call)
      p.Action = Call ? '콜 ' + Call : '체크'
    } else if (op === 'raise' && Max && Number.isInteger(n) && n >= Min && n <= Max) {
      pay(p, n - p.Bet)
      p.Action = (this.price ? '레이즈 ' : '베팅 ') + n
      this.step = Math.max(this.step, n - this.price)
      this.price = n
    } else return false
    if (!p.Stack) p.Action = '올인 ' + p.Bet
    p.acted = this.price
    this.advance(this.turn, t)
    return true
  }
  settle() {
    if (this.live.length > 1) for (const p of this.live) best(p, this.board)
    const levels = [...new Set(this.all.map((p) => p.Total).filter(Boolean))].sort((a, b) => a - b)
    let prev = 0
    for (const level of levels) {
      const folks = this.all.filter((p) => p.Total >= level),
        amount = (level - prev) * folks.length
      if (folks.length === 1) {
        const p = folks[0]
        p.Stack += amount
        p.Total -= amount
        p.Bet -= Math.min(p.Bet, amount)
      } else {
        const highest = Math.max(...folks.filter(playing).map((p) => p.score))
        const order = (p) => (p.Seat - this.button + 7) % 8
        const winners = folks
          .filter((p) => !p.Fold && p.score === highest)
          .sort((a, b) => order(a) - order(b))
        winners.forEach((p, i) => {
          const v = Math.floor(amount / winners.length) + (i < amount % winners.length ? 1 : 0)
          p.Stack += v
          p.Won += v
        })
      }
      prev = level
    }
    this.phase = this.all.filter((p) => p.Stack).length === 1 ? 'champion' : 'result'
    this.turn = -1
    this.end = 0
  }
  tick(t) {
    if (t < this.end) return
    if (this.phase === 'deal') this.advance(this.bb, t)
    else if (this.phase === 'play') this.act(this.seats[this.turn].Bet < this.price ? 'fold' : 'call', 0, t)
    else if (this.phase === 'reveal') {
      this.deck.shift()
      this.board.push(...this.deck.splice(0, this.board.length ? 1 : 3))
      this.price = 0
      this.step = this.blind
      for (const p of this.all) {
        p.Bet = 0
        p.acted = -1
        if (!p.Fold && p.Stack) p.Action = ''
      }
      this.advance(this.button, t)
    } else return
    this.rev++
  }
  touch(key, t) {
    const p = this.all.find((p) => p.key === key)
    if (p) p.last = t
  }
  command(c, key, t) {
    const p = this.all.find((p) => p.key === key),
      tv = key === null,
      lobby = this.phase === 'lobby'
    const { Op, Seat, Amount } = c
    if (c.Rev !== this.rev && !['join', 'ready'].includes(Op))
      return '화면이 바뀌었어요. 다시 확인해 주세요.'
    if (!tv && !p && lobby && Op === 'join') {
      if (!validName(c.Name)) return '이름은 1~8글자예요.'
      if (this.all.some((q) => q.Name === c.Name.trim())) return '다른 이름을 써 주세요.'
      if (!Number.isInteger(Seat) || this.seats[Seat] !== null) return '빈자리를 골라 주세요.'
      this.seats[Seat] = fresh({ Name: c.Name.trim(), Seat, Stack: 1000, key, last: t, Ready: false })
    } else if (tv && lobby && Op === 'remove' && this.seats[Seat]) this.seats[Seat] = null
    else if (tv && lobby && Op === 'start') {
      if (this.all.length < 2 || this.all.some((q) => !q.Ready || t - q.last > 7500))
        return '두 명 이상 모두 준비해 주세요.'
      this.start(t)
    } else if (tv && Op === 'next' && this.phase === 'result') this.start(t)
    else if (tv && Op === 'reset' && ['result', 'champion'].includes(this.phase)) {
      this.hand = 0
      this.phase = 'lobby'
      this.board = []
      this.button = -1
      this.blind = 0
      this.seats = this.seats.map((q) => q && fresh({ ...q, Stack: 1000, Ready: false }))
    } else if (p && lobby && Op === 'ready') p.Ready = Amount === 1
    else if (p && this.phase === 'play' && p.Seat === this.turn) {
      if (!this.act(Op, Amount, t)) return '금액과 차례를 확인해 주세요.'
    } else return '지금은 할 수 없어요.'
    this.rev++
  }
  stamp(t) {
    return (
      this.rev +
      ':' +
      (this.phase === 'deal' ? Math.ceil((this.end - t) / 300) : Math.ceil((this.end - t) / 1000))
    )
  }
  view(key, t) {
    const me = this.all.find((q) => q.key === key),
      done = ['champion', 'result'].includes(this.phase)
    const visible =
      this.phase === 'deal'
        ? this.order.slice(0, Math.max(0, this.order.length - Math.floor((this.end - t) / 300)))
        : null
    const Seats = this.seats.map((p) => {
      if (!p) return null
      const { Name, Seat, Stack, Bet, Total, Won, Fold, Action, Rank, Best, Ready } = p
      const Dealt = visible ? visible.filter((i) => i === Seat).length : p.cards.length
      return {
        Name,
        Seat,
        Stack,
        Bet,
        Total,
        Won,
        Fold,
        Action,
        Rank,
        Ready,
        Online: t - p.last < 7500,
        Dealt,
        ...(done && Rank ? { Show: p.cards, Best } : {}),
      }
    })
    return {
      Phase: this.phase,
      Seats,
      Board: this.board,
      Me: me?.Seat ?? -1,
      Hand: this.hand,
      Button: this.button,
      Turn: this.turn,
      Seconds: Math.max(0, Math.ceil((this.end - t) / 1000)),
      Blind: this.blind,
      Pot: this.all.reduce((a, p) => a + p.Total, 0),
      Rev: this.rev,
      ...(me ? { Mine: me.cards.slice(0, Seats[me.Seat].Dealt) } : {}),
      ...(me && me.Seat === this.turn ? this.limits(me) : {}),
    }
  }
}
