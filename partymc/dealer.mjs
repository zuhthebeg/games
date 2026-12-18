// Use only the host's public table view, never the shoe or an unrevealed card.
export function soundEvents(before, g) {
  const effects = []
  if (!g) return effects
  if (!before || before.round !== g.round) before = null
  if (before && g.people.some((p, i) => p.locked && !before.people[i]?.locked)) effects.push('chip')
  if (
    before &&
    (g.dealer.length > before.dealer.length ||
      g.people.some((p, i) => p.hand.length > before.people[i].hand.length))
  )
    effects.push('card')
  if (before && g.people.some((p, i) => p.note === '버스트' && before.people[i].note !== '버스트'))
    effects.push('bust')
  if (before?.phase !== g.phase) {
    if (g.phase === 'result') effects.push('flip')
    if(g.phase==='bet')effects.push('card')
    if (g.phase === 'result')
      effects.push(
        g.people.some((p) => p.change > 0) ? 'win' : g.people.every((p) => !p.change) ? 'draw' : 'lose',
      )
  }
  return effects
}
export function dealerLine(g) {
  if (['deal', 'bet'].includes(g.phase)) return g.phase
  if (g.phase !== 'result') return
  const winners = g.people.filter((p) => p.change > 0)
  if (winners.some((p) => p.note === '블랙잭')) return 'blackjack'
  if (winners.length) return 'player-win'
  if (g.people.every((p) => !p.change)) return 'push'
  if (g.people.every((p) => p.note === '버스트')) return 'bust'
  return g.people.every((p) => p.change < 0) ? 'dealer-win' : undefined
}
const notes = {
  chip: [2180, 3280],
  wake: [660, 988],
  win: [523, 659, 784, 1047],
  draw: [440, 440],
  lose: [330, 220],
  bust: [294, 147],
  flip: [930, 620],
  card: [4700],
}
export function dealerAudio() {
  let ctx,
    voice,
    gender = 'female'
  const cache = new Map(),
    active = new Set()
  function unlock() {
    try {
      ctx ??= new (window.AudioContext || window.webkitAudioContext)()
      if (ctx.state !== 'running') ctx.resume().catch(() => {})
    } catch {}
  }
  function stopVoice() {
    if (voice) {
      voice.onended = null
      voice.stop()
      voice = null
    }
  }
  function load(name) {
    const key = name.startsWith('bj:')?'../party21/en/'+name.slice(3)+'.mp3':name.startsWith('dj:')?'../songquiz/voice/'+name.slice(3)+'.mp3':'../blackjack/sounds/'+name + (gender === 'female' ? '-ko-f' : '')+'.ogg?v=3'
    if (!cache.has(key))
      cache.set(
        key,
        fetch(key)
          .then((r) => {
            if (!r.ok) throw Error()
            return r.arrayBuffer()
          })
          .then((b) => ctx.decodeAudioData(b))
          .catch(() => {
            cache.delete(key)
            return null
          }),
      )
    return cache.get(key)
  }
  function effect(type) {
    if (ctx?.state !== 'running') return
    const card = type === 'card'
    notes[type].forEach((f, i) => {
      const t = ctx.currentTime + i * 0.075,
        g = ctx.createGain(),
        d = card ? 0.14 : 0.23
      const src = card ? ctx.createBufferSource() : ctx.createOscillator()
      if (card) {
        src.buffer = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * d), ctx.sampleRate)
        const data = src.buffer.getChannelData(0)
        for (let j = 0; j < data.length; j++) data[j] = Math.random() * 2 - 1
        const band = ctx.createBiquadFilter()
        band.type = 'bandpass'
        band.frequency.setValueAtTime(f, t)
        band.frequency.exponentialRampToValueAtTime(630, t + d)
        src.connect(band).connect(g)
      } else {
        src.frequency.value = f
        src.connect(g)
      }
      g.gain.setValueAtTime(0.0001, t)
      g.gain.exponentialRampToValueAtTime(card ? 0.26 : 0.064, t + 0.009)
      g.gain.exponentialRampToValueAtTime(0.0001, t + d)
      active.add(src)
      src.onended = () => active.delete(src)
      g.connect(ctx.destination)
      src.start(t)
      src.stop(t + d)
    })
  }
  return {
    unlock,
    effect,
    stopVoice,
    select(value) {
      gender = value
    },
    stop() {
      stopVoice()
      for (const src of active) src.stop()
      active.clear()
    },
    async play(name, current, done) {
      if (!ctx) return false
      const names=Array.isArray(name)?name:[name]
      const buffers=await Promise.all(names.map(load))
      if (!current()) return true
      if (!buffers.length||buffers.some(b=>!b) || ctx.state !== 'running') return false
      function playOne(){
      if(!current())return
      const src = (voice = ctx.createBufferSource())
      src.buffer = buffers.shift()
      src.connect(ctx.destination)
      src.onended = () => {
        if (voice === src) {
          voice = null
          if(buffers.length)playOne();else done()
        }
      }
      src.start()
      }
      playOne()
      return true
    },
  }
}
