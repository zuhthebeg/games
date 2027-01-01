import { estimateScore, associate, frequent, unpack } from './association.mjs?v=assoc1'
// Game temperature, not a probability. Provenance and licenses: credits.html.
import { pct } from './ai.mjs?v=assoc1'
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
    read('relations.bin?v=1', 'arrayBuffer'),
    read('clues.json?v=1', 'json'),
  ])
    .then(([words, pool, buffer, table, clues]) =>
      install(words, pool, new Uint8Array(buffer), new Uint8Array(table), clues),
    )
    .catch((e) => {
      loading = null
      throw e
    }))
}
export function install(words, pool, bytes, table, clues = {}) {
  const ids = new Map(words.map((w, i) => [w, i])),
    targets = Object.keys(pool),
    rows = new Map()
  const count = 640,
    common = 4096,
    stride = common / 2 + count * 3,
    size = words.length
  if (
    words.length !== 207106 ||
    bytes.length !== 80 * words.length ||
    targets.some((w) => !ids.has(w)) ||
    (table &&
      (table.length !== words.length + targets.length * stride || targets.some((w) => !clues[w]?.length)))
  )
    throw Error('dictionary mismatch')
  // Keep everyday verbs and descriptors even outside the old noun dictionary.
  words = words.slice()

  for (const [t, list] of Object.entries(clues)) {
    for (const w of list) {
      if (!ids.has(w)) {
        ids.set(w, words.length)
        words.push(w)
      }
    }
  }
  // First byte per word: coverage. 4096 frequent terms (4 bits each), then each sorted neighbour is an 18-bit vocab
  // index plus a 6-bit similarity bucket. Expand only the few answers in play.
  const index = new Map(targets.map((w, n) => [w, n]))
  function rowOf(w) {
    if (rows.has(w)) return rows.get(w)
    if (rows.size >= 40) rows.delete(rows.keys().next().value)
    const n = index.get(w)
    const map =
      table && n != null && table[ids.get(w)]
        ? unpack(table, size + n * stride + common / 2, count)
        : new Map()
    rows.set(w, map)
    return map
  }
  const len = new Float64Array(words.length)
  function dot(a, b) {
    if (a >= size || b >= size) return 0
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
  // The AI's opponent estimate deliberately excludes the editorial clue key.
  function estimate(a, b) {
    const ai = ids.get(a),
      bi = ids.get(b)
    if (ai === undefined || bi === undefined) return null
    if (a === b) return 100
    const same = pool[a] && pool[a] === pool[b]
    if (ai >= size || bi >= size) return 9
    const covered = table && index.has(a) && table[ai] && table[bi]
    let q
    if (covered)
      q = bi < common ? frequent(table[size + index.get(a) * stride + (bi >> 1)], bi) : rowOf(a).get(bi)
    return estimateScore(dot(ai, bi), same, covered, q)
  }
  function raw(a, b) {
    return associate(estimate(a, b), a, b, clues, pool[a])
  }
  function heat(a, b) {
    const v = raw(a, b)
    return v === null ? null : pct(v)
  }
  function nearby(a) {
    const candidates = new Set([...(clues[a] || []), ...targets])
    return [...candidates]
      .filter((b) => !a.includes(b) && !b.includes(a))
      .map((w) => ({ w, s: heat(a, w) }))
      .sort((x, y) => y.s - x.s)
  }
  return (space = { ids, words, heat, raw, estimate, nearby, pool, targets, clues })
}
export function sample(n, slot, exclude = [], targets = space.targets) {
  const key = 'wordheat.draw.v1.' + slot
  // Keep recently used words separate from this cycle's draw pile.
  const valid = new Set(targets),
    avoid = new Set(exclude.filter((w) => valid.has(w))),
    out = []
  if (n > valid.size - avoid.size) throw Error('not enough words')
  let used = [],
    tail = []
  try {
    used = JSON.parse(localStorage.getItem(key) || '[]').filter((w) => valid.has(w))
    tail = JSON.parse(localStorage.getItem(key + '.tail') || '[]').filter((w) => valid.has(w))
  } catch {}
  const recent = new Set(tail)
  let taken = new Set(used)
  function available() {
    const all = targets.filter((w) => !taken.has(w) && !avoid.has(w) && !out.includes(w))
    return recent.size && used.length < 48 && all.length > recent.size + n
      ? all.filter((w) => !recent.has(w))
      : all
  }
  let bag = available()
  while (out.length < n) {
    if (!bag.length) {
      tail = used.slice(-48)
      recent.clear()
      tail.forEach((w) => recent.add(w))
      used = []
      taken.clear()
      bag = available()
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
    localStorage.setItem(key + '.tail', JSON.stringify(tail))
  } catch {}
  return out
}
