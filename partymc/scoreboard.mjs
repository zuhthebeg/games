// This panel stays mounted outside the game render loop, so typed scores and
// pointer drags survive clock updates. Only the host has a score ledger.
import { lang } from './lang.mjs?v=i18n1'
const words = {
  ko: [
    '점수판',
    '누적 점수',
    '닫기',
    'TV에 표시',
    '활동 점수 입력',
    '활동 이름 (선택)',
    '반영',
    '취소',
    '직전 활동 취소',
    '아직 참가자가 없어.',
    '활동 점수',
    '점수를 취소할까?',
    '이동',
    '점수 반영 완료',
  ],
  en: [
    'Scores',
    'Standings',
    'Close',
    'Show on TV',
    'Add activity points',
    'Activity (optional)',
    'Apply',
    'Cancel',
    'Undo activity',
    'No players yet.',
    'Activity',
    'Undo these points?',
    'Move',
    'Points applied',
  ],
  'zh-TW': [
    '計分板',
    '總分',
    '關閉',
    '顯示在大螢幕',
    '手動加減分',
    '活動名稱（選填）',
    '套用',
    '取消',
    '撤銷上次加減分',
    '還沒有人加入。',
    '活動分數',
    '撤銷這筆分數？',
    '移動',
    '已更新分數',
  ],
}
const [
  toggle,
  title,
  close,
  onTV,
  add,
  note,
  apply,
  cancel,
  undo,
  empty,
  activity,
  confirmUndo,
  move,
  saved,
] = words[lang]
const signed = (n) => (n > 0 ? '+' + n : String(n))
export function scoreboard({ host, tv, send, broadcast, esc }) {
  const $ = (id) => document.getElementById(id)
  document.body.insertAdjacentHTML(
    'beforeend',
    `
 <button id="sbToggle" hidden aria-controls="sbPanel" aria-expanded="false">🏆 ${toggle}</button>
 <section id="sbPanel" hidden aria-label="${title}">
 <div class="sbTop"><strong id="sbGrip" title="${move}">⠿　${title}</strong><button aria-label="${close}" id="sbClose">×</button></div>
 ${host ? `<label class="sbTV"><input type="checkbox" id="sbTV">${onTV}</label>` : ''}
 <div id="sbRows" aria-live="polite"></div>
 ${
   host
     ? `<div id="sbControls" hidden>
 <button id="sbEdit" class="go wide">＋ ${add}</button>
 <form id="sbForm" hidden>
 <input id="sbNote" aria-label="${note}" placeholder="${note}" maxlength="30" autocomplete="off">
 <div id="sbValues"></div>
 <div class="sbActions"><button type="button" id="sbCancel">${cancel}</button><button class="go" id="sbApply" disabled>${apply}</button></div>
 </form>
 <div role="status" id="sbFeedback"></div>
 <div id="sbLast"></div></div>`
     : ''
 }
 </section>`,
  )
  const panel = $('sbPanel'),
    tab = $('sbToggle'),
    grip = $('sbGrip'),
    form = $('sbForm')
  let s, roster, signature, drag, position
  function clamp() {
    if (panel.hidden || !position) return
    const x = Math.max(6, Math.min(position.x, innerWidth - panel.offsetWidth - 6))
    const y = Math.max(6, Math.min(position.y, innerHeight - panel.offsetHeight - 6))
    Object.assign(panel.style, { left: x + 'px', top: y + 'px', right: 'auto' })
  }
  new ResizeObserver(clamp).observe(panel)
  window.addEventListener('resize', clamp)
  grip.onpointerdown = (e) => {
    if (!e.isPrimary || e.button !== 0) return
    const r = panel.getBoundingClientRect()
    drag = { x: e.clientX - r.left, y: e.clientY - r.top }
    grip.setPointerCapture(e.pointerId)
  }
  grip.onpointermove = (e) => {
    if (!drag || !grip.hasPointerCapture(e.pointerId)) return
    position = { x: e.clientX - drag.x, y: e.clientY - drag.y }
    clamp()
  }
  grip.onlostpointercapture = () => {
    drag = null
  }
  function show(open, notify = true) {
    panel.hidden = !open
    tab.setAttribute('aria-expanded', String(open))
    clamp()
    if (tv && notify) broadcast({ scoreVisible: open })
  }
  tab.onclick = () => show(panel.hidden)
  $('sbClose').onclick = () => {
    show(false)
    tab.focus({ preventScroll: true })
  }
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !e.isComposing && !panel.hidden) show(false)
  })
  const inputs = () => [...$('sbValues').querySelectorAll('input')]
  function edit(open) {
    $('sbRows').hidden = open
    $('sbEdit').hidden = open
    $('sbLast').hidden = open
    form.hidden = !open
    $('sbFeedback').textContent = ''
    form.reset()
    $('sbApply').disabled = true
  }
  if (host) {
    $('sbTV').onchange = () => broadcast({ scoreOpen: $('sbTV').checked })
    $('sbEdit').onclick = () => {
      $('sbValues').innerHTML = s.people
        .map(
          (p, i) => `<div class="sbLine">
    <label for="sbN${i}">${esc(p.name)} <small>${p.score}</small></label>
    <button type="button" data-step="-1" aria-label="${esc(p.name)} −1">−</button>
    <input id="sbN${i}" type="number" min="-999" max="999" step="1" placeholder="0">
    <button type="button" data-step="1" aria-label="${esc(p.name)} +1">+</button></div>`,
        )
        .join('')
      edit(true)
    }
    $('sbCancel').onclick = () => edit(false)
    form.oninput = () => {
      $('sbApply').disabled = !inputs().some((x) => +x.value) || !form.checkValidity()
    }
    form.onclick = (e) => {
      const step = e.target.dataset.step
      if (!step) return
      const field = e.target.parentNode.querySelector('input')
      field.value = Math.max(-999, Math.min(999, +field.value + Number(step)))
      form.oninput()
    }
    form.onsubmit = (e) => {
      e.preventDefault()
      if (form.hidden || $('sbApply').disabled) return
      const values = inputs().map((x) => Number(x.value))
      const rev = s.rev
      send({ op: 'adjust', values, note: $('sbNote').value, rev })
      if (s.log.some((x) => x.id === 'extra:' + rev)) {
        edit(false)
        $('sbFeedback').textContent = saved
      }
    }
    $('sbLast').onclick = (e) => {
      const id = e.target.dataset.undo
      if (id && confirm(confirmUndo)) {
        $('sbFeedback').textContent = ''
        send({ op: 'undoAdjust', id })
      }
    }
  }
  function update(state) {
    s = state
    if (!s.stage || s.stage === 'setup') {
      tab.hidden = true
      show(false, false)
      return
    }
    tab.hidden = false
    const key = [s.rev, s.me, s.stage === 'closed'].join('/')
    if (signature === key) return
    signature = key
    const sorted = s.people.slice().sort((a, b) => b.score - a.score)
    $('sbRows').innerHTML =
      sorted
        .map(
          (p) =>
            `<div class="sbLine ${s.me === p.name ? 'sbMe' : ''}"><small>${1 + sorted.findIndex((a) => a.score === p.score)}</small><span>${esc(p.name)}</span><b>${p.score}</b></div>`,
        )
        .join('') || empty
    if (!host) return
    const names = JSON.stringify(s.people.map((p) => p.name))
    if (roster !== names || s.stage === 'closed') edit(false)
    else if (!form.hidden)
      form.querySelectorAll('label small').forEach((el, i) => (el.textContent = s.people[i].score))
    roster = names
    $('sbControls').hidden = !s.people.length || s.stage === 'closed'
    const last = s.log.findLast((e) => e.kind === 'adjust' && !e.void)
    $('sbLast').innerHTML = last
      ? `<div>${esc(last.note || activity)} · ${last.delta
          .map((n, i) => (n ? esc(s.people[i].name) + ' ' + signed(n) : ''))
          .filter(Boolean)
          .join(', ')}</div><button class="mini" data-undo="${esc(last.id)}">${undo}</button>`
      : ''
  }
  function message(m) {
    if (tv && m === 'scoreQuery') {
      broadcast({ scoreVisible: !panel.hidden })
      return true
    }
    if (tv && typeof m?.scoreOpen === 'boolean') {
      show(m.scoreOpen, false)
      return true
    }
    if (host && typeof m?.scoreVisible === 'boolean') {
      $('sbTV').checked = m.scoreVisible
      return true
    }
    if (host && m === 'hello') broadcast({ scoreOpen: $('sbTV').checked })
    return false
  }
  return { update, message }
}
