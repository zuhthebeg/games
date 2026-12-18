import { pair } from '../party21/pair.mjs?v=split1'
import { five } from '../pockettable/holdem.mjs'
// Private hint is derived in the participant's browser, not broadcast by the host.
export function studRank(cards) {
  if (cards.length < 5) return ''
  const best = (a) =>
    a.length === 5 ? five(a) : Math.max(...a.map((_, i) => best(a.filter((_, j) => j !== i))))
  const n = best(cards)
  return n >= 8 * 759375 + 14 * 50625
    ? '로열 플러시'
    : [
        '하이 카드',
        '원페어',
        '투페어',
        '트리플',
        '스트레이트',
        '플러시',
        '풀하우스',
        '포카드',
        '스트레이트 플러시',
      ][Math.floor(n / 759375)]
}
import { total, options, rounds, five21, canSplit, canDouble, wager } from '../party21/round.mjs?v=split1'
import { pokerHands } from './tables.mjs?v=split1'
function hand(a, poker, mini = false, best = []) {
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
            (best.includes(n) ? ' best' : '') +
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
  if (g.Stud) {
    if (g.phase === 'discard') return '폰에서 버릴 카드 한 장을 골라 줘.'
    if (g.phase === 'open') return '상대에게 보여줄 카드 한 장을 골라 줘.'
    if (g.phase === 'reveal') return g.Street === 6 ? '마지막 카드야.' : '다음 카드를 펼칠게.'
    if (g.phase === 'play')
      return (
        (g.Street === 7 ? (g.Board.length ? '마지막은 공용 카드! ' : '마지막 베팅! ') : '') +
        g.Seats[g.turn].Name +
        ' 차례야.'
      )
    const win = g.Seats.filter((p) => p?.Won)
    return win.map((q) => q.Name + (q.Rank ? ' ' + q.Rank : '')).join(', ') + ' 승리!'
  }
  if (g.phase === 'play') return (poker ? g.Seats[g.turn].Name : g.people[g.turn].name) + ' 차례야.'
  if (g.phase === 'deal') return '베팅 마감! 폰에서 뒷장을 확인해 줘.'
  if (g.phase === 'bet') return '첫 장을 보고 베팅해 줘.'
  if (g.phase === 'dealer') return '딜러 차례야. 곧 뒷장을 공개할게.'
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
  const picking = g.Stud && ['discard', 'open'].includes(g.phase)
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
    if (g.Stud && p) {
      if (picking && !p.Fold && !p.Picked) {
        const label = g.phase === 'discard' ? '버릴 카드' : '공개할 카드'
        my =
          '<strong>' +
          label +
          ' 한 장 선택</strong><div class="pickStud">' +
          g.Mine.map((card, i) => act(g.phase, hand([card], true), i)).join('') +
          '</div>'
      } else if (!p.Fold) {
        my =
          '<strong>' +
          (p.Picked ? '선택 완료' : end ? p.Rank || '내 패' : studRank(g.Mine.concat(g.Board)) || '내 패') +
          ' · ' +
          p.Stack +
          '칩</strong><div class="studMine">' +
          '<div><small>비공개</small>' +
          hand(
            g.Mine.filter((_, i) => p.Up[i] == null),
            true,
            false,
            p.Best || [],
          ) +
          '</div>' +
          (picking
            ? ''
            : '<div><small>공개</small>' +
              hand(
                p.Up.filter((c) => c != null),
                true,
                false,
                p.Best || [],
              ) +
              '</div>') +
          '</div>'
      }
    }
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
    my = p.other
      ? '<strong>내 칩 ' +
        p.chips +
        ' · 총 베팅 ' +
        wager(p) +
        '</strong>' +
        pair(p, turn, end, (h) => hand(h, false))
      : '<strong>내 칩 ' +
        p.chips +
        (p.bet ? ' · 베팅 ' + p.bet : '') +
        (p.hand.length && !p.hand.includes(null) ? ' · ' + total(p.hand) + '점' : '') +
        '</strong>' +
        hand(p.hand, false)
    if (g.phase === 'bet' && !p.locked)
      ops = options(p.chips)
        .map((b) => act('bet', b.label, b.amount, b.all ? 'risk' : ''))
        .join('')
    if (turn)
      ops =
        act('hit', '한 장 더', '', 'go') +
        act('stand', '멈추기') +
        (canDouble(p) ? act('double', '더블') : '') +
        (canSplit(p) ? act('split', '스플릿 +' + p.bet, '', 'go') : '')
  }
  const center = g.Stud
    ? '<b>팟 ' +
      g.Pot +
      ' · ' +
      (picking
        ? (g.phase === 'discard' ? '버리기' : '첫 공개') +
          ' ' +
          people.filter((q) => q.Picked).length +
          '/' +
          people.filter((q) => !q.Fold).length
        : g.Board.length
          ? '마지막 공용패'
          : g.Street + '장') +
      '</b>' +
      (g.Board.length ? hand(g.Board, true, false, p?.Best || []) : '')
    : poker
      ? '<b>팟 ' + g.Pot + '　·　블라인드 ' + g.Blind / 2 + ' / ' + g.Blind + '</b>' + hand(g.Board, true)
      : '<b>딜러' +
        (g.dealer.length ? ' · ' + total(g.dealer.filter((n) => n !== null)) + '점' : '') +
        '</b>' +
        hand(g.dealer, false)
  const rows = people
    .map((q, n) => {
      const title = poker ? q.Name : q.name
      const stat = poker
        ? picking && !q.Fold
          ? q.Picked
            ? '선택 완료'
            : '선택 중'
          : q.Fold
            ? '폴드'
            : end
              ? (q.Rank || '') + (q.Won ? ' +' + q.Won : '')
              : q.Action || '대기'
        : q.other
          ? end
            ? '합계 ' + (q.change > 0 ? '+' : '') + q.change + '칩'
            : '스플릿'
          : !q.hand.length
            ? '관전'
            : g.phase === 'bet'
              ? q.locked
                ? '선택 완료'
                : '선택 중'
              : end
                ? (five21(q.hand)
                    ? '5장+ 21! '
                    : q.hand.length === 2 && total(q.hand) === 21
                      ? '블랙잭! '
                      : '') +
                  (q.change > 0 ? '+' : '') +
                  q.change +
                  '칩'
                : (q.note || '') + (q.hand.length && !q.hand.includes(null) ? ' ' + total(q.hand) + '점' : '')
      const cards = poker ? q.Show || q.Up || Array(q.Dealt).fill(null) : q.hand
      return (
        '<div class="chair ' +
        (g.turn === n ? 'current' : '') +
        '"><div><b>' +
        (g.turn === n ? '▶ ' : '') +
        esc(title) +
        (poker && !g.Stud && n === g.Button ? ' Ⓓ' : '') +
        '</b><em>' +
        (poker ? q.Stack : q.chips) +
        '</em></div>' +
        (!poker && q.other
          ? pair(q, g.turn === n, end, (h) => hand(h, false, true))
          : hand(cards, poker, true, q.Best || [])) +
        '<small>' +
        stat +
        '</small></div>'
      )
    })
    .join('')
  return (
    '<section class="felt ' +
    (!poker && end ? 'opened ' : '') +
    (g.Stud ? 'stud' : '') +
    '"><div class="tableHead"><b>' +
    (g.Stud ? '세븐포커' : poker ? '홀덤 포커' : '블랙잭') +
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
