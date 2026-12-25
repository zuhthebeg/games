// An illuminated last page. The silhouette is built once, not on every RAF.
function gothic(x,y,h,w){
 return '<g transform="translate('+x+' '+y+') scale('+w+' '+h+')"><path d="M-1 0V-40H-1.28L-.76 -53L0 -94L.76 -53L1.28 -40H1V0Z"/><path d="M-.62 -44L0 -62L.62 -44V-26H-.62Z" fill="#ffc477" opacity=".68"/><path d="M-.12 -54H.12V-24H-.12Z"/></g>'
}
function city(){
 let str=''
 for(let layer=0;layer<3;layer++){
  str+='<g fill="'+['#b86954','#67314a','#26182f'][layer]+'">'
  for(let i=0;i<50;i++){
   const x=i*22-35+layer*7,y=393+layer*33-68*Math.abs(x-500)/500+17*Math.sin(i*13+layer)
   const a=10+6*Math.sin(i*178)
   str+='<path d="M'+(x-19)+' 530V'+y+'l19 -'+a+' 19 '+a+'V530Z"/>'
   if(i%3===0)str+=gothic(x,y+5,.3+(.53+layer*.16)*Math.abs(Math.cos(i*533+layer)),6+layer*2)
  }
  str+='</g>'
 }
 return str
}
function light(){
 let rays=''
 for(let i=0;i<48;i++)rays+='<path transform="rotate('+i*7.5+')" d="M0 -91L-3 -102L0 -'+(i%4?120:203)+'L3 -102Z"/>'
 return rays
}
function reveal(){
 return `<svg aria-hidden="true" viewBox="0 0 1000 650" preserveAspectRatio="xMidYMid slice">
 <defs>
  <linearGradient id="sky" x2="0" y2="1">
   <stop stop-color="#170f27"/><stop offset=".33" stop-color="#ae4152"/>
   <stop offset=".57" stop-color="#ffbd62"/><stop offset="1" stop-color="#170d24"/>
  </linearGradient>
  <linearGradient id="veil" x2="0" y2="1"><stop offset=".38" stop-color="#170f2700"/><stop offset=".69" stop-color="#100b1bee"/><stop offset="1" stop-color="#080918"/></linearGradient>
  <radialGradient id="aura"><stop stop-color="#fff5be"/><stop offset=".4" stop-color="#ffcd63aa"/><stop offset="1" stop-color="#ff9b6000"/></radialGradient>
  <g id="arch" fill="#0b0a17">
  <path d="M-520 0H0Q-202 38 -297 79Q-425 144 -431 318L-406 323V338H-454V500H-520Z" stroke="#d59150" stroke-width="4"/>
  <path d="M-393 450V299Q-357 94 0 6Q-354 116 -378 299V450" fill="#381931" stroke="#b46647" stroke-width="2"/>
  </g>
 </defs>
 <rect width="1000" height="650" fill="url(#sky)"/>
 <circle cx="500" cy="284" r="290" fill="url(#aura)"/>
 <g transform="translate(500 284)" fill="#ffefa9">
  <g class="halo">${light()}</g>
  <circle r="84"/><circle r="90" stroke="#ffedaa" stroke-width="2" fill="none"/>
 </g>
 <path fill="#ffedb966" d="M100 210L453 219L344 220L411 225ZM940 258L553 269L625 273L518 275L838 277ZM50 306L444 303L389 309L464 311Z"/>
 ${city()}
 <g transform="translate(500 0)"><use href="#arch"/><use href="#arch" transform="scale(-1 1)"/></g>
 <g fill="#1c0f20" class="birds">
  <path id="bird" d="M554 230q-3 -7 -16 -9q13 -2 16 5q3 -9 17 -11q-13 7 -17 15"/>
  <use href="#bird" transform="translate(130 31) scale(.71)"/><use href="#bird" transform="translate(205 75) scale(.63)"/><use href="#bird" transform="translate(273 57) scale(.57)"/>
 </g>
 <rect width="1000" height="650" fill="url(#veil)"/>
 </svg>`
}
// Final panel: the whole expedition, including fallen allies, not just the
// host. Render only equipment flags and local colors, never peer strings.
const blade=`<path d="M-48 12L-56 -56L-50 -80L-41 -56L-39 12Z"/>
 <path d="M-50 -77L-49 -57L-45 10L-41 -56Z" fill="#ffdb83" stroke="none"/>
 <path d="M-66 3L-45 10L-27 2L-31 12L-41 15L-39 49L-44 56L-48 49L-48 15L-61 13Z"/>`
const maul=`<path d="M-50 -48H-41V48L-46 58L-50 48Z"/>
 <path d="M-81 -57L-73 -69L-61 -63H-31L-19 -69L-12 -57V-23L-19 -12L-31 -17H-61L-73 -12L-81 -23Z"/>
 <path d="M-72 -66V-15M-65 -63V-17M-26 -63V-17M-19 -66V-15M-46 -57L-33 -40L-46 -23L-59 -40Z" fill="none"/>
 <path d="M-46 -51L-40 -40L-46 -29L-52 -40Z" fill="#ffb447"/>`
function pilgrim(p,i,n){
 const side=i<(n/2)?1:-1
 const x=(i-(n-1)/2)*128
 const edge=n>2&&(i===0||i===n-1)
 const cloth=['#a41d36','#176185','#633777','#45623d'][i]
 const trim=['#ff9a52','#91e5ff','#e3aeff','#ccf99a'][i]
 return `<g class="pilgrim" data-arm="${p.maul?'maul':'blade'}" transform="translate(${x} ${edge?109:101}) scale(${side*(edge?.91:1)} ${edge?.91:1})">
 <g transform="translate(0 18) rotate(${n===1?-32:edge||n===2?-18:-2} -45 24)">${p.maul?maul:blade}</g>
 <path d="M-32 16L-45 39L-56 40L-57 51L-40 57L-27 49L-21 67L-35 127H-7L0 81L15 127H44L25 66L37 43L32 14Z"/>
 <path d="M-34 20L-47 5L-37 -15L-20 -13L-15 -22L-19 -40L-10 -54L-6 -73L2 -57L16 -49L21 -33L15 -19L38 -14L48 7L35 20L13 27L-9 23Z"/>
 <path d="M-17 -39L-7 -48L-5 -60L3 -51L14 -46L-1 -49L-6 -32L-9 -44ZM22 -9L37 -10L45 5L32 -2Z" fill="#ad6548" stroke="none"/>
 <path d="M-14 -28L-3 -22L13 -29M20 10L35 5L42 8M29 26L39 22M26 33L37 29M20 59L30 54" fill="none"/>
 <path d="M-28 -14Q-3 -2 27 -20L19 4Q-11 48 11 99L-13 90L-61 120L-50 99L-87 104Q-28 74 -33 30L-42 6Z" fill="${cloth}" stroke="${trim}"/>
 <path d="M-39 5Q-2 1 23 -15Q-6 16 -32 12ZM-23 18L-19 47L-51 87Q-21 57 -23 18Z" fill="${trim}" stroke="none"/>
 <path d="M-17 21L-9 31L-16 56L-21 31Z" fill="${trim}" stroke="none"/>
 <path d="M-7 19Q-17 58 -39 82L-18 67L4 93Q-11 64 -7 19Z" fill="#160e25" opacity=".58" stroke="none"/>
 </g>`
}
// The city and party use independent scales. The choir loft must stay
// anchored to the boots, even when the wide row is letterboxed on mobile.
function loft(n){
 const w=n*61+37
 let stone=''
 for(let i=-n;i<=n;i++){
  const x=i*60
  stone+=`<path d="M${x-28} 221l-7 9h70l-7 -9Z" fill="#593040" stroke="#271327"/>
   <path d="M${x-23} 221h37l-40 2Z" fill="#ffa26a"/>
   <path d="M${x-26} 241Q${x} 247 ${x} 278Q${x} 247 ${x+26} 241L${x} 234Z" fill="#472435"/>
   <path d="M${x} 235l-6 6 6 10 6 -10Z" fill="#a66442"/>`
 }
 return `<g mask="url(#dissolve)"><path fill="#0e0b19" d="M${-w} 222H${w}V300H${-w}Z"/>
  ${stone}
  <path fill="#df8a52" d="M${-w} 230h${2*w}l-15 2h${30-2*w}Z"/>
  <path fill="url(#footing)" d="M${-w} 232H${w}V310H${-w}Z"/></g>`
}
function procession(team){
 const n=team.length
 return `<svg class="procession" aria-hidden="true" viewBox="-${n*64+53} 0 ${n*128+106} 300">
 <defs><linearGradient id="footing" x2="0" y2="1"><stop stop-color="#100b1b00"/><stop offset=".85" stop-color="#100b1b"/></linearGradient>
 <linearGradient id="fade" x2="0" y2="1"><stop offset=".12" stop-color="white"/><stop offset=".87" stop-color="black"/></linearGradient>
 <mask id="dissolve"><rect x="-350" y="221" width="700" height="82" fill="url(#fade)"/></mask></defs>
 ${loft(n)}
 <g fill="#170f21" stroke="#ffbd69" stroke-width="1.6" stroke-linejoin="round">
 ${team.map((p,i)=>pilgrim(p,i,n)).join('')}
 </g></svg>`
}
export function dawn(over,guest,moon=false,first=false,team=[{}]){
 over.innerHTML='<div id="dawn" class="'+(moon?'crimson':'')+'">'+reveal()+procession(team)+'<section><small>V E S P E R</small><h2>만종이 울렸다</h2><p>'+(moon?'붉은 달이 지고 아침이 돌아왔다.':'잿빛 도시에 아침이 돌아왔다.'+(first?' · 혈월 해금':''))+'</p>'+
  (guest?'<span>방장의 출정 대기 중</span>':'<button id="again">다시 출정</button>')+
  '<button id="leave">성당 나가기</button></section></div>'
}
