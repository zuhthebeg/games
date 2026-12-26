import {shuffle} from '../lib/party/random.mjs'
import {objects} from './objects.mjs'
import {portraits} from './portraits.mjs'

// First completion is the sample answer; alternatives sharing a prefix are also valid.
const words=`고진감래 일석이조 작심삼일 우왕좌왕 좌충우돌 유비무환 대기만성 동문서답 다다익선
전화위복 이심전심 사면초가 천생연분 자업자득 오리무중 우유부단 십중팔구 무궁무진 삼삼오오
속수무책 반신반의 진퇴양난 일취월장 과유불급 백전백승 청출어람 금상첨화 설상가상 동고동락
고속도로 횡단보도 회전목마 놀이공원 미끄럼틀 비밀번호
손목시계 고무장갑 일기예보 국어사전
초등학교 중간고사 기말고사 졸업사진 입학선물 여름방학 겨울방학 체육대회 수학여행 현장학습
대한민국 우리나라 태권도장 국가대표 축구선수 야구선수 농구선수
감자튀김 김치찌개 된장찌개 부대찌개 계란말이 달걀말이 제육볶음
치즈버거 양념치킨 사과주스 포도주스 두부조림 멸치볶음 참치김밥 비빔국수
카페라테 초코우유 딸기우유 새우튀김 해물파전
사자성어 동서남북 알록달록 두근두근 반짝반짝 싱글벙글 아슬아슬 얼렁뚱땅 허둥지둥 왁자지껄
와글와글 데굴데굴 빙글빙글 구불구불 옹기종기 무럭무럭 시끌벅적 울긋불긋 오순도순 티격태격
스마트폰 블루투스 보물찾기 숨바꼭질 다이빙대 스케이트 비행접시 우주여행
신데렐라 백설공주 피노키오 빨간모자 호랑나비 잠자리채 바다거북 반딧불이
소방대원 운동선수 영화배우 지하철역
일편단심 권선징악 난형난제 용두사미 천차만별 불로장생 명실상부 대동소이 백발백중
교통사고 만리장성 자유여행 시험공부 부모자식 가족사진 명절선물 소풍가방 생일선물 생일파티
빨래집게 전화번호 손톱깎이 비상계단 화재경보 모래시계
사과나무 치즈피자 초코파이 교통카드 공중전화 고속버스 체육시간 오락가락 사방팔방  대중교통 오토바이 고슴도치  남녀노소 삼각김밥 민들레꽃 인공지능  소꿉놀이 사촌동생  무지개색 파란만장 삼각관계 인간관계
가족여행 여름휴가  신용카드 하늘나라 분리수거 의사소통 아침식사   손가락질`
export const groups={}
for(const w of new Set(words.split(/\s+/))){
  if(!/^[가-힣]{4}$/.test(w))throw Error(w)
  ;(groups[w.slice(0,2)]??=[]).push(w.slice(2))
}
export function pack(kind,n,mode,lang){
  const word=kind==='relayword', count=word?Math.ceil(8/n)*n:8
  const pool=word?Object.keys(groups):kind==='zoom'?objects:portraits
  const name=p=>p.names[lang==='en'?1:lang==='zh-TW'?2:0]
  const id=p=>word?p:p.photo
  const key='party.recent.'+kind
  let past=[]
  try{const a=JSON.parse(localStorage.getItem(key));if(Array.isArray(a))past=a}catch{}
  const order=shuffle([...pool]).sort((a,b)=>past.indexOf(id(a))-past.indexOf(id(b)))
  if(kind==='zoom'&&!past.length)order.unshift(...order.splice(order.indexOf(objects[0]),1))
  const chosen=order.slice(0,count)
  try{localStorage.setItem(key,JSON.stringify([...new Set([...past.filter(x=>!chosen.some(p=>id(p)===x)),...chosen.map(id)])].slice(-Math.floor(pool.length*.8))))}catch{}
  return {mode:word?'word':kind==='zoom'?'zoom':mode,questions:chosen.map(p=>{
    if(word)return {prefix:p,tails:groups[p]}
    const answer=name(p)
    if(kind==='zoom'||mode==='voice')return {photo:p.photo,credit:p.credit,answer,focus:p.focus,
      aliases:[...p.names,...(p.extra||[]),...(nicknames[p.names[0]]||[])]}
    const options=shuffle([answer,...shuffle(pool.filter(x=>x!==p)).slice(0,3).map(name)])
    return {photo:p.photo,credit:p.credit,answer,options,index:options.indexOf(answer)}
  })}
}

const nicknames={
 '아이유':['이지은','Lee Ji Eun'], '페이커':['이상혁','Lee Sang Hyeok'], '싸이':['박재상','사이'],
 '지드래곤':['GD','지디','권지용','지 드래곤'], '제니':['김제니','블랙핑크 제니'], '지수':['김지수','블랙핑크 지수'],
 '정국':['전정국','BTS 정국','방탄소년단 정국'], '수지':['배수지'], '비':['정지훈','가수 비'],
 '공유':['공지철'], '마동석':['돈리','Don Lee'], '성룡':['재키찬','재키 챈'],
 '레오나르도 디카프리오':['디카프리오','DiCaprio'], '로버트 다우니 주니어':['로다주','로버트 다우니','Robert Downey Jr'],
 '메시':['리오넬 메시','리오넬 메씨','Messi'], '호날두':['크리스티아누 호날두','Ronaldo','날두'],
 '마이클 조던':['조던','Jordan'], '우사인 볼트':['볼트','Bolt'], '오타니 쇼헤이':['오타니','Ohtani'],
 '버락 오바마':['오바마','Obama'], '도널드 트럼프':['트럼프','Trump'], '아인슈타인':['알베르트 아인슈타인','Einstein'],
 '마리 퀴리':['퀴리부인','퀴리','Curie'], '간디':['마하트마 간디','Gandhi'], '링컨':['에이브러햄 링컨','Lincoln'],
 '찰리 채플린':['채플린','Chaplin'], '에디슨':['토머스 에디슨','토마스 에디슨','Edison'], '니콜라 테슬라':['테슬라','Tesla'],
 '베토벤':['루트비히 판 베토벤','Beethoven'], '모차르트':['볼프강 아마데우스 모차르트','Mozart'],
 '김구':['백범 김구','김구 선생님'], '안중근':['안중근 의사'], '유관순':['유관순 열사'],
 '오드리 헵번':['오드리 햅번','오드리 헤번'], '넬슨 만델라':['만델라','Mandela'],
 '엘리자베스 2세':['엘리자베스 여왕','엘리자베스 이세','엘리자베스','Queen Elizabeth'],
 '스티븐 호킹':['호킹','호킹 박사','Hawking'], '닐 암스트롱':['암스트롱','Armstrong'],
 '찰스 다윈':['다윈','Darwin'], '반 고흐':['고흐','빈센트 반 고흐','Van Gogh','빈센트 반 고흐']
}
