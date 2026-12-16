export function draw(n) {
  const buf = new Uint32Array(1)
  do crypto.getRandomValues(buf)
  while (buf[0] >= 4294967296 - (4294967296 % n))
  return buf[0] % n
}
export function shuffle(a) {
  for (let i = a.length - 1; i > 0; i--) {
    const j = draw(i + 1)
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}
export const validName = (name) =>
  typeof name === 'string' && name.trim() && [...name.trim()].length <= 8 && !/[\p{C}]/u.test(name)
