import { total, five21 } from './round.mjs?v=split1'
export function pair(p, playing, end, draw) {
  return (
    '<div class="bjPair">' +
    [p, p.other]
      .map(({ hand, bet }, i) => {
        const current = playing && p.side === i + 1
        const value = hand.includes(null)
          ? ''
          : five21(hand)
            ? '5장+ 21'
            : total(hand) > 21
              ? '버스트'
              : total(hand) + '점'
        const change = i ? p.other.change : p.firstChange
        return (
          '<section class="' +
          (current ? 'bjNow' : '') +
          '"><small>' +
          (current ? '▶ ' : '') +
          (i + 1) +
          '번 · ' +
          bet +
          '칩</small>' +
          draw(hand, i) +
          '<strong>' +
          value +
          (end ? ' · ' + (change > 0 ? '+' : '') + change : '') +
          '</strong></section>'
        )
      })
      .join('') +
    '</div>'
  )
}
