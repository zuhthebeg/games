let api, run
export function prepare() {
  if (!api)
    api = new Promise((resolve, reject) => {
      if (window.YT?.Player) return resolve()
      window.onYouTubeIframeAPIReady = resolve
      const s = document.createElement('script')
      s.src = 'https://www.youtube.com/iframe_api'
      s.onerror = reject
      document.head.append(s)
      setTimeout(() => reject(Error('YouTube')), 12000)
    }).catch((e) => {
      api = null
      throw e
    })
  return api
}
const media = document.getElementById('player')
export function stop() {
  const r = run
  run = null
  if (!r) return
  clearTimeout(r.timer)
  try {
    r.player?.stopVideo()
    r.player?.destroy()
  } catch {}
  media.replaceChildren()
}
export async function update(state, send, warn) {
  const g = state.game
  if (state.stage !== 'live' || !g?.vid) return stop()
  const id = g.id,
    match = state.match
  if (run?.id === id && run.match === match) return
  stop()
  const r = (run = { id, match })
  const cmd = (op) => {
    if (r === run) send({ op, id, match })
  }
  if (g.phase === 'play' || document.hidden) {
    queueMicrotask(() => cmd('skip'))
    return
  }
  try {
    await prepare()
    if (r !== run) return
    const node = document.createElement('div')
    media.replaceChildren(node)
    r.player = new YT.Player(node, {
      videoId: g.vid,
      width: 480,
      height: 270,
      playerVars: { origin: location.origin, playsinline: 1, autoplay: 1, end: 30 },
      events: {
        onReady: (e) => {
          if (run === r) e.target.playVideo()
        },
        onAutoplayBlocked: () => {
          if (run === r) warn('노트북에서 ▶ 재생을 눌러 줘.')
        },
        onError: () => cmd('skip'),
        onStateChange: (e) => {
          if (run !== r) return
          if (e.data === 1 && !r.started) {
            r.started = Date.now()
            warn('')
            r.timer = setTimeout(() => cmd('ended'), 30000)
            cmd(document.hidden ? 'skip' : 'playing')
          }
          if (e.data === 0) cmd(r.started && Date.now() - r.started >= 29000 ? 'ended' : 'skip')
        },
      },
    })
  } catch {
    cmd('skip')
  }
}
