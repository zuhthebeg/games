// Schema order is the wire format. Metres, seconds and angles are quantized
// to hundredths. Negative values are zig-zag encoded before varint packing.
const fields=s=>s.split(' ').map(token=>[token.replace('*',''),token.includes('*')?100:1])
const header=fields('time* stage age* part charge* carry tasks draft* reserve over score')
const pos=fields('x* z*')
const player=fields('id x* z* hp* max dx* dz* aim* dash* cd* inv* ult* kills combo best power armor amp pick revive* saves off walk* link damage')
const foe=fields('id kind x* z* hp* aim* flash* guard')
const zone=fields('id k x* z* r* t* total* bx* bz*')
const boss=fields('x* z* aim* attack* stun*')
const piece=fields('id kind x* z* hp* max*')
const item=fields('id x* z* ttl*')
const fx=fields('k x* z* a* b* i')
export function encode(s,events=[]){
 let bytes=''
 function int(v){
  let k=(v<<1)^(v>>31)
  while(k>=128){bytes+=String.fromCharCode(128|(k&127));k>>>=7}
  bytes+=String.fromCharCode(k)
 }
 function row(format,o){for(const [k,m] of format)int(Math.round((o[k]||0)*m))}
 function list(format,a){int(a.length);for(const v of a)row(format,v)}
 row(header,s);row(pos,s.cell);row(pos,s.drone)
 list(player,s.players);list(foe,s.enemies);list(zone,s.zones);list(item,s.loot)
 int(s.links.length)
 for(const [i,j] of s.links){int(i);int(j)}
 int(s.boss?1:0)
 if(s.boss){row(boss,s.boss);list(piece,s.boss.pieces)}
 list(fx,events.slice(-36))
 return btoa(bytes)
}
export function decode(data,count){
 if(typeof data!=='string'||data.length>12000)throw Error('size')
 const bytes=atob(data)
 let offset=0
 function int(){
  let n=0
  for(let shift=0;shift<=28&&offset<bytes.length;shift+=7){
   const v=bytes.charCodeAt(offset++)
   n|=(v&127)<<shift
   if(v<128)return (n>>>1)^-(n&1)
  }
  throw Error('truncated')
 }
 function row(format){
  const o={}
  for(const [k,m] of format)o[k]=int()/m
  return o
 }
 function list(format,limit){
  const n=int()
  if(n<0||n>limit)throw Error('count')
  return Array.from({length:n},()=>format?row(format):[int(),int()])
 }
 const s=row(header)
 s.cell=row(pos);s.drone=row(pos);s.players=list(player,4);s.enemies=list(foe,40)
 s.zones=list(zone,64);s.loot=list(item,12);s.links=list(null,6);s.boss=null
 if(int()){s.boss=row(boss);s.boss.pieces=list(piece,3)}
 s.events=list(fx,36)
 if(offset!==bytes.length||s.stage<0||s.stage>4||s.part<0||s.part>=[3,4,3,3,1][s.stage]||
    s.players.length!==count||s.players.some((p,i)=>p.id!==i)||
    s.enemies.some(e=>e.kind<0||e.kind>3)||s.links.some(([i,j])=>i<0||i>=count||j< -1||j>=count)||
    (s.boss?s.boss.pieces.length!==3:s.stage===3&&!s.draft))throw Error('state')
 return s
}
