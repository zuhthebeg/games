import { Rapid,isRapid } from './rapid.mjs?v=zoom1'
import { Heat } from './heat.mjs?v=assoc1'
import { lexicon } from '../wordheat/space.mjs?v=assoc1'
import { Lyrics, parseLyrics } from './lyrics.mjs?v=verse1'
import { Pairs } from './pairs.mjs?v=verse1'
import { Tower } from './tower.mjs?v=live1'
import { isTable, beginTable, restoreTable, playTable, tickTable, tableView } from './tables.mjs?v=i18n1'
export const games = {
  both: ['song', 'flags'],
  relayword: ['relayword'],
  zoom: ['zoom'],
  faces: ['faces'],
  lyrics: ['lyrics'],
  pairs: ['pairs'],
  tower: ['tower'],
  heat: ['heat'],
  arcade: ['song', 'flags', 'tower'],
  all: ['song', 'flags', 'blackjack', 'poker'],
  cards: ['blackjack', 'poker'],
  blackjack: ['blackjack'],
  poker: ['poker'],
  seven: ['seven'],
  casino: ['blackjack', 'poker', 'seven'],
  song: ['song'],
  flags: ['flags'],
}
import { Room } from '../songquiz/game.mjs?v=up1'
import { Flags } from '../flagtrip/party/rules.mjs?v=2'
import { validName } from '../lib/party/random.mjs'

export function points(scores) {
  return scores.map(
    (x) => scores.filter((y) => x > y).length + (scores.filter((y) => x === y).length - 1) / 2,
  )
}
export const labels = {
  blackjack: '블랙잭',
  poker: '홀덤 포커',
  seven: '세븐포커',
  song: '뮤직버저',
  flags: '국기특급',
  chorus: '지난 경기',
  relayword: '네 글자 이어말하기',
  zoom: '확대 사진 퀴즈',
  faces: '인물 사진 퀴즈',
  lyrics: '가사 맞추기',
  pairs: '카드 짝 맞추기',
  tower: '탑쌓기',
  heat: '단어 온도',
  manual: '현장 경기',
  free: '자유 점수',
  adjust: '활동 점수',
}
export function total(log, i) {
  return log.reduce((a, e) => a + (e.void ? 0 : e.delta[i] || 0), 0)
}
const present = (p, t) => p.local || t - p.last < 7500
export class Cup {
  players = []
  log = []
  rev = 0
  match = 0
  stage = 'setup'
  game = null
  kind = ''
  course = []
  topic = '타이틀곡'
  end = 0
  hydrate() {
    if (this.kind === 'chorus' && this.game) { this.game=null; this.stage='lobby'; this.course=[]; this.advanceAt=0; this.rev++; return }
    if (this.game && isRapid(this.kind)) return Object.setPrototypeOf(this.game, Rapid.prototype)
    if (this.game && this.kind === 'lyrics') return Object.setPrototypeOf(this.game, Lyrics.prototype)
    if (this.game && this.kind === 'pairs') return Object.setPrototypeOf(this.game, Pairs.prototype)
    if (this.game && this.kind === 'heat') return Object.setPrototypeOf(this.game, Heat.prototype)
    if (this.game && this.kind === 'tower') return Object.setPrototypeOf(this.game, Tower.prototype)
    if (this.game && isTable(this.kind)) return restoreTable(this.game, this.kind)
    if (this.game) Object.setPrototypeOf(this.game, this.kind === 'song' ? Room.prototype : Flags.prototype)
  }
  touch(key, t) {
    const p = this.players.find((p) => p.key === key)
    if (p) p.last = t
    this.hydrate()
    this.game?.touch(key, t)
  }
  stamp(t) {
    return [
      this.rev,
      this.stage,
      this.game?.stamp(t),
      this.game?.due ? Math.ceil((this.game.due - t) / 1000) : 0,
      Math.ceil((this.game?.end || 0) / 1000 - t / 1000) * (this.game?.end ? 1 : 0),
      ...this.players.map((p) => +present(p, t)),
    ].join('/')
  }
  record(delta, t, raw) {
    if (!this.log.some((e) => e.id === this.match))
      this.log.push({ id: this.match, kind: this.kind, delta, t, raw })
    this.rev++
  }
  open(kind, t, queue, heat, size, items) {
    this.kind = kind
    this.match++
    this.rev++
    this.stage = 'live'
    this.advanceAt = 0
    if (kind === 'heat') {
      this.game = new Heat(this.players, t, heat)
      return
    }
    if (isRapid(kind)) {
      this.game = new Rapid(this.players,t,kind,items)
      return
    }
    if (kind === 'lyrics') {
      this.game = new Lyrics(this.players,t,items)
      return
    }
    if (kind === 'pairs') {
      this.game = new Pairs(this.players, t, size)
      return
    }
    if (kind === 'tower') {
      this.game = new Tower(this.players, t)
      return
    }
    if (isTable(kind)) return beginTable(this, t)
    const g = (this.game = kind === 'song' ? new Room() : new Flags())
    for (const p of this.players) {
      if (kind === 'song') g.command({ op: 'join', name: p.name }, p.key, t)
      else {
        g.command({ Action: 'join', Name: p.name }, p.key, t)
        g.command({ Action: 'ready' }, p.key, t)
      }
    }
    if (kind === 'song') {
      g.people[0].remote = true
      g.command({ op: 'start', queue, topic: this.topic }, null, t)
    } else if (this.practice)
      g.start(t) // Only the party host can start a one-seat practice round.
    else g.command({ Action: 'start', Revision: g.rev }, null, t)
  }
  settle(t, balances) {
    if (this.kind === 'heat' || this.kind === 'pairs' || this.kind === 'lyrics' || isRapid(this.kind)) {
      const raw = this.game.people.map((p) => p.score)
      this.record(this.practice ? raw : points(raw), t, raw)
    } else if (this.kind === 'tower') {
      const best = this.game.people.map((p) => p.score)
      this.record(this.practice ? best : points(best), t, best)
    } else if (balances) this.record(this.practice ? [this.wins] : points(balances), t, balances)
    else {
      const g = this.game
      const raw =
        this.kind === 'song' ? g.people.map((p) => p.score) : g.roster.map((p) => p.Score * 10 + p.Bonus)
      if (this.kind !== 'song' || g.done)
        this.record(this.practice ? [this.kind === 'song' ? raw[0] : g.roster[0].Score] : points(raw), t, raw)
      else this.course = []
    }
    this.stage = this.course.length ? 'interval' : 'final'
    this.advanceAt = t + 8500
    this.rev++
  }
  tick(t) {
    this.hydrate()
    if (this.end && t >= this.end && this.stage !== 'closed') {
      this.stage = 'closed'
      this.game = null
      this.rev++
    }
    if (this.stage === 'interval' && t >= this.advanceAt && this.players.every((p) => present(p, t))) {
      this.open(this.course.shift(), t)
    }
    if (this.stage !== 'live') return
    const g = this.game
    if (isTable(this.kind)) return tickTable(this, t)
    g.tick(t)
    if (this.kind === 'heat') {
      if (g.phase === 'done') this.settle(t)
      return
    }
    if (!['review', 'result', 'skip'].includes(g.phase)) return
    if (!this.advanceAt) {
      this.advanceAt = t + (g.phase === 'review' ? 7000 : g.phase === 'skip' ? 1600 : 5400)
      this.rev++
    }
    if (t < this.advanceAt) return
    this.advanceAt = 0
    if (this.kind === 'tower' || this.kind === 'pairs' || this.kind === 'lyrics' || isRapid(this.kind)) return this.settle(t)
    if (this.kind === 'song') {
      if (g.done >= g.goal || !g.queue.length) this.settle(t)
      else g.command({ op: 'next' }, null, t)
    } else {
      g.command({ Action: 'next', Revision: g.rev }, null, t)
      if (g.phase === 'result') this.settle(t)
    }
    this.rev++
  }
  command(c, k, t) {
    this.tick(t)
    if (!c || this.stage === 'closed') return '종료된 모임이야.'
    const host = k === null,
      me = this.players.find((p) => p.key === k)
    if (this.stage === 'setup') {
      if (!host || c.op !== 'create' || !Number.isFinite(c.end) || c.end <= t || c.end > t + 32 * 86400000)
        return '기간을 확인해 줘.'
      this.end = c.end
      this.mode = c.mode === 'free' ? 'free' : 'cup'
      this.stage = 'lobby'
      this.rev++
      return
    }
    if (c.op === 'join' && this.stage === 'lobby' && !me && !this.locked) {
      if (
        this.players.length >= 8 ||
        !validName(c.name) ||
        this.players.some((p) => p.name.toLowerCase() === c.name.trim().toLowerCase())
      )
        return '이름 중복 또는 정원 초과 (1~8자)'
      this.players.push({
        name: c.name.trim(),
        key: host ? 'local' + this.rev : k,
        last: t,
        local: host,
        ready: host,
      })
      this.rev++
      return
    }
    if (!host) {
      if (!me) return '참가자만 조작할 수 있어.'
      if (c.op === 'ready' && this.stage === 'lobby') {
        me.ready = !!c.ready
        this.rev++
        return
      }
      if (this.stage !== 'live' || c.match !== this.match) return '현재 경기에서 사용할 수 없어.'
      if (['pairs','lyrics','relayword','zoom','faces','tower','heat'].includes(this.kind)) return this.game.command(c, k, t)
      if (isTable(this.kind)) return playTable(this, c, k, t)
      if (this.kind === 'song' && c.op === 'guess') return this.game.command(c, k, t)
      if (this.kind === 'flags' && ['save', 'submit'].includes(c.Action)) return this.game.command(c, k, t)
      return '잘못된 입력이야.'
    }
    // Host-only ledger. Never advance the match id or alter a game's turn.
    if (c.op === 'adjust') {
      const a = c.values
      if (c.rev !== this.rev) return '화면이 바뀌었어요. 다시 확인해 주세요.'
      if (
        !Array.isArray(a) ||
        a.length !== this.players.length ||
        !Array.from(a).every((n) => Number.isInteger(n) && Math.abs(n) <= 999) ||
        !a.some(Boolean)
      )
        return '정수로 입력해 줘.'
      const note = typeof c.note === 'string' ? c.note.trim().slice(0, 30) : ''
      this.log.push({ id: 'extra:' + this.rev, kind: 'adjust', delta: [...a], note, t })
      this.rev++
      return
    }
    if (c.op === 'undoAdjust') {
      const e = this.log.findLast((x) => x.kind === 'adjust' && !x.void)
      if (e && e.id === c.id) {
        e.void = true
        this.rev++
      }
      return
    }
    if (c.op === 'back' && ['live', 'interval', 'final'].includes(this.stage)) {
      if (this.practice) {
        this.log = this.log.filter((e) => e.kind === 'adjust')
        this.locked = this.practice = false
      }
      this.stage = 'lobby'
      this.game = null
      this.course = []
      this.advanceAt = 0
      this.rev++
      return
    }
    if (
      this.stage === 'live' &&
      this.kind === 'song' &&
      c.match === this.match &&
      ['skip', 'playing', 'ended'].includes(c.op)
    ) {
      return this.game.command(c, null, t)
    }
    if (this.stage === 'live' && isRapid(this.kind)) {
      if (c.match !== this.match) return '현재 경기에서 사용할 수 없어.'
      return this.game.command(c, null, t)
    }
    if (this.stage !== 'lobby') return
    if (c.op === 'remove' && !this.locked && Number.isInteger(c.i) && this.players[c.i]) {
      if (this.log.some((e) => !e.void && e.delta[c.i])) return '활동 점수가 있는 참가자야.'
      for (const e of this.log) e.delta.splice(c.i, 1)
      this.players.splice(c.i, 1)
      this.rev++
      return
    }
    if (c.op === 'undo') {
      const e = this.log.findLast((e) => !e.void && e.kind !== 'adjust')
      if (e && e.id === c.id) {
        e.void = true
        this.rev++
      }
      return
    }
    if (!this.players.length) return '먼저 참가해 줘.'
    if (c.op === 'score' && c.rev === this.rev) {
      const a = c.values
      if (
        !Array.isArray(a) ||
        a.length !== this.players.length ||
        !a.every((x) => Number.isInteger(x) && Math.abs(x) <= 999)
      )
        return '정수로 입력해 줘.'
      const free = this.mode === 'free'
      if (!free && (a.length < 2 || a.some((x) => x < 1 || x > a.length)))
        return '각 참가자의 등수를 입력해 줘.'
      this.kind = free ? 'free' : 'manual'
      this.locked = true
      this.match++
      this.record(free ? a : points(a.map((x) => -x)), t, a)
      return
    }
    if (c.op === 'start' && this.mode === 'cup') {
      if (this.players.length < 1 || this.players.some((p) => p.local || !p.ready || !present(p, t)))
        return '참가자 1~8명이 모두 준비해야 해.'
      if (typeof c.type !== 'string' || !Object.hasOwn(games, c.type)) return '게임을 선택해 줘.'
      if (games[c.type][0] === 'song' && !c.queue?.length) return '다른 주제를 골라 줘.'
      if (c.type === 'heat' && !['en','zh-TW'].includes(c.heat?.language) && !lexicon()) return '단어장을 준비해 줘.'
      const items = c.type === 'lyrics' ? parseLyrics(c.verses) : c.quiz
      if (isRapid(c.type) && (!Array.isArray(items?.questions) || items.questions.length<1 ||
          items.questions.length>16 || (c.type==='zoom' && items.mode!=='zoom') || (c.type==='faces' && !['pick','buzz','voice'].includes(items.mode)))) return '게임을 선택해 줘.'
      if (c.type === 'lyrics' && !items) return '문제 형식을 확인해 줘.'
      if (c.type === 'pairs' && c.size !== undefined && ![4,5].includes(c.size)) return '게임을 선택해 줘.'
      this.course = [...games[c.type]]
      this.practice = this.players.length === 1
      this.topic = c.topic
      this.locked = true
      this.open(this.course.shift(), t, c.queue, c.heat, c.size, items)
    }
  }
  view(k, t) {
    const host = k === null,
      me = this.players.find((p) => p.key === k)
    const s = {
      stage: this.stage,
      mode: this.mode,
      end: this.end,
      rev: this.rev,
      locked: this.locked,
      practice: this.practice,
      match: this.match,
      kind: this.kind,
      next: this.course[0],
      people: this.players.map((p, i) => ({
        name: p.name,
        score: total(this.log, i),
        online: present(p, t),
        ready: p.ready,
        local: p.local,
      })),
      me: me?.name,
      latest: this.log.findLast((e) => !e.void && e.kind !== 'adjust'),
      rounds: this.log.filter((e) => !e.void && e.kind !== 'adjust').length,
    }
    if (host) s.log = this.log
    if (this.game && (host || me)) {
      s.game = isTable(this.kind) ? tableView(this.game, k, t, this.kind) : this.game.view(k, t)
      if (this.kind === 'song') delete s.game.remote
    }
    return s
  }
}
