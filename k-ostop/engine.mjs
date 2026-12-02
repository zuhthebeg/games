// K-OSTOP: one round; the caller owns seat rotation between rounds.
export const rules = Object.freeze([
  '화투 48장. 맞고는 손 10장·바닥 8장, 3인전은 손 7장·바닥 6장. 4인 방은 앞 세 자리만 경기하고 네 번째 자리는 쉰다. 다음 판에는 방에서 휴식 자리를 돌린다.',
  '첫 자리부터 순서대로 손패 한 장을 내고 더미 한 장을 뒤집는다. 같은 달이 없으면 바닥에 놓고, 한 장이면 짝을 먹고, 두 장이면 하나를 고르고, 세 장이면 전부 먹는다. 첫 바닥에는 같은 달 네 장이 놓이지 않는다.',
  '낸 패와 뒤집은 패가 같은 달이면 그 달 바닥패 수에 따라 처리한다. 0장: 쪽으로 두 장 획득. 1장: 뻑으로 세 장 모두 바닥에 남김. 2장: 따닥으로 네 장 획득.',
  '쪽·따닥·세 장 더미 획득·싹쓸이(바닥을 비움)마다 상대별로 피 한 장을 가져온다. 보통 피가 없으면 쌍피 한 장, 둘 다 없으면 생략. 마지막 자기 손패에는 싹쓸이 보너스가 없다.',
  '광은 3장 3점(비광 포함 2점), 4장 4점, 5장 15점. 열과 띠는 각각 5장부터 1점씩, 피는 10장부터 1점씩. 쌍피는 피 두 장이며 9월 술잔은 열로 고정한다.',
  '열 2·4·8월은 고도리 5점. 띠 1·2·3월 홍단, 4·5·7월 초단, 6·9·10월 청단은 각 3점을 기본 점수에 더한다.',
  '맞고 7점·3인전 3점부터 스톱으로 승리하거나 고로 계속한다. 다시 선언하려면 직전 고 때보다 기본 점수가 높아야 한다. 1·2고는 각각 +1·+2점, 3고부터 (기본+2)점에 고 한 번마다 두 배(3고 ×2).',
  '자기 마지막 패에서 선언 조건을 채우면 자동 스톱. 끝까지 승자가 없으면 나가리(무승부). 흔들기·폭탄·총통·박 배수·이월은 적용하지 않는다.'
]);
const kinds = ['광 띠 피 피','열 띠 피 피','광 띠 피 피','열 띠 피 피','열 띠 피 피','열 띠 피 피',
  '열 띠 피 피','광 열 피 피','열 띠 피 피','열 띠 피 피','광 쌍피 피 피','광 열 띠 쌍피'];
const matches=(table,month)=>table.filter(c=>c.month===month);
const player=s=>s.players[s.turn];
const name=s=>`${s.turn+1}번`;
function note(s,text){s.log.push(text)}

export function newGame(n){
  if(![2,3,4].includes(n))throw new RangeError('2~4인만 가능');
  const active=Math.min(3,n), deck=kinds.flatMap((row,m)=>row.split(' ').map((kind,variant)=>({id:`${m+1}-${variant}`,month:m+1,kind,variant})));
  for(let i=deck.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[deck[i],deck[j]]=[deck[j],deck[i]]}
  const table=[];
  while(table.length<(n===2?8:6)){
    const i=deck.findIndex(c=>matches(table,c.month).length<3);
    table.push(...deck.splice(i,1));
  }
  const players=Array.from({length:n},(_,i)=>({hand:i<active?deck.splice(0,n===2?10:7).sort((a,b)=>a.month-b.month||a.variant-b.variant):[],captured:[],gos:0,lastGo:0}));
  return {players,active,table,deck,turn:0,phase:'play',pending:null,winner:null,reason:'',log:[n===4?'3인전 시작 · 4번 자리 휴식':`${n}인전 시작`]};
}
function points(cards){
  const of=k=>cards.filter(c=>c.kind===k), lights=of('광'), animals=of('열'), ribbons=of('띠');
  const set=(group,months)=>months.every(m=>group.some(c=>c.month===m));
  const light=[0,0,0,lights.some(c=>c.month===12)?2:3,4,15][lights.length];
  return light+Math.max(0,animals.length-4)+Math.max(0,ribbons.length-4)+Math.max(0,of('피').length+2*of('쌍피').length-9)
    +(set(animals,[2,4,8])?5:0)+3*[[1,2,3],[4,5,7],[6,9,10]].filter(ms=>set(ribbons,ms)).length;
}
const score=p=>(points(p.captured)+Math.min(2,p.gos))*2**Math.max(0,p.gos-2);
function bonus(s,label){
  let count=0;
  for(let i=0;i<s.active;i++)if(i!==s.turn){
    const pile=s.players[i].captured; let j=pile.findIndex(c=>c.kind==='피');
    if(j<0)j=pile.findIndex(c=>c.kind==='쌍피');
    if(j>=0){player(s).captured.push(...pile.splice(j,1));count++}
  }
  note(s,`${name(s)} ${label} · 상대 피 ${count}장 획득`);
}
function take(s,card,group){
  player(s).captured.push(card,...group);
  s.table=s.table.filter(c=>!group.includes(c));
  note(s,`${name(s)} ${card.month}월 ${1+group.length}장 획득`);
}
function end(s,winner,reason){Object.assign(s,{phase:'end',winner,reason});note(s,reason)}
function next(s){s.turn=(s.turn+1)%s.active;s.phase='play'}
function finish(s){
  const p=player(s);
  if(!s.table.length&&p.hand.length)bonus(s,'싹쓸이');
  const base=points(p.captured);
  if(base>p.lastGo&&base>=(s.active===2?7:3)){
    if(p.hand.length){s.phase='go';note(s,`${name(s)} ${score(p)}점 · 고 또는 스톱`)}
    else end(s,s.turn,`${name(s)} 마지막 패 자동 스톱 · ${score(p)}점`);
  }else if(!s.deck.length)end(s,null,'나가리 · 무승부');else next(s);
}
function resolve(s,card,stage){
  const group=matches(s.table,card.month);
  if(group.length===2){s.pending={card,stage};s.phase='pick';return}
  if(group.length){take(s,card,group);if(group.length===3)bonus(s,'세 장 더미 획득')}
  else s.table.push(card);
  after(s,stage);
}
function after(s,stage){
  if(stage==='draw'){finish(s);return}
  const draw=s.deck.pop();note(s,`뒤집기 · ${draw.month}월 ${draw.kind}`);resolve(s,draw,'draw');
}
function play(s,card){
  note(s,`${name(s)} ${card.month}월 ${card.kind} 냄`);
  if(s.deck.at(-1).month!==card.month){resolve(s,card,'hand');return}
  const draw=s.deck.pop(), group=matches(s.table,card.month);
  note(s,`뒤집기 · ${draw.month}월 ${draw.kind}`);
  if(group.length===1){s.table.push(card,draw);note(s,`${name(s)} 뻑 · ${card.month}월 세 장`)}
  else {take(s,card,[...group,draw]);bonus(s,group.length?'따닥':'쪽')}
  finish(s);
}
// Rejections return false without changing state. Accepted commands mutate it in place.
export function act(s,seat,a){
  if(seat!==s.turn||!a||typeof a!=='object'||s.phase==='end')return false;
  if(s.phase==='play'&&a.type==='play'){
    const hand=player(s).hand,i=hand.findIndex(c=>c.id===a.id);if(i<0)return false;
    play(s,hand.splice(i,1)[0]);
  }else if(s.phase==='pick'&&a.type==='pick'){
    const {card,stage}=s.pending, choice=s.table.find(c=>c.month===card.month&&c.id===a.id);if(!choice)return false;
    s.pending=null;take(s,card,[choice]);after(s,stage);
  }else if(s.phase==='go'&&(a.type==='go'||a.type==='stop')){
    const p=player(s);if(a.type==='stop')end(s,seat,`${name(s)} 스톱 · ${score(p)}점`);
    else {p.lastGo=points(p.captured);p.gos++;note(s,`${name(s)} ${p.gos}고`);next(s)}
  }else return false;
  return true;
}
const copy=cards=>cards.map(c=>({...c}));
export function view(s,seat){
  const hand=Number.isInteger(seat)?s.players[seat]?.hand:undefined;
  return {hand:copy(hand??[]),table:copy(s.table),players:s.players.map(p=>({count:p.hand.length,score:score(p),captured:copy(p.captured)})),
    turn:s.turn,phase:s.phase,choices:seat===s.turn&&s.pending?copy(matches(s.table,s.pending.card.month)):[],winner:s.winner,reason:s.reason,log:[...s.log],deck:s.deck.length};
}
export function bot(s,seat){
  if(seat!==s.turn||s.phase==='end')return null;
  const v=view(s,seat),worth=c=>({'광':6,'열':4,'띠':3,'쌍피':3,'피':1}[c.kind]);
  if(v.phase==='go')return {type:'stop'};
  const best=(cards,rank)=>cards.reduce((a,b)=>rank(b)>rank(a)?b:a);
  const chosen=v.phase==='pick'?best(v.choices,worth):best(v.hand,c=>{
    const group=matches(v.table,c.month);return group.length?10+worth(c)+Math.max(...group.map(worth))+(group.length===3?12:0):-worth(c);
  });
  return {type:v.phase,id:chosen.id};
}
