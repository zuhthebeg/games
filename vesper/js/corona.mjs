// 1..6 are the ordinary blessings. At the second altar the occupied slot
// can instead forge its family's crown. The first blessing is never removed.
export const crowns={
 11:['가시 왕관','3타에 가시 창','전방 관통 46','#ff91ac'],
 12:['귀환의 날개','돌파 끝에 역류','경로를 따라 72','#90ddff'],
 13:['새벽 성배','만종에 일행 회복 14','재타격 48','#fff18a']
}
export const family=id=>11+(id-1)%3
const ordinary=x=>Number.isInteger(x)&&x>=1&&x<=6
export function validBuild(ids){
 return Array.isArray(ids)&&ids.length<=2&&(!ids.length||ordinary(ids[0]))&&
  (ids.length<2||ids[1]!==ids[0]&&(ordinary(ids[1])||ids[1]===family(ids[0])))
}
export function canChoose(r,ids,pick){
 return r.stage===ids.length&&validBuild([...ids,pick])&&(ordinary(pick)||r.glass>=3)
}
