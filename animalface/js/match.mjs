// Rounded central ranges from the original calibration and a multi-view
// portrait sample. These are gameplay scales, not population statistics.
const scale = {
  eyeSize: [.069,.017], eyeSlant: [.018,.012], eyeGap: [.249,.016],
  faceLength: [1.20,.095], jawSharp: [.209,.028],
  noseWidth: [.294,.024], lipThick: [.116,.023]
};
export const parts = {
  eyes: ['eyeSize','eyeSlant','eyeGap'],
  outline: ['faceLength','jawSharp'],
  muzzle: ['noseWidth','lipThick']
};
const keys = Object.values(parts).flat();
const clamp = x => Math.min(1,Math.max(0,x));
const project = (x,[mean,sigma]) => .5+.5*Math.tanh((x-mean)/(2*sigma));
const mean = vs => vs.reduce((a,b)=>a+b,0)/vs.length;
const distance = (a,b) => Math.hypot(a.x-b.x,a.y-b.y);

export function measure(lm,expressions=[]) {
  const d = (a,b) => distance(lm[a],lm[b]);
  const w = d(234,454);
  if (!(w>0)) throw Error('Invalid landmarks');
  const dy = (a,b) => ((lm[a].y-lm[b].y)*(lm[263].x-lm[33].x) -
      (lm[a].x-lm[b].x)*(lm[263].y-lm[33].y)) / d(33,263);
  const raw = {
    eyeSize: (d(159,145)+d(386,374))/(2*w),
    eyeSlant: (dy(133,33)+dy(362,263))/(2*w), eyeGap: d(133,362)/w,
    faceLength: d(10,152)/w, jawSharp: 1-d(172,397)/w, noseWidth: d(129,358)/w,
    lipThick: (d(0,13)+d(14,17))/w
  };
  const scores = Object.fromEntries(expressions.map(c=>[c.categoryName,c.score]));
  const strength = (...names) => clamp(Math.max(...names.map(n=>scores[n]||0)));
  const smile = strength('mouthSmileLeft','mouthSmileRight');
  const blink = strength('eyeBlinkLeft','eyeBlinkRight','eyeSquintLeft','eyeSquintRight');
  const open = strength('jawOpen','mouthPucker','mouthFunnel');
  return {raw, trust:{
    eyeSize:1-.88*blink,eyeSlant:1-.4*blink,noseWidth:1-.48*smile,
    lipThick:1-.85*Math.max(smile,open),faceLength:1-.6*open,jawSharp:1-.4*open
  }};
}

// Combine the first pass and aligned pair. The symmetric pair reduces a
// preference for one side of the face, and excludes the background.
export function views(image, lm, original, detect) {
  const c = document.createElement('canvas');
  c.width=c.height=448;
  const x=c.getContext('2d');
  const w=image.naturalWidth||image.width;
  const angle=Math.atan2(lm[263].y-lm[33].y,lm[263].x-lm[33].x);
  const span=Math.max(distance(lm[10],lm[152]),distance(lm[234],lm[454]))*w;
  const pair=[];
  for (const sign of [1,-1]) {
    x.setTransform(1,0,0,1,0,0);
    x.fillStyle='#888'; x.fillRect(0,0,448,448);
    x.translate(224,224); x.scale(sign*298/span,298/span); x.rotate(-angle);
    x.drawImage(image,-(lm[234].x+lm[454].x)*w/2,-(lm[234].y+lm[454].y)*w/2);
    const r=detect(c), face=r.faceLandmarks?.[0];
    if (!face || distance(face[234],face[454])<.32 ||
        Math.abs(face[1].x-.5)>.2 || Math.abs(face[1].y-.5)>.25) continue;
    pair.push(measure(face,r.faceBlendshapes?.[0]?.categories));
  }
  return [...pair,measure(lm,original.faceBlendshapes?.[0]?.categories)];
}

export function compare(samples, animals, weights, includeQuirky=false, includeMyth=false) {
  const axes={}, importance={}, distribution={};
  for(const k of keys){
    const values=samples.map(s=>project(s.raw[k],scale[k]));
    axes[k]=mean(values);
    if (!Number.isFinite(axes[k])) throw Error('Invalid feature');
    const disagreement=Math.max(...values)-Math.min(...values);
    importance[k]=weights[k]*mean(samples.map(s=>s.trust[k]??1))*(1-.8*disagreement);
    const v=animals.map(a=>a.axes[k]), m=mean(v);
    distribution[k]=[m,Math.sqrt(mean(v.map(x=>(x-m)**2)))||1];
  }
  const ranked=animals.filter(a=>
    (includeQuirky || a.tier!=='funny') && (includeMyth || a.tier!=='myth')
  ).map(a=>{
    const target={};
    for(const k of keys) {
      target[k]=project(a.axes[k],distribution[k]);
    }
    // Combine magnitude and direction of the relative trait pattern.
    // A small regularizer keeps a near-average face from flipping on noise.
    const fit=ks=>{
      const sum=f=>ks.reduce((s,k)=>s+importance[k]*f(axes[k]-.5,target[k]-.5),0);
      const count=sum(()=>1), reg=.012*count;
      const cosine=(sum((x,y)=>x*y)+reg)/
        Math.sqrt((sum(x=>x*x)+reg)*(sum((_,y)=>y*y)+reg));
      const rms=Math.sqrt(sum((x,y)=>(x-y)**2)/count);
      return clamp(.65*(1-rms)+.35*(1+cosine)/2);
    };
    // Use local scores only for the feature cards. Counting them again in
    // the global score magnifies small changes in a single pair of features.
    const fits=Object.fromEntries(Object.entries(parts).map(([id,ks])=>[id,fit(ks)]));
    const score=fit(keys);
    return {a,target,score,pct:Math.round(100*score),fits};
  }).sort((a,b)=>b.score-a.score);
  const mix=Object.keys(parts).map(id=>({id,best:ranked.reduce((a,b)=>b.fits[id]>a.fits[id]?b:a)}));
  return {axes,ranked,mix};
}

// Side activity only. Keep at least 70% of the global score and average
// more than one trait per species. No change to the submitted winner.
export const signatures={
  cat:['eyeSlant','eyeSize','faceLength'],
  dog:['eyeSize','jawSharp','noseWidth'],
  owl:['eyeSize', 'eyeSlant', 'eyeGap'],
  frog:['eyeSize', 'eyeSlant', 'eyeGap'],
  meerkat:['eyeSize', 'eyeSlant', 'eyeGap'],
  chick:['eyeSize', 'eyeSlant', 'eyeGap'],
  rabbit:['eyeSize', 'faceLength', 'jawSharp'],
  alpaca:['eyeSize', 'faceLength', 'jawSharp'],
  deer:['eyeSize', 'faceLength', 'jawSharp'],
  kirin:['eyeSize', 'faceLength', 'jawSharp'],
  hamster:['eyeSize', 'eyeGap', 'faceLength'],
  squirrel:['eyeSize', 'eyeGap', 'faceLength'],
  penguin:['eyeSize', 'eyeGap', 'faceLength'],
  bear:['noseWidth', 'jawSharp', 'faceLength'],
  pig:['noseWidth', 'jawSharp', 'faceLength'],
  horse:['noseWidth', 'jawSharp', 'faceLength'],
  hyeonmu:['noseWidth', 'jawSharp', 'faceLength'],
  dino:['noseWidth', 'jawSharp', 'faceLength'],
  bulldog:['noseWidth', 'lipThick', 'jawSharp'],
  molerat:['noseWidth', 'lipThick', 'jawSharp'],
  blobfish:['noseWidth', 'lipThick', 'jawSharp'],
  monkey:['noseWidth', 'lipThick', 'jawSharp'],
  snake:['eyeSlant', 'jawSharp', 'eyeGap'],
  cheongryong:['eyeSlant', 'jawSharp', 'eyeGap'],
  gumiho:['eyeSlant', 'jawSharp', 'eyeGap'],
  wolf:['eyeSlant', 'jawSharp', 'eyeGap'],
  tiger:['eyeSlant', 'noseWidth', 'faceLength'],
  leopard:['eyeSlant', 'noseWidth', 'faceLength'],
  baekho:['eyeSlant', 'noseWidth', 'faceLength'],
  crane:['eyeGap', 'noseWidth', 'faceLength'],
  duck:['eyeGap', 'noseWidth', 'faceLength'],
  jujak:['eyeGap', 'noseWidth', 'faceLength'],
  shihtzu:['eyeSize', 'noseWidth', 'eyeGap'],
  koala:['eyeSize', 'noseWidth', 'eyeGap'],
  panda:['eyeSize', 'noseWidth', 'eyeGap'],
  raccoon:['eyeSize', 'noseWidth', 'eyeGap'],
  fennec:['eyeSize', 'eyeSlant', 'jawSharp'],
  fox:['eyeSlant','faceLength','jawSharp']
};
export function recommendation(axes,ranked) {
  const candidates=ranked.filter(r=>Object.hasOwn(signatures,r.a.id));
  const fit=r=>{
    const keys=signatures[r.a.id];
    return .7*r.score+.3*mean(keys.map(k=>1-Math.abs(axes[k]-r.target[k])));
  };
  return candidates.reduce((a,b)=>fit(b)>fit(a)?b:a).a.id;
}
