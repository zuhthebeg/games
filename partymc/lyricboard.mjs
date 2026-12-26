import { t } from './lang.mjs?v=verse1'

export function lyricsScreen(s,esc) {
  const g=s.game, guessing=g.phase==='guess', canPlay=guessing && s.me && g.mine===null
  const title=guessing ? (g.mine===null?t('가사 맞추기'):t('제출 완료')) :
    g.mine===g.answer ? t('정답!') : t('정답 공개')
  const choices=g.choices.map((word,i)=>{
    const cls=(i===g.mine?' selected':'')+(i===g.answer?' right':'')
    return '<button data-lyric="'+i+'" data-round="'+g.round+'" class="verseChoice'+cls+'" '+
      (canPlay?'':'disabled')+'><b>'+(i===g.answer?'✓':i===g.mine?'●':'ABCD'[i])+'</b><span>'+esc(word)+'</span></button>'
  }).join('')
  const names=g.people.map(p=>'<span>'+esc(p.name)+' <b>'+
    (guessing?(p.ready?'✓':'…'):(p.correct?'✓ ':'')+p.score)+'</b></span>').join('')
  return '<section class="verse" data-key="'+[s.match,g.round,g.phase,g.mine].join('/')+'">'+
    '<div class="verseTop"><span>♪ '+g.round+' / '+g.total+'</span><strong role="status">'+title+
    '</strong><b id="verseTime">'+(guessing?g.seconds+t('초'):'')+'</b></div>'+
    '<div class="verseLine">'+esc(g.before)+'<mark>'+(guessing?'···':esc(g.choices[g.answer]))+'</mark>'+esc(g.after)+'</div>'+
    '<div class="verseChoices">'+choices+'</div><div class="verseNames">'+names+'</div></section>'
}
