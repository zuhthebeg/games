export function controls($,canMove,pause,pick){
 const keys=new Set(),pad=$('pad'),thumb=pad.querySelector('i')
 let dash=false,ult=false,touch=null,x=0,z=0
 if(navigator.maxTouchPoints)document.body.classList.add('touch')
 function clear(){
  x=z=0;touch=null;dash=ult=false;keys.clear()
  pad.style.removeProperty('left');pad.style.removeProperty('top');thumb.style.transform=''
 }
 addEventListener('keydown',e=>{
  if(e.target.tagName==='INPUT'||e.repeat)return
  if(e.code==='Escape'){pause();return}
  if(/^Digit[123]$/.test(e.code))pick(+e.code.slice(-1))
  if(!canMove())return
  if(['Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.code))e.preventDefault()
  keys.add(e.code)
  if(e.code==='Space')dash=true
  if(e.code.startsWith('Shift'))ult=true
 })
 addEventListener('keyup',e=>keys.delete(e.code))
 addEventListener('blur',clear)
 for(const id of ['dash','ult']){
  const fire=()=>{if(canMove()){if(id==='dash')dash=true;else ult=true}}
  $(id).onpointerdown=e=>{e.preventDefault();fire()}
  $(id).onclick=e=>{if(!e.detail)fire()}
 }
 addEventListener('pointerdown',e=>{
  if(e.pointerType==='touch')document.body.classList.add('touch')
  if(!canMove()||touch||e.clientX>innerWidth*.64||e.target.closest('button,input,#panel'))return
  const box=$('frame').getBoundingClientRect()
  touch={id:e.pointerId,x:e.clientX,y:e.clientY}
  pad.style.left=(touch.x-box.left)+'px';pad.style.top=(touch.y-box.top)+'px'
 })
 addEventListener('pointermove',e=>{
  if(touch?.id!==e.pointerId)return
  const u=e.clientX-touch.x,v=e.clientY-touch.y,d=Math.max(33,Math.hypot(u,v))
  x=u/d;z=v/d;thumb.style.transform='translate('+x*29+'px,'+z*29+'px)'
 })
 for(const k of ['pointerup','pointercancel'])addEventListener(k,e=>{
  if(touch?.id===e.pointerId){touch=null;x=z=0;thumb.style.transform='';pad.style.left=pad.style.top=''}
 })
 const pressed=(a,b)=>+(keys.has(a)||keys.has(b))
 return {clear,read(){
  const h=pressed('ArrowRight','KeyD')-pressed('ArrowLeft','KeyA'),v=pressed('ArrowDown','KeyS')-pressed('ArrowUp','KeyW')
  const u={x:h||x,z:v||z,dash,ult}
  dash=ult=false
  return u
 }}
}
