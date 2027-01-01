const $ = (id) => document.getElementById(id)
const view = $('view')
const query = new URLSearchParams(location.search)
const id = query.get('p')
const hex = (s) => /^[a-f0-9]{32}$/.test(s)
const valid = (w) => typeof w === 'string' && /^[가-힣]{1,20}$/.test(w)
const escape = (s) => String(s).replace(/[&<>"']/g, (c) => '&#' + c.charCodeAt(0) + ';')
function read(k) {
  try {
    return localStorage.getItem('wh_board_' + k)
  } catch {
    return null
  }
}
function save(k, v) {
  try {
    localStorage.setItem('wh_board_' + k, v)
    return read(k) === v
  } catch {
    return false
  }
}
let key = read('v1')
if (!hex(key))
  key = Array.from(crypto.getRandomValues(new Uint8Array(16)), (n) => n.toString(16).padStart(2, '0')).join('')
const stored = save('v1', key)
const messages = {
  word: '사전에 없는 단어예요. 다른 단어를 써 보세요.',
  request: '입력을 다시 확인해 주세요.',
  missing: '출제자가 닫았거나 존재하지 않는 문제예요.',
  hint: '힌트는 한글 단어로 하나씩 써 주세요.',
  answer: '정답이 사전에 없어요. 다른 단어로 바꿔 주세요.',
  reveal: '정답이나 정답의 일부를 그대로 힌트로 쓸 수 없어요.',
  repeat: '이미 낸 힌트예요.',
  incomplete: '95%에 도달하거나 5번을 모두 써야 해요.',
  finished: '이미 95%에 도달했어요.',
  own: '내가 낸 문제는 풀 수 없어요.',
  limit: '오늘은 이 네트워크에서 더 출제할 수 없어요. 내일 다시 시도해 주세요.',
  offline: '연결이 원활하지 않아요. 잠시 후 다시 시도해 주세요.',
}
async function api(action, params = {}) {
  const r = await fetch('https://relay.cocy.io/api/wordheat', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ action, key, version:3, ...params }),
    signal: AbortSignal.timeout(60000),
  })
  const result = await r.json()
  if (!r.ok || result.error) throw new Error(result.error || 'offline')
  return result
}
function error(e) {
  const message = messages[e.message] || messages.offline
  if (e.message !== 'missing' && $('message')) {
    $('message').textContent = message
    $('message').scrollIntoView({ block: 'nearest' })
  } else
    view.innerHTML =
      '<div class="card center"><p role="alert">' +
      escape(message) +
      '</p>' +
      (e.message === 'missing' ? '' : '<button id="retry">다시 불러오기</button>') +
      '<a class="cta" href="./board.html">공개 문제 보기</a></div>'
  if ($('retry')) $('retry').onclick = () => location.reload()
}
const degree = (n) =>
  '<span class="degree" style="--t:' +
  (n === 100 ? 'var(--ok)' : n >= 80 ? '#ff9b86' : n >= 60 ? 'var(--gold)' : 'var(--ice)') +
  '">' +
  n +
  '%</span>'
const scale = (n) =>
  '<span class="scale"><i style="width:' + n + '%;--size:' + 10000 / Math.max(n, 1) + '%"></i></span>'
const notice = '<div class="notice" id="message" role="alert"></div>'
const mineLink = '<a href="?mine">내가 낸 문제</a>'
const boardLink = '<a href="./board.html">‹ 공개 문제</a>'
function record(code) {
  try {
    const history = JSON.parse(read(code))
    if (
      Number.isInteger(history.count) &&
      Array.isArray(history.rows) &&
      history.rows.every(([w, n]) => valid(w) && Number.isInteger(n) && n >= 0 && n <= 100)
    )
      return history
  } catch {}
  return { count: 0, rows: [] }
}
async function list() {
  const mine = query.has('mine')
  view.innerHTML =
    '<nav class="nav"><a href="./board.html">공개 문제</a>' +
    mineLink +
    '</nav>' +
    '<p class="wait">' +
    (mine
      ? '이 브라우저에서 낸 문제를 관리해요.'
      : '문제를 골라 힌트로 숨은 단어를 맞혀 보세요. 횟수 제한은 없어요.') +
    '</p><div id="items"></div>' +
    notice +
    '<button class="ghost wide" id="more">더 보기</button>'
  view.querySelectorAll('nav a')[Number(mine)].setAttribute('aria-current', 'page')
  let before
  const more = $('more')
  async function load() {
    more.disabled = true
    more.textContent = '불러오는 중…'
    $('message').textContent = ''
    try {
      const result = await api('list', { mine, before })
      if (!before && !result.items.length) {
        $('items').innerHTML =
          '<div class="card hero center"><h2>' +
          (mine ? '아직 낸 문제가 없어요' : '첫 문제를 내 볼까요?') +
          '</h2><p class="wait">정답과 힌트를 남기면 다른 사람이 언제든 도전할 수 있어요.</p><a class="cta" href="?new">문제 내기</a></div>'
      }
      for (const p of result.items) {
        const log = record(p.id)
        const badge = p.own
          ? p.listed
            ? '내 문제'
            : '링크 전용'
          : log.rows[0]?.[1] === 100
            ? '✓ 성공'
            : log.count
              ? '이어서 풀기'
              : '도전'
        $('items').insertAdjacentHTML(
          'beforeend',
          '<a class="ticket card" href="?p=' +
            encodeURIComponent(p.id) +
            '"><span class="line fine">#' +
            p.seq +
            ' · 정답 ' +
            p.solves +
            '명<span class="pill live">' +
            badge +
            '</span></span><span class="line"><strong>' +
            escape(p.hint) +
            (p.hints?.length > 1 ? ' <small>외 ' + (p.hints.length - 1) + '개</small>' : '') +
            '</strong>' +
            degree(p.heat) +
            '</span>' +
            scale(p.heat) +
            '</a>',
        )
        before = p.seq
      }
      more.hidden = !result.more
    } catch (e) {
      error(e)
    } finally {
      more.disabled = false
      more.textContent = before ? '더 보기' : '다시 불러오기'
    }
  }
  more.onclick = load
  await load()
}
function hintsHTML(hints) {
  return (
    '<div class="clues">' +
    hints
      .map(
        ({ w, s, a }, i) =>
          '<div class="line"><span><small>' +
          (a ? '자동' : i + 1) +
          '</small>' +
          escape(w) +
          '</span>' +
          degree(s) +
          '</div>',
      )
      .join('') +
    '</div>'
  )
}
function create() {
  $('make').hidden = true
  view.innerHTML =
    '<div class="line">' +
    boardLink +
    mineLink +
    '</div><div class="card hero" id="publishForm">' +
    '<h2 class="line">문제 내기<span class="pill" id="count">힌트 0/5</span></h2>' +
    '<form id="entry" autocomplete="off"><label for="answer">정답</label><input id="answer" maxlength="20" placeholder="숨길 단어" required enterkeyhint="next">' +
    '<label for="clue">내 힌트</label><div class="row"><input id="clue" maxlength="20" placeholder="관련된 단어" required enterkeyhint="send"><button class="action" id="give">내기</button></div></form>' +
    '<p class="wait" id="state" role="status">95% 이상이 될 때까지 힌트를 하나씩 내세요. 5번 안에 도달하지 못하면 가까운 힌트가 자동으로 붙어요.</p>' +
    notice +
    '<div id="given"></div><div id="publish" hidden><h3>공개 범위</h3><div class="seg" id="visibility"><button type="button" aria-pressed="true">전체 공개</button><button type="button" aria-pressed="false">링크 전용</button></div>' +
    '<p class="wait" id="scope">공개 목록에서 누구나 풀 수 있어요.</p><button class="wide" id="submit" disabled>문제 올리기</button>' +
    '<p class="fine">올린 문제는 이 브라우저에서만 닫을 수 있어요.</p></div></div>'
  const answer = $('answer'),
    clue = $('clue'),
    give = $('give'),
    submit = $('submit')
  if (!stored) {
    $('message').textContent = '문제를 관리하려면 브라우저의 사이트 저장을 허용해 주세요.'
    give.disabled = true
    return
  }
  let words = [],
    done = false,
    busy = false,
    listed = true
  const initial = $('state').textContent
  answer.oninput = () => {
    words = []
    done = false
    $('given').innerHTML = ''
    $('count').textContent = '힌트 0/5'
    $('state').textContent = initial
    $('state').classList.remove('solved')
    $('message').textContent = ''
    $('publish').hidden = true
    submit.disabled = true
    clue.disabled = give.disabled = false
    clue.value = ''
  }
  answer.onkeydown = (e) => {
    if (e.key === 'Enter' && !e.isComposing) {
      e.preventDefault()
      clue.focus()
    }
  }
  $('entry').onsubmit = async (e) => {
    e.preventDefault()
    if (busy || done) return
    const w = clue.value.trim(),
      secret = answer.value.trim()
    $('message').textContent = ''
    if (!valid(secret) || !valid(w)) {
      $('message').textContent = '정답과 힌트는 각각 한글 한 단어로 써 주세요.'
      return
    }
    const hints = [...words, w]
    busy = true
    give.disabled = true
    $('message').textContent='단어의 뜻을 비교하는 중…'
    answer.readOnly = true
    clue.readOnly = true
    try {
      const r = await api('hint', { answer: secret, hints })
      $('message').textContent=''
      words = hints
      done = r.done
      $('given').innerHTML = hintsHTML(r.hints)
      $('count').textContent = '힌트 ' + words.length + '/5'
      const last = r.hints.at(-1)
      $('state').textContent = last.a
        ? '5번을 모두 써서 힌트가 하나 더 공개돼요.'
        : done
          ? last.s + '% · 95% 도달! 문제를 올릴 수 있어요.'
          : last.s + '% · 95%까지 ' + (5 - words.length) + '번 남았어요.'
      $('state').classList.toggle('solved', done)
      clue.value = ''
      $('publish').hidden = !done
      submit.disabled = !done
    } catch (e) {
      error(e)
      clue.select()
    } finally {
      busy = false
      answer.readOnly = false
      clue.readOnly = false
      give.disabled = clue.disabled = done
      if (done) {
        clue.blur()
        submit.scrollIntoView({ block: 'nearest' })
      } else clue.focus({ preventScroll: true })
    }
  }
  for (const [i, b] of [...$('visibility').children].entries())
    b.onclick = () => {
      listed = !i
      for (const btn of $('visibility').children) btn.setAttribute('aria-pressed', btn === b)
      $('scope').textContent = listed
        ? '공개 목록에서 누구나 풀 수 있어요.'
        : '목록에 나오지 않아요. 링크가 있으면 누구나 풀 수 있어요.'
    }
  submit.onclick = async () => {
    if (busy || !done) return
    if (key !== read('v1')) {
      $('message').textContent = '저장 정보가 바뀌었어요. 새로고침해 주세요.'
      return
    }
    busy = true
    submit.disabled = answer.disabled = true
    for (const b of $('visibility').children) b.disabled = true
    try {
      const p = await api('create', { answer: answer.value.trim(), hints: words, listed })
      answer.value = ''
      location.replace('?p=' + p.id)
    } catch (e) {
      busy = false
      submit.disabled = answer.disabled = false
      for (const b of $('visibility').children) b.disabled = false
      error(e)
    }
  }
}
function share(p) {
  const url = new URL('?p=' + p.id, location.href).href
  $('copy').onclick = async () => {
    try {
      await navigator.clipboard.writeText(url)
      $('copy').textContent = '복사 완료 ✓'
    } catch {
      $('link').hidden = false
      $('link').value = url
      $('link').select()
    }
  }
  if (navigator.share) {
    $('share').hidden = false
    $('share').onclick = async () => {
      try {
        await navigator.share({ title: '단어 온도', text: '단어 온도 #' + p.seq + ' · 힌트: ' + p.hint, url })
      } catch (e) {
        if (e.name !== 'AbortError') $('copy').click()
      }
    }
  }
}
async function puzzle() {
  if (!hex(id)) throw new Error('missing')
  const p = await api('get', { id })
  const hints = p.hints || [{ w: p.hint, s: p.heat }]
  view.innerHTML =
    '<div class="line">' +
    boardLink +
    mineLink +
    '</div><section class="card hero center">' +
    '<div class="line"><span class="pill">' +
    (p.listed ? '공개' : '링크 전용') +
    ' #' +
    p.seq +
    '</span><span class="fine" id="solves">정답 ' +
    p.solves +
    '명</span></div><h2 class="hintHead">출제자 힌트</h2>' +
    hintsHTML(hints) +
    '<div id="play"></div></section><div class="stack"><div class="row"><button id="copy" class="ghost">링크 복사</button>' +
    '<button id="share" class="ghost" hidden>공유하기</button></div><input readonly id="link" hidden aria-label="문제 링크"></div>' +
    notice +
    '<section id="history"></section>'
  share(p)
  if (p.own) {
    $('play').innerHTML = '<p>내가 낸 문제예요. 창을 닫아도 계속 열려 있어요.</p>'
    $('history').innerHTML = '<button id="close" class="wide ghost" style="margin-top:20px">문제 닫기</button>'
    $('close').onclick = async () => {
      if (!confirm('문제를 닫으면 링크로도 풀 수 없어요. 닫을까요?')) return
      $('close').disabled = true
      try {
        await api('close', { id })
        location.replace('?mine')
      } catch (e) {
        $('close').disabled = false
        error(e)
      }
    }
    return
  }
  const log = record(id)
  $('play').innerHTML =
    '<form id="guessForm" autocomplete="off"><p class="wait">뜻이 가까울수록 뜨거워요. 100%면 정답!</p><div class="row">' +
    '<input id="guess" required maxlength="20" placeholder="단어 입력" aria-label="추리할 단어"><button id="try" class="action">확인</button></div></form>' +
    '<div id="result" aria-live="polite"></div>'
  $('guessForm').after($('message'))
  function render() {
    const [latest, n] = log.rows[0] || []
    if (!latest) return
    const best = log.rows.reduce((a, b) => (a[1] >= b[1] ? a : b))
    $('guessForm').hidden = n === 100
    $('result').innerHTML =
      n === 100
        ? '<h2 class="solved">정답! ' +
          escape(latest) +
          ' · 100%</h2><p>' +
          log.count +
          '번 만에 맞혔어요.</p><a class="cta" href="./board.html">다른 문제 풀기</a>'
        : '<p>방금 ' +
          escape(latest) +
          ' ' +
          degree(n) +
          ' · 최고 ' +
          escape(best[0]) +
          ' ' +
          degree(best[1]) +
          '</p>'
    $('history').innerHTML =
      '<h3>내 추리 · ' +
      log.count +
      '회</h3>' +
      log.rows
        .map(
          ([w, s], i) =>
            '<div class="line"><span><small>' +
            (log.count - i) +
            '</small>' +
            escape(w) +
            '</span>' +
            degree(s) +
            '</div>',
        )
        .join('')
  }
  $('guessForm').onsubmit = async (e) => {
    e.preventDefault()
    const input = $('guess'),
      button = $('try'),
      guess = input.value.trim()
    if (button.disabled) return
    const old = log.rows.find(([w]) => w === guess)
    const seen = hints.find((h) => h.w === guess)
    if (old || seen) {
      $('message').textContent = '이미 나온 단어예요. ' + guess + ' ' + (old?.[1] ?? seen.s) + '%'
      return
    }
    if (!valid(guess)) {
      $('message').textContent = '한글 한 단어를 써 주세요.'
      return
    }
    button.disabled = true
    $('message').textContent = '채점 중…'
    try {
      const { heat, solves } = await api('guess', { id, guess })
      $('message').textContent = ''
      if (input.value.trim() === guess) input.value = ''
      if (heat === 100) {
        $('solves').textContent = '정답 ' + solves + '명'
        input.blur()
      }
      log.count++
      log.rows.unshift([guess, heat])
      if (!save(id, JSON.stringify(log)))
        $('message').textContent = '이 브라우저에는 추리 기록을 저장할 수 없어요.'
      render()
    } catch (e) {
      error(e)
    } finally {
      button.disabled = false
    }
  }
  render()
}
window.addEventListener('pageshow', (event) => {
  if (event.persisted) location.reload()
})
;(query.has('p') ? puzzle() : query.has('new') ? Promise.resolve().then(create) : list()).catch(error)
