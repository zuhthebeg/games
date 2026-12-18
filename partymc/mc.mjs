export function intent(text) {
  const q = text.replace(/\s/g, '')
  if (/(취소|그만|초기화|삭제|종료|하지마|말고|안할|점수추가|점수변경)/.test(q)) return 'help'
  if (/누적|종합|총점/.test(q)) return 'total'
  if (/누가|순위|몇점|점수|일등|1등/.test(q)) return 'scores'
  if (/규칙|방법|어떻게/.test(q)) return 'rules'
  if (/상황|몇번째|진행률|남았|리포트/.test(q)) return 'report'
  if (/시작|하자|틀어|부터|가자|다음게임/.test(q))
    return /네게임|4종|전체코스/.test(q)
      ? 'all'
      : /카드게임|블랙잭.*(포커|홀덤)/.test(q)
        ? 'cards'
        : /블랙잭|블랙젝/.test(q)
          ? 'blackjack'
          : /포커|홀덤/.test(q)
            ? 'poker'
            : /국기/.test(q)
              ? 'flags'
              : /노래|음악|뮤직/.test(q)
                ? 'song'
                : 'next'
  return 'help'
}
export function assistant({ host, query, receiveText, warn }) {
  const $ = (id) => document.getElementById(id)
  let oneShot = false,
    sound = false,
    mic = false,
    rec,
    blocked = false,
    talking = false,
    gen = 0,
    restart,
    turn = 0
  function enable() {
    if (!window.speechSynthesis) return warn('이 브라우저는 자막으로 진행해.')
    sound = true
    $('voice').textContent = '소리 끄기'
  }
  function pause() {
    clearTimeout(restart)
    const old = rec
    rec = null
    old?.abort()
  }
  function listen() {
    clearTimeout(restart)
    if (document.hidden || !mic || blocked || talking || rec) return
    const R = window.SpeechRecognition || window.webkitSpeechRecognition
    const r = (rec = new R())
    r.lang = 'ko-KR'
    if (!oneShot) r.processLocally = true
    r.continuous = !oneShot
    r.onresult = (e) => {
      if (rec !== r || blocked || talking) return
      for (let i = e.resultIndex; i < e.results.length; i++)
        if (e.results[i].isFinal) {
          const q = e.results[i][0].transcript
            .trim()
            .match(/^(?:(?:티오|티 오|TIO)야|(?:엠\s*씨|M\s*C)(?:\s*님)?(?![a-z]))[,.!?\s]*(.+)/i)
          if (oneShot) {
            const text = e.results[i][0].transcript.trim()
            disable()
            ask(text)
            return
          }
          if (q) ask(q[1])
        }
    }
    r.onerror = (e) => {
      if (rec === r && !['no-speech', 'aborted'].includes(e.error))
        disable('마이크 권한과 한국어 인식 지원을 확인해 줘.')
    }
    r.onend = () => {
      if (rec === r) {
        if (oneShot) return disable()
        rec = null
        restart = setTimeout(listen, 450)
      }
    }
    try {
      r.start()
    } catch {
      disable('마이크를 시작하지 못했어.')
    }
  }
  function disable(reason) {
    mic = false
    pause()
    $('mic').textContent = '마이크 켜기'
    if (reason) warn(reason)
  }
  function silence() {
    gen++
    talking = false
    window.speechSynthesis?.cancel()
    document.body.classList.remove('talk')
  }
  function speak(text) {
    if (!sound || blocked) return
    if (oneShot && mic) disable()
    silence()
    pause()
    const token = gen,
      u = new SpeechSynthesisUtterance(text.slice(0, 100))
    u.lang = 'ko-KR'
    u.rate = 1.12
    const v = speechSynthesis.getVoices().find((v) => v.lang.startsWith('ko') && v.localService)
    if (v) u.voice = v
    talking = true
    document.body.classList.add('talk')
    const done = () => {
      if (token === gen) {
        talking = false
        document.body.classList.remove('talk')
        restart = setTimeout(listen, 400)
      }
    }
    u.onend = done
    u.onerror = done
    speechSynthesis.speak(u)
    setTimeout(() => {
      if (talking && gen === token) {
        speechSynthesis.cancel()
        done()
      }
    }, 9500)
  }
  if (host) {
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        if (oneShot) disable()
        else pause()
      } else listen()
    })
    $('voice').onclick = () => {
      if (sound) {
        sound = false
        silence()
        listen()
        $('voice').textContent = '소리 켜기'
      } else {
        enable()
        speak('티오가 진행할게.')
      }
    }
    $('mic').onclick = async () => {
      if (mic) return disable()
      if (blocked) return warn('음악 또는 안내가 끝나면 켜 줘.')
      oneShot = false
      const R = window.SpeechRecognition || window.webkitSpeechRecognition
      try {
        const opts = { langs: ['ko-KR'], processLocally: true }
        if (!R?.available || !('processLocally' in R.prototype)) throw Error()
        let a = await R.available(opts)
        if (a === 'downloadable' && R.install && confirm('기기에 한국어 음성 인식 팩을 내려받을까?')) {
          await R.install(opts)
          a = await R.available(opts)
        }
        if (a !== 'available') throw Error()
        mic = true
        $('mic').textContent = '마이크 끄기'
        warn('')
        listen()
      } catch {
        if (
          !R ||
          !confirm(
            '기기 내 한국어 인식이 지원되지 않아. 브라우저의 외부 음성 서비스로 주변 소리까지 전송될 수 있어. 참석자 동의를 받고 지금 한 문장만 말할까?',
          )
        )
          return disable('기기 내 한국어 인식을 쓸 수 없어. 채팅으로 말해 줘.')
        if (blocked || talking) return
        oneShot = true
        mic = true
        $('mic').textContent = '한 문장 듣는 중 · 취소'
        warn('')
        listen()
        const current = rec
        setTimeout(() => {
          if (oneShot && rec === current) disable()
        }, 9000)
      }
    }
  }
  // An already installed browser model can classify ambiguous questions.
  // No generated text is spoken, and it cannot start a game or write scores.
  async function ask(text) {
    const n = ++turn
    let action = intent(text)
    if (action === 'help' && window.LanguageModel) {
      const ctrl = new AbortController(),
        timer = setTimeout(() => ctrl.abort(), 2000)
      let model
      try {
        if ((await LanguageModel.availability()) === 'available') {
          model = await LanguageModel.create({ signal: ctrl.signal })
          const answer = await model.prompt(
            'Only output one intent for a party question: scores, total, report, rules, help. Question: ' +
              JSON.stringify(text.slice(0, 90)),
            { signal: ctrl.signal },
          )
          if (['scores', 'total', 'report', 'rules'].includes(answer.trim())) action = answer.trim()
        }
      } catch {
      } finally {
        clearTimeout(timer)
        model?.destroy()
      }
    }
    if (n !== turn) return
    const msg = await query(action, text)
    if (msg && n === turn) {
      receiveText(msg)
      if (host) speak(msg)
    }
  }
  return {
    enable,
    ask,
    speak,
    quiet(v) {
      if (blocked === v) return
      blocked = v
      if (v) {
        if (oneShot) disable()
        pause()
        silence()
      } else listen()
    },
    close() {
      if (host) {
        disable()
        silence()
      }
    },
  }
}

export function leader(people) {
  const sorted = [...people].sort((a, b) => b.score - a.score)
  if (sorted.length < 2) return ''
  const a = sorted[0],
    b = sorted[1]
  if (a.score === 0 && b.score === 0) return '아직 무득점이야.'
  return a.score === b.score
    ? a.score + '점으로 공동 선두!'
    : a.name + ' ' + (a.score - b.score) + '점 차 선두!'
}
