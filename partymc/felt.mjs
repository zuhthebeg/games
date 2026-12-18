import { total, bets, rounds } from '../party21/round.mjs'
import { pokerHands } from './tables.mjs?v=cards1'
function hand(a, poker, mini = false) {
  const ranks = poker ? '23456789TJQKA' : 'A23456789TJQK',
    suits = poker ? '♣♦♥♠' : '♠♥♦♣'
  return (
    '<div class="fan' +
    (mini ? ' miniFan' : '') +
    '">' +
    a
      .map((n) =>
        n == null
          ? '<i class="down" aria-label="뒷면">✦</i>'
          : '<i class="' +
            (n >= 13 && n < 39 ? 'ruby' : '') +
            '">' +
            ranks[n % 13].replace('T', '10') +
            '<span>' +
            suits[Math.floor(n / 13)] +
            '︎</span></i>',
      )
      .join('') +
    '</div>'
  )
}
function act(op, text, n = '', style = '') {
  return '<button class="' + style + '" data-act="' + op + '" data-amount="' + n + '">' + text + '</button>'
}
export function chips(g, poker) {
  return poker
    ? g.Seats.filter(Boolean).map((p) => [p.Name, p.Stack])
    : g.people.map((p) => [p.name, p.chips])
}
export function cue(g, poker) {
  if (g.phase === 'play') return (poker ? g.Seats[g.turn].Name : g.people[g.turn].name) + ' 차례야.'
  if (g.phase === 'deal') return '카드를 나눠 줄게.'
  if (g.phase === 'bet') return '이번 판에 쓸 칩을 골라 줘.'
  if (g.phase === 'dealer') return '딜러의 패를 공개할게.'
  if (g.phase === 'reveal') return '공용 카드를 펼칠게.'
  const names = poker
    ? g.Seats.filter((p) => p?.Won).map((p) => p.Name)
    : g.people.filter((p) => p.change > 0).map((p) => p.name)
  return names.length ? names.join(', ') + ' 승리!' : '이번 판은 이긴 사람이 없어.'
}
export function felt(g, poker, esc) {
  const end = ['champion', 'result'].includes(g.phase),
    people = poker ? g.Seats.filter(Boolean) : g.people
  const i = poker ? g.Me : g.me,
    p = people[i],
    turn = g.phase === 'play' && i === g.turn
  let my = '',
    ops = ''
  if (poker) {
    if (p)
      my =
        '<strong>' +
        (p.Fold ? '폴드' : p.Stack ? '내 패' : '올인') +
        ' · ' +
        p.Stack +
        '칩</strong>' +
        hand(g.Mine, true)
    if (turn) {
      ops = act('fold', '폴드') + act('call', g.Call ? '콜 ' + g.Call : '체크', '', 'go')
      if (g.Max) {
        if (g.Min < g.Max) ops += act('raise', (g.Call ? '레이즈 ' : '베팅 ') + g.Min, g.Min)
        const half = Math.max(g.Min, Math.min(g.Max, p.Bet + g.Call + Math.ceil((g.Pot + g.Call) / 2)))
        if (half > g.Min && half < g.Max) ops += act('raise', '하프 ' + half, half)
        ops += act('raise', '올인 ' + g.Max, g.Max, 'risk')
      }
    }
  } else if (p) {
    my =
      '<strong>내 칩 ' +
      p.chips +
      (p.bet ? ' · 베팅 ' + p.bet : '') +
      (p.hand.length ? ' · ' + total(p.hand) + '점' : '') +
      '</strong>' +
      hand(p.hand, false)
    if (g.phase === 'bet' && !p.locked) ops = bets.map((b) => act('bet', b + '칩', b)).join('')
    if (turn)
      ops =
        act('hit', '한 장 더', '', 'go') +
        act('stand', '멈추기') +
        (p.hand.length === 2 ? act('double', '더블') : '')
  }
  const center = poker
    ? '<b>팟 ' + g.Pot + '　·　블라인드 ' + g.Blind / 2 + ' / ' + g.Blind + '</b>' + hand(g.Board, true)
    : '<b>딜러' +
      (g.dealer.length ? ' · ' + total(g.dealer.filter((n) => n !== null)) + '점' : '') +
      '</b>' +
      hand(g.dealer, false)
  const rows = people
    .map((q, n) => {
      const title = poker ? q.Name : q.name
      const stat = poker
        ? q.Fold
          ? '폴드'
          : end
            ? (q.Rank || '') + (q.Won ? ' +' + q.Won : '')
            : q.Action || '대기'
        : g.phase === 'bet'
          ? q.locked
            ? '선택 완료'
            : '선택 중'
          : end
            ? (q.change > 0 ? '+' : '') + q.change + '칩'
            : (q.note || '') + (q.hand.length ? ' ' + total(q.hand) + '점' : '')
      const cards = poker ? q.Show || Array(q.Dealt).fill(null) : q.hand
      return (
        '<div class="chair ' +
        (g.turn === n ? 'current' : '') +
        '"><div><b>' +
        (g.turn === n ? '▶ ' : '') +
        esc(title) +
        (poker && n === g.Button ? ' Ⓓ' : '') +
        '</b><em>' +
        (poker ? q.Stack : q.chips) +
        '</em></div>' +
        hand(cards, poker, true) +
        '<small>' +
        stat +
        '</small></div>'
      )
    })
    .join('')
  return (
    '<section class="felt"><div class="tableHead"><b>' +
    (poker ? '홀덤 포커' : '블랙잭') +
    '　' +
    g.round +
    ' / ' +
    (poker ? pokerHands : rounds) +
    '</b><strong>' +
    (end ? '정산' : turn ? '내 차례 · ' + g.seconds + '초' : g.seconds + '초') +
    '</strong></div><div class="centerCards">' +
    center +
    '</div>' +
    my +
    (ops ? '<div class="actions">' + ops + '</div>' : '') +
    '<div class="chairs">' +
    rows +
    '</div></section>'
  )
}
