import { calls } from '../party21/calls.mjs?v=split1'
import { dealerAudio, soundEvents } from './dealer.mjs?v=split1'

// null = ordinary conversation. Empty string = wake now, wait for one command.
export function wakeCommand(text) {
  const match = text
    .trim()
    .match(
      /^(?:(?:엠\s*[씨시]|M\.?\s*C\.?)(?:\s*(?:티\s*오|T\.?\s*I?\.?\s*O\.?))?|티\s*오|T\.?\s*I\.?\s*O\.?|T\.?\s*O\.?)(?:\s*(?:님|야|아))?(?![a-z]|프|더맥스)[,，.!?…:~\s]*/i,
    )
  return match ? text.trim().slice(match[0].length) : null
}
export const randomTheme = (text) =>
  /(?:주제|카테고리)(?:는|를|하나)?랜덤|랜덤(?:으로)?(?:주제|카테고리)/.test(text.replace(/\s/g, ''))
export function intent(text) {
  const q = text.replace(/\s/g, '')
  if (/(취소|그만|초기화|삭제|종료|하지마|말고|안할|점수추가|점수변경)/.test(q)) return 'help'
  if (/누적|종합|총점/.test(q)) return 'total'
  if (/차례|몇판|몇라운드/.test(q)) return 'report'
  if (/누가|순위|몇점|점수|일등|1등/.test(q)) return 'scores'
  if (/규칙|방법|어떻게/.test(q)) return 'rules'
  if (/상황|몇번째|진행률|남았|리포트/.test(q)) return 'report'
  if (/단어온도|단어게임/.test(q) && /시작|하자|가자|해줘|부터/.test(q)) return 'heat'
  if (/탑쌓|탑싸|타워/.test(q) && /시작|하자|가자|해줘|부터/.test(q)) return 'tower'
  if (randomTheme(text) && /시작|하자|틀어|가자|해줘|골라/.test(q)) return 'song'
  if (/시작|하자|틀어|부터|가자|다음게임/.test(q))
    return /카드(게임)?(3|세)종/.test(q)
      ? 'casino'
      : /(세븐|7|칠)포커/.test(q)
        ? 'seven'
        : /네게임|4종|전체코스/.test(q)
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
  const audio = dealerAudio()
  let wakeUntil = 0,
    wakeTimer,
    before = null,
    explicitMute = false
  function status() {
    $('ear').textContent = !mic
      ? ''
      : document.hidden
        ? '창 숨김 · 대기'
        : blocked
          ? '음악 재생 중'
          : talking
            ? '안내 중'
            : oneShot
              ? '한 문장 듣는 중'
              : wakeUntil > Date.now()
                ? '● 듣고 있어 · 7초'
                : rec
                  ? '● “MC” 또는 “티오” 대기'
                  : '마이크 준비 중'
  }
  function resetWake() {
    clearTimeout(wakeTimer)
    wakeUntil = 0
    status()
  }
  function wake() {
    resetWake()
    turn++
    wakeUntil = Date.now() + 7000
    status()
    receiveText('응, 듣고 있어! 무엇을 도와줄까?')
    if (sound) audio.effect('wake')
    wakeTimer = setTimeout(() => {
      resetWake()
      if ($('speech').textContent === '응, 듣고 있어! 무엇을 도와줄까?')
        receiveText('다시 “MC”나 “티오”라고 불러 줘.')
    }, 7000)
  }
  function enable() {
    sound = true
    audio.unlock()
    $('voice').textContent = '소리 끄기'
  }
  function pause() {
    clearTimeout(restart)
    const old = rec
    rec = null
    old?.abort()
    status()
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
          const text = e.results[i][0].transcript.trim()
          if (!text) continue
          const q = wakeCommand(text)
          if (oneShot) {
            disable()
            if (q === '') {
              receiveText('응! 한 문장 모드야. 마이크를 다시 누르고 바로 질문해 줘.')
              if (sound) audio.effect('wake')
            } else ask(q ?? text)
            return
          }
          if (q === '') {
            wake()
            continue
          }
          if (q !== null || Date.now() < wakeUntil) {
            resetWake()
            ask(q ?? text)
            return
          }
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
        status()
        restart = setTimeout(listen, 450)
      }
    }
    try {
      r.start()
      status()
    } catch {
      disable('마이크를 시작하지 못했어.')
    }
  }
  function disable(reason) {
    mic = false
    resetWake()
    pause()
    $('mic').textContent = '마이크 켜기'
    if (reason) warn(reason)
  }
  function silence() {
    gen++
    talking = false
    audio.stop()
    window.speechSynthesis?.cancel()
    document.body.classList.remove('talk')
    status()
  }
  function speak(text, line, auto = false) {
    if (!sound || blocked || (auto && wakeUntil > Date.now())) return
    if (oneShot && mic) disable()
    ++gen
    audio.stopVoice()
    window.speechSynthesis?.cancel()
    talking = true
    pause()
    document.body.classList.add('talk')
    const token = gen,
      current = () => token === gen && talking
    const timer = setTimeout(() => {
      if (current()) {
        silence()
        listen()
      }
    }, 9500)
    function done() {
      clearTimeout(timer)
      if (!current()) return
      talking = false
      document.body.classList.remove('talk')
      status()
      restart = setTimeout(listen, 300)
    }
    function synth() {
      if (!current()) return
      try {
        const u = new SpeechSynthesisUtterance(text.slice(0, 100))
        u.lang = 'ko-KR'
        u.rate = 1.12
        const list = localVoices()
        const v = list.find((v) => v.voiceURI === $('narrator').value) || list[0]
        if (v) u.voice = v
        u.onend = u.onerror = done
        speechSynthesis.speak(u)
      } catch {
        done()
      }
    }
    if (line)
      audio.play(line, current, done).then((ok) => {
        if (!ok) synth()
      }, synth)
    else synth()
  }
  function localVoices() {
    return window.speechSynthesis?.getVoices().filter((v) => /^ko/i.test(v.lang) && v.localService) || []
  }
  if (host) {
    const narrator = $('narrator')
    function voices() {
      const list = localVoices()
      let selected = narrator.value
      try {
        selected = localStorage.getItem('tio.narrator') || selected
      } catch {}
      narrator.replaceChildren(...list.map((v) => new Option(v.name, v.voiceURI)))
      if (list.some((v) => v.voiceURI === selected)) narrator.value = selected
      $('narratorLabel').hidden = list.length < 2
    }
    voices()
    window.speechSynthesis?.addEventListener?.('voiceschanged', voices)
    narrator.onchange = () => {
      try {
        localStorage.setItem('tio.narrator', narrator.value)
      } catch {}
      if (sound && !blocked) speak('안녕, 오늘 진행은 티오가 맡을게.')
    }
    const dealer = $('dealer')
    try {
      const saved = localStorage.getItem('tio.dealer.v2')
      if (['female', 'male', 'en'].includes(saved)) dealer.value = saved
    } catch {}
    audio.select(dealer.value)
    dealer.onchange = () => {
      audio.select(dealer.value)
      try {
        localStorage.setItem('tio.dealer.v2', dealer.value)
      } catch {}
      if (sound && !blocked) {
        audio.unlock()
        speak('카드를 나눠 줄게.', dealer.value === 'en' ? 'bj:bet' : 'deal')
      }
    }
    document.addEventListener(
      'click',
      (e) => {
        if (sound) audio.unlock()
        else if (!explicitMute && e.target.closest('#start, #dealer')) enable()
      },
      true,
    )
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        resetWake()
        if (oneShot) disable()
        else pause()
      } else listen()
    })
    $('voice').onclick = () => {
      explicitMute = sound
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
      if (!sound && !explicitMute) enable()
      $('mic').disabled = true
      $('ear').textContent = '한국어 인식 확인 중…'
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
        if (a === 'downloadable' || a === 'downloading')
          return disable('한국어 인식 팩 설치를 마친 뒤 다시 눌러 줘.')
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
        if (blocked || talking) return disable('안내가 끝난 뒤 다시 눌러 줘.')
        oneShot = true
        mic = true
        $('mic').textContent = '한 문장 듣는 중 · 취소'
        warn('')
        listen()
        const current = rec
        setTimeout(() => {
          if (oneShot && rec === current) disable()
        }, 9000)
      } finally {
        $('mic').disabled = false
      }
    }
  }
  // An already installed browser model can classify ambiguous questions.
  // No generated text is spoken, and it cannot start a game or write scores.
  async function ask(text) {
    if (host) resetWake()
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
    table(g) {
      if (sound && !blocked) {
        if (g?.Stud) {
          if (!before?.Stud || before.round !== g.round || before.Street !== g.Street) audio.effect('card')
          else if (before.phase !== g.phase && ['champion', 'result'].includes(g.phase)) audio.effect('win')
          else if (g.Pot > before.Pot) audio.effect('chip')
          else if (before.phase === 'discard' && g.phase === 'open') audio.effect('flip')
        } else {
          const old = before?.Stud ? null : before
          for (const fx of soundEvents(old, g)) audio.effect(fx, true)
          if (g && $('dealer').value === 'en') {
            const lines = calls(old, g)
            if (lines.length)
              speak(
                '카드를 확인해 줘.',
                lines.map((k) => 'bj:' + k),
                true,
              )
          }
        }
      }
      before = g
    },
    quiet(v) {
      if (blocked === v) return
      blocked = v
      resetWake()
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
