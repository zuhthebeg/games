// Eye centers, nose and mouth in atlas pixels, followed by relief depth and ear setback.
// Sheets 1–3 have 362px tiles; sheet 0 uses the original 724px tiles.
const sheets=[
 [
 ['cat',262,456,362,361,486,531,.19,.29],
 ['dog',244,470,262,361,446,537,.34,.42],
 ['fox',275,466,396,373,572,621,.38,.31]
 ],[
 ['rabbit',125,243,217,186,290,322,.18,.32],
 ['fennec',497,592,243,546,313,334,.32,.39],
 ['hamster',853,959,172,908,253,294,.14,.17],
 ['bear',1217,1326,175,1273,256,304,.34,.22],
 ['deer',124,245,573,186,650,678,.38,.36],
 ['wolf',491,592,546,544,654,686,.40,.32],
 ['shihtzu',846,966,520,906,548,596,.15,.33],
 ['bulldog',1194,1348,516,1272,537,590,.13,.23],
 ['pig',116,259,910,190,1003,1040,.29,.28],
 ['squirrel',467,617,901,544,989,1023,.20,.24],
 ['tiger',850,962,891,906,986,1021,.26,.21],
 ['raccoon',1220,1322,916,1274,1001,1032,.30,.25]
 ],[
 ['frog',66,300,118,183,152,222,.07,0],
 ['duck',467,620,116,544,220,305,.41,0],
 ['snake',798,1009,153,906,198,229,.26,0],
 ['blobfish',1182,1360,151,1270,211,255,.29,0],
 ['molerat',114,269,490,192,550,586,.28,.08],
 ['chick',466,627,524,549,537,579,.22,0],
 ['dino',818,992,455,909,511,597,.36,0],
 ['horse',1199,1341,511,1270,649,697,.46,.33],
 ['monkey',145,224,869,186,958,1011,.17,.10],
 ['owl',478,616,895,548,947,991,.26,.23],
 ['penguin',826,983,865,905,915,979,.36,0],
 null
 ],[
 ['koala',125,245,185,185,234,264,.23,.35],
 ['panda',497,598,181,549,260,292,.22,.23],
 ['meerkat',845,970,157,909,228,259,.25,.18],
 ['alpaca',1201,1338,179,1269,229,280,.30,.27],
 ['leopard',122,244,511,184,615,653,.26,.24],
 ['gumiho',493,595,556,545,655,679,.37,.35],
 ['baekho',855,961,510,909,606,638,.28,.23],
 ['cheongryong',1221,1316,543,1269,609,641,.38,.39],
 ['jujak',124,239,885,182,925,973,.32,.34],
 ['hyeonmu',444,644,881,544,898,969,.19,0],
 ['kirin',861,958,905,909,973,1001,.35,.35],
 ['crane',1215,1327,843,1273,927,1006,.46,0]
 ]
];
export const profiles={};
sheets.forEach((sheet,i)=>sheet.forEach((row,j)=>{
  if(!row)return;
  const [id,l,r,y,x,n,m,reach,ear]=row;
  const cols=i?4:3,rows=i?3:1,col=j%cols,line=Math.floor(j/cols);
  const u=p=>i?(p-362*col)*2:p,v=p=>i?(p-362*line)*2:p;
  profiles[id]={file:i?'faces-'+i:'fur-atlas',cols,rows,col,line,
    eyes:[u(l),u(r),v(y)],nose:[u(x),v(n)],mouth:[u(x),v(m)],reach,ear};
}));

// Individual 627px sprites. Derive both the relief and the live mask boxes
// from the same anchors, without adding duplicate votes to the 38-way ranking.
export const families={
  cat:['cat','persian','koshort'],
  dog:['dog','chihuahua','shihtzu','bulldog'],
  fox:['fox','fennec','arcticfox']
};
export const variants=[];
for(const [id,l,r,y,x,n,m,depth,ear,w,h] of [
  ['persian',238,430,297,337,322,382,.11,.17,90,74],
  ['koshort',220,416,328,320,450,503,.21,.3,94,66],
  ['chihuahua',206,443,364,328,437,510,.22,.41,96,82],
  ['arcticfox',224,414,324,319,519,557,.37,.24,74,42]
]){
  const unit=v=>v*724/627;
  profiles[id]={file:id,cols:1,rows:1,col:0,line:0,eyes:[l,r,y].map(unit),
    nose:[x,n].map(unit),mouth:[x,m].map(unit),reach:depth,ear};
  const box=(cx,cy,width,height)=>[cx-width/2,cy-height/2,width,height].map(v=>v/627);
  variants.push({id,boxes:{eyeL:box(l,y,w,h),eyeR:box(r,y,w,h),mouth:box(x,m,122,48)}});
}
export const familyOf=id=>Object.keys(families).find(k=>families[k].includes(id));
// Playful suggestions use the same 0–1 scales as the part comparison.
const traits={
  persian:{eyeSize:.8,faceLength:.21,jawSharp:.22},koshort:{eyeSlant:.68,faceLength:.6,jawSharp:.72},
  chihuahua:{eyeSize:.94,eyeGap:.72,jawSharp:.78,noseWidth:.3},
  shihtzu:{eyeSize:.73,eyeGap:.35,faceLength:.32,noseWidth:.44},
  bulldog:{noseWidth:.9,jawSharp:.15,faceLength:.23,lipThick:.8},
  fennec:{eyeSize:.76,noseWidth:.22,jawSharp:.84},arcticfox:{eyeSize:.31,eyeSlant:.68,jawSharp:.54}
};
export function breedPick(family,axes){
  const distance=id=>{
    const entries=Object.entries(traits[id]);
    return entries.reduce((s,[key,target])=>s+(axes[key]-target)**2,0)/entries.length;
  };
  return families[family].slice(1).reduce((a,b)=>distance(a)<=distance(b)?a:b);
}
