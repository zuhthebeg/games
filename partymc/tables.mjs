import { t as label } from './lang.mjs?v=i18n1'
import { Party21 } from '../party21/round.mjs?v=split1'
import { Holdem } from '../pockettable/holdem.mjs'
import { Seven } from './seven.mjs?v=up1'
export const isTable = (k) => k === 'poker' || k === 'blackjack' || k === 'seven'
export const pokerHands = 5
const botKey = 'practice-dealer'
export function beginTable(c, t) {
  const poker = c.kind !== 'blackjack'
  const g = (c.game = c.kind === 'seven' ? new Seven() : poker ? new Holdem() : new Party21())
  const seats = [...c.players]
  if (poker && c.practice)
    seats.push({ key: botKey, name: seats[0].name === label('연습봇') ? label('연습봇2') : label('연습봇') })
  seats.forEach(({ key, name }, Seat) => {
    g.command(poker ? { Op: 'join', Name: name, Seat } : { op: 'join', name }, key, t)
    g.command(poker ? { Op: 'ready', Amount: 1 } : { op: 'ready', ready: true }, key, t)
  })
  g.command(poker ? { Op: 'start', Rev: g.rev } : { op: 'start' }, null, t)
  c.botAt = 0
  c.wins = 0
  c.balance = poker ? 1000 : 300
}
export function restoreTable(g, k) {
  Object.setPrototypeOf(
    g,
    k === 'seven' ? Seven.prototype : k === 'poker' ? Holdem.prototype : Party21.prototype,
  )
}
export function playTable(c, cmd, k, t) {
  const g = c.game
  if (c.kind === 'seven' && cmd.round === g.hand && ['discard', 'open'].includes(cmd.op))
    return g.choose(cmd.op, cmd.amount, k, t)
  if (c.kind !== 'blackjack' && ['fold', 'call', 'raise'].includes(cmd.op) && cmd.round === g.hand)
    return g.command({ Op: cmd.op, Rev: cmd.rev, Amount: cmd.amount }, k, t)
  if (c.kind === 'blackjack' && ['bet', 'hit', 'stand', 'double', 'split'].includes(cmd.op))
    return g.command(cmd, k, t)
  return '이번 판의 선택을 확인해 줘.'
}
export function tickTable(c, t) {
  const g = c.game,
    poker = c.kind !== 'blackjack'
  if (poker && c.practice) g.touch(botKey, t)
  if (c.kind === 'seven' && c.practice && ['open', 'discard'].includes(g.phase)) {
    const bot = g.seats[1]
    if (!bot.picked && !bot.Fold) {
      g.autoPick(bot)
      g.finishChoice(t)
      g.rev++
    }
  }
  g.tick(t)
  if (poker && c.practice && g.phase === 'play' && g.turn === 1) {
    if (!c.botAt) c.botAt = t + 850
    if (t >= c.botAt) {
      // No access to the human's cards or the future board.
      const bot = g.seats[1],
        { Call } = g.limits(bot)
      const [x, y] = bot.cards.map((v) => (v % 13) + 2)
      const strong =
        (c.kind === 'seven' && new Set(bot.cards.map((v) => v % 13)).size < bot.cards.length) ||
        x === y ||
        Math.max(x, y) >= 12 ||
        g.board.some((v) => [x, y].includes((v % 13) + 2))
      g.command({ Op: !strong && Call > g.blind * 4 ? 'fold' : 'call', Rev: g.rev }, botKey, t)
      c.botAt = 0
    }
  } else c.botAt = 0
  if (!['result', 'champion'].includes(g.phase)) return
  const raw = poker ? g.all.slice(0, c.players.length).map((p) => p.Stack) : g.people.map((p) => p.chips)
  if (!c.advanceAt) {
    c.advanceAt = t + 5100
    if (c.practice && raw[0] > c.balance) c.wins++
    c.balance = raw[0]
    c.rev++
  }
  if (t < c.advanceAt) return
  if (poker ? g.phase === 'champion' || g.hand >= pokerHands : g.over) {
    c.settle(t, raw)
  } else {
    c.advanceAt = 0
    g.command(poker ? { Op: 'next', Rev: g.rev } : { op: 'next' }, null, t)
    c.rev++
  }
}
export function tableView(g, k, t, kind) {
  const v = g.view(k, t)
  if (kind === 'blackjack') {
    v.seconds = Math.ceil(v.left / 1000)
    return v
  }
  return { ...v, phase: v.Phase, rev: v.Rev, round: v.Hand, seconds: v.Seconds, turn: v.Turn }
}
