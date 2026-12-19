import { t } from './lang.mjs?v=i18n1'
import { position, place, turnMs } from './tower.mjs?v=live1'
const hues = [168, 32, 280, 349, 195, 60, 222, 112]
const id = (s) => [s.match, s.game.rev, s.game.me].join('/')
export function updateClock(s, force = false) {
  const clock = document.getElementById('skyTime')
  if (!clock || (!force && clock.dataset.state !== id(s))) return false
  clock.textContent = s.game.phase === 'result' ? t('종료') : s.game.seconds + t('초')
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
        (i > turn ? t('대기') : q.score + t('층')) +
        '</b></div>',
    )
    .join('')
  const clock =
    '<div class="towerClock"><b>' +
    t('탑쌓기') +
    '　' +
    (turn + 1) +
    ' / ' +
    people.length +
    '</b><b id="skyTime" data-state="' +
    id(s) +
    '">' +
    (phase === 'result' ? t('종료') : g.seconds + t('초')) +
    '</b></div>'
  if (phase === 'result') return clock + '<div class="panel">' + order + '</div>'
  if (phone && !mine)
    return (
      clock +
      '<div class="panel center"><h2>' +
      (title + ' ' + t('도전 중')) +
      '</h2>' +
      ('<p>' +
        (me === turn + 1
          ? t('다음은 내 차례야.')
          : me > turn
            ? t('잠시 기다려 줘.')
            : t('내 기록') + ' ' + people[me].score + t('층')) +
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
    '<div class="skyRace"><button id="skyField" aria-label="' +
    t('블록 놓기') +
    '" style="--h:' +
    hues[turn] +
    '" ' +
    (playing && phone ? '' : 'disabled') +
    '><strong>' +
    title +
    ' · ' +
    p.floor +
    t('층') +
    '</strong><span>' +
    (phase === 'count'
      ? t('잠시 후 시작')
      : p.last === 'miss'
        ? t('다시 도전!')
        : p.combo
          ? 'PERFECT × ' + p.combo
          : t('최고') + ' ' + p.score + t('층')) +
    '</span>' +
    p.layers.map((v, i) => block(v, i)).join('') +
    (playing ? block([0, p.layers.at(-1)[1]], p.layers.length, true) : '') +
    '</button><div>' +
    order +
    (phone ? '<p>' + t('탑을 탭해서 놓기') + '</p>' : '<p>' + t('● 실시간 중계') + '</p>') +
    '</div></div>'
  )
}

let frame, sound, local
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

// Draw and collide on the handset. Echoes only advance the acknowledged
// prefix; a late snapshot must never rewind a block already on screen.
export function animateTower(s, phone) {
  cancelAnimationFrame(frame)
  const pad = document.getElementById('skyField')
  if (!pad || s.game.phase !== 'play') {
    local = null
    return
  }
  const g = s.game,
    turn = g.turn,
    remote = g.people[turn]
  if (!phone) {
    const moving = document.getElementById('crane')
    function draw() {
      move(moving, remote, Date.now() - remote.at)
      frame = requestAnimationFrame(draw)
    }
    draw()
  }
}
function move(el, p, ms) {
  el.style.transform = 'translate3d(' + (position(p, ms) * 100) / p.layers.at(-1)[1] + '%,0,0)'
}
export function handset(s, send, busy, esc) {
  const g = s.game
  if (!g || s.kind !== 'tower' || s.stage !== 'live' || g.phase !== 'play' || g.turn !== g.me) {
    local = null
    return false
  }
  const remote = g.people[g.me],
    key = s.match + ':' + g.turn
  function flush() {
    if (!busy() && local?.pending.length) send(local.pending[0])
  }
  if (local?.key === key && document.getElementById('skyField') && remote.seq <= local.p.seq) {
    local.pending = local.pending.filter((cmd) => cmd.seq >= remote.seq)
    local.end = performance.now() + Math.max(0, g.remaining)
    local.seconds = g.seconds
    updateClock(s, true)
    flush()
    return true
  }
  cancelAnimationFrame(frame)
  const p = structuredClone(remote)
  local = { p, key, seconds: g.seconds, pending: [], end: performance.now() + g.remaining }
  const holder = document.getElementById('app')
  let start, ms, moving
  function paint() {
    const people = g.people.slice()
    people[g.turn] = p
    holder.innerHTML = towerScreen({ ...s, game: { ...g, people, seconds: local.seconds } }, true, esc)
    const pad = document.getElementById('skyField')
    moving = document.getElementById('crane')
    start = performance.now()
    ms = 0
    move(moving, p, ms)
    pad.onpointerdown = (e) => {
      if (e.isPrimary && e.button === 0) {
        e.preventDefault()
        drop()
      }
    }
    pad.onclick = (e) => {
      if (!e.detail) drop()
    }
  }
  function drop() {
    if (ms < 100 || performance.now() >= local.end || p.elapsed + ms > turnMs || local.pending.length >= 16)
      return
    local.pending.push({ op: 'drop', match: s.match, turn: g.turn, seq: p.seq, ms })
    place(p, ms, performance.now())
    paint()
    flush()
    try {
      sound ??= new AudioContext()
      if (sound.state === 'suspended') sound.resume().catch(() => {})
      ding(p)
    } catch {}
  }
  function draw() {
    ms = Math.min(turnMs, Math.max(0, Math.round(performance.now() - start)))
    move(moving, p, ms)
    frame = requestAnimationFrame(draw)
  }
  paint()
  draw()
  return true
}
