// K-OSTOP · Twelve cuts. All outlines live in card space, without shared DOM ids.
const ink='#172d2a', paper='#fff1d4', red='#ba412e', gold='#f0b648', green='#397464', blue='#315976';
const p=(d,f=ink)=>`<path d="${d}" fill="${f}"/>`;
const cut=(d,w=1.5,f=paper)=>`<path d="${d}" fill="none" stroke="${f}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const dot=(x,y,r,f)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${f}"/>`;
const at=(x,y,a,s,shape)=>`<g transform="translate(${x} ${y}) rotate(${a}) scale(${s})">${shape}</g>`;
const many=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
const stem=p('M5 126Q15 94 39 82L63 59 45 84 71 78 68 82 39 90Q23 99 16 126Z');
const bloom=(n,petal,c)=>many(n,i=>at(0,0,360*i/n,1,p(petal,c)))+dot(0,0,2.6,gold);
const leaf=p('M0 0Q-9 -8 -4 -23Q7 -14 0 0Z',green)+cut('M0 -3L-3 -17',1);
const fan=p('M-21 0Q-21 -8 -16 -10L-15 -7Q-12 -16 -6 -15L-5 -11Q1 -21 7 -14L7 -10Q15 -15 17 -7L15 -5Q23 -6 24 0L6 3Z',green)+cut('M-13 -6L-4 0M0 -10L2 -1M12 -6L6 0');
const names=['솔','매화','벚꽃','등나무','붓꽃','모란','싸리','억새','국화','단풍','오동','버들'];
const plants=[
 ()=>stem+at(29,91,-12,1,fan)+at(62,72,-9,.84,fan)+at(17,111,-12,.8,fan),
 ()=>stem+[[28,88,1.1],[60,66,.92],[56,82,.65],[16,102,.62]].map(([x,y,s])=>at(x,y,9,s,bloom(5,'M0 1C-12 -6 -7 -16 0 -13C7 -15 10 -6 0 1Z',red))).join(''),
 ()=>p('M0 110L39 93 52 80 49 60 55 75 74 57 61 78 86 72 85 78 54 85 45 99 0 119Z')+[[36,95,1],[60,78,.87],[72,62,.68],[52,59,.58]].map(([x,y,s])=>at(x,y,-8,s,bloom(5,'M0 1Q-8 -5 -7 -12L-2 -15 0 -11 4 -16Q11 -7 0 1Z','#d77879'))).join(''),
 ()=>p('M0 65Q36 86 84 57V63Q38 91 0 73Z',ink)+many(4,i=>at(12+i*17,72+(i%2)*3-i,3*i,.85+(i%2)*.18,many(5,j=>at((j%2)*3,j*6,0,1-j*.11,p('M0 8Q-11 3 -8 -4Q-1 -5 1 1Q4 -6 9 -5Q10 3 0 8Z','#84567f'))))),
 ()=>p('M13 124Q9 97 2 79Q21 94 25 113L35 61 31 122 54 83 37 124ZM49 124L59 87 66 68 58 108 80 85 60 124Z',green)+[at(33,65,0,1,bloom(3,'M0 2Q-12 5 -13 13Q-7 17 -2 8Q4 3 5 -5Q5 -19 0 -18Q-5 -16 0 2Z','#665491')),at(65,79,13,.75,bloom(3,'M0 1Q-13 5 -13 14Q-5 18 0 6Q9 -17 2 -18Q-4 -12 0 1Z',blue))].join(''),
 ()=>stem+at(29,99,-38,1.1,leaf)+at(45,92,60,1,leaf)+at(52,78,0,1,bloom(8,'M0 4Q-10 -4 -12 -15L-8 -19 -5 -17 -1 -22Q12 -21 8 -12L5 -3Z',red)+at(0,0,18,.62,bloom(6,'M0 1Q-15 -12 -4 -17Q9 -23 9 -9Z','#e98c74'))),
 ()=>many(4,i=>at(9+i*15,123,-23+i*13,.85+(i%2)*.22,cut('M0 0Q3 -22 0 -48',2,ink)+many(5,j=>at(1,-8-j*8,j%2?40:-47,.55,leaf))+dot(0,-46,3.1,red))),
 ()=>many(7,i=>at(12+i*9,125,-32+i*9,.82+i%3*.08,cut('M0 0Q0 -37 9 -55',2,ink)+p('M4 -38Q5 -56 21 -67L16 -57 22 -60 9 -47 16 -49Z','#ab7537')))+p('M0 125Q43 99 84 109V126Z',green),
 ()=>stem+at(26,99,-38,.9,leaf)+at(48,93,71,1.1,leaf)+[[34,85,1],[63,70,.8],[60,93,.62]].map(([x,y,s])=>at(x,y,0,s,bloom(13,'M0 1Q-5 -2 -4 -12Q-2 -20 1 -19Q5 -17 3 -9Z','#bc792e')+dot(0,0,4.5,ink))).join(''),
 ()=>stem+[[29,89,20,1],[62,70,-12,.87],[62,89,51,.6]].map(([x,y,a,s])=>at(x,y,a,s,p('M0 6L-15 9 -11 4 -22 -4 -14 -4 -18 -16 -7 -10 -8 -19 -2 -14 2 -27 6 -11 17 -17 12 -6 23 -8 15 1 19 4 3 6 1 14 -1 14Z',red)+cut('M0 5L2 -15M0 5L-11 -6M1 5L12 -3'))).join(''),
 ()=>stem+[[30,97,-44,1],[46,90,53,1.1]].map(([x,y,a,s])=>at(x,y,a,s,p('M0 0Q-21 -4 -16 -17L-20 -24 -7 -24 -3 -32 2 -28 13 -39 12 -26Q24 -14 13 -6Z',green)+cut('M0 -2L8 -27M3 -11L-9 -19M4 -14L14 -20'))).join('')+many(3,i=>at(42+9*i,78-5*i,12,1,p('M0 4L-4 -9 -1 -14 3 -9 6 -14 8 -10 5 0Z','#875877'))),
 ()=>p('M-2 118Q11 99 17 74Q25 52 81 60Q39 60 26 77Q22 104 10 126Z')+many(6,i=>at(29+9*i,64-(i%3)*2,4-i*2,1,cut(`M0 0Q-9 18 -3 ${38-i*3}`,1.6,green)+many(3,j=>at(-3,9+8*j,170-j*9,.52,leaf))))
];
const bird=p('M-23 0L-8 3Q-3 -4 2 -6Q9 -15 15 -8L23 -7 15 -4Q14 7 6 9Q-4 13 -10 8L-24 5 -16 4Z')+cut('M-8 5Q-2 6 4 0')+dot(11,-7,1,paper);
const beast=p('M-23 3L-18 -4Q-9 -13 7 -8L13 -12 14 -7 21 -3 22 2 14 4 10 13 6 13 6 6 -9 6 -13 13 -16 12 -14 3Z')+cut('M-13 -3L-6 -6M-8 -2L-2 -5');
const animals={2:bird,4:at(0,0,-20,1,bird),5:p('M-25 5Q0 -14 24 0L23 5Q0 -7 -25 11ZM-15 5H-11V14H-15ZM12 2H16V10H12Z'),6:p('M0 4Q-23 -24 -22 -4Q-20 3 -10 5Q-18 17 -9 16Q-3 14 0 6Q10 22 15 10L10 4Q21 2 22 -12Q20 -22 0 4Z',red)+cut('M-15 -6L-6 1M7 0L15 -9'),7:beast,8:at(0,0,-18,.72,bird)+at(-15,-10,-18,.46,bird),9:p('M-19 -7Q0 -11 19 -7L16 1Q11 8 3 8V11L10 13V15H-10V13L-3 11V8Q-16 6 -19 -7Z',red)+cut('M-15 -5Q0 -2 15 -5'),10:beast+cut('M12 -8L8 -16 5 -19M9 -14L12 -19M14 -9L17 -15 16 -20M17 -15L21 -17',2,ink),12:bird};
const brights={1:p('M-23 7L-9 2 -18 -12Q-2 -8 4 0Q10 -4 10 -15Q10 -20 18 -18L24 -15 16 -15Q19 4 8 9L-5 10Z')+cut('M-9 -5L0 3'),3:p('M-21 -7Q0 0 22 -9L22 8Q0 17 -21 7Z',red)+cut('M-10 -1V7M1 0V9M12 -2V7'),8:p('M-24 10Q-7 8 9 -1L22 0V14H-24Z'),11:at(0,0,-12,.86,bird)+p('M-6 7Q-10 16 -29 17Q-18 11 -17 8L-27 10 -15 3Z',red),12:p('M-23 0Q-15 -16 -1 -15L1 -19 3 -15Q16 -13 23 0L11 -2 1 1 -10 -2Z',blue)+cut('M1 0V16Q-4 20 -6 14',2.6,ink)};
const seal={광:'#923528',열:'#294e43',띠:'#3b5374',피:'#49463e',쌍피:'#633b48'};
export function art(month, kind, variant=0){
 const m=Number(month), v=Number(variant); if(!Number.isInteger(m)||m<1||m>12||!Object.hasOwn(seal,kind)||!Number.isInteger(v)||v<0||v>3)throw new RangeError('Invalid hwatu face');
 const label=`${m}월 ${names[m-1]} ${kind}`, darkRibbon=[6,9,10].includes(m), ribbon=darkRibbon?blue:red;
 const motif=kind==='광'?at(55,50,0,1,dot(0,0,21,gold)+(brights[m]||p('M0 -17L4 -4 16 0 4 4 0 17 -4 4 -16 0 -4 -4Z',red))):kind==='열'?at(54,50,0,1,animals[m]||bird):kind==='띠'?p('M16 42L66 56 63 68 55 62 52 66 13 53Z',ribbon)+cut('M20 46L55 56',1.6):'';
 const plant=plants[m-1](), field=v%2?`translate(84 ${v===3?-4:1}) scale(-1 1)`:`translate(0 ${v===2?-6:0})`;
 return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 84 126" role="img" aria-label="${label}"><title>${label}</title><rect width="84" height="126" rx="4" fill="${paper}"/><svg x="3" y="3" width="78" height="120" viewBox="3 3 78 120" overflow="hidden">${p('M0 121Q21 110 40 117T84 109V126H0Z','#cfb88a')}${many(11,i=>p(`M${4+(i*29)%70} ${36+(i*37)%78}l${4+i%7} -1 -3 1.8Z`,'#d9c5a2'))}<g transform="${field}">${plant}</g>${motif}</svg><g font-family="system-ui,sans-serif" font-weight="800"><text x="6" y="28" font-size="29" fill="${ink}">${m}</text><rect x="${kind==='쌍피'?40:53}" y="4" width="${kind==='쌍피'?40:27}" height="25" rx="3" fill="${seal[kind]}"/><text x="${kind==='쌍피'?60:66.5}" y="23.5" text-anchor="middle" font-size="${kind==='쌍피'?18:20}" fill="#fff8e9">${kind}</text></g><rect x="1" y="1" width="82" height="124" rx="3" fill="none" stroke="${ink}" stroke-width="2"/></svg>`;
}
