import { valid, YAKU } from './schema.mjs';

export function settled(winner, discarder, tai, yaku, bet, delta) {
  return { kind: discarder === -1 ? 'tsumo' : 'ron', winner, from: discarder === -1 ? null : discarder,
    tai, bet, delta: delta.slice(), yaku: yaku.filter(y => YAKU.test(y.name)).map(y => [y.name, y.tai]) };
}
function publicMeld(m) {
  if (m.type === 'ankan') return {kind:'ankan', from:null, tiles:[m.tiles[0],null,m.tiles[2],null]};
  let tiles = m.tiles.slice();
  if (m.type === 'chi' && m.claimed) {
    const other = tiles.filter(t => t !== m.claimed);
    if (other.length === 2) tiles = [other[0],m.claimed,other[1]];
  }
  return {kind:m.type, from:m.from, tiles};
}
// No spreading game objects, no account-backed fields, no event/DOM scraping.
export function publicFrame(g, handNo, lang, settlement) {
  const r = g.phase === 'roundEnd' ? settlement : null;
  if (g.phase === 'roundEnd' && !r) return null;
  const result = !r ? null : r.kind === 'draw' ? {kind:'draw'} : {kind:r.kind, winner:r.winner,
    from:r.from, tai:r.tai, bet:r.bet, delta:r.delta.slice(), yaku:r.yaku.map(y => [y[0],y[1]])};
  const s = { dealer:g.round.dealer, wind:g.round.windIdx, honba:g.round.honba, handNo, lang,
    remain:g.wall.length, turn:result ? null : g.currentPlayer, result,
    seats:g.players.map((p,i) => ({ wind:p.seatWind, score:p.score, discards:g.discards[i].slice(),
      flowers:p.flowers.slice(), melds:p.melds.map(publicMeld) })) };
  return valid(s) ? s : null;
}
