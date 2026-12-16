// Calendar follows the portal's Seoul publishing time, not the visitor's clock zone.
const seoulMonth = new Intl.DateTimeFormat('en-US', {timeZone:'Asia/Seoul', month:'numeric'})
export function monthAt(date, preview) {
  return /^(?:[1-9]|1[0-2])$/.test(preview) ? Number(preview) : Number(seoulMonth.format(date))
}

// Name, high sky, horizon, distant ridge, foreground, accent, selected tab, ground tint.
export const scenes = [
  [['오로라 설원','Aurora Valley','極光雪原'],'#112950','#347ca1','#254678','#bfdff4','#83f2e2','#176b72','#102335'],
  [['하트 열기구','Hearts Aloft','愛心熱氣球'],'#542254','#da789c','#893e73','#e8adce','#ffb2cb','#ae345f','#29182c'],
  [['새싹 풍차 언덕','Windmill Hill','風車春丘'],'#174352','#8dd4ca','#277969','#81bc69','#b5f599','#287347','#102a27'],
  [['벚꽃 산책길','Cherry Blossom Lane','櫻花小徑'],'#513568','#eca8c8','#9a668c','#f0c7dc','#ffbddd','#a33971','#291b31'],
  [['하늘 소풍','Up & Away','天空野餐'],'#1d4981','#89d9ed','#267e89','#83c85e','#ffe38b','#146581','#102539'],
  [['비 오는 수국길','Hydrangea Rain','繡球花雨季'],'#253969','#82abc6','#435f87','#458277','#b9c9ff','#5451a9','#192135'],
  [['여름 항해','Summer Sailing','盛夏航行'],'#0c4474','#64dbec','#167f9e','#1785af','#79ecff','#006989','#0b2337'],
  [['한여름 불꽃놀이','Summer Fireworks','夏夜煙火'],'#191539','#7c4389','#3d2b60','#241e4c','#ffc280','#954776','#211833'],
  [['보름달 들판','Harvest Moon','月光稻田'],'#332454','#d27b57','#764354','#bc7643','#ffdd85','#99532b','#271e2a'],
  [['핼러윈 밤','Halloween Night','萬聖夜'],'#29163d','#905097','#482458','#281839','#ffb46a','#a44216','#24162f'],
  [['단풍 오솔길','Maple Trail','紅葉小徑'],'#4b2a40','#ed9862','#994239','#ce6c33','#ffbc87','#9d4024','#2b1c22'],
  [['크리스마스 마을','Christmas Village','聖誕小鎮'],'#092942','#216277','#154456','#d0e9ee','#93efc5','#bd304b','#0c272d'],
]

const group=(x,y,size,body)=>`<g transform="translate(${x} ${y}) scale(${size})">${body}</g>`
const path=(d,fill,other='')=>`<path d="${d}" fill="${fill}" ${other}/>`
const dot=(x,y,r,c)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`
const rect=(x,y,w,h,c,r=0)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}" rx="${r}"/>`
const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('')
const star=(x,y,k)=>group(x,y,k,path('M0-10 2-3 10 0 2 3 0 10-2 3-10 0-2-3Z','#fff3b3'))
const snow='#fff9ee', gold='#ffcb55', pine='#074c48', berry='#e84a50'
function fir(x,y,k,frost,lit=false){
  const tiers=repeat(3,i=>{
    const w=52-i*9,h=-20-i*31
    return group(0,h,1,path(`M0-62 L${w} 0 Q0 17 ${-w} 0Z`,['#075052','#08635b','#148170'][i])+
      (frost?path(`M${-w} 0q${w} 12 ${w*2} 0l-6 -8 q-10 11 -21 4 Q0 6 ${-w+6} -8Z`,snow):'')+
      (lit?repeat(5,j=>dot((j-2)*w*.32,-13-(j%3===1?10:0),4,[gold,berry,snow][(i+j)%3])):''))
  })
  return group(x,y,k,rect(-7,-22,14,23,'#663834')+tiers+(lit?dot(0,-144,27,'#ffdc7022')+path('M0-162 5-150 18-149 8-140 11-126 0-133-11-126-8-140-18-149-5-150Z',gold):''))
}
function house(x,y,k,roof,frost){
  return group(x,y,k,rect(-34,-54,68,55,'#b64b4c')+rect(17,-79,10,31,'#802d40')+
    path('M-34-54 0-87 34-54Z','#bc4743')+path('M-45-52 0-94 45-52 38-44 0-78-38-44Z',roof)+
    (frost?path('M-47-53 0-99 47-53 41-48 0-86-41-48Z',snow):'')+
    rect(-8,-29,16,30,'#572c37',5)+dot(0,-56,7,gold)+
    [-22,22].map(dx=>rect(dx-7,-33,14,18,'#ffcf6e',2)+rect(dx-1,-33,2,18,'#ae4c3f')+rect(dx-7,-25,14,2,'#ae4c3f')).join(''))
}
function leafy(x,y,k,color,bright){
  return group(x,y,k,rect(-5,-62,10,64,'#502d40')+dot(0,-66,42,color)+dot(-26,-47,24,color)+dot(26,-49,26,color)+dot(-13,-78,30,bright)+dot(14,-73,18,bright)+dot(-30,-58,18,bright))
}
function balloon(x,y,k,color,heart){
  return group(x,y,k,path('M-16-21 -8 0 H8 L16-21','none','stroke="#fff5d3" stroke-width="2"')+
    rect(-10,0,20,14,'#e4a35a',3)+(heart?
    path('M0-16 Q-64-63-36-90 Q-17-105 0-82 Q19-105 36-90 Q64-63 0-16Z',color)+dot(-23,-76,7,'#ffffff80'):
    path('M-14-18 C-111-130 111-130 14-18Z',color)+path('M-6-18 C-41-130 41-130 6-18Z',snow))+rect(-15,-20,30,6,gold))
}
function bloom(x,y,k,c){
  return group(x,y,k,repeat(6,i=>dot(Math.cos(i*1.047)*7,Math.sin(i*1.047)*7,5,c))+dot(0,0,4,gold))
}
function burst(x,y,k,c){
  return group(x,y,k,repeat(16,i=>`<g transform="rotate(${i*22.5})">${rect(-1.4,12,2.8,i%2?19:32,c,1.4)}${dot(0,i%2?38:53,2.3,snow)}</g>`)+star(0,0,.8))
}
function gift(x,y,k,c){
  return group(x,y,k,rect(-18,-30,36,30,c,2)+rect(-20,-33,40,8,c,2)+rect(-3,-33,6,33,gold)+path('M0-33 Q-24-50-13-51 Q-5-52 0-33 Q7-57 16-49 Q21-41 0-33',gold))
}
function motif(m){
  switch(m){
    case 1:return path('M65 50 Q230 125 390 35 T765 35 V95 Q630 15 400 101 T65 90Z','url(#aurora)')+
      fir(407,175,.74,true)+fir(632,179,.91,true)+dot(526,146,35,snow)+dot(526,95,26,snow)+
      rect(499,111,54,10,berry,4)+rect(535,115,11,26,berry,3)+rect(495,71,62,7,'#183554')+rect(505,40,42,32,'#183554')+rect(505,60,42,11,berry)+
      dot(516,92,3,pine)+dot(534,92,3,pine)+path('M525 97v7l22-4Z','#eb7725')+dot(526,136,3,pine)+dot(526,153,3,pine)
    case 2:return balloon(391,122,.51,snow,true)+balloon(519,148,1.17,'#ff5365',true)+balloon(624,111,.65,gold,true)+star(456,58,1)
    case 3:return path('M510 75 547 75 562 167 494 167Z',snow)+path('M490 80 527 39 566 80Z',berry)+rect(519,138,18,29,'#6f3934',6)+
      repeat(4,i=>`<g transform="translate(527 80) rotate(${i*90+30})">${rect(-2,-66,4,66,'#643c32')}${rect(0,-66,16,54,gold)}</g>`)+dot(527,80,8,berry)+repeat(16,i=>bloom(330+i*24,178+i%3*6,.65,i%2?snow:gold))
    case 4:return leafy(401,167,1,'#db7498','#ffc8d8')+leafy(616,180,1.5,'#e381a1','#ffbada')+leafy(529,180,1.28,'#e780a6','#ffcddb')+repeat(16,i=>bloom(489+i*53%159,52+i*31%73,.48,snow))
    case 5:return balloon(409,135,.61,gold)+balloon(525,143,1.14,berry)+balloon(646,99,.54,'#8f6ce6')+repeat(12,i=>bloom(340+i*32,175+i%3*5,.6,i%2?snow:gold))
    case 6:return path('M525 80V145Q525 164 540 157Q547 154 546 143','none','stroke="#ffd176" stroke-width="7" stroke-linecap="round"')+
      path('M453 98 C467 14 582 14 598 98 Q580 83 562 98 Q525 81 489 98 Q470 83 453 98Z',gold)+path('M489 98Q494 49 525 35 Q555 49 562 98 Q525 81 489 98Z','#ff914e')+
      repeat(22,i=>bloom(336+i*17,179-(i*17%29),1.05,['#89b5ff','#bbaeff','#88e1e2'][i%3]))
    case 7:return path('M456 138H602L578 165H475Z',berry)+rect(457,138,142,6,snow)+rect(523,33,5,106,'#614349')+path('M517 40V129H450Z',snow)+path('M535 60V129H591Z',gold)+path('M529 33V51L562 42Z',berry)+repeat(12,i=>rect(300+i*69%394,162+i*9%30,32,3,'#caffff',2))
    case 8:return burst(391,95,.7,'#f67fb6')+burst(531,82,1.21,gold)+burst(657,104,.83,'#76ebff')
    case 9:return dot(526,97,70,'#ffcf7333')+dot(526,97,54,'#ffdc88')+repeat(22,i=>group(340+i*16,198,1,path(`M0 0q-3 -29 -15 ${-39-i*7%28}`,'none','stroke="#f5b454" stroke-width="3"')+path(`M-15 ${-39-i*7%28}q-24 -18 -16 -34 q20 10 16 34`,gold)))
    case 10:return dot(453,77,45,'#ffdd8c')+path('M554 87q-18-34 4-58l12 7q-20 23-3 49Z',pine)+
      dot(518,127,48,'#ed7025')+dot(580,127,48,'#ed7025')+dot(549,124,53,'#ff9634')+
      path('M504 122l12-24 12 24ZM568 122l12-24 12 24ZM511 133l20 5 2 8 9 1 2-8 37-5Q553 179 511 133Z','#442240')+
      [374,489,646].map((x,i)=>group(x,53+i*27,.85,path('M-35-8Q-12-14 0 2Q14-14 35-8Q20-3 23 8Q9 5 0 19Q-10 5-23 8Q-21-5-35-8Z','#231635'))).join('')
    case 11:return leafy(412,160,1,'#a43927','#fd873c')+leafy(620,177,1.38,'#af3b28','#ef522d')+leafy(516,164,1.35,'#d9622f','#ffb331')+path('M455 200Q472 176 556 157 Q512 175 520 200Z','#ffca78')
    case 12:return fir(347,157,.6,true)+house(416,166,.87,'#184860',true)+house(652,161,.74,'#1f4059',true)+fir(718,169,.93,true)+fir(531,181,1.02,true,true)+gift(475,185,.78,berry)+gift(508,190,.55,'#4783ba')+gift(583,187,.91,berry)+gift(619,180,.57,pine)
  }
}
function garland(){
  return repeat(6,i=>group(i*130,-5,1,path('M0 0Q65 48 130 0','none','stroke="#0e3548" stroke-width="3"')+repeat(6,j=>{
    const t=(j+.5)/6,x=t*130,y=96*t*(1-t)+5,c=[gold,'#ff7979','#70ffca'][j%3]
    return dot(x,y,8,c+'33')+dot(x,y,3.5,c)
  })))
}
export function illustration(m){
  const [,sky,horizon,ridge,land] = scenes[m-1]
  const night=[1,8,9,10,12].includes(m)
  const dust=repeat(38,i=>{
    const x=(i*347)%781,y=(i*i*71+i*17)%195
    if(m===6)return path(`M${x} ${y}l-3 9`,'none','stroke="#acdaff" stroke-width="2"')
    if(m===4||m===11)return group(x,y,.65,path('M-6 1Q0 -9 8-4Q5 4-6 1',m===4?'#fff0f0':'#ffb530'))
    return dot(x,y,i%4===0?2:1.25,'#ffffffb5')
  })
  return `<svg viewBox="0 0 780 200" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    <defs><linearGradient id="dusk" x2="0" y2="1"><stop stop-color="${sky}"/><stop offset="1" stop-color="${horizon}"/></linearGradient>
    <linearGradient id="aurora" x2="0" y2="1"><stop stop-color="#88ffbb"/><stop offset="1" stop-color="#6fdaff" stop-opacity="0"/></linearGradient></defs>
    ${rect(0,0,780,200,'url(#dusk)')}
    ${night?repeat(14,i=>star(50+i*147%720,16+i*31%88,.36+i%3*.19)):
      repeat(3,i=>group(215+i*205,46+i%2*40,.82,path('M-52 0Q-52-22-26-20Q0-63 24-20Q56-24 56 0Z','#ffffff80')))}
    ${path('M0 151 Q107 76 215 122T405 122T610 112Q709 74 780 132V200H0Z',ridge)}
    ${path(m===7?'M0 130H780V200H0Z':'M0 168Q132 137 265 161T564 150Q673 140 780 177V200H0Z',land)}
    ${motif(m)}
    ${[1,4,6,11,12].includes(m)?'<g class="drift">'+dust+'</g>':''}
    ${m===12?garland():''}
  </svg>`
}
