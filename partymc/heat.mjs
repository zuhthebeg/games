import {rate} from '../wordheat/judge.mjs?v=luna1'
const jobs=new WeakMap()
const waiting={ko:'단어의 뜻을 비교하는 중…',en:'Scoring words…','zh-TW':'比對詞義中…'}
const retry={ko:'채점 연결이 끊겼어요. 이 턴을 다시 진행해요.',en:'Scoring unavailable. Replay this turn.','zh-TW':'評分連線中斷，請重玩此回合。'}
import { native, canonical, word, wordKeys, clues } from './wordpack.mjs?v=assoc1'
import { t } from './lang.mjs?v=single1'
import { lexicon, sample } from '../wordheat/space.mjs?v=assoc1'
const initials = (w) =>
  [...w]
    .map((c) => 'ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ'[Math.floor((c.charCodeAt(0) - 44032) / 588)])
    .join(' ')
export class Heat {
  constructor(players, t, { custom = [], language = 'ko', luna = false } = {}) {
    this.people = players.map(({ name, key }) => ({ name, key, score: 0 }))
    // Only restored matches from older hosts can still have two targets.
    this.size = 1
    this.limit = 5
    this.language = language
    this.luna = luna
    this.words = custom.concat(
      sample(
        3 * this.size - custom.length,
        language === 'ko' ? 'party' : 'party-' + language,
        custom,
        language === 'ko' ? undefined : wordKeys,
      ),
    )
    this.round = 0
    this.rev = 0
    this.next(t)
  }
  touch() {}
  stamp() {
    return this.rev
  }
  next(t) {
    const db = lexicon()
    const start = this.round * this.size
    this.round++
    this.answers = this.words.slice(start, start + this.size)
    this.solved = this.answers.map(() => false)
    this.clues = this.answers.map((w) => {
      if (this.language && this.language !== 'ko') return clues(db, w, this.answers, this.language, this.size)
      const safe = (x) => !this.answers.some((a) => x.includes(a))
      const group = db.pool[w],
        topic = group && safe(group) ? group : '자유 주제'
      const nearby = db.nearby(w).filter((x) => safe(x.w))
      const related = db.clues[w]
        ? db.clues[w].filter(safe).map((w) => ({ w }))
        : nearby.filter((x) => !group || db.pool[x.w] === group)
      const bag = [...new Set([...related.slice(0, 4), ...nearby].map((x) => x.w))].slice(0, 6)
      const hints = Array.from({ length: 4 }, () => bag.splice(Math.floor(Math.random() * bag.length), 1)[0])
      const first = topic + ' · ' + w.length + '글자',
        mid = '초성 ' + initials(w),
        tail = '첫 글자 ' + w[0]
      return this.size === 1
        ? [first, '연상어 ' + hints[0], mid, tail, hints[1]]
        : [first, hints[0], hints[1], mid, hints[2], tail, hints[3]]
    })
    this.people.forEach((p) => (p.gain = 0))
    this.turn = 0
    this.history = []
    this.start(t)
  }
  start(t) {
    this.turn++
    this.phase = 'guess'
    this.retry=false
    this.pending = this.people.map(() => null)
    this.due = t + 30000
    this.rev++
  }
  command(c, key, t) {
    this.tick(t)
    const i = this.people.findIndex((p) => p.key === key)
    if (
      i < 0 ||
      c.op !== 'word' ||
      this.phase !== 'guess' ||
      c.round !== this.round ||
      c.turn !== this.turn ||
      this.pending[i]
    )
      return '이번 턴에는 더 낼 수 없어.'
    const input = typeof c.word === 'string' ? c.word.normalize('NFC').replace(/\s/g, '') : ''
    const pack = native(this.language)
    const w = pack ? pack.guess(input) : canonical(input) || input
    if (!w || w.length > 20 || (!pack && !lexicon()?.ids.has(w)))
      return '사전에 없는 단어야. 다른 단어를 적어 줘.'
    if (this.history.some((a) => a.w === w)) return '이미 나온 단어야. 다른 단어를 적어 줘.'
    this.pending[i] = w
    this.rev++
    if (this.pending.every(Boolean)) this.reveal(t)
  }
  evaluate(t) {
    let job=jobs.get(this)
    if(!job){
      const show = (w) => native(this.language)?.label(w) ?? w
      const guesses = this.pending.filter(Boolean)
      jobs.set(this,job={})
      rate(show(this.answers[0]),guesses.map(show),this.language).then(scores=>{
        job.scores=new Map(guesses.map((w,i)=>[w,scores[i]]))
      }).catch(()=>{ job.failed=true })
    }
    if(job.scores){
      jobs.delete(this)
      this.reveal(t,job.scores)
    }else if(job.failed){
      jobs.delete(this)
      this.turn--
      this.start(t)
      this.retry=true
    }
  }
  reveal(t,scores) {
    if (this.luna && !scores && this.pending.some(Boolean)){
      this.phase='judging'
      this.due=t
      this.rev++
      this.evaluate(t)
      return
    }
    const row = []
    this.pending.forEach((w, i) => {
      if (w)
        row.push({
          i,
          w,
          s: this.answers.map((a, n) =>
            this.solved[n] ? null : scores ? scores.get(w) : (native(this.language)?.score(a, w) ?? lexicon().heat(a, w)),
          ),
          turn: this.turn,
        })
    })
    this.history.push(...row)
    const gains = this.people.map(() => 0)
    this.answers.forEach((a, n) => {
      if (this.solved[n]) return
      const win = row.filter((x) => x.s[n] === 100)
      if (!win.length && this.turn < this.limit) return
      this.solved[n] = true
      const near = this.history.filter((x) => x.s[n] != null && x.s[n] < 100)
      const max = Math.max(...near.map((x) => x.s[n]))
      this.people.forEach((p, i) => {
        gains[i] += win.some((x) => x.i === i)
          ? 5
          : near.some((x) => x.i === i && x.s[n] === max)
            ? win.length
              ? 2
              : 3
            : 0
      })
    })
    this.people.forEach((p, i) => {
      p.gain = (p.gain || 0) + gains[i]
      p.score += gains[i]
    })
    this.phase = this.solved.every(Boolean) ? 'result' : 'show'
    this.due = t + (this.phase === 'result' ? 5800 : 2500)
    this.rev++
  }
  tick(t) {
    if (t < this.due || this.phase === 'done') return
    if(this.phase==='judging') return this.evaluate(t)
    if (this.phase === 'guess') this.reveal(t)
    else if (this.phase === 'show') this.start(t)
    else if (this.round < 3) this.next(t)
    else {
      this.phase = 'done'
      this.due = 0
      this.rev++
    }
  }
  view(k, t) {
    const show = (k) => (this.language && this.language !== 'ko' ? native(this.language).label(k) : k)
    const end = ['result', 'done'].includes(this.phase)
    return {
      phase: this.phase,
      retry: this.retry,
      round: this.round,
      turn: this.turn,
      seconds: Math.max(0, Math.ceil((this.due - t) / 1000)),
      rev: this.rev,
      limit: this.limit,
      clues: this.clues.map((v, n) =>
        this.solved[n] ? [show(this.answers[n]) + ' ✓'] : v.slice(0, this.turn),
      ),
      language: this.language,
      history: this.history.map((x) => ({ ...x, w: show(x.w) })),
      ...(end ? { answer: this.answers.map(show).join(' · ') } : {}),
      people: this.people.map(({ name, key, score, gain }, i) => ({
        name,
        score,
        ready: !!this.pending[i],
        ...(end ? { gain } : {}),
        ...(key === k ? { mine: show(this.pending[i]) } : {}),
      })),
    }
  }
}
export function heatScreen(s, phone, esc) {
  const g = s.game,
    ps = g.people,
    me = ps.find((p) => p.name === s.me)
  const guesses = g.history.slice().sort((a, b) => Math.max(...b.s) - Math.max(...a.s))
  const fresh = guesses.filter((x) => x.turn === g.turn),
    best = guesses.filter((x) => x.turn !== g.turn)
  const list = (g.phase === 'guess' ? guesses : fresh.concat(best)).slice(0, 8)
  const key = [s.match, g.round, g.turn].join('-')
  const guessing = g.phase === 'guess'
  const bank =
    phone && me && guessing && !me.mine && g.language && g.language !== 'ko'
      ? '<datalist id="heatBank">' +
        wordKeys
          .map((k) => word(k, g.language))
          .sort()
          .map((v) => '<option value="' + esc(v) + '"></option>')
          .join('') +
        '</datalist>'
      : ''
  const form =
    phone && me && guessing && !me.mine
      ? '<form id="heatForm" data-key="' +
        key +
        '"><input id="heatWord" list="heatBank" required maxlength="20" autocomplete="off" placeholder="' +
        t('떠오르는 단어') +
        ' · ' +
        (g.language === 'zh-TW' ? '繁中' : g.language === 'en' ? 'EN' : '한국어') +
        '" aria-label="' +
        t('추측 단어') +
        '"><button class="go">' +
        t('제출') +
        '</button></form>' +
        bank
      : ''
  return (
    '<section class="panel heat"><div class="towerClock"><b>' +
    t('단어 온도') +
    '　' +
    g.round +
    ' / 3</b><b id="heatClock">' +
    (g.phase==='judging' ? '…' : g.seconds + t('초')) +
    '</b></div>' +
    '<small>' +
    g.turn +
    ' / ' +
    g.limit +
    t('턴') +
    '　' +
    (g.phase==='judging' ? waiting[g.language] : guessing
      ? t('제출') + ' ' + ps.filter((p) => p.ready).length + ' / ' + ps.length
      : g.answer
        ? t('정답')
        : t('동시 공개')) +
    '</small>' +
    g.clues
      .map(
        (v, i) =>
          '<h2>' +
          (g.limit === 7 ? (i ? 'B · ' : 'A · ') : '') +
          esc(v[0]) +
          '</h2><p>' +
          v.slice(1).map(esc).join('　') +
          '</p>',
      )
      .join('') +
    (g.retry && guessing ? '<p>'+retry[g.language]+'</p>' : '') +
    form +
    (guessing && me?.mine ? '<p>' + t('내 답 ·') + ' ' + esc(me.mine) + ' ✓</p>' : '') +
    (g.answer ? ps.map((p) => '<b>' + esc(p.name) + ' +' + p.gain + '　</b>').join('') : '') +
    '<div class="heatList">' +
    list
      .map(
        (x) =>
          '<div style="--deg:' +
          Math.max(...x.s) +
          '%;--tone:' +
          (Math.max(...x.s) >= 80 ? '#ff996d' : Math.max(...x.s) >= 50 ? '#ffd971' : '#8edeff') +
          '"><small>' +
          esc(ps[x.i].name) +
          '</small> <b>' +
          esc(x.w) +
          '</b><strong>' +
          x.s
            .map((v, i) => (g.limit === 7 ? (i ? 'B ' : 'A ') : '') + (v === null ? '✓' : v + '°'))
            .join(' · ') +
          '</strong></div>',
      )
      .join('') +
    '</div>' +
    (!list.length
      ? g.limit === 7
        ? '<p>' + t('한 번에 한 단어! A와 B를 모두 찾아 줘.') + '</p>'
        : '<p>' + t('한 단어씩 적어 줘. 전원이 내면 동시에 열려.') + '</p>'
      : '') +
    '</section>'
  )
}
