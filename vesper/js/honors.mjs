// Single bronze or crimson seal per weapon. Finishing in co-op counts,
// but progress and checkpoints never travel from another account.
const key=maul=>'vesper.honor.'+(maul?'maul':'blade')
const earned=[0,0]
for(let i=0;i<2;i++){
 try{
  const value=localStorage.getItem(key(i))
  if(value==='1'||value==='2')earned[i]=Number(value)
 }catch{}
}
export function honor(maul,moon){
 const first=!earned.some(Boolean),i=+!!maul
 earned[i]=Math.max(earned[i],moon?2:1)
 try{localStorage.setItem(key(i),String(earned[i]))}catch{}
 return first
}
export function medals(){
 const $=id=>document.getElementById(id)
 $('modes').hidden=!earned.some(Boolean)
 for(const [i,id] of ['sword','maul'].entries()){
  const rank=earned[i]
  if(!rank)continue
  $(id).dataset.rank=rank
  $(id).setAttribute('aria-description',(rank===2?'혈월':'순례')+' 완주')
 }
}
