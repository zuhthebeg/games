// One server-owned, versioned score per (locale, target, candidate).
const inflight = new Map()
const key = () => Array.from(crypto.getRandomValues(new Uint8Array(16)),n=>n.toString(16).padStart(2,'0')).join('')
async function request(language, answer, words) {
  for (let retry=0;retry<2;retry++) {
    try {
      const r=await fetch('https://relay.cocy.io/api/wordheat',{
        method:'POST',headers:{'Content-Type':'application/json'},
        body:JSON.stringify({key:key(),action:'rate',language,answer,words}),
        signal:AbortSignal.timeout(30000)
      })
      if (r.status===400) break
      if (!r.ok) throw Error('judge')
      const {scores}=await r.json()
      if (!Array.isArray(scores)||scores.length!==words.length||!scores.every((s,i)=>
        Number.isInteger(s)&&s>=0&&(words[i]===answer?s===100:s<100))) throw Error('invalid')
      return scores
    }catch {
      if(!retry) await new Promise(resolve=>setTimeout(resolve,1600))
    }
  }
  throw Error('judge')
}
export function rate(answer,words,language='ko') {
  if(words.every(w=>w===answer)) return Promise.resolve(words.map(()=>100))
  if(words.length>8)return Promise.all([rate(answer,words.slice(0,8),language),rate(answer,words.slice(8),language)]).then(x=>x.flat())
  const id=JSON.stringify([language,answer,words])
  if(!inflight.has(id))inflight.set(id,request(language,answer,words).finally(()=>inflight.delete(id)))
  return inflight.get(id)
}
