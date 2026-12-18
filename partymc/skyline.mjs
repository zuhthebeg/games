import { position } from './tower.mjs?v=turn1'
const hues = [168, 32, 280, 349, 195, 60, 222, 112]
const id = (s) => [s.match, s.game.rev, s.game.me].join('/')
export function updateClock(s) {
  const clock = document.getElementById('skyTime')
  if (!clock || clock.dataset.state !== id(s)) return false
  clock.textContent = s.game.phase === 'result' ? '종료' : s.game.seconds + '초'
  return true
}
export function towerScreen(s, phone, esc) {
  const g = s.game,
    { turn, people, me, phase } = g,
    p = people[turn]
  const title = esc(p.name),
    playing = phase === 'play',
    mine = turn === me
  const order = people
    .map(
      (q, i) =>
        '<div class="skyName ' +
        (turn === i && phase !== 'result' ? 'now' : '') +
        '"><span>' +
        esc(q.name) +
        '</span><b>' +
        (i > turn ? '대기' : q.score + '층') +
        '</b></div>',
    )
    .join('')
  const clock =
    '<div class="towerClock"><b>탑쌓기　' +
    (turn + 1) +
    ' / ' +
    people.length +
    '</b><b id="skyTime" data-state="' +
    id(s) +
    '">' +
    (phase === 'result' ? '종료' : g.seconds + '초') +
    '</b></div>'
  if (phase === 'result') return clock + '<div class="panel">' + order + '</div>'
  if (phone)
    return (
      clock +
      '<div class="panel center"><h2>' +
      (mine ? '내 차례' : title + ' 도전 중') +
      '</h2>' +
      (mine
        ? '<button id="skyDrop" ' +
          (playing ? '' : 'disabled') +
          '>' +
          (playing ? '블록 놓기' : 'TV를 봐 주세요') +
          '</button><p>현재 ' +
          p.floor +
          '층 · 최고 ' +
          p.score +
          '층</p>'
        : '<p>' +
          (me === turn + 1
            ? '다음은 내 차례야.'
            : me > turn
              ? '잠시 기다려 줘.'
              : '내 기록 ' + people[me].score + '층') +
          '</p>') +
      order +
      '</div>'
    )
  const block = ([x, w], i, move = false) =>
    '<i ' +
    (move ? 'id="crane"' : '') +
    ' style="left:' +
    x / 3 +
    '%;width:' +
    w / 3 +
    '%;bottom:' +
    (5 + i * 5.7) +
    '%;--row:' +
    i +
    '"></i>'
  return (
    clock +
    '<div class="skyRace"><button id="skyField" aria-label="블록 놓기" style="--h:' +
    hues[turn] +
    '" ' +
    (playing ? '' : 'disabled') +
    '><strong>' +
    title +
    ' · ' +
    p.floor +
    '층</strong><span>' +
    (phase === 'count'
      ? '잠시 후 시작'
      : p.last === 'miss'
        ? '다시 도전!'
        : p.combo
          ? 'PERFECT × ' + p.combo
          : '최고 ' + p.score + '층') +
    '</span>' +
    p.layers.map((v, i) => block(v, i)).join('') +
    (playing ? block([0, p.layers.at(-1)[1]], p.layers.length, true) : '') +
    '</button><div>' +
    order +
    '<p>폰 탭 · 스페이스바</p></div></div>'
  )
}
// Estimate host time using the midpoint of an acknowledged request.
// No wall clock agreement between the phone and laptop is required.
let offset,
  best = Infinity,
  frame,
  close,
  probe,
  sound
export function syncTower(s, ack) {
  const now = performance.now()
  if (ack?.op === 'syncTower' || ack?.op === 'drop') {
    const rtt = now - ack.sent
    if (rtt >= 0 && rtt < best && rtt < 600) {
      best = rtt
      offset = s.game.now - (now + ack.sent) / 2
    }
  }
  if (offset == null) offset = s.game.now - now
}
function ding(p) {
  if (sound?.state !== 'running') return
  const osc = sound.createOscillator(),
    gain = sound.createGain(),
    t = sound.currentTime
  osc.frequency.value = p.last === 'miss' ? 160 : 330 * 2 ** (Math.min(12, p.combo * 2) / 12)
  gain.gain.setValueAtTime(0.07, t)
  gain.gain.exponentialRampToValueAtTime(0.001, t + 0.16)
  osc.connect(gain).connect(sound.destination)
  osc.start()
  osc.stop(t + 0.17)
}
export function animateTower(s, phone, send, busy) {
  cancelAnimationFrame(frame)
  close?.()
  const pad = document.getElementById(phone ? 'skyDrop' : 'skyField')
  if (!pad) {
    probe = null
    return
  }
  const { match, game: g } = s,
    p = g.people[g.turn],
    turn = g.turn
  if (phone && probe !== match + ':' + turn) {
    probe = match + ':' + turn
    best = Infinity
    if (!busy()) send({ op: 'syncTower', match, turn, sent: performance.now() })
  }
  if (g.phase !== 'play') return
  const moving = document.getElementById('crane')
  let shown
  if (!phone) {
    function draw() {
      shown = Date.now()
      moving.style.transform =
        'translate3d(' + (position(p, Math.max(0, shown - p.at)) * 100) / p.layers.at(-1)[1] + '%,0,0)'
      frame = requestAnimationFrame(draw)
    }
    draw()
  }
  if (phone && p.seq) ding(p)
  function drop() {
    if (busy()) return
    if (phone)
      try {
        sound ??= new AudioContext()
        if (sound.state === 'suspended') sound.resume().catch(() => {})
      } catch {}
    const sent = performance.now()
    send({ op: 'drop', seq: p.seq, turn, at: phone ? Math.round(sent + offset) : shown, sent, match })
  }
  pad.onpointerdown = (e) => {
    if (e.isPrimary && e.button === 0) {
      e.preventDefault()
      drop()
    }
  }
  pad.onclick = (e) => {
    if (!e.detail) drop()
  }
  if (!phone) {
    const key = (e) => {
      if (
        e.code !== 'Space' ||
        e.target.closest?.('input,textarea,select,button:not(#skyField),[contenteditable]')
      )
        return
      e.preventDefault()
      if (!e.repeat) drop()
    }
    document.addEventListener('keydown', key)
    close = () => document.removeEventListener('keydown', key)
  }
}
