import {chart,titles} from './chart.mjs?v=chorus1'
import {picks} from './picks.mjs?v=3'
import {groupTracks} from './groups.mjs'
import {shuffle} from '../lib/party/random.mjs'

const isGirl = s=>Object.hasOwn(groupTracks,s.vid)
const norm = s=>s.normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{N}]/gu,'')
function title(a,s){
 if(Object.hasOwn(picks,s.vid))return picks[s.vid][0]
 if(isGirl(s))return groupTracks[s.vid][0]
 const raw = s.title.replace(/\s*(?:\((?:official|audio|lyrics|video).*?\)|music video|official audio|「\s*」)/ig,'').trim()
 const split=raw.split(/\s+[-–]\s+/)
 let name=(split.length===2 && [a.slug,norm(a.name)].includes(norm(split[0])) ? split[1] : raw)
 name=name.replace(/^[‘“"']|[’”"']$/g,'').trim()
 if(!name || name.length>66 || !norm(name) || norm(name)===norm(a.name)||norm(name)===norm(a.slug))return ''
 if(norm(name)===norm(a.name)+norm(a.slug))return ''
 return name
}
export function catalog(data){
 const songs=new Map()
 for(const a of data.artists){
  for(const s of a.songs){
   if(!/^[\w-]{11}$/.test(s.vid)||songs.has(s.vid)) continue
   const label=title(a,s)
   const pick=picks[s.vid]
   if(label)songs.set(s.vid,{title:label,era:pick?.[1]??groupTracks[s.vid]?.[1],tags:pick?pick[2].split(' '):[],artist:a.name,slug:a.slug,vid:s.vid,genre:a.genre,kind:a.kind,g:a.g})
  }
 }
 return [...songs.values()]
}
// Keep each shelf short on mobile. All buttons and free-text searches use
// the same matcher, and the match always precedes the priority sort.
export const shelves={
 추천:['타이틀곡','멜론 연간 TOP 100','노래방 애창곡','대표곡 랜덤','드라마 OST','겨울 감성','전체 랜덤'],
 아이돌:['걸그룹','보이그룹','K-POP','여자 솔로','남자 솔로','걸그룹 타이틀곡'],
 연대:['7080','90년대','2000년대','2010년대','2020년대','2000년대 발라드','2000년대 걸그룹','2010년대 걸그룹','2020년대 걸그룹'],
 장르:['발라드','댄스','힙합','트로트','밴드','록','인디','R&B','록발라드'],
 테마:['설렘','이별 노래','여름휴가','겨울 감성','떼창','애니 OST','드라마 OST','영화 OST'],
 해외:['팝송','J-POP','팝 록','팝 발라드','애니 OST','90년대 팝송']
}
const tagged=tag=>s=>s.tags.includes(tag)
export const priority=s=>Object.hasOwn(titles,s.vid)||s.tags.includes('lead')?2:s.tags.length?1:0
const genre=(tag,pattern)=>s=>s.tags.length?s.tags.includes(tag):pattern.test(norm(s.genre))
const filters=[
 [/^(멜론연간top100|멜론top100|멜론탑100|연간top100|탑100|top100|차트인)/,s=>Object.hasOwn(chart,s.vid)],
 [/^(싱글)/,tagged('lead')],
 [/^(타이틀싱글|타이틀곡|타이틀|titletracks?)/,s=>Object.hasOwn(titles,s.vid)],
 [/^(대표곡랜덤|대표곡|히트곡|명곡|인기곡)/,s=>priority(s)>0],
 [/^(7080년대|7080)/,s=>[1970,1980].includes(s.era)],
 [/^(1990년대|90년대|1990s|90s)/,s=>s.era===1990],
 [/^(2000년대|00년대|2000s)/,s=>s.era===2000],
 [/^(2010년대|10년대|2010s)/,s=>s.era===2010],
 [/^(2020년대|20년대|2020s)/,s=>s.era===2020],
 [/^(노래방애창곡|노래방|애창곡|karaoke)/,tagged('karaoke')],
 [/^(떼창|다같이부르는)/,s=>tagged('karaoke')(s)&&s.tags.some(t=>['dance','rock','pop','trot'].includes(t))],
 [/^(걸그룹|여자그룹|여성그룹|여돌|여자아이돌|girlgroups?)/,isGirl],
 [/^(보이그룹|남자그룹|남돌|남자아이돌|boygroups?)/,tagged('boys')],
 [/^(남자솔로|남성솔로|남자가수)/,s=>s.kind==='솔로'&&s.g==='M'],
 [/^(여자솔로|여성솔로|여자가수)/,s=>s.kind==='솔로'&&s.g==='F'],
 [/^(케이팝|kpop)/,s=>isGirl(s)||tagged('kpop')(s)||/케이팝|kpop/.test(norm(s.genre))],
 [/^(발라드|ballads?)/,genre('ballad',/발라드/)],
 [/^(트로트|트롯|trot)/,genre('trot',/트로트/)],
 [/^(힙합|hiphop)/,genre('hiphop',/힙합/)],
 [/^(제이팝|j팝|jpop)/,genre('jpop',/^j(팝|pop)/)],
 [/^(팝송|팝|pop)/,tagged('pop')],
 [/^(댄스|dance)/,genre('dance',/댄스/)],
 [/^(락|록|rock)/,genre('rock',/[록락]/)],
 [/^(알앤비|rnb|rb)/,s=>/rb|rnb/.test(norm(s.genre))],
 [/^(밴드|band)/,s=>s.kind==='밴드'],
 [/^(애니메이션|애니|만화)/,tagged('animation')],
 [/^(드라마|드라마주제곡)/,tagged('drama')],
 [/^영화/,s=>tagged('ost')(s)&&!tagged('drama')(s)&&!tagged('jpop')(s)],
 [/^(ost|주제곡)/,tagged('ost')],
 [/^(인디|indie)/,genre('indie',/인디/)],
 [/^(설렘|설레는|사랑|고백|러브송)/,tagged('love')],
 [/^(이별|실연|헤어진)/,tagged('breakup')],
 [/^(여름휴가|여름|썸머|summer)/,tagged('summer')],
 [/^(겨울감성|겨울|winter)/,tagged('winter')],
]
export function select(all,text){
 let q=norm(text).replace(/^(추천해줘|한국의)/,'').replace(/(로만|으로|로)?(내줘|틀어줘|부탁해|해줘|추천해줘)$/,'')
 if(!['대표곡','히트곡','명곡','인기곡','타이틀곡','주제곡','노래방애창곡','애창곡'].some(k=>q.endsWith(k))){
  q=q.replace(/(의)?(노래들?|음악|퀴즈|곡들?|songs?)$/,'')
 }
 let pool=all
 if(!['랜덤','전체랜덤','전체','random'].includes(q)){
  if(!q)return []
  while(q){
   const pick=filters.find(([pat])=>pat.test(q))
   if(pick){
    pool=pool.filter(pick[1])
    q=q.replace(pick[0],'')
   }else{
    const suffix=q.match(/(타이틀곡|대표곡|히트곡)$/)?.[0]||''
    const name=q.slice(0,q.length-suffix.length).replace(/의$/,'')
    pool=pool.filter(s=>norm(s.artist)===name||norm(s.slug)===name)
    q=suffix
   }
  }
 }
 const byTitle=new Map()
 for(const s of pool){
  const k=norm(s.title),prior=byTitle.get(k)
  if(!prior||priority(s)>priority(prior)||(priority(s)===priority(prior)&&(s.era||0)>(prior.era||0)))byTitle.set(k,s)
 }
 return [...byTitle.values()]
}

// Draw without replacement. Within each tier give every artist one turn
// before repeating, and prefer different artists across tier boundaries.
function rotation(list,seen){
 const artists=new Map()
 for(const song of shuffle([...list])){
  if(!artists.has(song.artist))artists.set(song.artist,[])
  artists.get(song.artist).push(song)
 }
 const out=[]
 while(artists.size){
  const names=shuffle([...artists.keys()]).sort((a,b)=>Number(seen.has(a))-Number(seen.has(b)))
  for(const name of names){
   const songs=artists.get(name)
   out.push(songs.pop())
   seen.add(name)
   if(!songs.length)artists.delete(name)
  }
 }
 return out
}
export const surprise='주제 랜덤'
export function resolveTheme(all,text){
 if(text!==surprise)return text
 const themes=[...new Set(Object.values(shelves).flat())].filter(k=>!k.includes('랜덤'))
 for(const k of shuffle(themes))if(select(all,k).length>=10)return k
 return '전체 랜덤'
}
export function deck(pool,all=pool,recent=[]){
 if(pool.length<4)return []
 const seen=new Set()
 const buckets=[[],[],[]]
 for(const song of pool)buckets[priority(song)].push(song)
 const lead=rotation(buckets[2],seen)
 const hits=rotation(buckets[1],seen)
 // At most two guest picks per ten when both tiers are available.
 const order=[]
 while(lead.length||hits.length){
  order.push(...shuffle([...lead.splice(0,8),...hits.splice(0,2)]))
 }
 order.push(...rotation(buckets[0],seen))
 // Reserve answer titles first, including any replacement questions for skipped videos.
 const seenTitles=new Set()
 const unique=order.filter(s=>{const k=norm(s.title);if(!k||seenTitles.has(k))return false;seenTitles.add(k);return true})
 const extras=new Map()
 for(const s of all){
   const k=norm(s.title)
   if(k&&!seenTitles.has(k))extras.set(k,s)
 }
 // Stable order keeps the DJ mix for fresh songs. Also suppress alternate
 // video IDs with the same title across themes, rooms and page reloads.
 const ages=new Map(recent.map((id,i)=>[id,i+1]))
 const played=new Map()
 const identity=s=>norm(s.title.replace(/\s*\(.*/,''))||norm(s.title)
 for(const song of all){
  const age=ages.get(song.vid)
  if(age)played.set(identity(song),Math.max(age,played.get(identity(song))||0))
 }
 const age=s=>played.get(identity(s))||0
 if(played.size)unique.sort((a,b)=>age(a)-age(b))
 const n=Math.min(40,unique.length,Math.floor((unique.length+extras.size)/4))
 const answers=unique.slice(0,n)
 const rest=unique.slice(n)
 // Prefer familiar titles within the same theme. Only broaden distractors when short.
 const mix=a=>[...shuffle(a.filter(s=>priority(s)>0)),...shuffle(a.filter(s=>!priority(s)))]
 const decoys=mix(rest)
 if(decoys.length<3*n)decoys.push(...mix([...extras.values()]))
 if(played.size)decoys.sort((a,b)=>age(a)-age(b))
 return answers.map((s,i)=>{
  const options=shuffle([s,...decoys.slice(3*i,3*i+3)])
  return {vid:s.vid,artist:s.artist,choices:options.map(o=>o.title),answer:options.indexOf(s)}
 })
}
