// Public display name only. A party seat is still tied to its original device.
export function displayName(user) {
  if (!user || user.isAnonymous || typeof user.nickname !== 'string') return ''
  const name = user.nickname.normalize('NFC').replace(/[\p{C}]/gu, '').trim()
  if (!name || name.includes('@')) return ''
  return [...name].slice(0, 12).join('')
}

export function seatName(nick, people) {
  if (!nick) return ''
  const used = new Set(people.map(p => p.name.toLowerCase()))
  for (let i = 1; i <= people.length + 2; i++) {
    const suffix = i === 1 ? '' : String(i)
    const name = [...nick].slice(0, 8 - suffix.length).join('').trim() + suffix
    if (!used.has(name.toLowerCase())) return name
  }
}

export function login() {
  if (typeof SharedWallet !== 'undefined') SharedWallet.showLogin()
}

export async function observeProfile(change) {
  if (typeof SharedWallet === 'undefined') {
    await new Promise(resolve => {
      const script = document.createElement('script')
      script.dataset.profileOnly = 'true'
      script.dataset.noUi = 'true'
      script.src = new URL('../shared-wallet.js?v=nick1', import.meta.url).href
      script.onload = script.onerror = resolve
      document.head.append(script)
    })
  }
  if (typeof SharedWallet === 'undefined') return change(null, false)
  const update = () => {
    const user = SharedWallet.isLoggedIn && SharedWallet.user
    change(user && !user.isAnonymous ? user : null, true)
  }
  SharedWallet.onChange(update)
  window.addEventListener('storage', async e => {
    if (e.key !== null && !['cocy_auth_token','accessToken'].includes(e.key)) return
    change(null, true)
    try { await SharedWallet._readProfile() } catch {}
    update()
  })
  try { await SharedWallet._initPromise } catch {}
  update()
}
