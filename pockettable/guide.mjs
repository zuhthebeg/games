import {five} from './holdem.mjs'
export const ranks=[
 ['하이 카드','짝이 없으면 가장 높은 카드로 비교해요.','A♠ J♥ 9♣ 6♦ 3♠'],
 ['원페어','같은 숫자 두 장','8♠ 8♥ A♣ 6♦ 3♠'],
 ['투페어','같은 숫자 두 장씩 두 쌍','Q♠ Q♥ 8♣ 8♦ 3♠'],
 ['트리플','같은 숫자 세 장','7♠ 7♥ 7♣ J♦ 3♠'],
 ['스트레이트','무늬와 상관없이 연속된 숫자 다섯 장','5♠ 6♥ 7♣ 8♦ 9♠'],
 ['플러시','같은 무늬 다섯 장','A♥ J♥ 9♥ 6♥ 3♥'],
 ['풀하우스','트리플과 원페어','K♠ K♥ K♣ 5♦ 5♠'],
 ['포카드','같은 숫자 네 장','9♠ 9♥ 9♣ 9♦ 3♠'],
 ['스트레이트 플러시','같은 무늬로 연속된 숫자 다섯 장','5♣ 6♣ 7♣ 8♣ 9♣'],
 ['로열 플러시','같은 무늬로 10부터 A까지','10♦ J♦ Q♦ K♦ A♦']
]
// Never compute private hints from a TV state or from unrevealed cards.
export function handName(mine,board){
 if(mine?.length!==2)return ''
 if(!board?.length)return mine[0]%13===mine[1]%13?'원페어':'하이 카드'
 const all=[...mine,...board]
 let best=0
 function walk(list,start){
  if(list.length===5){best=Math.max(best,five(list));return}
  for(let i=start;i<=all.length-5+list.length;i++)walk([...list,all[i]],i+1)
 }
 walk([],0)
 return ranks[best>=8*15**5+14*15**4?9:Math.floor(best/15**5)][0]
}
export function helpTurn(s){
 const p=s.Seats?.[s.Me]
 if(!p||s.Phase!=='play'||s.Turn!==s.Me)return ''
 if(!s.Call)return '체크하면 칩을 더 내지 않고 계속해요.'
 if(s.Call===p.Stack)return '계속하려면 남은 '+s.Call+'칩 전부가 필요해요. 폴드하면 이번 판만 포기해요.'
 return '콜은 '+s.Call+'칩 추가 · 폴드는 이번 판 포기'
}
export function installGuide(){
 const dialog=document.createElement('dialog')
 dialog.id='guide'
 dialog.setAttribute('aria-label','포켓 테이블 규칙')
 dialog.innerHTML=`
 <div class="guideTop"><strong>처음 하는 홀덤</strong><button id="dismiss" aria-label="규칙 닫기">닫기 ×</button></div>
 <div class="guideLinks"><button data-part="flow">한 판 흐름</button><button data-part="actions">내 차례</button><button data-part="ranks">족보</button></div>
 <div id="guideClock" role="status"></div>
 <div class="guideBody" tabindex="0">
 <section id="flow">
 <h3>가장 센 다섯 장을 만들어요.</h3>
 <p>내 카드 2장과 TV 공용 카드 5장 중 어떤 다섯 장을 써도 돼요. 내 카드를 한 장도 안 써도 돼요.</p>
 <div class="example">내 패　<b>A♠ A♥</b><br>TV　<b>A♦ 8♣ 8♥</b> 4♣ 2♠<br>→ A 세 장 + 8 두 장 = <b>풀하우스</b></div>
 <ol>
 <li><b>시작</b> · 각자 1,000칩. D는 기준 자리예요. 매 판 두 자리가 먼저 작은 판돈(SB)과 큰 판돈(BB)을 내요. 10/20칩에서 시작해 4판마다 올라가요.</li>
 <li><b>내 패 2장</b> · 폰의 카드 뒷면을 눌러 확인하고, 내 차례에 계속할지 결정해요.</li>
 <li><b>공용 카드 3 → 1 → 1장</b> · 플롭, 턴, 리버 순서예요. 카드가 열릴 때마다 다시 칩을 걸 수 있어요.</li>
 <li><b>승부</b> · 나 말고 다 포기하거나, 끝까지 남아 가장 센 패를 만들면 모인 칩(팟)을 받아요. 칩을 잃어도 남아 있으면 다음 판에 참가해요.</li>
 </ol>
 <p>칩이 0이 되면 관전해요. 마지막 한 명이 우승! 칩은 이 게임 안에서만 쓰여요.</p>
 </section>
 <section id="actions" hidden>
 <h3>더 낼 칩이 없다면 체크할 수 있어요.</h3>
 <dl>
 <dt>체크</dt><dd>추가로 내지 않고 차례를 넘겨요. 포기가 아니에요.</dd>
 <dt>콜</dt><dd>앞사람이 건 만큼 맞춰요. 상대가 50칩, 내가 20칩을 냈다면 30칩을 더 내요.</dd>
 <dt>폴드</dt><dd>이번 판을 포기해요. 이미 낸 칩은 돌려받지 못하지만 남은 칩은 지켜요.</dd>
 <dt>베팅 / 레이즈</dt><dd>먼저 칩을 걸거나 금액을 높여요. 슬라이더는 추가액이 아니라 이번 단계의 총액이에요.</dd>
 <dt>올인</dt><dd>남은 칩을 모두 걸어요. 확인 버튼을 1초간 눌러야 해요. 다른 사람이 더 건 부분은 따로 계산해요.</dd>
 </dl>
 <p>한 차례는 20초예요. 시간이 다 되면 체크할 수 있을 때는 체크, 아니면 자동 폴드예요.</p>
 </section>
 <section id="ranks" hidden>
 <h3>위에 있을수록 강해요.</h3>
 ${[...ranks].reverse().map(([name,desc,example])=>`<div class="rankLine"><strong>${name}</strong><div>${example.split(' ').map(c=>`<span class="${/[♥♦]/.test(c)?'reds':''}">${c}</span>`).join('')}</div><small>${desc}</small></div>`).join('')}
 <p>A는 보통 가장 높지만 A·2·3·4·5에서는 1로 써요. 같은 족보끼리는 조합의 숫자와 나머지 높은 카드 순으로 비교해요. 무늬 서열은 없고 다섯 장의 값이 같으면 팟을 나눠요.</p>
 </section></div>`
 document.body.append(dialog)
 function open(panel='flow'){
  for(const b of dialog.querySelectorAll('[data-part]')){
   const selected=b.dataset.part===panel
   dialog.querySelector('#'+b.dataset.part).hidden=!selected
   b.setAttribute('aria-pressed',String(selected))
  }
  dialog.querySelector('.guideBody').scrollTop=0
  if(!dialog.open)dialog.showModal()
 }
 dialog.querySelector('#dismiss').onclick=()=>dialog.close()
 dialog.querySelectorAll('[data-part]').forEach(b=>b.onclick=()=>open(b.dataset.part))
 document.querySelectorAll('[data-guide]').forEach(b=>b.onclick=()=>open(b.dataset.guide))
 return {open,close:()=>dialog.close(),update(s){
  const el=dialog.querySelector('#guideClock')
  const label=helpTurn(s)?'내 차례 · '+s.Seconds+'초 남았어요':(['play','deal','reveal'].includes(s.Phase)?'규칙을 보는 동안에도 게임은 계속돼요.':'')
  if(label!==el.textContent)el.textContent=label
 }}
}
