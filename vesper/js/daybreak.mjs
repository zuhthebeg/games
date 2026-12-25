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
 <g fill="#180f23" stroke="#f5a358" stroke-width="1.7">
  <path d="M496 370L479 346L466 330L443 325L460 307L480 310L482 289L496 274L493 251L502 267L516 272L523 288L518 304L553 319L535 345L529 377L562 462H431L464 378Z"/>
  <path d="M456 348L380 281L452 359L468 384L479 369Z"/>
  <path d="M441 325L509 316Q461 359 490 377L448 457L392 465L414 422L381 431Q444 387 441 325Z" fill="#912038"/>
  <path d="M438 341Q462 353 483 322Q454 333 438 341Z" fill="#f55c32"/>
 </g>
 <rect width="1000" height="650" fill="url(#veil)"/>
 </svg>`
}
export function dawn(over,guest,moon=false,first=false){
 over.innerHTML='<div id="dawn" class="'+(moon?'crimson':'')+'">'+reveal()+'<section><small>V E S P E R</small><h2>만종이 울렸다</h2><p>'+(moon?'붉은 달이 지고 아침이 돌아왔다.':'잿빛 도시에 아침이 돌아왔다.'+(first?' · 혈월 해금':''))+'</p>'+
  (guest?'<span>방장의 출정 대기 중</span>':'<button id="again">다시 출정</button>')+
  '<button id="leave">성당 나가기</button></section></div>'
}
