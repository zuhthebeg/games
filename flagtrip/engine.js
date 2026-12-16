// The order is also the row-major sprite index. Keep v1 stable for shared games.
export const codes = `kr jp cn mn in th vn ph my sg
id kz pk bd np lk bt kh la bn
fr it de es gb pt se no fi dk
is ie gr be ch at nl cz pl hu
ua hr si sk ro bg rs al ee lv
lt ba mk me cy mt md by am ge
tr az il lb jo sa ae kw qa bh
om ir iq ye kg uz tj tm mv tl
us ca mx br ar cl co pe uy py
bo ec ve cr pa cu jm do tt bs
bb dm gd ht bz hn ni sv gt gy
au nz fj pg sb ws to vu ki tv
za eg ma dz tn ke ng gh et cm
ug mg sn ml tz bw zm zw ao cd
rw so sd ly lr bj tg ga na sc`.split(/\s+/);
export const modes = {
  trip:{name:'세계 일주',rounds:3,laps:3,seconds:60},
  dash:{name:'한 정거장',rounds:1,laps:1,seconds:30}
};
export function ticket(seed,mode){
  if(!Number.isInteger(seed)||seed<0||seed>0xffffffff||!Object.hasOwn(modes,mode))throw Error('Invalid ticket');
  return 'v1-'+mode+'-'+seed.toString(36);
}
export function parseTicket(code){
  const match=/^v1-(trip|dash)-([0-9a-z]{1,7})$/.exec(code||'');
  if(!match)return null;
  const seed=parseInt(match[2],36);
  return seed<=0xffffffff?{seed,mode:match[1]}:null;
}
export function deal(seed,mode){
  ticket(seed,mode);
  function rand(){
    seed=(seed+0x6d2b79f5)>>>0;
    let x=Math.imul(seed^(seed>>>15),1|seed);
    x^=x+Math.imul(x^(x>>>7),61|x);
    return ((x^(x>>>14))>>>0)/4294967296;
  }
  function shuffle(a){
    for(let i=a.length-1;i>0;i--){
      const j=Math.floor(rand()*(i+1));[a[i],a[j]]=[a[j],a[i]];
    }
    return a;
  }
  const deck=shuffle([...codes]);
  return Array.from({length:modes[mode].rounds},()=>{
    const seen=deck.splice(0,10);
    const board=shuffle([...shuffle([...seen]).slice(0,5),...deck.splice(0,20)]);
    return {seen,board};
  });
}
export function grade({seen,board},chosen){
  const correct=board.filter(code=>seen.includes(code));
  const picks=[...new Set(chosen)].filter(code=>board.includes(code)).slice(0,5);
  return {correct,picks,score:picks.filter(code=>correct.includes(code)).length};
}
