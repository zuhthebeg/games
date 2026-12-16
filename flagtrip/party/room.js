import {t,locale} from '../i18n.js?v=2'
import { codes } from '../engine.js'
import { Flags } from './rules.mjs?v=2'
import { connect } from '../../lib/party/link.js?v=2'
let link
const $ = (id) => document.getElementById(id),
  main = $('screen')
const tv = !location.hash.startsWith('#p=')
const names = new Intl.DisplayNames([locale], { type: 'region' })
const country = (n) => names.of(codes[n].toUpperCase())
const esc = (x) => String(x).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
const flag = (i) =>
  '<div class="flag" style="background-position:' +
  ((i % 10) / 9) * 100 +
  '% ' +
  (Math.floor(i / 10) / 14) * 100 +
  '%"></div>'
document.body.className = tv ? 'tv' : 'phone'
$('who').textContent = tv ? t('host') : t('ticket')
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
const round = () => (state.Round === 4 ? t('overtime') : t('roundOf',state.Round,3))
const me = () => state.People?.find((p) => p.ID === state.Me)
const btn = (action, title, disabled = false) =>
  '<button id="' + action + '" ' + (disabled ? 'disabled' : '') + '>' + title + '</button>'
const active = () => state.People.filter((p) => p.Active)
const tally = () => t('tally',active().filter((p) => p.Done).length,active().length)
function people() {
  const sorted = [...(state.People || [])]
  if (state.Phase === 'result') sorted.sort((a, b) => b.Score - a.Score || b.Bonus - a.Bonus)
  return (
    '<div class="people">' +
    sorted
      .map((p) => {
        let note = p.Ready ? t('ready') : t('waiting')
        if (state.Phase === 'pick') note = !p.Active ? t('spectate') : p.Done ? t('done') : t('choosing')
        if (!p.Online) note = t('offline')
        if (state.Phase === 'review' || state.Phase === 'result') {
          const n = state.Phase === 'review' && p.Active ? t('earned',p.Hits)+'　' : ''
          note = n + t('points',p.Score) + (state.Round === 4 && p.Active ? ' · '+t('bonus')+' ' + p.Bonus : '')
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
            ? '<button class="minor" data-kick="' + p.ID + '" aria-label="'+t('kick')+'">×</button>'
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
      (me().Ready ? '<p>'+t('look')+'</p>' : btn('ready', t('ready'))) +
      '<button id="leave" class="minor">'+t('leave')+'</button>'
    )
  const qr =
    '<img class="qr" data-invite="' +
    new URL(link.invite).hash +
    '" src="' +
    link.qr +
    '" alt="'+t('qr')+'"><button class="minor" id="share">'+t('copy')+'</button>'
  const count = state.People?.length || 0
  return (
    '<div class="split"><div class="panel"><h2>'+t('scan')+'</h2><p>'+t('keep')+'</p>' +
    qr +
    '</div><div><h1>'+t('party')+'　<em>' +
    count +
    ' / 8</em></h1><p>'+t('partyIntro')+'</p>' +
    people() +
    btn('start', t('startParty')+' →', count < 2 || state.People.some((p) => !p.Ready || !p.Online)) +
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
        t('tile',i+1) +
        '" aria-pressed="' +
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
        ? t('locked')
        : sending
          ? t('sending')
          : picks.length === 5
            ? t('lock')
            : t('choose',5-picks.length),
      done || sending || picks.length !== 5,
    ) +
    '<div id="boardnote">' +
    (done ? tally() : seq > state.Seq ? t('saving') : t('undo')) +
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
      ' / 5</em></h2>' +
      board(true) +
      '<p>✓ '+t('right')+'　○ '+t('miss')+'　× '+t('wrong')+'</p><div id="detail">'+t('tap')+'</div><b>'+t('total')+' ' +
      t('points',me().Score) +
      (state.Round === 4 ? ' · '+t('bonus')+' ' + me().Bonus : '') +
      '</b></div>'
    )
  const next =
    state.Round < 3
      ? t('next')+' →'
      : state.Round === 3 &&
          state.People.filter((p) => p.Score === Math.max(...state.People.map((x) => x.Score))).length > 1
        ? t('tie')+' →'
        : t('final')+' →'
  return (
    '<div class="review"><h2>' +
    round() +
    ' · '+t('reveal')+'</h2><div class="answer">' +
    state.Answer.map(
      (n, i) =>
        '<article>' + flag(n) + country(n) + '<small>' + t('hits',state.Counts[i])+'</small></article>',
    ).join('') +
    '</div>' +
    people() +
    (tv ? btn('next', next) : '') +
    '</div>'
  )
}
function draw() {
  const p = state.Phase; $('lang').hidden=!['join','lobby'].includes(p)
  document.body.classList.toggle('dark', !tv && ['count', 'watch'].includes(p))
  lastFlag = -1
  let html = ''
  if (p === 'join')
    html =
      '<form id="joinform" class="panel stack"><h1>'+t('party')+'</h1><input id="nickname" maxlength="8" autocomplete="nickname" placeholder="'+t('nickname')+'" required>' +
      btn('join', t('join')) +
      '</form>'
  if (p === 'lobby') html = lobby()
  if (p === 'watch' || p === 'count') {
    if (!tv) html = '<h2>'+t('look')+'</h2><p>' + round() + (me().Active ? '' : ' · '+t('spectate')+'') + '</p>'
    else if (p === 'count')
      html =
        '<h1>' +
        round() +
        '</h1><h2>'+t('ten')+' · ' +
        t('laps',state.Round===4?1:3) +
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
        : '<h2>'+t('spectating')+'</h2>' + tally() + people()
  if (p === 'review') html = review()
  if (p === 'result') {
    const winners = state.People.filter((p) => state.Winners.includes(p.ID)).map((p) => esc(p.Name))
    html =
      '<div class="end"><h2>' +
      (winners.length > 1 ? t('sharedWin') : t('win')) +
      '</h2><h1><em>' +
      winners.join(' · ') +
      '</em></h1>' +
      people() +
      (tv ? btn('reset', t('reset')) : '<p>'+t('waitNext')+'</p>') +
      '</div>'
  }
  main.innerHTML =
    html +
    (tv && !['lobby', 'result'].includes(p) ? '<button class="minor" id="abort">'+t('abort')+'</button>' : '')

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
  if ($('left')) $('left').textContent = state.Phase==='pick'?t('seconds',sec):sec
  if ($('bar')) $('bar').style.transform = 'scaleX(' + Math.min(1, left / (extra ? 30000 : 60000)) + ')'
  if ($('hero')) {
    const n = (extra ? 10 : 30) - sec
    if (n === lastFlag) return
    lastFlag = n
    if (sec === 0) {
      $('hero').innerHTML = t('phone')
      return
    }
    $('hero').innerHTML = flag(state.Seen[n % 10])
    $('caption').textContent =
      round() +
      '　·　' +
      t('lap',1+Math.floor(n/10),extra?1:3)+'　　' +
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
    $('error').textContent = t(s.Error)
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
    if (confirm(t('kickPrompt'))) send('remove', { ID: +b.dataset.kick })
    return
  }
  if (b.dataset.idx !== undefined) {
    const i = +b.dataset.idx
    if (state.Phase === 'review') {
      $('detail').textContent =
        country(state.Board[i]) + (state.Answer.includes(state.Board[i]) ? ' · '+t('right')+'' : ' · '+t('wrong')+'')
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
  if (b.id === 'abort' && confirm(t('abortPrompt'))) send('reset')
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
    }, t,
  )
  setInterval(paint, 50)
} catch {
  $('error').textContent = t('fail')
}
