// Exact, final utterances only. No wager, kick, reset or arbitrary UI commands.
export function intent(text) {
 const words=String(text).normalize('NFKC').replace(/[\s,.!?。！？]/g,'')
 const match=words.match(/^(?:딜러님|딜러야?|고양이딜러)(.+)$/)
 if(!match)return ''
 const cmd=match[1].replace(/(?:해주세요|해줘|해|주세요|줘|요)$/,'')
 if(/^(카드돌려|카드돌리기|카드나눠|게임시작|시작)$/.test(cmd))return 'start'
 if(/^(다음판|다음판시작|다음게임|한판더)$/.test(cmd))return 'next'
 if(/^(규칙|규칙보여|게임방법|게임방법보여|도움말)$/.test(cmd))return 'flow'
 if(/^(족보|족보보여|족보보기)$/.test(cmd))return 'ranks'
 if(/^(닫아|닫기|도움말닫아|족보닫아|규칙닫아)$/.test(cmd))return 'close'
 if(/^(누구차례|누구차례야|지금누구차례야|현재상황)$/.test(cmd))return 'status'
 if(/^(마이크꺼|마이크끄기)$/.test(cmd))return 'off'
 return ''
}
export function allowed(op,s){
 if(op==='start')return s.Phase==='lobby'&&s.Seats.filter(Boolean).length>1&&s.Seats.every(p=>!p||p.Ready&&p.Online)
 if(op==='next')return s.Phase==='result'
 return ['flow','ranks','close','status','off'].includes(op)
}
export function publicLine(s){
 if(s.Phase==='lobby')return '모두 준비한 뒤 시작해 주세요.'
 if(s.Phase==='deal')return '두 장씩 나눠 드릴게요.'
 if(s.Phase==='champion'||s.Phase==='result'){
  const winners=s.Seats.filter(p=>p?.Won>0)
  if(s.Phase==='champion')return (s.Seats.findIndex(p=>p?.Stack>0)+1)+'번 자리, 최종 우승입니다!'
  if(winners.length!==1)return '이번 팟은 나눠 가져요.'
  const p=winners[0]
  return (p.Seat+1)+'번 자리, '+(p.Rank?p.Rank+'! ':'')+p.Won+'칩을 받습니다.'
 }
 if(s.Turn>=0)return (s.Turn+1)+'번 자리 차례예요. 팟은 '+s.Pot+'칩입니다.'
 return '공용 카드를 열게요.'
}
// Read only public changes; a heartbeat, reconnect or reload must not replay old events.
export function cues(prev,s){
 if(!prev||s.Phase==='lobby')return {}
 const total=a=>a.Seats.reduce((n,p)=>n+(p?.Dealt||0),0)
 const start=s.Phase==='deal'&&(s.Hand!==prev.Hand||prev.Phase!=='deal')
 const dealt=s.Phase==='deal'?Math.max(0,total(s)-(start?0:total(prev))):0
 const board=s.Hand===prev.Hand?Math.max(0,s.Board.length-prev.Board.length):0
 const win=s.Phase!==prev.Phase&&['champion','result'].includes(s.Phase)
 const chip=s.Phase!=='deal'&&s.Hand===prev.Hand&&s.Pot>prev.Pot
 const say=win||start?publicLine(s):board?({3:'플롭, 세 장을 공개합니다.',4:'턴입니다.',5:'마지막 카드, 리버입니다.'}[s.Board.length]):''
 return {dealt,board,chip,win,say}
}
