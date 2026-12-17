// All frame sources and exported bytes live in this tab. No network API here.
const S=600;
const ease=x=>x<0?0:x>1?1:x*x*(3-2*x);
function surface(){
  const c=document.createElement('canvas');
  c.width=c.height=S;
  return c.getContext('2d',{alpha:false});
}
function normalized(image,lm){
  const x=surface(),w=image.naturalWidth||image.width,h=image.naturalHeight||image.height;
  const point=i=>[lm[i].x*w,lm[i].y*h];
  const mid=(a,b)=>point(a).map((v,i)=>(v+point(b)[i])/2);
  const L=mid(33,133),R=mid(263,362),M=mid(13,14),N=point(1);
  const a=Math.atan2(R[1]-L[1],R[0]-L[0]);
  const span=Math.max(Math.hypot(...point(10).map((v,i)=>v-point(152)[i])),Math.hypot(...point(234).map((v,i)=>v-point(454)[i])));
  const scale=.735*S/span;
  x.fillStyle='#f9efdd';x.fillRect(0,0,S,S);
  x.translate(S/2,S*.421);x.scale(scale,scale);x.rotate(-a);x.translate(-(L[0]+R[0])/2,-(L[1]+R[1])/2);
  x.drawImage(image,0,0);
  const transform=x.getTransform();
  const points=[L,R,M,N].map(([x,y])=>{const p=transform.transformPoint({x,y});return [p.x/S,p.y/S]});
  const groups=contours.map(paths=>paths.map(ids=>ids.map(i=>{
    const [x,y]=point(i),p=transform.transformPoint({x,y});return [p.x,p.y];
  })));
  return {canvas:x.canvas,points,groups};
}
// Private playback: use the same affine transform for the photo and each contour.
const contours=[
 [[33,160,158,133,153,144,33],[362,385,387,263,373,380,362],[70,63,105,66,107],[336,296,334,293,300]],
 [[10,109,67,103,54,21,162,127,234,93,132,58,172,136,150,149,176,148,152,377,400,378,379,365,397,288,361,323,454,356,389,251,284,332,297,338,10]],
 [[168,6,197,4,1],[129,98,2,327,358],[61,40,37,0,267,270,291,321,314,17,84,91,61]]
];
const colors=['#64fff1','#ffd178','#ffaec2'];
function trace(x,groups,labels,progress){
  x.save();
  const active=Math.min(2,Math.floor(progress*3));
  x.lineJoin=x.lineCap='round';
  groups.forEach((paths,i)=>{
    const f=ease(progress*3-i);
    if(!f)return;
    x.strokeStyle=x.fillStyle=colors[i];
    x.shadowColor=colors[i];x.shadowBlur=7;
    x.lineWidth=i===active?3:2;
    for(const points of paths){
      x.beginPath();
      const limit=Math.min(points.length,1+Math.floor(f*points.length));
      for(let j=0;j<limit;j++)x.lineTo(...points[j]);
      x.stroke();
      for(let j=0;j<limit;j+=2){
        x.beginPath();x.arc(...points[j],i===active?3.7:2.5,0,Math.PI*2);x.fill();
      }
    }
  });
  x.shadowBlur=0;
  x.font='bold 23px system-ui';x.textAlign='center';
  const label=labels[active],w=Math.min(544,x.measureText(label).width+48);
  x.fillStyle='#0b1833ee';x.beginPath();x.roundRect(300-w/2,484,w,48,24);x.fill();
  x.fillStyle=colors[active];x.fillText(label,300,516,w-28);
  x.restore();
}

// Share geometry is a cartoon template, not the user's landmark mesh.
// Only coarse categories are carried into this scene. No photo texture or UVs.
export function template(axes){
  const bin=k=>Math.round(2*axes[k])-1;
  const gap=80+bin('eyeGap')*9,h=17+bin('eyeSize')*4,s=bin('eyeSlant')*7;
  const nose=31+bin('noseWidth')*6,jaw=bin('jawSharp')*.15;
  const ring=(fn,n=16)=>Array.from({length:n+1},(_,i)=>fn(2*Math.PI*i/n));
  const eyes=[-1,1].map(d=>ring(t=>[300+gap*d+42*Math.cos(t),236+h*Math.sin(t)-s*d*Math.cos(t)]));
  const oval=ring(t=>[300+161*Math.cos(t)*(1-(.14+jaw)*Math.max(0,Math.sin(t))),264+(192+bin('faceLength')*9)*Math.sin(t)],36);
  const lips=ring(t=>[300+47*Math.cos(t),365+(10+bin('lipThick')*3)*Math.sin(t)]);
  return {groups:[eyes,[oval],[[[300,250],[294,275],[288,303],[300,310],[312,303]],
    [[300-nose,300],[300-nose*.6,313],[300,319],[300+nose*.6,313],[300+nose,300]],lips]],
    points:[[300-gap,236],[300+gap,236],[300,365],[300,310]].map(p=>p.map(n=>n/S))};
}
function scan(face,labels,local){
  const x=surface();
  const glow=x.createRadialGradient(300,250,20,300,265,415);
  glow.addColorStop(0,'#233c5e');glow.addColorStop(1,'#090e23');
  return {canvas:x.canvas,points:face.points,draw(t){
    x.fillStyle=glow;x.fillRect(0,0,S,S);
    if(local){
      const z=.84+.16*ease(t/.24);
      x.drawImage(face.canvas,300*(1-z),300*(1-z),S*z,S*z);
      x.fillStyle='rgba(5,15,38,'+(.52*ease(t/.3))+')';x.fillRect(0,0,S,S);
      if(t<.24)return;
      t=(t-.24)/.76;
    }else{
      x.strokeStyle='#7cbfda88';x.lineWidth=1.8;
      for(const path of face.groups.flat()){
        x.beginPath();
        for(const pt of path)x.lineTo(...pt);
        x.stroke();
      }
      x.fillStyle='#a5deff30';
      for(let j=36;j<S;j+=24)for(let i=36;i<S;i+=24)x.fillRect(i,j,2,2);
    }
    const p=Math.min(1,.12+t*1.07);
    trace(x,face.groups,labels,p);
    const y=65+t*385;
    x.fillStyle='#75ffed77';x.fillRect(88,y,424,2);
  }};
}

// Centers measured on the 112px illustration contact sheet. For profile
// artwork use one visible eye and do not drag the other eye across the face.
const anchors={
 rabbit:[44,70,60,57,76],fennec:[49,63,51,56,58],fox:[45,67,60,56,77],
 shihtzu:[44,68,42,56,56],bulldog:[41,70,44,55,67],pig:[41,72,44,56,65],
 gumiho:[44,67,46,56,56],frog:[38,75,26,56,52],duck:[42,68,43,56,53],
 snake:[44,70,25,56,40],blobfish:[45,68,38,56,54],molerat:[33,54,37,47,55],
 chick:[39,73,65,56,77],dino:[59,71,31,55,58],monkey:[46,66,50,56,64],
 owl:[43,70,45,56,56],penguin:[40,72,48,56,55],koala:[42,69,50,56,67],
 jujak:[36,49,44,31,54],crane:[54,67,36,69,54]
};
export function anchorBoxes({eyeL,eyeR,mouth},id){
  if(anchors[id]){
    const [l,r,y,x,m]=anchors[id].map(n=>n/112);
    return [[l,y],[r,y],[x,m],[x,y+(m-y)*.56]];
  }
  const [l,r,m]=[eyeL,eyeR,mouth].map(([x,y,w,h])=>[x+w/2,y+h/2]);
  return [l,r,m,[(l[0]+r[0])/2,(l[1]+r[1])*.235+m[1]*.53]];
}

// Inverse warp: both textures sample the same moving landmark frame.
// The contour closes last, so the eyes lead the change rather than ghosting.
let kernel;
function shader(){
  const c=document.createElement('canvas');c.width=c.height=S;
  const gl=c.getContext('webgl',{alpha:false,antialias:false,preserveDrawingBuffer:true});
  if(!gl)return null;
  const prog=gl.createProgram();
  function attach(kind,src){
    const sh=gl.createShader(kind);gl.shaderSource(sh,src);gl.compileShader(sh);
    if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(sh));
    gl.attachShader(prog,sh);gl.deleteShader(sh);
  }
  attach(gl.VERTEX_SHADER,'attribute vec2 p;varying vec2 uv;void main(){gl_Position=vec4(p,0.,1.);uv=vec2(.5+.5*p.x,.5-.5*p.y);}');
  attach(gl.FRAGMENT_SHADER,`
    precision highp float;
    varying vec2 uv;
    uniform sampler2D face,animal;
    uniform vec2 src[4],dst[4];
    uniform float t;
    void main(){
      float f=smoothstep(.09,.68,t);
      vec2 d=vec2(0.);float sum=0.;float dist=2.;
      for(int i=0;i<4;i++){
        vec2 q=uv-mix(src[i],dst[i],f);
        float r=dot(q,q);
        float w=1./((.002+r)*(.002+r));
        d+=w*(dst[i]-src[i]);sum+=w;
        dist=min(dist,sqrt(r)+(i<2?0.:.068));
      }
      d/=sum+8.;
      d*=smoothstep(.10,.22,dst[1].x-dst[0].x);
      vec2 border=min(uv,1.-uv);
      d*=smoothstep(vec2(0.),vec2(.21),border);
      float edge=t-.26-min(.27,.73*dist);
      float alpha=smoothstep(-.095,.19,edge);
      vec3 x=texture2D(face,uv-d*f).rgb;
      vec3 y=texture2D(animal,uv+d*(1.-f)).rgb;
      gl_FragColor=vec4(mix(x,y,alpha)+vec3(.20,.135,.045)*exp(-620.*edge*edge),1.);
    }`);
  gl.linkProgram(prog);if(!gl.getProgramParameter(prog,gl.LINK_STATUS))return null;
  gl.useProgram(prog);
  const u=n=>gl.getUniformLocation(prog,n);
  const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);
  gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);
  const pos=gl.getAttribLocation(prog,'p');gl.enableVertexAttribArray(pos);gl.vertexAttribPointer(pos,2,gl.FLOAT,false,0,0);
  for(let i=0;i<2;i++){
    gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());
    gl.uniform1i(u(i?'animal':'face'),i);
    for(const v of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,v,gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
  }
  function upload(i,img){
    gl.activeTexture(gl.TEXTURE0+i);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,img);
  }
  return {start(face,anchors){
    upload(0,face.canvas);
    gl.uniform2fv(u('src[0]'),face.points.flat());
    gl.uniform2fv(u('dst[0]'),anchors.flat());
  },draw(t,img){
    if(gl.isContextLost())throw Error('WebGL');
    upload(1,img);gl.uniform1f(u('t'),t);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);
    return c;
  },clear(){gl.activeTexture(gl.TEXTURE0);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,null)}};
}
const shareable=new WeakSet();
export function movie(image,lm,art,animal,model,labels){
  return sequence(scan(normalized(image,lm),labels,true),art,animal,model);
}
// Private playback remains non-recordable. Only explicitly confirmed
// previews can create a separate recordable scene with the source photo.
export function faceClip(confirmed,...args){
  if(confirmed!==true)throw Error('Face consent required');
  const film=movie(...args);
  shareable.add(film);
  return film;
}
export function shareMovie(axes,art,animal,model,labels){
  const film=sequence(scan(template(axes),labels,false),art,animal,model);
  shareable.add(film);
  return film;
}
function sequence(face,art,animal,model){
  const layer=surface();
  face.draw(1);
  const bg=layer.createRadialGradient(300,220,40,300,290,450);
  bg.addColorStop(0,'#fff9e8');bg.addColorStop(1,'#f4cda9');
  let fx;
  try{
    if(kernel===undefined)kernel=shader();
    fx=kernel;
  }catch{fx=null}
  let ready=false;
  return {draw(x,t,yaw=0){
    const W=x.canvas.width,H=x.canvas.height;
    if(t<.42){
      face.draw(t/.42);x.drawImage(face.canvas,0,0,W,H);ready=false;return;
    }
    if(!ready){
      face.draw(1);
      try{fx?.start(face,model?.anchors||anchorBoxes(animal.boxes,animal.id))}catch{fx=null}
      ready=true;
    }
    t=(t-.42)/.58;
    layer.fillStyle=bg;layer.fillRect(0,0,S,S);
    const src=model?model.draw(t,yaw):art;
    const zoom=model?1:1+.045*Math.sin(ease((t-.7)/.3)*Math.PI);
    layer.drawImage(src,(1-zoom)*S/2,(1-zoom)*S/2,S*zoom,S*zoom);
    if(t>=.72)x.drawImage(layer.canvas,0,0,W,H);
    else if(t<=.09)x.drawImage(face.canvas,0,0,W,H);
    else{
      if(fx)try{x.drawImage(fx.draw(t,layer.canvas),0,0,W,H);return}catch{fx=null}
      x.drawImage(face.canvas,0,0,W,H);
      x.globalAlpha=ease((t-.18)/.5);x.drawImage(layer.canvas,0,0,W,H);x.globalAlpha=1;
    }
  },dispose(){fx?.clear();model?.dispose()}};
}

// Recording is separate from the display canvas: no other photo can enter
// the export if the user changes input while the encoder is flushing.
export function format(){
  return typeof MediaRecorder!=='undefined' && HTMLCanvasElement.prototype.captureStream &&
   ['video/mp4;codecs=avc1.42E01E','video/webm;codecs=vp9','video/webm;codecs=vp8','video/mp4','video/webm'].find(s=>MediaRecorder.isTypeSupported(s));
}
export async function record(film,active,label,onFrame){
  if(!shareable.has(film))throw Error('Private playback cannot be exported');
  const x=surface(),mimeType=format(),pieces=[];
  const stream=x.canvas.captureStream(24);
  let rec;
  try{
    rec=new MediaRecorder(stream,{mimeType,videoBitsPerSecond:3100000});
    const done=new Promise((resolve,reject)=>{
      rec.ondataavailable=e=>{if(e.data.size)pieces.push(e.data)};
      rec.onstop=resolve;rec.onerror=reject;
    });
    film.draw(x,0);rec.start();const start=performance.now();
    while(active()){
      const t=Math.min(1,(performance.now()-start)/6000);
      film.draw(x,t);
      x.save();x.textAlign='center';x.fillStyle='#fffdf4';x.shadowColor='#24180b';x.shadowBlur=7;
      x.font='900 33px system-ui';
      if(t>.84)x.fillText(label,S/2,533,550);
      x.font='700 17px system-ui';x.fillText('game.cocy.io/animalface',S/2,571);
      x.restore();
      onFrame(x.canvas);
      if(t===1)break;
      await new Promise(r=>setTimeout(r,37));
    }
    if(rec.state!=='inactive')rec.stop();
    await done;
    if(!active())return null;
    if(!pieces.length)throw Error('No frames');
    return new Blob(pieces,{type:mimeType.split(';')[0]});
  }finally{
    if(rec?.state==='recording')rec.stop();
    stream.getTracks().forEach(t=>t.stop());
  }
}
