// CC BY-SA 4.0 derived data: see credits.html. Centered BGE-M3, PCA 160,
// signed 4-bit components packed two per byte. No network per guess.
const url = (name) => new URL('./ko/' + name, import.meta.url)
const read = async (file, method) => {
  const r = await fetch(url(file))
  if (!r.ok) throw Error(file)
  return r[method]()
}
let loading, space
export const lexicon = () => space
export function prepareWords(words) {
  return (loading ??= Promise.all([
    words || read('vocab.txt', 'text').then((x) => x.trim().split('\n')),
    read('pool.json', 'json'),
    read('space.bin', 'arrayBuffer'),
  ])
    .then(([words, pool, buffer]) => install(words, pool, new Uint8Array(buffer)))
    .catch((e) => {
      loading = null
      throw e
    }))
}
export function install(words, pool, bytes) {
  const ids = new Map(words.map((w, i) => [w, i])),
    targets = Object.keys(pool)
  if (words.length !== 207106 || bytes.length !== 80 * words.length || targets.some((w) => !ids.has(w)))
    throw Error('dictionary mismatch')
  const len = new Float32Array(words.length)
  function dot(a, b) {
    let xy = 0,
      xx = 0,
      yy = 0
    for (let i = 0; i < 80; i++) {
      const x = bytes[a * 80 + i],
        y = bytes[b * 80 + i],
        u = (x >> 4) - 8,
        v = (x & 15) - 8,
        r = (y >> 4) - 8,
        t = (y & 15) - 8
      xy += u * r + v * t
      xx += u * u + v * v
      yy += r * r + t * t
    }
    return xy / ((len[a] ||= Math.sqrt(xx)) * (len[b] ||= Math.sqrt(yy)))
  }
  function heat(a, b) {
    if (!ids.has(a) || !ids.has(b)) return null
    if (a === b) return 100
    const sim = dot(ids.get(a), ids.get(b))
    const score = Math.round(8 + 91 * (1 - Math.exp(-3.9 * Math.max(0, sim))))
    return Math.min(99, pool[a] && pool[a] === pool[b] ? Math.max(52, score + 8) : score)
  }
  const nearby = (a) =>
    targets
      .filter((b) => !a.includes(b) && !b.includes(a))
      .map((w) => ({ w, s: heat(a, w) }))
      .sort((x, y) => y.s - x.s)
  return (space = { ids, words, heat, nearby, pool, targets })
}
export function sample(n, slot, exclude = [], targets = space.targets) {
  const key = 'wordheat.draw.v1.' + slot
  let used = []
  try {
    used = JSON.parse(localStorage.getItem(key) || '[]').filter((w) => space.pool[w])
  } catch {}
  const taken = new Set(used),
    avoid = new Set(exclude),
    out = []
  let bag = targets.filter((w) => !taken.has(w) && !avoid.has(w))
  if (n > targets.length - avoid.size) throw Error('not enough words')
  while (out.length < n) {
    if (!bag.length) {
      used = []
      bag = targets.filter((w) => !avoid.has(w) && !out.includes(w))
      const recent = new Set([...taken].slice(-48))
      if (bag.length > 64) bag = bag.filter((w) => !recent.has(w))
    }
    const i = Math.floor(Math.random() * bag.length),
      w = bag[i]
    bag[i] = bag.at(-1)
    bag.pop()
    out.push(w)
    used.push(w)
  }
  try {
    localStorage.setItem(key, JSON.stringify(used))
  } catch {}
  return out
}
