import {shuffle} from '../lib/party/random.mjs'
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
  const pool=word?Object.keys(groups):portraits
  const name=p=>p.names[lang==='en'?1:lang==='zh-TW'?2:0]
  const id=p=>word?p:p.photo
  const key='party.recent.'+kind
  let past=[]
  try{const a=JSON.parse(localStorage.getItem(key));if(Array.isArray(a))past=a}catch{}
  const order=shuffle([...pool]).sort((a,b)=>past.indexOf(id(a))-past.indexOf(id(b)))
  const chosen=order.slice(0,count)
  try{localStorage.setItem(key,JSON.stringify([...new Set([...past.filter(x=>!chosen.some(p=>id(p)===x)),...chosen.map(id)])].slice(-Math.floor(pool.length*.8))))}catch{}
  return {mode:word?'word':mode,questions:chosen.map(p=>{
    if(word)return {prefix:p,tails:groups[p]}
    const answer=name(p)
    const options=shuffle([answer,...shuffle(pool.filter(x=>x!==p)).slice(0,3).map(name)])
    return {photo:p.photo,credit:p.credit,answer,options,index:options.indexOf(answer)}
  })}
}
