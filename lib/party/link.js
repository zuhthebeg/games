// The relay broadcasts rt frames. Only the display and the addressed handset
// derive each pair's AES key. Never send private state in the clear.
const subtle = crypto.subtle,
  enc = new TextEncoder(),
  dec = new TextDecoder()
const b64 = (a) =>
  btoa(String.fromCharCode(...new Uint8Array(a)))
    .replaceAll('+', '-')
    .replaceAll('/', '_')
    .replaceAll('=', '')
const raw = (s) =>
  Uint8Array.from(atob(s.replaceAll('-', '+').replaceAll('_', '/')), (x) => x.charCodeAt(0))
const id = () => b64(crypto.getRandomValues(new Uint8Array(12)))
const curve = { name: 'ECDH', namedCurve: 'P-256' }
const read = (store, k) => {
  try {
    return JSON.parse(window[store].getItem(k))
  } catch {
    return null
  }
}
function save(store, k, v) {
  try {
    window[store].setItem(k, JSON.stringify(v))
  } catch {}
}
export async function connect(game, Engine, receive, info, translate) {
  window.addEventListener('hashchange', () => location.reload())
  const hash = location.hash.slice(1),
    tv = !hash.startsWith('p=')
  const hostSlot = 'display:' + game + ':' + hash,
    stored = tv && hash.startsWith('h=') && read('sessionStorage', hostSlot)
  const room = tv ? Object.assign(new Engine(), stored?.room) : null
  const deviceKey = 'device:' + game + ':' + hash
  const old = tv ? stored?.jwk : read('localStorage', deviceKey)
  const priv = old
    ? await subtle.importKey('jwk', old, curve, true, ['deriveKey'])
    : (await subtle.generateKey(curve, true, ['deriveKey'])).privateKey
  const jwk = await subtle.exportKey('jwk', priv)
  if (!tv) save('localStorage', deviceKey, jwk)
  const pub = b64(Uint8Array.of(4, ...raw(jwk.x), ...raw(jwk.y)))
  const host = tv ? pub : hash.slice(2)
  const rid = game + '_' + b64(await subtle.digest('SHA-256', raw(host))).slice(0, 25)
  if (tv && !stored) history.replaceState(null, '', '#h=' + id())
  const persist = () =>
    save('sessionStorage', 'display:' + game + ':' + location.hash.slice(1), { room, jwk })
  if (tv) persist()
  const invite = location.href.split('#')[0] + '#p=' + host
  let qr = ''
  if (tv) {
    const q = qrcode(0, 'M')
    q.addData(invite)
    q.make()
    qr = q.createDataURL(6)
    document.addEventListener('click', async (e) => {
      if (e.target.closest('#share')) {
        try {
          await navigator.clipboard.writeText(invite)
          e.target.textContent = (translate ? translate('copyOk') : '복사 완료')
        } catch {
          prompt((translate ? translate('inviteLink') : '참가 링크'), invite)
        }
      }
    })
  }
  const peers = new Map()
  async function peer(other) {
    if (peers.has(other)) return peers.get(other)
    if (!/^[a-zA-Z0-9_-]{87}$/.test(other) || other === pub || peers.size >= 32) throw Error()
    const key = await subtle.importKey('raw', raw(other), curve, false, [])
    const secret = await subtle.deriveKey(
      { name: 'ECDH', public: key },
      priv,
      { name: 'AES-GCM', length: 256 },
      false,
      ['encrypt', 'decrypt'],
    )
    const p = { secret, last: 0, seen: Date.now() }
    peers.set(other, p)
    return p
  }
  if (!tv) await peer(host)
  let sock,
    lastSeq = 0,
    lastRx = Date.now(),
    lastPing = 0,
    dirty = '',
    queue = Promise.resolve(),
    out = Promise.resolve()
  const aad = (way, who) => enc.encode(rid + ':' + way + ':' + who)
  function emit(target, obj) {
    const p = peers.get(target),
      iv = crypto.getRandomValues(new Uint8Array(12)),
      way = tv ? 'down' : 'up'
    const seq = (lastSeq = Math.max(Date.now() * 1000, lastSeq + 1))
    const payload = enc.encode(JSON.stringify({ seq, obj }))
    out = out
      .then(async () => {
        const box = await subtle.encrypt(
          { name: 'AES-GCM', iv, additionalData: aad(way, tv ? target : pub) },
          p.secret,
          payload,
        )
        if (sock.readyState === 1)
          sock.send(
            JSON.stringify({
              type: 'rt',
              data: { way, who: tv ? target : pub, iv: b64(iv), box: b64(box) },
            }),
          )
      })
      .catch(() => {})
  }
  const now = () => Date.now()
  let current = null
  function display(t, force, except) {
    room.tick(t)
    const stamp = room.stamp(t)
    if (force || stamp !== dirty) {
      dirty = stamp
      persist()
      for (const [key, p] of peers)
        if (key !== except && t - p.seen < 9000) emit(key, { state: room.view(key, t) })
    }
    current = room.view(null, t)
    receive(current)
  }
  function hostAction(c) {
    const t = now()
    room.tick(t)
    const err = room.command(c, null, t)
    display(t, true)
    if (err) receive({ Error: err }, c)
  }
  let pending = null
  function phoneAction(c) {
    if (pending) return false
    pending = { cmd: c, id: id(), sent: 0 }
    ping()
    return true
  }
  function ping() {
    if (sock.readyState !== 1) return
    const t = now()
    if (pending && t - pending.sent > 1200) {
      pending.sent = t
      emit(host, pending)
      lastPing = t
    } else if (!pending && t - lastPing > 2000) {
      emit(host, {})
      lastPing = t
    }
  }
  async function incoming(d) {
    if (
      !d ||
      d.way !== (tv ? 'up' : 'down') ||
      (!tv && d.who !== pub) ||
      typeof d.box !== 'string' ||
      d.box.length > 16000
    )
      return
    const key = tv ? d.who : host,
      p = await peer(key)
    const { seq, obj } = JSON.parse(
      dec.decode(
        await subtle.decrypt(
          { name: 'AES-GCM', iv: raw(d.iv), additionalData: aad(d.way, d.who) },
          p.secret,
          raw(d.box),
        ),
      ),
    )
    const t = now()
    if (!Number.isSafeInteger(seq) || seq <= p.last) return
    p.last = seq
    p.seen = t
    if (tv) {
      room.tick(t)
      room.touch(key, t)
      if (obj.cmd && obj.id !== p.ack) {
        p.ack = obj.id
        p.error = room.command(obj.cmd, key, t) || ''
        display(t, true, key)
      }
      emit(key, { state: room.view(key, t), ack: p.ack, error: p.error })
    } else {
      lastRx = t
      info('')
      const ack = pending && obj.ack === pending.id ? pending : null
      if (ack) pending = null
      receive(obj.state, ack?.cmd || {})
      if (ack && obj.error) receive({ Error: obj.error }, ack.cmd)
    }
  }
  function open() {
    const startup = setTimeout(() => {
      if (ws.readyState === 0) ws.close()
    }, 8000)
    const ws = (sock = new WebSocket(
      'wss://relay-do-poc.zuhejbeg.workers.dev/room/' + rid + '?g=' + game + '&u=' + id(),
    ))
    ws.onopen = () => {
      clearTimeout(startup)
      lastPing = 0
      if (tv) {
        info('')
        display(now(), true)
      } else ping()
    }
    ws.onmessage = (e) => {
      if (ws !== sock) return
      const m = JSON.parse(e.data)
      if (m.type === 'rt') queue = queue.then(() => incoming(m.data)).catch(() => {})
    }
    ws.onclose = () => {
      if (ws === sock) {
        info((translate ? translate('reconnect') : '연결 복구 중…'))
        setTimeout(open, 1200)
      }
    }
  }
  open()
  setInterval(
    () => {
      const t = now()
      if (tv) {
        if (sock.readyState === 1) display(t, false)
        for (const [k, p] of peers) if (p.seen && t - p.seen > 60000) peers.delete(k)
      } else {
        ping()
        if (t - lastRx > 7000) info((translate ? translate('lost') : '진행 화면에 연결 중… 방이 닫혔다면 새 QR을 찍어 주세요.'))
        if (t - lastRx > 12500 && sock.readyState === 1) {
          sock.close()
          lastRx = t
        }
      }
    },
    tv ? 100 : 300,
  )
  document.addEventListener('visibilitychange', () => {
    if (!tv && !document.hidden) {
      lastPing = 0
      ping()
    }
  })
  return {
    tv,
    invite,
    qr,
    send: tv ? hostAction : phoneAction,
    get busy() {
      return !!pending
    },
  }
}
