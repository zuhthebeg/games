import {groupTracks} from './groups.mjs'
import {shuffle} from '../lib/party/random.mjs'

// Original song era, not upload time or catalog ingestion time. Only
// explicitly classified performances participate in decade searches.
const era00 = new Set((
  'ORHR-ZA4RyM YhMFInv1Clc LPNbBsoPlF8 Ev7m870Xwng uoGn6D8C5vU uNgg_uBYZkw uD3Onv4N828 aq4_0vH2728 _2zMo-Rhk54 OpTKLNjUdwQ '+
  'sHqLlyBlmQI qdr0fZbuffY K057AvbW0PM IJRo4GJqTfE JQTX7qDniZg SgmJ5Yk89-0 uoMn9LjFvhE SXW6dworjAE KpH6fdTIBZU m4LGuu5b57c '+
  'G5hbOrbfSRY UyEkTQ0OVXw I1OzfxybATE 12OHeq-qYwI RZwxxqmhA7c Cy-S58Q0SiY 9r1lvcI-D6k hrc0KWEkifE _GhqtSit0Vk LuqRkCDTMBY'
).split(' '))
const ballad00 = new Set('aq4_0vH2728 K057AvbW0PM JQTX7qDniZg SgmJ5Yk89-0 m4LGuu5b57c G5hbOrbfSRY Cy-S58Q0SiY'.split(' '))
const isGirl = s=>Object.hasOwn(groupTracks,s.vid)
const titles = {'uNgg_uBYZkw':'LOVE','ORHR-ZA4RyM':"I Don't Care",'G5hbOrbfSRY':'내사람','JQTX7qDniZg':'보통날','I1OzfxybATE':'다시 만난 세계','UyEkTQ0OVXw':'누난 너무 예뻐','9r1lvcI-D6k':'주문 (MIROTIC)'}
const norm = s=>s.normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{N}]/gu,'')
function title(a,s){
 if(isGirl(s))return groupTracks[s.vid][0]
 const raw = s.title.replace(/\s*(?:\((?:official|audio|lyrics|video).*?\)|music video|official audio|「\s*」)/ig,'').trim()
 const split=raw.split(/\s+[-–]\s+/)
 let name=titles[s.vid] || (split.length===2 && [a.slug,norm(a.name)].includes(norm(split[0])) ? split[1] : raw)
 name=name.replace(/^[‘“"']|[’”"']$/g,'').trim()
 if(!name || name.length>66 || !norm(name) || norm(name)===norm(a.name)||norm(name)===norm(a.slug))return ''
 if(!titles[s.vid]&&norm(name)===norm(a.name)+norm(a.slug))return ''
 return name
}
export function catalog(data){
 const songs=new Map()
 for(const a of data.artists){
  for(const s of a.songs){
   if(!/^[\w-]{11}$/.test(s.vid)||songs.has(s.vid)) continue
   const label=title(a,s)
   if(label)songs.set(s.vid,{title:label,artist:a.name,slug:a.slug,vid:s.vid,genre:a.genre,kind:a.kind,g:a.g})
  }
 }
 return [...songs.values()]
}
const filters=[
 [/^(2000년대|00년대|2000s)/,s=>era00.has(s.vid)],
 [/^(2010년대|10년대|2010s)/,s=>groupTracks[s.vid]?.[1]===2010],
 [/^(2020년대|20년대|2020s)/,s=>groupTracks[s.vid]?.[1]===2020],
 [/^(걸그룹|여자그룹|여성그룹|여돌|girlgroups?)/,s=>isGirl(s)],
 [/^(남자솔로|남성솔로|남자가수)/,s=>s.kind==='솔로'&&s.g==='M'],
 [/^(여자솔로|여성솔로|여자가수)/,s=>s.kind==='솔로'&&s.g==='F'],
 [/^(케이팝|kpop)/,s=>isGirl(s)||/케이팝|kpop/.test(norm(s.genre))],
 [/^(발라드|ballads?)/,s=>era00.has(s.vid)?ballad00.has(s.vid):s.genre.includes('발라드')],
 [/^(트로트|트롯|trot)/,s=>s.genre.includes('트로트')],
 [/^(힙합|hiphop)/,s=>s.genre.includes('힙합')],
 [/^(제이팝|j팝|jpop)/,s=>/^j(팝|pop)/.test(norm(s.genre))],
 [/^(댄스|dance)/,s=>s.genre.includes('댄스')],
 [/^(락|록|rock)/,s=>/[록락]/.test(s.genre)],
 [/^ost/,s=>s.genre.includes('OST')],
 [/^(인디|indie)/,s=>s.genre.includes('인디')],
]
export function select(all,text){
 let q=norm(text).replace(/^(추천해줘|한국의)/,'').replace(/(로만|으로|로)?(내줘|틀어줘|부탁해|해줘|추천해줘)$/,'').replace(/(의)?(노래들?|히트곡|음악|퀴즈|명곡|곡들?|songs?)$/,'')
 let pool=all
 if(!['랜덤','전체','random'].includes(q)){
  if(!q)return []
  while(q){
   const pick=filters.find(([pat])=>pat.test(q))
   if(pick){
    pool=pool.filter(pick[1])
    q=q.replace(pick[0],'')
   }else{
    pool=pool.filter(s=>norm(s.artist)===q||norm(s.slug)===q)
    break
   }
  }
 }
 const byTitle=new Map()
 for(const s of pool){
  const k=norm(s.title)
  if(!byTitle.has(k)||era00.has(s.vid)||(isGirl(s)&&!isGirl(byTitle.get(k))))byTitle.set(k,s)
 }
 return [...byTitle.values()]
}
export function deck(pool){
 if(pool.length<4)return []
 return shuffle([...pool]).slice(0,40).map(s=>{
  const options=shuffle([s,...shuffle(pool.filter(o=>o!==s)).slice(0,3)])
  return {vid:s.vid,artist:s.artist,choices:options.map(o=>o.title),answer:options.indexOf(s)}
 })
}
