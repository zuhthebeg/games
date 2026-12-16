import { codes } from '../engine.js'
import { Flags } from './rules.mjs'
import { connect } from '../../lib/party/link.js'
let link
const $ = (id) => document.getElementById(id),
  main = $('screen')
const tv = !location.hash.startsWith('#p=')
const names = new Intl.DisplayNames(['ko'], { type: 'region' })
const country = (n) => names.of(codes[n].toUpperCase())
const esc = (x) => String(x).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
const flag = (i) =>
  '<div class="flag" style="background-position:' +
  ((i % 10) / 9) * 100 +
  '% ' +
  (Math.floor(i / 10) / 14) * 100 +
  '%"></div>'
document.body.className = tv ? 'tv' : 'phone'
$('who').textContent = tv ? '진행 · 관전' : '개인 승차권'
$('full').hidden = !tv || !document.fullscreenEnabled
$('full').onclick = () =>
  document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen()
let state,
  stamp = '',
  deadline = 0,
  seq = 0,
  picks = [],
  pending = null,
  sending = false,
  lastFlag = -1,
  disconnected = false
const round = () => (state.Round === 4 ? '급행 연장전' : state.Round + ' / 3 라운드')
const me = () => state.People?.find((p) => p.ID === state.Me)
const btn = (action, title, disabled = false) =>
  '<button id="' + action + '" ' + (disabled ? 'disabled' : '') + '>' + title + '</button>'
const active = () => state.People.filter((p) => p.Active)
const tally = () => active().filter((p) => p.Done).length + ' / ' + active().length + '명 제출'
function people() {
  const sorted = [...(state.People || [])]
  if (state.Phase === 'result') sorted.sort((a, b) => b.Score - a.Score || b.Bonus - a.Bonus)
  return (
    '<div class="people">' +
    sorted
      .map((p) => {
        let note = p.Ready ? '준비 완료' : '준비 중'
        if (state.Phase === 'pick') note = !p.Active ? '관전' : p.Done ? '제출 완료' : '선택 중'
        if (!p.Online) note = '연결 대기'
        if (state.Phase === 'review' || state.Phase === 'result') {
          const n = state.Phase === 'review' && p.Active ? '이번 +' + p.Hits + '　' : ''
          note = n + p.Score + '점' + (state.Round === 4 && p.Active ? ' · 연장 ' + p.Bonus : '')
        }
        return (
          '<div class="person row ' +
          (p.ID === state.Me ? 'mine' : '') +
          '"><span>' +
          esc(p.Name) +
          '</span><b>' +
          note +
          '</b>' +
          (tv && state.Phase === 'lobby'
            ? '<button class="minor" data-kick="' + p.ID + '" aria-label="내보내기">×</button>'
            : '') +
          '</div>'
        )
      })
      .join('') +
    '</div>'
  )
}
function lobby() {
  if (!tv)
    return (
      '<h1>' +
      esc(me().Name) +
      '</h1>' +
      people() +
      (me().Ready ? '<p>큰 화면을 봐 주세요</p>' : btn('ready', '준비 완료')) +
      '<button id="leave" class="minor">나가기</button>'
    )
  const qr =
    '<img class="qr" data-invite="' +
    new URL(link.invite).hash +
    '" src="' +
    link.qr +
    '" alt="폰 입장 QR"><button class="minor" id="share">참가 링크 복사</button>'
  const count = state.People?.length || 0
  return (
    '<div class="split"><div class="panel"><h2>폰으로 QR을 찍어 탑승</h2><p>진행 화면은 열어 두세요.</p>' +
    qr +
    '</div><div><h1>같이 타기　<em>' +
    count +
    ' / 8</em></h1><p>TV로 10개를 기억하고<br>각자 폰에서 5개를 찾으세요.</p>' +
    people() +
    btn('start', '3라운드 출발 →', count < 2 || state.People.some((p) => !p.Ready || !p.Online)) +
    '</div></div>'
  )
}
function board(review) {
  return (
    '<div class="board">' +
    state.Board.map((id, i) => {
      const has = picks.includes(i),
        correct = state.Answer?.includes(id)
      const style = review
        ? correct
          ? has
            ? 'yes'
            : 'missed'
          : has
            ? 'no'
            : 'dim'
        : has
          ? 'selected'
          : ''
      const icon = review ? (correct ? (has ? '✓' : '○') : has ? '×' : '') : has ? '✓' : ''
      const tag = tv ? 'div' : 'button'
      return (
        '<' +
        tag +
        ' data-idx="' +
        i +
        '" class="tile ' +
        style +
        '" aria-label="' +
        (i + 1) +
        '번" aria-pressed="' +
        has +
        '" ' +
        (!review && (me()?.Done || sending) ? 'disabled' : '') +
        '>' +
        flag(id) +
        (icon ? '<s>' + icon + '</s>' : '') +
        '</' +
        tag +
        '>'
      )
    }).join('') +
    '</div>'
  )
}
function handset() {
  const done = me().Done
  return (
    '<div class="hand"><div class="row"><b>' +
    round() +
    '</b><span class="clock" id="left"></span></div>' +
    board(false) +
    '<div class="track"><div id="bar"></div></div>' +
    btn(
      'submit',
      done
        ? '제출 완료 · 결과 대기'
        : sending
          ? '전송 중…'
          : picks.length === 5
            ? '5개 제출하고 잠그기'
            : 5 - picks.length + '개 더 선택',
      done || sending || picks.length !== 5,
    ) +
    '<div id="boardnote">' +
    (done ? tally() : seq > state.Seq ? '선택 저장 중…' : '다시 누르면 선택 해제') +
    '</div></div>'
  )
}
function review() {
  if (!tv && me().Active)
    return (
      '<div class="hand"><h2>' +
      round() +
      '　<em>' +
      me().Hits +
      ' / 5점</em></h2>' +
      board(true) +
      '<p>✓ 정답　○ 놓침　× 오답</p><div id="detail">국기를 눌러 나라 이름 확인</div><b>합계 ' +
      me().Score +
      '점' +
      (state.Round === 4 ? ' · 연장 ' + me().Bonus + '점' : '') +
      '</b></div>'
    )
  const next =
    state.Round < 3
      ? '다음 라운드 →'
      : state.Round === 3 &&
          state.People.filter((p) => p.Score === Math.max(...state.People.map((x) => x.Score))).length > 1
        ? '공동 1위 급행전 →'
        : '최종 결과 →'
  return (
    '<div class="review"><h2>' +
    round() +
    ' · 정답 공개</h2><div class="answer">' +
    state.Answer.map(
      (n, i) =>
        '<article>' + flag(n) + country(n) + '<small>' + state.Counts[i] + '명 정답</small></article>',
    ).join('') +
    '</div>' +
    people() +
    (tv ? btn('next', next) : '') +
    '</div>'
  )
}
function draw() {
  const p = state.Phase
  document.body.classList.toggle('dark', !tv && ['count', 'watch'].includes(p))
  lastFlag = -1
  let html = ''
  if (p === 'join')
    html =
      '<form id="joinform" class="panel stack"><h1>같이 타기</h1><input id="nickname" maxlength="8" autocomplete="nickname" placeholder="별명 1~8자" required>' +
      btn('join', '탑승하기') +
      '</form>'
  if (p === 'lobby') html = lobby()
  if (p === 'watch' || p === 'count') {
    if (!tv) html = '<h2>큰 화면을 봐 주세요</h2><p>' + round() + (me().Active ? '' : ' · 관전') + '</p>'
    else if (p === 'count')
      html =
        '<h1>' +
        round() +
        '</h1><h2>국기 10개 · ' +
        (state.Round === 4 ? '한 바퀴' : '세 바퀴') +
        '</h2><div class="clock number" id="left"></div>'
    else
      html =
        '<div id="caption"></div><div class="hero" id="hero"></div><div class="ticks" id="ticks"></div>'
  }
  if (p === 'pick')
    html = tv
      ? '<div class="split">' +
        board(false) +
        '<div><h2>' +
        round() +
        '</h2><div class="clock" id="left"></div><div class="track"><div id="bar"></div></div><b>' +
        tally() +
        '</b>' +
        people() +
        '</div></div>'
      : me().Active
        ? handset()
        : '<h2>연장전 관전 중</h2>' + tally() + people()
  if (p === 'review') html = review()
  if (p === 'result') {
    const winners = state.People.filter((p) => state.Winners.includes(p.ID)).map((p) => esc(p.Name))
    html =
      '<div class="end"><h2>' +
      (winners.length > 1 ? '공동 우승' : '우승') +
      '</h2><h1><em>' +
      winners.join(' · ') +
      '</em></h1>' +
      people() +
      (tv ? btn('reset', '다시 대기실로') : '<p>다음 출발까지 기다려 주세요.</p>') +
      '</div>'
  }
  main.innerHTML =
    html +
    (tv && !['lobby', 'result'].includes(p) ? '<button class="minor" id="abort">경기 중단</button>' : '')

  if ($('joinform'))
    $('joinform').onsubmit = (e) => {
      e.preventDefault()
      send('join', { Name: $('nickname').value })
    }
  paint()
}
function paint() {
  if (!state) return
  const left = Math.max(0, deadline - performance.now()),
    sec = Math.ceil(left / 1000),
    extra = state.Round === 4
  if ($('left')) $('left').textContent = sec + (state.Phase === 'pick' ? '초' : '')
  if ($('bar')) $('bar').style.transform = 'scaleX(' + Math.min(1, left / (extra ? 30000 : 60000)) + ')'
  if ($('hero')) {
    const n = (extra ? 10 : 30) - sec
    if (n === lastFlag) return
    lastFlag = n
    if (sec === 0) {
      $('hero').innerHTML = '폰을 확인하세요'
      return
    }
    $('hero').innerHTML = flag(state.Seen[n % 10])
    $('caption').textContent =
      round() +
      '　·　' +
      (1 + Math.floor(n / 10)) +
      ' / ' +
      (extra ? 1 : 3) +
      ' 바퀴　　' +
      ((n % 10) + 1) +
      ' / 10'
    $('ticks').innerHTML = Array.from(
      { length: 10 },
      (_, i) => '<i class="' + (i <= n % 10 ? 'lit' : '') + '"></i>',
    ).join('')
  }
}
function accept(s, op) {
  if (s.Error) {
    $('error').textContent = s.Error
    sending = false
    return
  }
  if (disconnected || op.Action) $('error').textContent = ''
  disconnected = false
  const old = state
  state = s
  if (s.Round !== old?.Round || s.Phase !== 'pick' || s.Seq >= seq) {
    seq = s.Seq || 0
    picks = s.Picks || []
    if (me()?.Done || s.Phase !== 'pick' || (!pending && !link.busy)) sending = false
  }
  const end = performance.now() + s.Left
  if (s.Phase !== old?.Phase || Math.abs(end - deadline) > 100) deadline = end
  const key = JSON.stringify([s.Phase, s.Round, s.Me, s.People, s.Revision, s.Seq])
  if (key !== stamp || (op.Action && s.Phase !== 'join')) {
    stamp = key
    draw()
  }
}
function send(Action, data = {}) {
  pending = { Action, Revision: state?.Revision, Round: state?.Round, ...data }
  run()
}
function run() {
  if (!pending || link.busy) return
  const op = pending
  pending = null
  link.send(op)
}
main.onclick = (e) => {
  const b = e.target.closest('button')
  if (!b || b.disabled) return
  if (b.dataset.kick) {
    if (confirm('이 참가자를 대기실에서 내보낼까요?')) send('remove', { ID: +b.dataset.kick })
    return
  }
  if (b.dataset.idx !== undefined) {
    const i = +b.dataset.idx
    if (state.Phase === 'review') {
      $('detail').textContent =
        country(state.Board[i]) + (state.Answer.includes(state.Board[i]) ? ' · 정답' : ' · 오답')
      return
    }
    if (state.Phase !== 'pick' || me().Done || sending) return
    if (picks.includes(i)) picks = picks.filter((x) => x !== i)
    else if (picks.length < 5) picks = [...picks, i]
    else return
    seq++
    send('save', { Seq: seq, Picks: picks })
    draw()
    return
  }
  if (b.id === 'submit' && !sending && picks.length === 5) {
    sending = true
    seq++
    send('submit', { Seq: seq, Picks: picks })
    draw()
    return
  }
  if (b.id === 'abort' && confirm('점수를 지우고 대기실로 돌아갈까요?')) send('reset')
  if (['ready', 'leave', 'next', 'start', 'reset'].includes(b.id)) send(b.id)
}
const image = new Image()
image.src = '../flags.webp'
try {
  await image.decode()
  link = await connect(
    'flagtrip',
    Flags,
    (s, op = {}) => {
      accept(s, op)
      run()
    },
    (msg) => {
      disconnected = !!msg
      $('error').textContent = msg
    },
  )
  setInterval(paint, 50)
} catch {
  $('error').textContent = '연결하지 못했어요. 최신 브라우저로 다시 열어 주세요.'
}
