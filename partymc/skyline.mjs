import { position } from './tower.mjs?v=high1'
const hues = [168, 32, 280, 349, 195, 60, 222, 112]
function block([x, w], i, move = false) {
  return (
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
  )
}
function status(p) {
  return p.last === 'miss'
    ? '다시 도전!'
    : p.combo
      ? 'PERFECT × ' + p.combo + (p.combo >= 3 ? ' ✦' : '')
      : p.floor + '층'
}
export function towerScreen(g, phone, esc) {
  const { phase, seconds, people, me } = g,
    best = Math.max(...people.map((p) => p.score))
  const clock =
    '<div class="towerClock"><small>탑쌓기　/　최고층 대결</small><b class="' +
    (seconds <= 10 ? 'goldTime' : '') +
    '">' +
    (phase === 'result' ? '종료' : seconds + '초') +
    '</b></div>'
  if (phone && me >= 0 && phase !== 'result') {
    const p = people[me]
    return (
      clock +
      '<button id="skyDrop" aria-label="블록 놓기" style="--h:' +
      hues[me] +
      '" ' +
      (phase === 'play' ? '' : 'disabled') +
      '>' +
      '<span>' +
      p.floor +
      '층　·　최고 <b>' +
      p.score +
      '층</b></span>' +
      p.layers.map((v, i) => block(v, i)).join('') +
      (phase === 'play' ? block([position(p, 0), p.layers.at(-1)[1]], p.layers.length, true) : '') +
      '<strong>' +
      (phase === 'count' ? seconds : status(p)) +
      '</strong></button>' +
      '<p class="skyTip">' +
      (p.last === 'miss' ? '최고 기록은 그대로야. 다시 탭!' : '블록이 겹칠 때 탑을 탭!') +
      '</p>'
    )
  }
  return (
    clock +
    '<div class="city">' +
    people
      .map((p, i) => {
        const crown = best && p.score === best ? '★ ' : ''
        return (
          '<section style="--h:' +
          hues[i] +
          '"><strong>' +
          crown +
          p.score +
          '층</strong><div class="skyTrack">' +
          p.layers.map((v, j) => block(v, j)).join('') +
          '</div><b>' +
          esc(p.name) +
          '</b><small>' +
          status(p) +
          '</small></section>'
        )
      })
      .join('') +
    '</div>'
  )
}
let frame, turn, started, notes
function chime(p) {
  if (notes?.state !== 'running') return
  const osc = notes.createOscillator(),
    gain = notes.createGain(),
    t = notes.currentTime
  osc.frequency.value = p.last === 'miss' ? 160 : 330 * 2 ** (Math.min(12, p.combo * 2) / 12)
  gain.gain.setValueAtTime(0.08, t)
  gain.gain.exponentialRampToValueAtTime(0.001, t + 0.18)
  osc.connect(gain).connect(notes.destination)
  osc.start()
  osc.stop(t + 0.19)
}
export function animateTower(s, phone, send, busy) {
  cancelAnimationFrame(frame)
  const pad = document.getElementById('skyDrop'),
    moving = document.getElementById('crane')
  if (!phone || !pad || !moving) {
    turn = null
    return
  }
  const p = s.game.people[s.game.me],
    id = s.match + ':' + p.seq
  // Other players and clock ticks re-render the lobby; never restart our block.
  if (turn !== id) {
    if (turn) chime(p)
    turn = id
    started = performance.now()
  }
  let ms
  function draw() {
    ms = Math.max(0, Math.round(performance.now() - started))
    moving.style.left = position(p, ms) / 3 + '%'
    frame = requestAnimationFrame(draw)
  }
  draw()
  function drop() {
    if (busy() || ms < 120) return
    try {
      notes ??= new AudioContext()
      if (notes.state === 'suspended') notes.resume().catch(() => {})
    } catch {}
    send({ op: 'drop', seq: p.seq, ms, match: s.match })
    cancelAnimationFrame(frame)
    moving.style.opacity = '.65'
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
}
