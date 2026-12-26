// Shared by the two DJ pages, never sent to handsets.
const key='cocy.quiz.recent.1'
let recent=[]
export function recentSongs(){
  try{
    const a=JSON.parse(localStorage.getItem(key))
    if(Array.isArray(a))recent=a.filter(x=>typeof x==='string').slice(-240)
  }catch{}
  return recent.slice()
}
export function notePlaying(g){
  if(g?.phase!=='play'||!g.vid||recent.at(-1)===g.vid)return
  const list=recentSongs()
  recent=[...list.filter(x=>x!==g.vid),g.vid].slice(-240)
  try{localStorage.setItem(key,JSON.stringify(recent))}catch{}
}
