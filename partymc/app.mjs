import {recentSongs,notePlaying} from '../songquiz/history.mjs'
import { isRapid } from './rapid.mjs?v=zoom1'
import { rapidScreen,mountPad,updateRace,halt,mic,submitTail } from './rapidboard.mjs?v=zoom1'
let faceMode='voice'
import { observeProfile, displayName, seatName } from '../lib/party/profile.mjs?v=nick1'
let memberName = ''
import { scoreboard } from './scoreboard.mjs?v=score1'
import { canonical, prepareNative } from './wordpack.mjs?v=assoc1'
import { t, lang, speechLang, songs, initLanguage } from './lang.mjs?v=zoom1'
import { heatScreen } from './heat.mjs?v=luna1'
import { prepareWords } from '../wordheat/space.mjs?v=assoc1'
import { lyricsScreen } from './lyricboard.mjs?v=chorus1'
import { parseLyrics } from './lyrics.mjs?v=chorus1'
import { pairScreen } from './pairboard.mjs?v=chorus1'
import { towerScreen, animateTower, handset, updateClock } from './skyline.mjs?v=i18n1'
import { connect } from '../lib/party/link.js'
import { Cup, labels, games } from './cup.mjs?v=luna1'
import { isTable } from './tables.mjs?v=i18n1'
import { felt, cue, chips } from './felt.mjs?v=i18n1'
const music = (k) => games[k]?.[0] === 'song'
let pairSize=4, lyricMode='folk', customVerses=''
const tipFor = (k) =>
  k === 'relayword' ? t('내 차례에 뒤 두 글자를 말하거나 입력해. 12초 안에 제출!') :
  k === 'zoom' ? t('4초마다 16배에서 1배까지! 먼저 맞힌 한 명에게 5~1점.') :
  k === 'faces' && faceMode==='voice' ? t('15초 안에 이름을 말하거나 입력해. 첫 정답자 +1점!') :
  k === 'faces' ? faceMode==='pick'?t('사진을 보고 9초 안에 이름을 골라!'):t('인물 8명 · 버저를 잡으면 5초 안에 이름을 외쳐!') :
  k === 'lyrics' ? t('15초 안에 가사 빈칸을 맞혀 봐. 정답은 모두 1점!') :
  k === 'pairs' ? t('20초 안에 두 장을 뒤집어. 같은 그림이면 1점 더하고 한 번 더!') :
  k === 'heat'
    ? t('3문제 · 30초씩 5턴. 정답 5점 · 가장 가까운 오답 2점, 아무도 못 맞히면 3점!')
    : k === 'tower'
      ? t('한 명씩 20초! 내 폰에서 탑을 쌓고 TV에서 함께 봐.')
      : k === 'arcade'
        ? t('음악 → 국기 → 탑쌓기 순서로 진행해.')
        : k === 'blackjack'
          ? t('한 장 보고 베팅 · 5장 이상으로 21이면 딜러 블랙잭도 이겨.')
          : k === 'seven'
            ? t('7장 중 가장 강한 5장 · 최대 5판. 7명부터 버리기 생략, 마지막 패가 부족하면 공용 1장.')
            : k === 'casino'
              ? t('블랙잭 → 홀덤 → 세븐포커 · 각각 최대 5판')
              : k === 'all'
                ? t('음악 → 국기 → 블랙잭 → 홀덤 순서로 자동 진행해. TV는 확장 화면으로 연결해 줘.')
                : music(k)
                  ? t('TV를 확장 화면으로 연결해 줘.')
                  : k === 'flags'
                    ? t('TV에서 본 국기를 기억해 줘.')
                    : t('각 5판 · 최종 칩 순위로 적립. 1인 연습은 이긴 판마다 1점.')
import { catalog, deck, select, shelves, surprise, resolveTheme } from '../songquiz/topics.mjs?v=chorus1'
import { update, stop, prepare } from './player.mjs?v=i18n1'
import { randomTheme, assistant, leader } from './mc.mjs?v=zoom1'

import { dealerLine } from './dealer.mjs?v=split1'
initLanguage()
const $ = (id) => document.getElementById(id),
  app = $('app')
const esc = (x) =>
  String(x).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;')
const phone = location.hash.startsWith('#p='),
  tv = location.hash.startsWith('#tv='),
  host = !tv && !phone
const warn = (m) => ($('error').textContent = t(m))
const send = (o) => {
  warn('')
  if (link?.send(o) === false) warn(t('앞선 입력을 확인 중이야. 잠시 후 다시 눌러 줘.'))
}
const scores = scoreboard({ host, tv, send, esc, broadcast: (msg) => channel?.postMessage(msg) })
const button = (id, text, cls = '', attr = '') =>
  '<button id="' + id + '" class="' + cls + '" ' + attr + '>' + text + '</button>'
const flag = (n) =>
  '<div class="flag" style="background-position:' +
  ((n % 10) / 9) * 100 +
  '% ' +
  (Math.floor(n / 10) / 14) * 100 +
  '%"></div>'
const topics = [...new Set([...Object.values(shelves).flat(), surprise])]
const preset = new URLSearchParams(location.search).get('game')
let link,
  state,
  last = '',
  lastTalk = '',
  lastSave = '',
  channel,
  tracks,
  starting = false,
  screenKey,
  topic = topics[0],
  type = Object.hasOwn(games, preset) && games[preset].length === 1 ? preset : 'both',
  solo = false,
  mc
const storage = 'tio.cup.v1',
  slot = (h) => 'display:partymc:' + h.slice(1)
const board = (people, score = 'score') =>
  [...people]
    .sort((a, b) => b[score] - a[score])
    .map(
      (p) =>
        '<div class="rank"><strong>' +
        esc(p.name) +
        '</strong>' +
        (p.zoomScore == null ? '' : '<small>'+t('확대 사진 퀴즈')+' '+p.zoomScore+t('점')+'</small>') +
        (p.hits == null ? '' : '<small>' + t('정답 수') + ' ' + p.hits + '</small>') +
        (p.pairs == null ? '' : '<small>' + t('찾은 짝') + ' ' + p.pairs + '</small>') +
        (p.height == null ? '' : '<small>' + t('최고') + ' ' + p.height + t('층') + '</small>') +
        '<b>' +
        p[score] +
        t('점') +
        '</b></div>',
    )
    .join('')

function save(s) {
  if (!host || s.stage === 'setup') return
  const hash = location.hash
  try {
    const value = sessionStorage.getItem(slot(hash))
    if (!value || value === lastSave) return
    localStorage.setItem(storage, JSON.stringify({ hash, value, end: s.end, solo }))
    lastSave = value
  } catch {
    warn(t('이 브라우저에서는 모임 기록을 보존할 수 없어.'))
  }
}
function announce(text, tag, voice = true, line) {
  if (tag === lastTalk) return
  lastTalk = tag
  $('speech').textContent = text
  if (host && voice) mc.speak(text, line, true)
}
function lobby(s) {
  if (phone) {
    const p = s.people.find((p) => p.name === s.me)
    if (!p)
      return s.locked
        ? '<h2>' + t('관전 중') + '</h2>' + board(s.people)
        : '<form id="join">' + (memberName
           ? '<strong id="profileNick">✓ ' + esc(seatName(memberName,s.people)) + '</strong>'
           : '<input required id="name" maxlength="8" placeholder="'+t('닉네임')+'" aria-label="'+t('닉네임')+'">') +
            '<button class="go">' +
            t('참가') +
            '</button></form>'
    return (
      '<h2>' +
      esc(s.me) +
      '</h2>' +
      button('ready', p.ready ? t('준비 완료 ✓') : t('준비하기'), p.ready ? 'wide' : 'go wide') +
      '<div class="panel">' +
      board(s.people) +
      '</div>'
    )
  }
  const roster = s.people
    .map(
      (p, i) =>
        '<div class="rank"><strong>' +
        esc(p.name) +
        '</strong><small>' +
        (p.local ? t('현장') : !p.online ? t('재연결 대기') : p.ready ? t('준비 ✓') : t('입장')) +
        '</small><b>' +
        p.score +
        t('점') +
        '</b>' +
        (host && !s.locked && !s.log?.some((e) => !e.void && e.delta[i])
          ? '<button data-remove="' + i + '" class="mini" aria-label="' + t('참가 취소') + '">×</button>'
          : '') +
        '</div>',
    )
    .join('')
  const qr =
    !solo && (!s.locked || s.people.some((p) => !p.online))
      ? '<div class="panel center"><img alt="' +
        t('참가 QR') +
        '" id="qr" src="' +
        esc(host ? link?.qr || '' : s.qr) +
        '">' +
        (host
          ? button('share', t('초대 링크 복사'), 'wide') + button('pcSeat', t('이 PC로 참가'), 'wide')
          : '') +
        '</div>'
      : ''
  let controls = ''
  if (host) {
    if (!s.locked && solo)
      controls +=
        '<form id="join"><input id="name" required maxlength="8" placeholder="' +
        t('이름 또는 팀명') +
        '"><button>' +
        t('추가') +
        '</button></form>'
    if (!solo && s.mode !== 'free')
      controls +=
        '<div class="row"><select id="type" aria-label="' +
        t('게임') +
        '">' +
        Object.entries({
          relayword: t('네 글자 이어말하기'),
          zoom: t('확대 사진 퀴즈'),
          faces: t('인물 사진 퀴즈'),
          lyrics: t('가사 맞추기'),
          pairs: t('카드 짝 맞추기'),
          tower: t('탑쌓기'),
          heat: t('단어 온도'),
          arcade: t('3종 연속 · 음악 → 국기 → 탑쌓기'),
          both: t('뮤직버저 → 국기특급'),
          cards: t('블랙잭 → 홀덤 포커'),
          blackjack: t('블랙잭'),
          poker: t('홀덤 포커'),
          seven: t('세븐포커'),
          casino: t('카드 3종 · 블랙잭 → 홀덤 → 세븐포커'),
          all: t('4종 연속 · 음악 → 국기 → 블랙잭 → 홀덤'),
          song: t('뮤직버저만'),
          flags: t('국기특급만'),
        })
          .map(
            ([k, v]) => '<option value="' + k + '" ' + (k === type ? 'selected' : '') + '>' + v + '</option>',
          )
          .join('') +
        '</select><select aria-label="' +
        t('선곡') +
        '" id="topic" ' +
        (!music(type) ? 'hidden' : '') +
        '>' +
        topics
          .map(
            (x) =>
              '<option value="' +
              esc(x) +
              '" ' +
              (x === topic ? 'selected' : '') +
              '>' +
              esc(songs.t(x)) +
              '</option>',
          )
          .join('') +
        '</select></div>' +
        '<div id="pairSetup" '+(type==='pairs'?'':'hidden')+'><select id="pairSize" aria-label="'+t('카드 판 크기')+'">'+
        '<option value="4">4 × 4 · 8 '+t('쌍')+'</option><option value="5" '+(pairSize===5?'selected':'')+'>5 × 5 · 12 '+t('쌍')+' + ★</option></select></div>'+
        '<div id="faceSetup" '+(type==='faces'?'':'hidden')+'><select id="faceMode" aria-label="'+t('답변 방식')+'">'+
        '<option value="voice">'+t('마이크 · 선착순')+'</option><option value="buzz" '+(faceMode==='buzz'?'selected':'')+'>'+t('버저 · 진행자 판정')+'</option><option value="pick" '+(faceMode==='pick'?'selected':'')+'>'+t('4지선다 · 자동 채점')+'</option></select><a class="photoSource" href="./faces/credits.html" target="_blank" rel="noopener">'+t('사진 출처')+'</a></div>'+
        '<a id="zoomCredits" class="photoSource" href="./faces/credits.html#zoom" target="_blank" rel="noopener" '+(type==='zoom'?'':'hidden')+'>'+t('사진 출처')+'</a>'+
        '<div id="verseSetup" '+(type==='lyrics'?'':'hidden')+'><select id="verseMode" aria-label="'+t('출제 방식')+'">'+
        '<option value="folk">'+t('민요·전래동요 5문제')+'</option><option value="custom" '+(lyricMode==='custom'?'selected':'')+'>'+t('직접 출제')+'</option></select>'+
        '<div id="verseCustom" '+(lyricMode==='custom'?'':'hidden')+'><label for="verseText">'+t('한 줄에 한 문제 · 최대 10개')+'</label>'+
        '<textarea id="verseText" rows="4" maxlength="3000" autocomplete="off" placeholder="'+t('아리랑 [고개]로 넘어간다 | 바다 | 하늘 | 마을')+'">'+esc(customVerses)+'</textarea>'+
        '<small>'+t('가사 [정답] | 오답 1 | 오답 2 | 오답 3')+'</small></div></div>'+
        '<div id="heatSettings" ' +
        (type === 'heat' ? '' : 'hidden') +
        '><select id="heatMode" aria-label="' +
        t('출제 방식') +
        '"><option value="classic">' +
        t('일반 · 한 단어') +
        '</option><option value="custom">' +
        t('직접 출제') +
        '</option></select> <a href="../wordheat/credits.html" target="_blank" rel="noopener">' +
        t('단어 출처') +
        '</a><input hidden id="secrets" autocomplete="off" type="password" placeholder="' +
        t('정답 1~3개 · 쉼표로 구분') +
        '" aria-label="' +
        t('직접 출제') +
        '"></div>' +
        button('start', s.people.length === 1 ? t('1인 연습 시작') : t('파티 시작'), 'wide go') +
        '<p id="tip">' +
        tipFor(type) +
        '</p>'
    if (s.people.length > 1 || (s.mode === 'free' && s.people.length)) {
      const free = s.mode === 'free'
      controls +=
        '<details ' +
        (solo ? 'open' : '') +
        '><summary>' +
        (free ? t('점수 더하기') : t('현장 게임 등수 기록')) +
        '</summary><form id="scores" data-rev="' +
        s.rev +
        '"><div style="width:100%">' +
        s.people
          .map(
            (p, i) =>
              '<label class="rank"><strong>' +
              esc(p.name) +
              '</strong><input type="number" min="' +
              (free ? -999 : 1) +
              '" max="' +
              (free ? 999 : s.people.length) +
              '" required value="' +
              (free ? '0' : '') +
              '" placeholder="' +
              (free ? t('점') : t('등수')) +
              '"></label>',
          )
          .join('') +
        '</div><button>' +
        t('확인 후 반영') +
        '</button></form></details>'
    }
    if (s.latest) controls += button('undo', t('직전 기록 취소'), 'mini')
  }
  return (
    '<div class="' +
    (qr ? 'cols' : '') +
    '">' +
    qr +
    '<div class="panel"><small>' +
    s.rounds +
    ' ' +
    t('경기 ·') +
    ' ' +
    esc(new Date(s.end).toLocaleString(speechLang)) +
    t('까지') +
    '</small><h2>' +
    (solo ? t('우리 점수판') : t('대기실 ·') + ' ' + s.people.length + '/8') +
    '</h2>' +
    roster +
    controls +
    '</div></div>'
  )
}
function recordList(s) {
  if (!host || !s.log?.length || s.stage === 'live') return ''
  return (
    '<details><summary>' +
    t('경기별 기록') +
    '</summary>' +
    s.log
      .slice()
      .reverse()
      .map(
        (e) =>
          '<div class="panel"><small>' +
          new Date(e.t).toLocaleString(speechLang) +
          ' · ' +
          (e.kind === 'adjust' ? (e.note ? esc(e.note) : t('활동 점수')) : t(labels[e.kind])) +
          (e.void ? ' ' + t('· 취소됨') : '') +
          '</small>' +
          s.people
            .map((p, i) => {
              const v = e.raw?.[i]
              const stat =
                v === undefined
                  ? ''
                  : (['heat','pairs','lyrics','relayword','zoom','faces','chorus'].includes(e.kind))
                    ? v + t('점')
                    : e.kind === 'tower'
                      ? v + t('층')
                      : isTable(e.kind)
                        ? v + t('칩')
                        : e.kind === 'manual'
                          ? v + t('등')
                          : e.kind === 'flags'
                            ? Math.floor(v / 10) + t('점 · 연장') + ' ' + (v % 10)
                            : e.kind === 'song'
                              ? v + t('곡')
                              : ''
              return (
                '<div class="rank"><strong>' +
                esc(p.name) +
                '</strong><small>' +
                stat +
                '</small><b>' +
                (e.delta[i] > 0 ? '+' : '') +
                (e.delta[i] ?? 0) +
                t('점') +
                '</b></div>'
              )
            })
            .join('') +
          '</div>',
      )
      .join('') +
    '</details>'
  )
}
function display(s) {
  const g = s.game
  if (s.stage === 'setup') {
    if (!host) return t('진행자가 모임을 준비하고 있어.')
    return (
      '<div class="hero"><small>PARTY　/　01</small><h1>' +
      (solo ? t('모임 점수판') : t('얼마나 놀까?')) +
      '</h1><form id="create"><select id="period" aria-label="' +
      t('기간') +
      '"><option value="today">' +
      t('오늘 자정까지') +
      '</option><option value="week">' +
      t('이번 일요일까지') +
      '</option><option value="custom">' +
      t('종료 시각 지정') +
      '</option></select><input hidden type="datetime-local" id="until">' +
      (solo
        ? '<select id="mode"><option value="cup">' +
          t('등수로 적립') +
          '</option><option value="free">' +
          t('자유 점수') +
          '</option></select>'
        : '') +
      '<button class="go">' +
      t('시작') +
      '</button></form><p>' +
      t('이 브라우저에 최근 모임 하나를 저장해. 중간에 껐다가 같은 기기에서 이어갈 수 있어.') +
      '</p></div>'
    )
  }
  if (s.stage === 'lobby') return lobby(s)
  if (s.stage !== 'live') {
    const waiting = s.stage === 'interval',
      closed = s.stage === 'closed'
    return (
      '<div class="panel"><small>' +
      s.rounds +
      ' ' +
      t('경기　/　누적 점수') +
      '</small><h2>' +
      (waiting
        ? t('다음은') + ' ' + t(labels[s.next])
        : closed
          ? t('모임 종료')
          : s.practice
            ? t('연습 결과')
            : t('종합 순위')) +
      '</h2>' +
      board(
        s.latest?.kind==='zoom' ? s.people.map((p,i)=>({...p,zoomScore:s.latest.raw[i]})) :
        ['relayword','faces','lyrics'].includes(s.latest?.kind) ? s.people.map((p,i) => ({...p,hits:s.latest.raw[i]})) :
        s.latest?.kind === 'pairs' ? s.people.map((p,i) => ({...p,pairs:s.latest.raw[i]})) :
        s.latest?.kind === 'tower' ? s.people.map((p, i) => ({ ...p, height: s.latest.raw[i] })) : s.people,
      ) +
      (waiting
        ? '<p>' +
          (s.people.every((p) => p.online) ? t('곧 자동으로 시작해.') : t('참가자 재연결을 기다리고 있어.')) +
          '</p>'
        : '') +
      '</div>' +
      (host && !closed
        ? button('back', s.practice ? t('연습 기록 비우고 대기실로') : t('대기실로'), 'wide')
        : '')
    )
  }
  if (phone && !s.me) return '<h2>' + t('관전 중') + '</h2>' + board(s.people)
  if (isRapid(s.kind)) return rapidScreen(s,host,esc)
  if (s.kind === 'lyrics') return lyricsScreen(s,esc)
  if (s.kind === 'pairs') return pairScreen(s,esc)
  if (s.kind === 'heat') return heatScreen(s, phone, esc)
  if (s.kind === 'tower') return towerScreen(s, phone, esc)
  if (isTable(s.kind)) return felt(g, s.kind !== 'blackjack', esc)
  if (s.kind === 'song') {
    const result = g.phase === 'result'
    return (
      '<div class="panel"><small>' +
      t('뮤직버저') +
      '　' +
      Math.min(g.goal, g.done + Number(!result)) +
      ' / ' +
      g.goal +
      '　·　' +
      esc(songs.t(g.topic)) +
      '</small>' +
      (result
        ? '<h2>' +
          esc(g.choices[g.answer]) +
          '</h2><p>' +
          esc(g.artist) +
          ' · ' +
          esc(g.winner || t('정답자 없음')) +
          '</p>'
        : g.phase === 'play'
          ? '<h2>' + g.seconds + t('초') + '</h2>'
          : g.phase === 'count'
            ? '<h2>' + g.seconds + '</h2>'
            : g.phase === 'skip'
              ? t('이 곡은 건너뛸게.')
              : t('재생 준비 중…')) +
      (phone && g.phase === 'play'
        ? '<div class="choices">' +
          g.choices
            .map(
              (name, i) =>
                '<button data-pick="' +
                i +
                '" class="' +
                (g.pick === i ? 'picked' : '') +
                '" ' +
                (g.pick != null ? 'disabled' : '') +
                '>' +
                esc(name) +
                '</button>',
            )
            .join('') +
          '</div>'
        : board(g.people)) +
      '</div>' +
      (host && g.vid ? button('skip', t('재생 문제 · 곡 제외'), 'mini') : '')
    )
  }
  const phase = g.Phase,
    me = g.People.find((p) => p.ID === g.Me),
    review = phase === 'review'
  const head =
    '<small>' + t('국기특급') + '　' + (g.Round === 4 ? t('연장전') : g.Round + ' / 3') + '</small>'
  if (phase === 'watch' || phase === 'count') {
    const n = (g.Round === 4 ? 10 : 30) - Math.ceil(g.Left / 1000)
    if (phase === 'count' || phone)
      return (
        head +
        '<div class="big">' +
        (phase === 'count' ? Math.ceil(g.Left / 1000) : t('TV를 봐 줘')) +
        '</div>'
      )
    return (
      head +
      '<div class="solo">' +
      flag(g.Seen[n % 10]) +
      '</div><div class="center">' +
      (n + 1) +
      ' / ' +
      (g.Round === 4 ? 10 : 30) +
      '</div>'
    )
  }
  return (
    head +
    '<h2>' +
    (review
      ? t('정답 공개')
      : Math.ceil(g.Left / 1000) +
        t('초') +
        '　' +
        (phone
          ? me.Done
            ? t('제출 완료')
            : me.Active
              ? g.Picks.length + '/5'
              : t('연장전 관전')
          : g.People.filter((p) => p.Done).length + t('명 제출'))) +
    '</h2><div class="flags">' +
    g.Board.map((n, i) => {
      const hit = review ? g.Answer.includes(n) : g.Picks?.includes(i),
        wrong = review && !hit && g.Picks?.includes(i)
      return (
        '<button data-flag="' +
        i +
        '" aria-label="' +
        (i + 1) +
        t('번') +
        '" ' +
        (!phone || review || me?.Done || !me?.Active ? 'disabled' : '') +
        ' class="' +
        (hit ? 'picked' : wrong ? 'wrong' : '') +
        '">' +
        flag(n) +
        '</button>'
      )
    }).join('') +
    '</div>' +
    (phone && me.Active && !me.Done
      ? button('submit', t('제출하기'), 'wide go', g.Picks.length !== 5 ? 'disabled' : '')
      : '') +
    (review
      ? '<p>' +
        g.People.map((p) => esc(p.Name) + ' ' + p.Score + (g.Round === 4 ? ' +' + p.Bonus : '')).join('　') +
        '</p>'
      : '')
  )
}
function talk(s) {
  const g = s.game,
    key = s.match + ':' + s.stage
  let text = '',
    tag = key,
    voice = true
  if (s.stage === 'setup') text = t('티오가 진행할게. 먼저 모임 기간을 정해 줘.')
  if (s.stage === 'lobby')
    text = solo ? t('현장 경기 결과를 기록해 줘.') : t('QR을 찍고 폰에서 준비를 눌러 줘.')
  if (s.stage === 'interval')
    text =
      t('이번 경기는 끝! 다음은') +
      ' ' +
      t(labels[s.next]) +
      '. ' +
      (s.next === 'tower'
        ? t('블록이 겹칠 때 폰을 눌러 줘.')
        : s.next === 'flags'
          ? t('TV에 나오는 국기 열 개를 기억해 줘.')
          : t('폰에서 카드를 확인해 줘.'))
  if (['final', 'closed'].includes(s.stage)) {
    const high = Math.max(...s.people.map((p) => p.score))
    tag += '/' + s.rev
    text =
      s.rounds || s.people.some((p) => p.score)
        ? t('종합') +
          ' ' +
          s.people
            .filter((p) => p.score === high)
            .map((p) => p.name)
            .join(', ') +
          ', ' +
          high +
          t('점으로 1위!')
        : t('정산한 경기가 없어.')
  }
  if (s.practice && ['final', 'closed'].includes(s.stage))
    text = t('연습 끝! 총') + ' ' + s.people[0].score + t('점이야.')
  if (s.stage === 'live' && g && s.kind === 'song') {
    tag += ':' + g.id + g.phase
    if (g.phase === 'count') text = t('폰에서 노래 제목을 먼저 맞혀 줘!')
    if (g.phase === 'result')
      text =
        (g.winner ? g.winner + ' ' + t('정답!') + ' ' : t('정답은') + ' ') +
        g.choices[g.answer] +
        '. ' +
        (g.over ? t('최종 점수를 볼게.') : g.done % 2 === 0 ? leader(g.people) : t('다음 곡 갈게.'))
    if (g.phase === 'skip') text = t('재생할 수 없는 곡이야.')
    if (g.vid) {
      text = t('음악을 듣고 폰에서 골라 줘.')
      voice = false
    }
  } else if (s.stage === 'live' && s.kind === 'heat' && g) {
    tag += ':' + g.round + ':' + g.turn + ':' + g.phase
    text = g.answer
      ? t('정답은') + ' ' + g.answer + '!'
      : g.phase === 'show'
        ? t('온도를 공개할게!')
        : g.turn === 1
          ? t('제시된 주제에서 한 단어씩 적어 줘.')
          : t('다음 힌트를 확인해 봐.')
    voice = !!g.answer || (g.turn === 1 && g.phase === 'guess')
  } else if (s.stage === 'live' && isRapid(s.kind) && g) {
    tag += ':'+g.round+':'+g.phase
    text = s.kind==='faces' && g.mode==='pick'?t('사진을 보고 9초 안에 이름을 골라!'):s.kind==='faces'&&g.mode==='buzz'?t('인물 8명 · 버저를 잡으면 5초 안에 이름을 외쳐!'):tipFor(s.kind)
    voice = false
  } else if (s.stage === 'live' && s.kind === 'lyrics' && g) {
    tag += ':' + g.round + ':' + g.phase
    text = g.phase === 'guess' ? tipFor('lyrics') : t('정답 공개') + ' · ' + g.choices[g.answer]
    voice = g.round === 1 && g.phase === 'guess'
  } else if (s.stage === 'live' && s.kind === 'pairs' && g) {
    tag += ':' + g.turn + ':' + g.phase
    text = g.phase === 'result' ? t('모든 짝을 찾았어!') :
      g.phase === 'hit' ? t('한 번 더!') : g.phase === 'miss' ? t('위치를 기억해!') :
      g.people[g.turn].name + ' · ' + t('카드 두 장을 골라 줘.')
    voice = g.phase === 'result' || g.phase === 'pick'
  } else if (s.stage === 'live' && s.kind === 'tower' && g) {
    tag += ':' + g.turn + ':' + g.phase
    const name = g.people[g.turn].name
    text =
      g.phase === 'count'
        ? name + t('님 차례! 폰에서 쌓아 줘.')
        : g.phase === 'play'
          ? name + t('님 도전 중 · 떨어져도 계속 쌓아!')
          : t('시간 종료! 최고') + ' ' + Math.max(...g.people.map((p) => p.score)) + t('층!')
    voice = g.phase !== 'play'
  } else if (s.stage === 'live' && g && isTable(s.kind)) {
    tag += ':' + g.round + ':' + g.phase + ':' + g.turn + ':' + (g.Board?.length || 0)
    if (g.Stud) tag += ':' + g.Street
    text = cue(g, s.kind !== 'blackjack')
    voice = !['deal', 'reveal'].includes(g.phase)
  } else if (s.stage === 'live' && g) {
    tag += ':' + g.Round + g.Phase
    text = {
      count: g.Round === 4 ? t('공동 선두만 연장전!') : t('국기 열 개를 기억해 줘.'),
      watch: t('화면에 집중!'),
      pick: t('봤던 국기 다섯 개를 골라 줘.'),
      review: g.People.filter((p) => p.Active)
        .map((p) => p.Name + ' ' + p.Hits + t('개'))
        .join(', '),
    }[g.Phase]
    voice = g.Phase !== 'watch'
  }
  const dj = s.stage === 'live' && s.kind === 'song' && g
  const call =
    dj &&
    (g.phase === 'count'
      ? 'start'
      : g.phase === 'result'
        ? g.winner
          ? g.done % 2
            ? 'yes'
            : 'nice'
          : 'no'
        : g.phase === 'skip'
          ? 'skip'
          : null)
  const djLang = lang === 'zh-TW' ? 'tw' : lang
  const line = call
    ? g.over
      ? ['dj:' + djLang + '-' + call, 'dj:' + djLang + '-end']
      : 'dj:' + djLang + '-' + call
    : s.stage === 'live' && s.kind === 'blackjack' && g
      ? dealerLine(g)
      : null
  if (text)
    announce(
      text,
      tag,
      (voice || !!line) && !(s.stage === 'live' && s.kind === 'blackjack' && $('dealer').value === 'en'),
      line,
    )
}
function receive(s, ack) {
  if (s.Error) {
    warn(t(s.Error))
    return
  }

  state = s
  scores.update(s)
  if (host) {
    save(s)
    if(s.kind==='song')notePlaying(s.game)
    update(s, send, warn)
    mc.quiet(!!s.game?.vid)
  }
  const key = JSON.stringify([
    s.rev,
    s.stage,
    s.match,
    s.people,
    s.game?.rev,
    s.game?.phase,
    s.game?.seconds,
    s.game?.Seats?.map((p) => p?.Dealt),
    s.game?.Phase,
    s.game?.Round,
    Math.ceil(s.game?.Left / 1000) || 0,
    s.game?.Seq,
    s.game?.People,
    s.me,
    !!link,
  ])
  if (
    phone &&
    s.stage === 'live' &&
    s.kind === 'tower' &&
    s.game &&
    handset(s, send, () => link?.busy, esc)
  ) {
    last = key
    talk(s)
    return
  }
  if (key === last) return
  last = key
  if (host && channel) {
    const clean = structuredClone(s)
    delete clean.log
    if (clean.game?.Seen) {
      const n = (clean.game.Round === 4 ? 10 : 30) - Math.ceil(clean.game.Left / 1000)
      clean.game.Seen = clean.game.Phase === 'watch' ? { [n % 10]: clean.game.Seen[n % 10] } : {}
    }
    if (clean.game) {
      delete clean.game.vid
      if (s.kind !== 'lyrics') delete clean.game.choices
      if (s.kind === 'song' && clean.game.phase === 'result')
        clean.game.choices = { [clean.game.answer]: s.game.choices[clean.game.answer] }
    }
    channel.postMessage({ ...clean, qr: link?.qr })
  }
  if (host) mc.table(s.stage === 'live' && ['blackjack', 'seven'].includes(s.kind) ? s.game : null)
  talk(s)
  if (s.stage === 'live' && isRapid(s.kind) && s.game &&
      app.querySelector('.fastBoard')?.dataset.key === [s.match,s.game.round,s.game.phase,s.game.me,s.game.mine].join('/') && s.game.phase!=='reveal') {
    updateRace(s.game)
    $('fastClock').textContent = s.game.seconds ? s.game.seconds + t('초') : ''
    return
  }
  if (s.stage === 'live' && s.kind === 'lyrics' && s.game &&
      app.querySelector('.verse')?.dataset.key === [s.match,s.game.round,s.game.phase,s.game.mine].join('/')) {
    if (s.game.phase === 'guess') {
      $('verseTime').textContent = s.game.seconds + t('초')
      app.querySelectorAll('.verseNames b').forEach((b,i)=>{
        b.textContent = s.game.people[i]?.ready ? '✓' : '…'
      })
    }
    return
  }
  if (s.stage === 'live' && s.kind === 'pairs' && s.game &&
      app.querySelector('.pairRoom')?.dataset.key === [s.match,s.game.rev,s.game.me].join('/')) {
    if (s.game.phase === 'pick') $('pairTime').textContent = s.game.seconds + t('초')
    return
  }
  if (s.stage === 'live' && s.kind === 'tower' && s.game && updateClock(s)) return
  if (
    phone &&
    s.kind === 'heat' &&
    s.stage === 'live' &&
    s.game?.phase === 'guess' &&
    $('heatForm')?.dataset.key === [s.match, s.game.round, s.game.turn].join('-') &&
    !s.game.people.find((p) => p.name === s.me)?.mine
  ) {
    $('heatClock').textContent = s.game.seconds + t('초')
    $('heatForm').parentElement.querySelector('small').textContent =
      s.game.turn +
      ' / ' +
      s.game.limit +
      t('턴　제출') +
      ' ' +
      s.game.people.filter((p) => p.ready).length +
      ' / ' +
      s.people.length
    return
  }
  const mode = $('heatMode')?.value,
    secrets = $('secrets')?.value
  const range = document.activeElement?.id==='verseText' ? [$('verseText').selectionStart,$('verseText').selectionEnd] : null
  const before = $('name')?.value
  const focus = document.activeElement?.id
  const open = app.querySelector('details[open]')?.querySelector('summary')?.textContent
  app.innerHTML =
    display(s) + recordList(s) + (host && s.stage === 'live' ? button('back', t('경기 중단'), 'mini') : '')
  halt()
  if(phone)mountPad()
  if (range && $('verseText')) {
    $('verseText').focus({preventScroll:true})
    $('verseText').setSelectionRange(...range)
  }
  animateTower(s, phone)
  if (mode && $('heatMode')) {
    $('heatMode').value = mode
    $('secrets').value = secrets
    $('secrets').hidden = mode !== 'custom'
    if (focus === 'secrets') $('secrets').focus()
    heatTip()
  }
  if (before && $('name') && !solo) $('name').value = before
  if (focus === 'name' && $('name')) $('name').focus()
  if (open)
    for (const d of app.querySelectorAll('details'))
      if (d.querySelector('summary')?.textContent === open) d.open = true
  $('chat').hidden = tv || s.stage === 'setup'
  $('guide').hidden = $('chat').hidden
}
function setup() {
  $('role').textContent = tv ? 'TIO / TV' : phone ? 'TIO / PLAYER' : 'TIO / MC'
  if (tv) {
    document.body.className = 'tv'
    channel = new BroadcastChannel(location.hash.slice(4))
    channel.onmessage = (e) => {
      if (!scores.message(e.data) && e.data?.stage) receive(e.data)
    }
    channel.postMessage('hello')
    return
  }
  mc = assistant({
    host,
    query,
    receiveText: (msg) => {
      $('speech').textContent = msg
    },
    warn,
  })
  if (phone || location.hash.startsWith('#h=')) {
    connectRoom()
    return
  }
  $('speech').textContent = t('안녕, 오늘 진행은 티오가 맡을게.')
  let recent
  try {
    recent = JSON.parse(localStorage.getItem(storage))
  } catch {}
  app.innerHTML =
    '<div class="hero"><small>TV PARTY　 /　 01 — 08</small><h1>' +
    (type === 'both' ? t('한 번 모이면,') + '<br>' + t('끝까지 한 방.') : t(labels[type])) +
    '</h1><p>' +
    (type === 'both'
      ? t('음악과 국기 퀴즈부터 블랙잭·홀덤·세븐포커까지.')
      : type === 'song'
        ? {
            ko: '친구들과 10곡 대결! 각자 폰으로 QR을 찍고 노래 제목을 맞혀 봐.',
            en: 'Name 10 songs with friends. Scan the QR code and play on your phones.',
            'zh-TW': '揪朋友猜 10 首歌！每人用手機掃一次 QR Code，就能搶答歌名。',
          }[lang]
        : tipFor(type)) +
    '<br>' +
    t('티오가 진행하고 점수를 모아 줄게.') +
    '</p>' +
    button('new', t('QR 파티 만들기 · 1인 연습 가능'), 'go wide') +
    button('offline', t('점수판만 열기'), 'wide') +
    (recent
      ? button('resume', recent.end > Date.now() ? t('지난 모임 이어가기') : t('마지막 기록 보기'), 'wide')
      : '') +
    '</div>'
  if (recent)
    $('resume').onclick = () => {
      mc.enable()
      history.replaceState(null, '', recent.hash)
      sessionStorage.setItem(slot(recent.hash), recent.value)
      solo = recent.solo
      connectRoom()
    }
  const create = (local) => {
    if (recent && !confirm(t('새 모임의 첫 저장 시 기존 이어하기가 교체돼. 계속할까?'))) return
    solo = local
    mc.enable()
    connectRoom()
  }
  $('new').onclick = () => create(false)
  $('offline').onclick = () => create(true)
}
async function connectRoom() {
  if (host) {
    if (!location.hash) history.replaceState(null, '', '#h=' + crypto.randomUUID())
    const key = location.hash
    try {
      const r = JSON.parse(localStorage.getItem(storage))
      if (r?.hash === key) {
        solo = r.solo
        sessionStorage.setItem(slot(key), r.value)
      }
    } catch {}
    if (
      navigator.locks &&
      !(await new Promise((resolve) => {
        navigator.locks.request('tio:' + key, { ifAvailable: true }, (lock) => {
          resolve(!!lock)
          if (lock) return new Promise((done) => addEventListener('pagehide', done, { once: true }))
        })
      }))
    ) {
      app.textContent = t('이미 열려 있는 진행 창으로 돌아가 줘.')
      return
    }
    $('buttons').hidden = false
    screenKey = sessionStorage.getItem('screen:' + key) || crypto.randomUUID()
    sessionStorage.setItem('screen:' + key, screenKey)
    channel = new BroadcastChannel(screenKey)
    channel.onmessage = (e) => {
      if (scores.message(e.data)) return
      if (e.data === 'hello' && state) {
        last = ''
        receive(state)
      }
    }
    channel.postMessage('scoreQuery')
    $('screen').onclick = () => window.open('./?lang=' + lang + '#tv=' + screenKey, '_blank', 'noopener')
    if (solo) {
      let room = Object.assign(new Cup(), JSON.parse(sessionStorage.getItem(slot(key)) || '{}').room)
      function sync() {
        const stamp = Date.now()
        room.tick(stamp)
        if (room.rev !== state?.rev) {
          try {
            sessionStorage.setItem(slot(key), JSON.stringify({ room }))
          } catch {
            warn(t('저장 공간 부족'))
          }
          receive(room.view(null, stamp))
        }
      }
      link = {
        send(c) {
          const error = room.command(c, null, Date.now())
          sync()
          if (error) warn(t(error))
        },
      }
      sync()
      setInterval(sync, 1000)
      return
    }
  }
  if (host) {
    const saved = JSON.parse(sessionStorage.getItem(slot(location.hash)) || '{}').room
    if (saved?.kind === 'heat' && saved.stage === 'live') {
      warn(t('단어장 복구 중…'))
      try {
        if (['en','zh-TW'].includes(saved.game?.language)) await prepareNative(saved.game.language)
        else await prepareWords()
        warn('')
      } catch {
        return warn(t('단어장을 불러오지 못했어. 새로고침해 줘.'))
      }
    }
  }
  // Invitation QR carries no forced language, referrer or preset.
  if (host) history.replaceState(null, '', location.pathname + location.hash)
  link = await connect('partymc', Cup, receive, (m) => ($('status').textContent = t(m)), songs.relay)
  if (host) sessionStorage.setItem('screen:' + location.hash, screenKey)
}
async function start(course, subject) {
  if (starting || state?.stage !== 'lobby' || solo) return
  starting = true
  try {
    let queue = [],
      heat
    if (course === 'heat') {
      const mode = $('heatMode')?.value
      const custom =
        mode === 'custom'
          ? $('secrets')
              .value.normalize('NFC')
              .split(lang === 'ko' ? /[,，\s]+/ : /[,，]+/)
              .map((w) => (lang === 'ko' ? w : canonical(w) || '?'))
              .filter(Boolean)
          : []
      if (
        mode === 'custom' &&
        (!custom.length ||
          custom.length > 3 ||
          new Set(custom).size !== custom.length ||
          custom.some((w) => !/^[가-힣]{2,12}$/.test(w)))
      )
        return warn(t('서로 다른 한글 단어 1~3개를 2~12글자로 적어 줘.'))
      heat = { custom, language: lang, luna: true }
      if (lang === 'ko') {
        warn(t('단어장 준비 중… 처음 한 번 약 24MB'))
        const db = await prepareWords()
        if (custom.some((w) => !db.ids.has(w))) return warn(t('사전에 없는 정답이 있어. 다른 단어로 바꿔 줘.'))
      } else await prepareNative(lang)
    }
    if (music(course)) {
      warn(t('선곡 중…'))
      if (!tracks) tracks = catalog(await (await fetch('../voicematch/catalog.json')).json())
      subject = resolveTheme(tracks, subject)
      queue = deck(select(tracks, subject), tracks, recentSongs())
      if (!queue.length) return warn(t('이 주제의 곡이 부족해. 다른 주제를 골라 줘.'))
      await prepare()
    }
    let verses
    if (course === 'lyrics') {
      verses = lyricMode==='custom' ? customVerses : (await import('./folk.mjs?v=chorus1')).folk(lang)
      if (!parseLyrics(verses)) return warn(t('문제 형식을 확인해 줘.'))
    }
    const quiz=isRapid(course)?(await import('./questions.mjs?v=zoom1')).pack(course,state.people.length,faceMode,lang):undefined
    if(quiz && course!=='relayword'){
      const img=new Image()
      img.src='./'+course+'/'+quiz.questions[0].photo+'.jpg'
      await img.decode()
    }
    if (state.stage === 'lobby') send({ op:'start',queue,topic:subject,type:course,heat,size:pairSize,verses,quiz })
  } catch {
    warn(
      course === 'lyrics' || isRapid(course) ? t('문제를 불러오지 못했어.') : course === 'heat'
        ? t('단어장을 불러오지 못했어. 다시 시작해 줘.')
        : t('곡 목록이나 YouTube에 연결할 수 없어. 국기특급만 선택할 수도 있어.'),
    )
  } finally {
    starting = false
  }
}
async function query(action, text) {
  const s = state
  if (!s) return
  const g = s.game
  if (s.stage === 'live' && g && isRapid(s.kind)) return tipFor(s.kind)
  if (s.stage === 'live' && g && s.kind === 'lyrics') {
    if (action === 'rules') return tipFor('lyrics')
    if (action === 'report') return t('가사 맞추기')+' '+g.round+' / '+g.total
  }
  if (s.stage === 'live' && g && s.kind === 'pairs') {
    if (action === 'rules') return tipFor('pairs')
    if (action === 'report') return g.phase === 'result' ? t('모든 짝을 찾았어!') :
      g.people[g.turn].name + ' · ' + t('차례') + ' · ' + g.people.reduce((n,p)=>n+p.score,0) + ' / ' + Math.floor(g.cards.length/2)
  }
  if (s.stage === 'live' && g && s.kind === 'heat') {
    if (action === 'rules' && g.limit === 7)
      return t('일곱 턴 안에 두 단어를 찾아. 단어 하나를 내면 두 온도가 나와. 정답은 각각 5점이야.')
    if (action === 'rules')
      return t(
        '한 문제에 다섯 턴이야. 정답은 모두 5점. 가장 가까운 오답은 2점, 정답자가 없으면 3점이야. 한 문제에 점수는 한 번만 받아.',
      )
    if (action === 'report') return g.round + t('번째 문제,') + ' ' + g.turn + t('번째 턴이야.')
  }
  if (s.stage === 'live' && g && s.kind === 'tower') {
    if (action === 'rules')
      return t(
        '한 명씩 20초야. 내 차례에 폰에서 탑을 눌러. 겹친 부분만 남고, 연속 퍼펙트 세 번부터 폭이 늘어. 떨어져도 최고층은 남아.',
      )
    if (['scores', 'report'].includes(action))
      return (
        g.people
          .slice()
          .sort((a, b) => b.score - a.score)
          .map((p) => p.name + ' ' + p.score + t('층'))
          .join(', ') +
        ' · ' +
        g.people[g.turn].name +
        ' ' +
        t('차례 · 남은 시간') +
        ' ' +
        g.seconds +
        t('초.')
      )
  }
  if (s.stage === 'live' && g && isTable(s.kind)) {
    if (action === 'scores')
      return chips(g, s.kind !== 'blackjack')
        .sort((a, b) => b[1] - a[1])
        .map(([name, n]) => name + ' ' + n + t('칩'))
        .join(', ')
    if (action === 'report')
      return t(labels[s.kind]) + ' ' + g.round + t('번째 판.') + ' ' + cue(g, s.kind !== 'blackjack')
    if (action === 'rules')
      return (
        (s.kind === 'seven'
          ? (g.phase === 'discard' ? t('한 장 버리고') + ' ' : '') +
            t(
              '한 장을 공개해. 공개패가 강한 사람부터 베팅하고, 일곱 장 중 가장 좋은 다섯 장으로 겨뤄. 동점은 팟을 나눠.',
            )
          : s.kind !== 'blackjack'
            ? t('손패 두 장과 공용 카드로 가장 강한 다섯 장을 만들어.')
            : t(
                '같은 숫자나 문자 두 장이면 베팅액을 한 번 더 걸고 스플릿할 수 있어. 분할한 두 장 21은 일반 21이야. 21을 넘지 않고 딜러를 이겨. 5장 이상으로 21이면 딜러 블랙잭도 이겨.',
              )) + (s.practice ? ' ' + t('이긴 판마다 1점.') : ' ' + t('최종 칩 순위로 점수를 받아.'))
      )
  }
  if (action === 'scores') {
    if (s.stage === 'live' && g?.Round === 4)
      return (
        t('연장전.') +
        ' ' +
        [...g.People]
          .sort((a, b) => b.Score - a.Score || b.Bonus - a.Bonus)
          .map(
            (p) =>
              p.Name + ' ' + p.Score + t('점') + (p.Active ? ' ' + t('연장') + ' ' + p.Bonus + t('개') : ''),
          )
          .join(', ')
      )
    const a =
      s.stage === 'live' && g
        ? g.people || g.People.map((p) => ({ name: p.Name, score: p.Score + p.Bonus }))
        : s.people
    return a.length
      ? leader(a) +
          ' ' +
          [...a]
            .sort((a, b) => b.score - a.score)
            .map((p) => p.name + ' ' + p.score + t('점'))
            .join(', ')
      : t('아직 참가자가 없어.')
  }
  if (action === 'total')
    return (
      [...s.people]
        .sort((a, b) => b.score - a.score)
        .map((p) => p.name + ' ' + p.score + t('점'))
        .join(', ') || t('기록이 없어.')
    )
  if (action === 'rules' && !solo && s.people.length === 1 && s.stage !== 'live')
    return t(
      '단어 온도는 획득한 점수, 탑쌓기는 최고층이 점수야. 맞힌 곡과 국기 하나당 1점, 카드 게임은 이긴 판마다 1점. 대기실로 돌아오면 연습 점수는 초기화돼.',
    )
  if (action === 'rules')
    return s.stage !== 'live'
      ? s.mode === 'free'
        ? t('기록할 점수를 입력하고 확인해 줘.')
        : t('4명이면 1등부터 3, 2, 1, 0점. 동점은 해당 순위 점수를 나눠 가져.')
      : s.kind === 'song'
        ? t('30초 안에 노래 제목을 제일 먼저 맞히면 1점. 기회는 한 번이야.')
        : t('TV에서 본 국기 다섯 개를 폰에서 고르고 제출해 줘. 하나당 1점이야.')
  if (action === 'report')
    return s.stage === 'live' && g
      ? s.kind === 'song'
        ? t('뮤직버저') + ' ' + g.goal + t('곡 중') + ' ' + g.done + t('곡 완료.')
        : t('국기특급') + ' ' + g.Round + t('라운드.')
      : t('지금까지') + ' ' + s.rounds + t('경기를 마쳤어.')
  if (
    [
      'heat',
      'tower',
      'pairs',
      'relayword','zoom','faces',
      'lyrics',
      'song',
      'flags',
      'blackjack',
      'poker',
      'seven',
      'casino',
      'cards',
      'all',
      'next',
    ].includes(action)
  ) {
    if (!host || solo) return t('게임 시작은 진행 노트북에서 가능해.')
    if (s.stage !== 'lobby') return t('지금 판을 끝내고 대기실에서 시작해 줘.')
    const key = randomTheme(text)
      ? surprise
      : topics
          .slice()
          .sort((a, b) => b.length - a.length)
          .find(
            (v) =>
              text.replaceAll(' ', '').includes(v.replaceAll(' ', '')) ||
              text.toLowerCase().replaceAll(' ', '').includes(songs.t(v).toLowerCase().replaceAll(' ', '')),
          )
    if (action === 'song' || key) type = 'song'
    if (['relayword','zoom','faces','lyrics','pairs','heat', 'tower', 'flags', 'blackjack', 'poker', 'seven', 'casino', 'cards', 'all'].includes(action))
      type = action
    topic = key || topic
    if ($('type')) {
      $('type').value = type
      $('topic').value = topic
      $('topic').hidden = !music(type)
      $('heatSettings').hidden = type !== 'heat'; $('pairSetup').hidden = type !== 'pairs'; $('verseSetup').hidden = type !== 'lyrics'; $('faceSetup').hidden = type !== 'faces'; $('zoomCredits').hidden = type !== 'zoom'
      $('tip').textContent = tipFor(type)
      heatTip()
    }
    await start(type, topic)
    return
  }
  return t('“현재 순위”, “종합 점수”, “규칙”이나 “진행 상황”을 물어봐.')
}
function heatTip() {
  if (type === 'heat')
    $('tip').textContent =
      $('heatMode').value === 'custom'
        ? t('남은 문제는 자동 출제돼. 출제자는 정답을 아니까 관전해 줘.')
        : tipFor(type)
}
document.addEventListener('input',e=>{
  if(e.target.id==='verseText') customVerses=e.target.value
})
document.addEventListener('change', (e) => {
  if (e.target.id==='faceMode'){faceMode=e.target.value;$('tip').textContent=tipFor(type)}
  if (e.target.id==='pairSize') pairSize=Number(e.target.value)
  if (e.target.id==='verseMode') {
    lyricMode=e.target.value
    $('verseCustom').hidden=lyricMode!=='custom'
  }
  if (e.target.id === 'heatMode') {
    $('secrets').hidden = e.target.value !== 'custom'
    heatTip()
  }
  if (e.target.id === 'period') $('until').hidden = e.target.value !== 'custom'
  if (e.target.id === 'topic') topic = e.target.value
  if (e.target.id === 'type') {
    type = e.target.value
    $('topic').hidden = !music(type)
    $('heatSettings').hidden = type !== 'heat'; $('pairSetup').hidden = type !== 'pairs'; $('verseSetup').hidden = type !== 'lyrics'; $('faceSetup').hidden = type !== 'faces'; $('zoomCredits').hidden = type !== 'zoom'
    $('tip').textContent = tipFor(type)
    heatTip()
  }
})
document.addEventListener('submit', (e) => {
  e.preventDefault()
  if (e.target.id === 'heatForm') {
    const { round, turn } = state.game
    send({ op: 'word', word: $('heatWord').value, round, turn, match: state.match })
    return
  }
  if (e.target.id === 'chat') {
    mc.ask($('question').value)
    $('question').value = ''
    return
  }
  if (e.target.id === 'create') {
    const d = new Date()
    d.setHours(24, 0, 0, 0)
    if ($('period').value === 'week') d.setDate(d.getDate() + ((7 - new Date().getDay()) % 7))
    const end = $('period').value === 'custom' ? Date.parse($('until').value) : +d
    send({ op: 'create', end, mode: $('mode')?.value })
  }
  if (e.target.id==='tailForm' && phone && isRapid(state.kind) && state.game && !link?.busy) return submitTail(state,send)
  if (e.target.id === 'join') send({ op: 'join', name: phone && memberName ? seatName(memberName,state.people) : $('name').value })
  if (e.target.id === 'scores') {
    const values = [...e.target.querySelectorAll('input')].map((i) => +i.value)
    if (
      confirm(
        state.people
          .map((p, i) => p.name + ' ' + values[i] + (state.mode === 'free' ? t('점') : t('등')))
          .join(', ') +
          ' ' +
          t('반영할까?'),
      )
    )
      send({ op: 'score', rev: +e.target.dataset.rev, values })
  }
})
document.addEventListener('click', (e) => {
  const b = e.target.closest('button')
  if (!b || !state || tv) return
  const g = state.game,
    match = state.match
  if (b.dataset.fast && g && isRapid(state.kind)) {
    const action=b.dataset.fast
    if(action==='type'||action==='mic')return mic(action,g)
    const op=['yes','no'].includes(action)?'grade':action
    if(!link?.busy)send({op,match,round:g.round,rev:g.rev,correct:action==='yes',i:Number(b.dataset.i)})
    return
  }
  if (phone && b.dataset.lyric != null && g && state.kind === 'lyrics') {
    if (!link?.busy) send({op:'lyric',choice:+b.dataset.lyric,round:+b.dataset.round,match})
    return
  }
  if (phone && b.dataset.flip != null && g && state.kind === 'pairs') {
    if (!link?.busy) send({op:'flip',index:+b.dataset.flip,rev:+b.dataset.rev,match})
    return
  }
  if (phone && b.dataset.act && g && isTable(state.kind)) {
    if (b.classList.contains('risk') && !confirm(t('남은 칩을 모두 걸까?'))) return
    return send({ op: b.dataset.act, amount: Number(b.dataset.amount), match, round: g.round, rev: g.rev })
  }
  if (b.id === 'pcSeat' && host && link?.invite)
    window.open(link.invite, '_blank', 'popup,width=410,height=780,noopener')
  if (b.id === 'ready') send({ op: 'ready', ready: !state.people.find((p) => p.name === state.me).ready })
  if (b.id === 'start') start(type, topic)
  if (b.id === 'back' && (state.stage !== 'live' || confirm(t('진행 중인 경기만 취소할까?'))))
    send({ op: 'back' })
  if (b.id === 'skip' && confirm(t('이 곡을 점수에서 제외할까?'))) send({ op: 'skip', id: g.id, match })
  if (b.id === 'undo' && confirm(t('마지막 점수 반영을 취소할까?'))) send({ op: 'undo', id: state.latest.id })
  if (b.dataset.remove != null) send({ op: 'remove', i: +b.dataset.remove })
  if (b.dataset.pick != null) send({ op: 'guess', pick: +b.dataset.pick, id: g.id, match })
  if (b.dataset.flag != null || b.id === 'submit') {
    const i = +b.dataset.flag,
      a = g.Picks
    const Picks = b.id === 'submit' ? a : a.includes(i) ? a.filter((n) => n !== i) : [...a, i]
    if (Picks.length <= 5)
      send({ Action: b.id === 'submit' ? 'submit' : 'save', Round: g.Round, Seq: g.Seq + 1, Picks, match })
  }
})
document.addEventListener('visibilitychange', () => {
  if (document.hidden && host && state?.game?.vid) send({ op: 'skip', id: state.game.id, match: state.match })
})
addEventListener('pagehide', () => {
  stop()
  mc?.close()
})
if (phone) await Promise.race([observeProfile(user => {
  memberName = user ? displayName(user) || (lang==='ko'?'플레이어':lang==='en'?'Player':'玩家') : ''
  if (state?.stage==='lobby' && !state.me) { last=''; receive(state) }
}),new Promise(resolve=>setTimeout(resolve,4500))])
setup()
