// 참가자 이름을 브라우저 안에서만 뽑는다. 문장과 사진은 어떤 서버로도 보내지 않는다.
// 문장: 규칙 → 애매하면 브라우저 내장 모델(있을 때만). 사진: 글자 인식 → 없으면 얼굴 수.
const MAX = 20
const NUM = { 두: 2, 세: 3, 네: 4, 다섯: 5, 여섯: 6, 일곱: 7, 여덟: 8, 아홉: 9, 열: 10 }
const COUNT = /^(?:총|모두)?(\d+|두|세|네|다섯|여섯|일곱|여덟|아홉|열)(?:명|사람|인)(?:이서|이야|이에요|이고|입니다|으로|끼리|만|이|의)?$/
const FILLER =
  /^(?:우리|저희|이렇게|그리고|같이|함께|오늘|내일|총|모두|전부|참가자|참여자|참가|참여|대화상대|명단|이름|이름은|멤버|멤버는|팀원|팀원은|인원|인원은|사다리\S*|타기|타자|게임|커피|점심|저녁|벌칙|내기|\S+내기|당첨|뽑기|뽑아줘|정하자|정해줘|돌려줘|순서|순서대로|랜덤|부탁|부탁해|넣어줘|추가|추가해줘|설정해줘|해줘|하자|할게|할거야|합니다|이야|이에요|입니다|and|with)$/i
// 이름이 아니라 문장의 일부로 보이는 끝. 두 글자 이름(지은, 민서)과 겹치지 않게 길이를 함께 본다.
const PROSE =
  /(?:어요|아요|해요|니다|세요|줘|할래|하자|하고|한다|할게|할까|거야|인데|이야|에서|으로|한테|니까|다고|라고|해서|으면|하면|했고)$|^[가-힣]{2,}[가를는]$|^[가-힣]{3,}[은을도고서]$/
const endsWithFinal = (word) => {
  const code = word.charCodeAt(word.length - 1) - 0xac00
  return code >= 0 && code < 11172 && code % 28 > 0
}

function stripParticle(word) {
  const match = word.match(/^(.{2,}?)(이랑|랑|하고|와|과)$/)
  if (!match || /(?:사랑|노랑|파랑)$/.test(word)) return word
  const [, head, tail] = match
  const final = endsWithFinal(head)
  if (tail === '하고') return head
  return (tail === '이랑' || tail === '과') === final ? head : word
}

export function readCount(text) {
  const match = String(text).match(/(\d+|두|세|네|다섯|여섯|일곱|여덟|아홉|열)\s*(?:명|사람)/)
  const count = match ? NUM[match[1]] || Number(match[1]) : 0
  return count >= 2 ? Math.min(MAX, count) : 0
}

// sure가 false면 이름이 아닌 말이 섞였을 수 있다.
export function parseText(text) {
  const source = String(text)
    .replace(/(?:으로|로)\s+(?=(?:해|하|부탁|설정|넣|만들)\S*\s*$)/, ' ')
    .replace(/(\d+|두|세|네|다섯|여섯|일곱|여덟|아홉|열)\s+(명|사람)/g, '$1$2')
    .trim()
  const listed = /[,，、/;|·\n]/.test(source)
  const names = []
  let sure = true,
    prose = false
  for (const chunk of source.split(listed ? /[,，、/;|·\n]+/ : /\s+/)) {
    const all = chunk.replace(/^[\s\d]*[.)]\s*/, '').replace(/["'“”‘’()[\]{}.!?~:]+/g, ' ').split(/\s+/).filter(Boolean)
    let words = all.filter((word) => !COUNT.test(word) && !FILLER.test(word))
    if (!words.length) continue
    // 쉼표로 나눈 칸 안에서도 "민수랑 영희"처럼 이어 쓴 이름은 둘로 본다.
    const joined = words.slice(0, -1).some((word) => stripParticle(word) !== word)
    words = words.map((word, i) =>
      !listed || joined || i === words.length - 1 ? stripParticle(word) : word,
    )
    for (const name of listed && !joined ? [words.join(' ')] : words) {
      if (PROSE.test(name)) prose = true
      if (prose || name.length > 12 || (listed && words.length > 2)) sure = false
      if (!names.includes(name)) names.push(name)
    }
  }
  const count = readCount(source)
  // "우리 팀 6명"처럼 이름 수와 인원수가 크게 다르면 나머지는 이름이 아닐 가능성이 높다.
  if (count && names.length !== count) sure = false
  return { names: names.slice(0, MAX), count, sure, prose }
}

// 내장 모델이 이미 준비된 브라우저에서만 쓴다. 큰 모델을 몰래 내려받게 하지 않는다.
async function askBuiltIn(text) {
  const model = globalThis.LanguageModel
  if (!model || (await model.availability()) !== 'available') return null
  const stop = AbortSignal.timeout(15000)
  const session = await model.create({ signal: stop })
  try {
    const answer = await session.prompt(
      'Extract the participants of a game from the Korean text. Copy each person name exactly as written, without particles. ' +
        'If there are only a number of people, return an empty names list and that count.\nText: ' +
        JSON.stringify(text),
      {
        signal: stop,
        responseConstraint: {
          type: 'object',
          properties: {
            names: { type: 'array', items: { type: 'string' }, maxItems: MAX },
            count: { type: 'integer' },
          },
          required: ['names', 'count'],
        },
      },
    )
    const { names, count } = JSON.parse(answer)
    // 원문에 없는 이름은 모델이 지어낸 것이므로 버린다.
    const real = [...new Set(names.map((name) => name.trim()))].filter((name) => name && text.includes(name))
    return real.length >= 2 ? { names: real } : count >= 2 ? { count: Math.min(MAX, count) } : null
  } finally {
    session.destroy()
  }
}

export async function namesFromText(text) {
  const rule = parseText(text)
  if (!rule.sure) {
    const model = await askBuiltIn(text).catch(() => null)
    if (model) return { ...model, sure: true }
  }
  // 인원수만 분명하고 이름은 애매하면 인원수를 따른다.
  if (rule.count && !rule.sure) return { count: rule.count, sure: true }
  // 문장이면 낱말을 이름으로 넣지 않고 다시 적어 달라고 한다.
  if (rule.prose) return { count: 0, sure: false }
  return rule.names.length >= 2 ? { names: rule.names, sure: rule.sure } : { count: rule.count, sure: true }
}

const CDN = 'https://cdn.jsdelivr.net/npm/'
const TESSERACT = CDN + 'tesseract.js@7.0.0/dist/tesseract.esm.min.js'
const VISION = CDN + '@mediapipe/tasks-vision@1.4.0'
const FACES =
  'https://storage.googleapis.com/mediapipe-models/face_detector/blaze_face_full_range/float16/1/blaze_face_full_range.tflite'
let reader, detector
const once = (promise, reset) => (promise.catch(reset), promise)

// 한글은 한 글자씩 떨어져 인식될 때가 많아, 사이가 글자 높이보다 훨씬 좁으면 한 낱말로 잇는다.
function joinSyllables(words) {
  const out = []
  for (const { text, confidence, bbox } of words) {
    const last = out.at(-1)
    const height = bbox ? bbox.y1 - bbox.y0 : 0
    if (last && bbox && text.length === 1 && bbox.x0 - last.x1 < Math.max(last.height, height) * 0.42) {
      last.text += text
      last.confidence = Math.min(last.confidence, confidence)
      last.x1 = bbox.x1
      last.height = Math.max(last.height, height)
    } else out.push({ text, confidence, height, x1: bbox?.x1 })
  }
  return out
}

const LABEL = /^(?:번호|순번|초대|상대|대화|명단|목록|검색|확인|취소|완료|닫기|설정|편집|프로필|친구|직급|직책|부서|소속|연락처|전화|출석|결석|비고)$/

// 글자 인식 결과의 줄에서 이름다운 것만 남긴다.
export function namesFromLines(lines) {
  const names = []
  for (const line of lines) {
    const words = joinSyllables(line.words).filter((word) => word.confidence >= 60 && /[가-힣A-Za-z]/.test(word.text))
    if (!words.length) continue
    const { names: found, sure } = parseText(words.map((word) => word.text).join(' '))
    // 문장이나 화면 안내문이 섞인 줄은 건너뛴다.
    if (!sure) continue
    for (const name of found)
      if (/^(?:[가-힣]{2,6}|[A-Za-z][A-Za-z .-]{1,11})$/.test(name) && !LABEL.test(name) && !names.includes(name)) names.push(name)
  }
  return names.slice(0, MAX)
}

async function readNames(canvas) {
  reader ||= once(
    import(TESSERACT).then(({ default: { createWorker } }) => createWorker('kor')),
    () => (reader = null),
  )
  const worker = await reader
  let best = []
  // 11은 표나 화면처럼 흩어진 글자, 6은 줄지은 명단에 강하다. 이름을 더 많이 읽은 쪽을 쓴다.
  for (const mode of ['11', '6']) {
    await worker.setParameters({ tessedit_pageseg_mode: mode })
    const { data } = await worker.recognize(canvas, {}, { blocks: true, text: false })
    const names = namesFromLines(
      (data.blocks || []).flatMap((block) => block.paragraphs.flatMap((paragraph) => paragraph.lines)),
    )
    if (names.length && names.length >= best.length) best = names
  }
  return best
}

async function countFaces(canvas) {
  detector ||= once(
    import(VISION + '/vision_bundle.mjs').then(async ({ FaceDetector, FilesetResolver }) =>
      FaceDetector.createFromOptions(await FilesetResolver.forVisionTasks(VISION + '/wasm'), {
        baseOptions: { modelAssetPath: FACES },
        runningMode: 'IMAGE',
        minDetectionConfidence: 0.4,
      }),
    ),
    () => (detector = null),
  )
  return Math.min(MAX, (await detector).detect(canvas).detections.length)
}

export async function namesFromImage(file, onStep = () => {}) {
  const bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' })
  const scale = Math.min(1, 1800 / Math.max(bitmap.width, bitmap.height))
  const canvas = document.createElement('canvas')
  canvas.width = Math.round(bitmap.width * scale)
  canvas.height = Math.round(bitmap.height * scale)
  canvas.getContext('2d').drawImage(bitmap, 0, 0, canvas.width, canvas.height)
  bitmap.close()
  onStep('글자')
  let failed
  const names = await readNames(canvas).catch((error) => ((failed = error), []))
  if (names.length >= 2) return { names }
  onStep('얼굴')
  const count = await countFaces(canvas).catch((error) => {
    // 둘 다 못 돌렸을 때만 실패다. 하나라도 돌았으면 "못 찾음"으로 답한다.
    if (failed) throw error
    return 0
  })
  return { count: count >= 2 ? count : 0 }
}
