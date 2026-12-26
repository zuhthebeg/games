import { t } from './lang.mjs?v=verse1'
const icons = ['🐳','🐸','🦊','🐼','🐥','🐙','🦋','🐢','🐰','🦁','🦉','🐞']
export function pairScreen(s,esc) {
  const {people,turn,phase,rev,me,cards,seconds} = s.game
  const mine = turn === me
  const count = people.reduce((n,p)=>n+p.score,0)
  const title = phase === 'result' ? t('종료') : phase === 'miss' ? t('아쉬워!') :
    phase === 'hit' ? t('한 번 더!') : mine ? t('내 차례') : esc(people[turn].name)+' · '+t('차례')
  const tiles = cards.map(({face,owner,recent},i)=>{
    if (owner===-2) return '<div class="pairStar" aria-hidden="true">★</div>'
    const up = face !== null, won = owner >= 0
    const label = [i+1,up ? icons[face] : t('뒤집기'),won ? esc(people[owner].name) : ''].join(' ')
    const cls = won?'won':up?'up':'down'
    return '<button type="button" class="tile '+cls+(recent?' recent':'')+'" data-flip="'+i+'" data-rev="'+rev+
      '" aria-label="'+label+'" '+(mine && !up && phase==='pick'?'':'disabled')+'>'+
      '<span>'+(up?icons[face]:i+1)+'</span>'+(won?'<i>✓</i>':'')+'</button>'
  }).join('')
  return '<section class="pairRoom" data-key="'+s.match+'/'+rev+'/'+me+'">'+
    '<div class="pairHead"><strong aria-live="polite">'+title+'</strong><span>'+count+' / '+Math.floor(cards.length/2)+'</span>'+
    '<b id="pairTime">'+(phase==='pick'?seconds+t('초'):'')+'</b></div>'+
    '<div class="pairGrid'+(cards.length===25?' five':'')+'">'+tiles+'</div><div class="pairScores">'+people.map((p,i)=>
      '<div class="'+(phase!=='result'&&i===turn?'now':'')+'"><span>'+esc(p.name)+'</span><b>'+p.score+'</b></div>'
    ).join('')+'</div></section>'
}
