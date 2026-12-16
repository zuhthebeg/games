import {installGuide,handName,helpTurn} from './guide.mjs?v=1'
import {allowed,publicLine} from './dealer.mjs?v=1'
import {microphone} from './listen.js?v=1'
import {sound} from './sound.js?v=1'
import { connect } from '../lib/party/link.js'
import { Holdem } from './holdem.mjs'
const tv = !location.hash.startsWith('#p=')
let link
const $ = (s) => document.querySelector(s),
  app = $('#app'),
  sheet = $('#sheet')
const guide=installGuide()
let audio
if(tv){
 $('#sounds').hidden=false
 $('#caption').hidden=false
 const caption=text=>{$('#caption').textContent=text}
 caption('마이크를 켜고 “딜러, 카드 돌려”라고 해 보세요.')
 const mic=microphone({caption,command(op){
  if(!link||!s.Phase||document.querySelector('#micInfo').open)return
  if(!allowed(op,s)){
   caption(op==='start'?'대기실에서 두 명 이상 모두 준비하면 시작할 수 있어요.':'정산 뒤에 다음 판을 시작할 수 있어요.')
   return
  }
  if(op==='flow'||op==='ranks')guide.open(op)
  else if(op==='close')guide.close()
  else if(op==='status')audio.say(publicLine(s))
  else if(op==='start'||op==='next'){guide.close();send(op)}
 }})
 audio=sound({caption,...mic})
}
let dealt = [],
  lastHand = 0
let s = {},
  prev = '',
  noticeTimer,
  holdTimer,
  peek = null,
  formName = '',
  selected = -1
const esc = (t) =>
  String(t)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
const cat = '<img class="cat" src="dealer.svg" alt="고양이 딜러">'
const brand = '<b class="brand">♠　POCKET TABLE</b>'
const done = () => ['champion', 'result'].includes(s.Phase)
const seated = () => s.Seats.filter(Boolean)
const me = () => s.Seats[s.Me]
const btn = (id, label, cls = '', off = false) =>
  '<button type="button" id="' +
  id +
  '" class="' +
  cls +
  '" ' +
  (off ? 'disabled' : '') +
  '>' +
  label +
  '</button>'
const card = (v, mark = false) =>
  v == null
    ? '<i class="back"></i>'
    : '<i class="' +
      (v >= 13 && v < 39 ? 'red ' : '') +
      (mark ? 'mark' : '') +
      '"><b>' +
      '23456789TJQKA'[v % 13].replace('T', '10') +
      '</b><span>' +
      '♣♦♥♠'[Math.floor(v / 13)] +
      '\uFE0E</span></i>'
const cards = (list = [], best = []) => list.map((v) => card(v, best.includes(v))).join('')
const phase = () =>
  ({ deal: '카드 배분', champion: '우승', result: '정산' })[s.Phase] ||
  { 0: '프리플롭', 3: '플롭', 4: '턴', 5: '리버' }[(s.Board || []).length]
const name = (p) => '<strong>' + (p.Seat + 1) + ' · ' + esc(p.Name) + '</strong>'
const winners = () =>
  seated()
    .filter((p) => p.Won > 0)
    .sort((a, b) => b.Won - a.Won)
function notify(t) {
  clearTimeout(noticeTimer)
  $('#notice').textContent = t
  noticeTimer = setTimeout(() => ($('#notice').textContent = ''), 2600)
}
function hide() {
  if (peek) {
    peek.innerHTML = cards(Array(me()?.Dealt || 0).fill(null))
    peek = null
    if($('#peekText'))$('#peekText').textContent='누르는 동안만 내 패 보기'
  }
}
function stopHold() {
  clearTimeout(holdTimer)
  $('#hold')?.classList.remove('holding')
}
function close() {
  stopHold()
  sheet.close()
  sheet.innerHTML = ''
}
function render() {
  const editing = document.activeElement?.id === 'nick'
  const signature = [
    s.Rev,
    s.Me,
    s.Seats.map((p) => (p ? [p.Online, p.Dealt].join(':') : '')).join('/'),
  ].join('|')
  if (signature !== prev) {
    if ($('#nick')) formName = $('#nick').value
    hide()
    close()
    prev = signature
    app.className = tv ? 'tv' : 'phone'
    app.innerHTML = s.Phase === 'lobby' ? (tv ? lobby() : join()) : tv ? table() : hand()
    if (editing && $('#nick')) $('#nick').focus()
    if (tv && s.Phase === 'deal' && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      if (lastHand !== s.Hand) dealt = []
      const origin = $('.cat').getBoundingClientRect()
      for (const p of seated()) {
        const stack = document.querySelectorAll('.n' + p.Seat + ' .pocket i')
        for (let i = dealt[p.Seat] || 0; i < stack.length; i++) {
          const dst = stack[i].getBoundingClientRect()
          const x = origin.left + origin.width / 2 - dst.left - dst.width / 2
          const y = origin.bottom - dst.top - dst.height / 2
          stack[i].animate(
            [{ transform: 'translate(' + x + 'px,' + y + 'px) rotate(-50deg)' }, { transform: 'none' }],
            { duration: 235, easing: 'ease-out' },
          )
        }
        dealt[p.Seat] = stack.length
      }
      lastHand = s.Hand
    } else {
      dealt = []
    }
  }
  document.querySelectorAll('time').forEach((t) => (t.textContent = s.Seconds + '초'))
}
function send(Op = '', Amount = 0, Seat = -1) {
  if (!link || !Op || link.busy) return
  link.send({ Op, Name: formName, Rev: s.Rev, Seat, Amount })
}
function lobby() {
  const people = seated(),
    ok = people.length > 1 && people.every((p) => p.Ready && p.Online)
  return (
    '<div class="hall"><aside>' +
    cat +
    '<h1>포켓 테이블</h1><p>폰으로 QR을 찍어 입장</p><img class="qr" alt="입장 QR" data-invite="' +
    new URL(link.invite).hash +
    '" src="' +
    link.qr +
    '"><br><button id="share">참가 링크 복사</button></aside><div>' +
    brand +
    '<h2>참가자　' +
    people.length +
    ' / 8</h2><div class="grid">' +
    s.Seats.map((p, i) =>
      p
        ? '<button class="guest" data-remove="' +
          i +
          '">' +
          name(p) +
          '<small>' +
          (!p.Online ? '연결 끊김' : p.Ready ? '준비 완료' : '준비 중') +
          '　×</small></button>'
        : '<div class="guest empty">' + (i + 1) + '　빈자리</div>',
    ).join('') +
    '</div><p>1,000칩 · 4판마다 블라인드 두 배 · 탈락전</p>' +
    btn('start', ok ? '카드 돌리기' : '2명 이상 모두 준비해 주세요', 'gold', !ok) +
    '</div></div>'
  )
}
function join() {
  const p = me()
  if (p)
    return (
      brand +
      cat +
      '<h1>' +
      esc(p.Name) +
      '</h1><p>' +
      (s.Me + 1) +
      '번 자리　·　' +
      seated().length +
      '명 입장</p>' +
      btn('ready', p.Ready ? '준비 취소' : '준비하기', p.Ready ? '' : 'gold') +
      '<p>시작하면 각자 1,000칩을 받아요.</p>'
    )
  if (s.Seats[selected]) selected = -1
  return (
    brand +
    cat +
    '<h2>어디에 앉을까요?</h2><input id="nick" placeholder="내 이름" maxlength="8" autocomplete="off" value="' +
    esc(formName) +
    '"><div class="grid spots">' +
    s.Seats.map(
      (q, i) =>
        '<button data-seat="' +
        i +
        '" class="' +
        (selected === i ? 'gold' : '') +
        '" ' +
        (q ? 'disabled' : '') +
        '>' +
        (q ? esc(q.Name) : i + 1) +
        '</button>',
    ).join('') +
    '</div>' +
    btn('join', '자리에 앉기', 'gold', selected < 0) +
    '<p>TV에 표시된 순서대로 앉으면 편해요.</p>'
  )
}
function table() {
  const win = winners(),
    best = win[0]?.Best || [],
    actor = s.Seats[s.Turn]
  const seats = s.Seats.map((p, i) => {
    if (!p) return ''
    const out = !p.Dealt,
      active = p === actor
    return (
      '<div class="seat n' +
      i +
      (active ? ' active' : '') +
      (p.Won ? ' won' : '') +
      (out || p.Fold ? ' faded' : '') +
      '">' +
      name(p) +
      '<div>' +
      (s.Button === i ? '<b class="disc">D</b> ' : '') +
      '◉ ' +
      p.Stack +
      (p.Online ? '' : '　끊김') +
      '</div><small>' +
      (out
        ? '관전'
        : p.Won
          ? '획득 ' + p.Won
          : p.Fold
            ? '폴드'
            : active
              ? '<time></time>'
              : p.Action || '대기') +
      '</small><div class="pocket">' +
      (p.Fold ? '' : cards(p.Show || Array(p.Dealt).fill(null), p.Best || [])) +
      '</div></div>'
    )
  }).join('')
  const msg = done()
    ? (s.Phase === 'champion' ? '🏆 우승　' : '') +
      win.map((p) => esc(p.Name) + ' ' + (p.Rank || '승리')).join(' · ')
    : actor
      ? esc(actor.Name) + ' 님 차례'
      : ''
  return (
    '<header>' +
    brand +
    '<span>HAND ' +
    s.Hand +
    '　 /　 ' +
    phase() +
    '</span><span>SB ' +
    s.Blind / 2 +
    '　BB ' +
    s.Blind +
    '</span></header><div class="arena"><div class="felt"></div>' +
    cat +
    seats +
    '<div class="center"><b class="pot">POT　' +
    s.Pot +
    '</b><div class="cards">' +
    cards(s.Board || [], best) +
    '<i class="slot"></i>'.repeat(5 - (s.Board || []).length) +
    '</div><div class="msg">' +
    msg +
    '</div></div></div><footer>' +
    (done()
      ? btn('reset', s.Phase === 'champion' ? '다시 모이기' : '경기 종료') +
        (s.Phase === 'result' ? btn('next', '다음 판　→', 'gold') : '')
      : s.Phase === 'deal'
        ? '한 장씩, 두 바퀴'
        : actor
          ? '각자 폰에서 패를 확인하세요'
          : '공용 카드 공개 중') +
    '</footer>'
  )
}
function hand() {
  const p = me(),
    myTurn = s.Turn === s.Me && p
  let h = '<header>' + brand + '<span>' + phase() + ' · ' + s.Hand + '판</span></header>'
  if (!p || (!p.Dealt && s.Phase !== 'deal') || (p.Fold && !p.Stack && !p.Total))
    return h + cat + '<h2>관전 중</h2><p>다음 경기부터 참여할 수 있어요.</p>'
  const status = done()
    ? p.Won
      ? s.Phase === 'champion'
        ? '우승!'
        : '획득 ' + p.Won
      : p.Stack === 0
        ? '탈락 · 관전'
        : '정산 완료'
    : p.Fold
      ? '폴드'
      : myTurn
        ? '내 차례　<time></time>'
        : p.Stack === 0
          ? '올인'
          : s.Phase === 'deal'
            ? '카드 받는 중'
            : '큰 화면을 봐 주세요'
  h +=
    '<div class="identity">' +
    name(p) +
    '<span>◉ ' +
    p.Stack +
    '</span></div><h2>' +
    status +
    '</h2><div class="cards" id="peek">' +
    cards(Array(p.Dealt).fill(null)) +
    '</div><p id="peekText">' +
    (p.Dealt ? '누르는 동안만 내 패 보기' : '딜러가 카드를 돌리고 있어요') +
    '</p>'
  if (done()) return h + '<h3>' + (p.Rank || '') + '</h3><p>다음 진행은 TV에서</p>'
  if (!myTurn) return h + '<p>팟 ' + s.Pot + '　·　이번 단계 ' + p.Bet + '</p>'
  const all = s.Call === p.Stack
  return (
    h +
    '<div class="summary">팟 ' +
    s.Pot +
    '　·　이번 단계 ' +
    p.Bet +
    '</div><div class="turnHint">' + helpTurn(s) + '</div><div class="actions">' +
    btn('fold', '폴드') +
    btn('call', s.Call ? (all ? '올인 ' : '콜 ') + s.Call : '체크', 'gold') +
    '</div>' +
    (s.Max ? btn('raise', (seated().some((q) => q.Bet) ? '레이즈' : '베팅') + ' 금액 정하기　›') : '')
  )
}
function wager(callOnly) {
  const p = me(),
    hi = callOnly ? s.Call + p.Bet : s.Max,
    lo = callOnly ? hi : s.Min
  sheet.innerHTML =
    '<h2>이번 단계 총액</h2><strong id="amount"></strong><p id="extra"></p><input type="range" min="' +
    lo +
    '" max="' +
    hi +
    '" value="' +
    lo +
    '" id="range" ' +
    (lo === hi ? 'hidden' : '') +
    '><div id="commit"></div>' +
    btn('cancel', '취소')
  function display() {
    const n = +$('#range').value
    $('#amount').textContent = n + '칩'
    $('#extra').textContent = '추가 ' + (n - p.Bet) + '　·　남는 칩 ' + (hi - n)
    $('#commit').innerHTML =
      n === hi ? btn('hold', '올인 · 1초간 누르기', 'gold') : btn('bet', '확정', 'gold')
  }
  display()
  $('#range').oninput = display
  sheet.showModal()
  sheet.dataset.op = callOnly ? 'call' : 'raise'
}
document.addEventListener('pointerdown', (e) => {
  const el = e.target.closest('#peek,#hold')
  if (!el || !e.isPrimary || e.button !== 0) return
  e.preventDefault()
  el.setPointerCapture(e.pointerId)
  if (el.id === 'peek') {
    peek = el
    el.innerHTML = cards(s.Mine || [], me().Best || [])
    const rank=handName(s.Mine,s.Board)
    if(rank)$('#peekText').textContent='현재 · '+rank
  } else {
    el.classList.add('holding')
    holdTimer = setTimeout(() => {
      const n = +$('#range').value
      close()
      send(sheet.dataset.op, n)
    }, 1000)
  }
})
for (const event of ['pointerup', 'pointercancel', 'lostpointercapture', 'blur', 'pagehide'])
  window.addEventListener(event, () => {
    hide()
    stopHold()
  })
document.addEventListener('visibilitychange', () => {
  hide()
  stopHold()
  if (!document.hidden) send()
})
document.addEventListener('contextmenu', (e) => {
  if (e.target.closest('#peek,#hold')) e.preventDefault()
})
document.addEventListener('click', (e) => {
  const b = e.target.closest('button')
  if (!b || link?.busy || b.disabled) return
  if (b.dataset.seat != null) {
    selected = +b.dataset.seat
    document.querySelectorAll('[data-seat]').forEach((t) => t.classList.toggle('gold', t === b))
    $('#join').disabled = false
    return
  }
  if (b.dataset.remove != null) {
    if (confirm('이 자리를 비울까요?')) send('remove', 0, +b.dataset.remove)
    return
  }
  switch (b.id) {
    case 'ready':
      send('ready', me().Ready ? 0 : 1)
      break
    case 'join':
      formName = $('#nick').value
      send('join', 0, selected)
      break
    case 'reset':
      if (s.Phase === 'champion' || confirm('현재 경기를 끝내고 대기실로 돌아갈까요?')) send('reset')
      break
    case 'raise':
      wager(false)
      break
    case 'call':
      if (s.Call === me().Stack) wager(true)
      else send('call')
      break
    case 'bet': {
      const n = +$('#range').value
      close()
      send('raise', n)
      break
    }
    case 'cancel':
      close()
      break
    case 'fold':
    case 'start':
    case 'next':
      send(b.id)
      break
  }
})
try {
  link = await connect(
    'pockettable',
    Holdem,
    (state, op) => {
      if (state.Error) {
        notify(state.Error)
        return
      }
      s = state
      render()
      guide.update(s)
      audio?.update(s)
    },
    (msg) => {
      $('#connection').textContent = msg
      if (msg) hide()
    },
  )
} catch {
  notify('최신 브라우저에서 다시 열어 주세요.')
}
