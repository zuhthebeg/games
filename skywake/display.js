'use strict';
function project(v){let p=v.clone().project(cam);return {x:(p.x+1)*.5*W,y:(1-p.y)*.5*H,z:p.z}}
function line(a,b,col,w){
 pen.strokeStyle=col;pen.lineWidth=w;pen.beginPath();pen.moveTo(a.x,a.y);pen.lineTo(b.x,b.y);pen.stroke()
}
function disc(p,r,col,w=0,part=1){
 pen.beginPath();pen.arc(p.x,p.y,max(.15,r),-PI*.5,(part*2-.5)*PI);
 if(w){pen.lineWidth=w;pen.strokeStyle=col;pen.stroke()}else{pen.fillStyle=col;pen.fill()}
}
function beam(a,b,col,size){
 line(a,b,col+'44',size*5);line(a,b,col,size*2.1);line(a,b,'#fffbe9',size*.76)
}
function surface(){
 let p=project(hero.position),unit=H*.5/(14*Math.tan(cam.fov*PI/360)),t=clock;
 pen.lineCap='round';wind();foam();pathHUD();
 if(state!=='home'&&state!=='help'&&state!=='end'){
 for(let a of warnings){
  let r=a.r,k=clamp(a.t/a.life),v=a.p,o=project(v),st=a.fired?'#fff1a8':'#ff3750';
  let fill=a.fired?'#fff5a0ac':'rgba(255,12,45,'+(.18+.15*k+.06*sin(t*29))+')';
  if(a.type==='blast'){
   disc(o,r*unit,fill);disc(o,r*unit,st,3);disc(o,(2-k)*r*unit,'#ffe1a3',2)
  }else{
   let x=a.type==='wall'?r:halfX+3,y=a.type==='line'?r:4.15;
   let A=project(V(v.x-x,v.y+y)),B=project(V(v.x+x,v.y-y)),w=B.x-A.x,h=B.y-A.y;
   pen.fillStyle=fill;pen.strokeStyle=st;pen.lineWidth=2;pen.fillRect(A.x,A.y,w,h);pen.strokeRect(A.x,A.y,w,h);
   pen.save();pen.beginPath();pen.rect(A.x,A.y,w,h);pen.clip();
   for(let u=-h;u<w;u+=25)line({x:A.x+u,y:B.y},{x:A.x+u+h,y:A.y},'#ff808333',6);
   pen.restore();disc(o,19,'#38101caa');disc(o,19,'#fff2ab',3,1-k);
   pen.font='bold 20px sans-serif';pen.fillStyle='#fff';pen.textAlign='center';pen.fillText('!',o.x,o.y+7)
  }
 }
 for(let q of shells){
  let o=project(q.b),k=q.t/q.life,h=q.b.distanceTo(hero.position)<q.r+.16,r=unit*q.r;
  disc(o,r,h?'#ff003a80':'#9503374d');disc(o,r,h?'#ff3253':'#ff8381',h?2.8:1.4);
  disc(o,r*(1+1.4*(1-k)),h?'#fff986':'#ffcfad',h?3:1.6)
 }
 if(G.target?.active&&state==='fight'){
  let o=project(G.target.pos),r=G.boss?min(W,H)*.048:17;
  pen.save();pen.translate(o.x,o.y);pen.rotate(clock*.63);
  pen.strokeStyle=G.lock?'#aaffff':'#fff4bc';pen.lineWidth=2;
  for(let i=0;i<4;i++){
   pen.rotate(PI/2);pen.beginPath();pen.arc(0,0,r,0,.78);pen.stroke();
   if(G.lock)line({x:r-3,y:0},{x:r+6,y:0},'#adffff',2)
  }
  pen.restore()
 }
 }
 if(hero.visible){
  for(let s of [-1,1]){
   let j=skiff.jets[(s+1)/2],a=project(j.getWorldPosition(V()));
   let z=portrait?27:45;
   let b={x:a.x+(hero.position.x-cam.position.x)*2+hero.rotation.z*2,y:a.y+z*(G.roll>0?2:1)};
   let grad=pen.createLinearGradient(a.x,a.y,b.x,b.y);grad.addColorStop(0,'#a0ffffe6');grad.addColorStop(1,'#16c5fb00');line(a,b,grad,4)
   let points=wake[(s+1)/2],tip=hero.localToWorld(V(s*3.84,.45,2.07));
   if(!points.length||clock>points[0].at+.009)points.unshift({v:tip,at:clock});
   while(points.length&&clock-points[points.length-1].at>.34)points.pop();
   let last=project(tip);
   for(let a of points){
    let age=clock-a.at;
    let q=project(a.v.clone().add(V(0,0,age*26)));
    pen.globalAlpha=clamp(1-age*3)*(G.roll>0?.85:.45);
    line(last,q,'#b9fdff',G.roll>0?4:1.6);last=q
   }
   pen.globalAlpha=1
  }
 }
 for(let a of beams){
  pen.globalAlpha=clamp(a.t/a.life);beam(project(a.a),project(a.b),a.color,a.size)
 }
 pen.globalAlpha=1;
 if(G.burst>0&&G.target?.active){
  let a=project(G.target.pos);
  beam(p,a,'#ffb21c',10+sin(clock*26)*3);
  disc(p,35+sin(clock*52)*6,'#ffecaa',2);
  for(let i=0;i<9;i++){let b=clock*9+i*TAU/9;line({x:p.x+cos(b)*38,y:p.y+sin(b)*38},a,'#fff5b998',1.3)}
 }
 for(let q of particles){
  let a=project(q.p);if(a.z>1||a.z<0)continue;
  let b=project(q.p.clone().addScaledVector(q.d,-.038));
  pen.globalAlpha=clamp(q.t/q.life*1.6);line(a,b,q.col,q.r)
 }
 pen.globalAlpha=1;
 for(let q of shells){
  let o=project(q.pos),k=q.t/q.life,r=4+k*5;
  let b=project(q.pos.clone().lerp(q.a,.066));
  beam(b,o,'#ff1a48',2.75);disc(o,r*1.55,'#ff003654');disc(o,r,'#aa0024');disc(o,r*.75,'#ff492a');disc(o,r*.47,'#fffaab')
 }
 if(state==='fight'){
  if(G.iframe>0){
   disc(p,unit*1.31,'#74ecff38');disc(p,unit*1.31,'#9cffffb0',2)
  }
  disc(p,6,'#002737');disc(p,4,G.iframe?'#ffe891':'#4bfff2');disc(p,2,'white');
  if(G.roll>0&&!reduced){
   for(let i=0;i<30;i++){
    let a=i*2.4,r=(.45+.1*sin(i*4+clock*23))*max(W,H);
    line({x:p.x+cos(a)*r,y:p.y+sin(a)*r},{x:p.x+cos(a)*r*.6,y:p.y+sin(a)*r*.6},'#daf9ff52',1.55)
   }
  }
 }
 pen.font='bold 16px sans-serif';pen.textAlign='center';pen.shadowColor='#05131a';pen.shadowBlur=6;
 for(let m of messages){
  let o=project(m.p);pen.fillStyle=m.col;pen.globalAlpha=clamp(m.t*3);pen.fillText(m.text,clamp(o.x,67,W-67),o.y-42-40*(1-m.t))
 }
 pen.shadowBlur=0;pen.globalAlpha=1;
 if(flash>0){pen.globalAlpha=min(reduced?.16:.65,flash);pen.fillStyle='#fff5d4';pen.fillRect(0,0,W,H);pen.globalAlpha=1}
 if(redHit>0||G.hp<=30&&state==='fight'){
  let g=pen.createRadialGradient(W/2,H/2,0,W/2,H/2,Math.hypot(W,H)/2);
  g.addColorStop(.45,'#ff002000');g.addColorStop(1,'#ff0014');
  pen.globalAlpha=max(redHit,.25+.1*sin(clock*4));pen.fillStyle=g;pen.fillRect(0,0,W,H);pen.globalAlpha=1
 }
}
function cameraRig(){
 let t=clock,b=bosses[2],home=state==='home'||(state==='help');
 if(home){
  b.g.visible=true;b.g.scale.setScalar(portrait?.79:1.06);
  b.g.position.set(portrait?1.3*sin(t*.52):min(12.5,cam.aspect*6.1)+1.7*sin(t*.45),portrait?8.8+.67*cos(t):11+1.2*cos(t*.73),-19+2*sin(t*.58));
  b.g.rotation.set(.02,-.51,.14*sin(t*.75));pose(2,t,.21+.18*sin(t*2));
  hero.position.set(portrait?-.78:1.29+sin(t*.33)*.68,portrait?(H<700?5.65:4.68)+sin(t*.8)*.34:4.12+sin(t*.8)*.54,1.1);
  hero.rotation.set(.02,-.29,-.22+.14*cos(t));hero.scale.setScalar(portrait?(H<700?.49:.57):.92)
 }else{
  let spin=(G.spin||0)*TAU*smooth(clamp(G.roll/.55));
  hero.rotation.set((G.ty-G.py)*.095,G.bank*.26,G.bank+spin);
  hero.scale.setScalar(shipScale)
 }
 crowWings.forEach((w,i)=>w.rotation.z=(2*i-1)*(.13*sin(t*2.8)+.29*(G.roll||0)));
 skiff.jets.forEach((j,i)=>{j.scale.z=(1+.23*sin(t*31+i))*(G.roll>0?2.6:1);skiff.wings[i].rotation.z=(i*2-1)*(.06*sin(t*3.4)+.23*(G.roll||0))})
 let zoom=G.stage==='fall'?sin(clamp(G.tm/4.5)*PI):0,camShake=reduced?0:shake*.29;
 cam.position.set((home?0:G.px*.078)+rand(-camShake,camShake),9+rand(-camShake,camShake)+zoom*2,14+(G.roll>0?sin(G.roll/.55*PI)*.84:0)-zoom*2.2);
 cam.rotation.set(home?(portrait?-.019:-.058):-(portrait?(H<650?.13:.093):H<510?.177:.14)+.065*zoom,0,home?.032*sin(t*.45):G.bank*.039);
 cam.updateMatrixWorld(true)
}
function indicators(){
 if($('hud').hidden)return;
 $('points').textContent=String(G.score).padStart(6,'0');
 $('life').style.transform='scaleX('+G.hp/G.hpMax+')';$('life').style.background=G.hp<=30?'#ff6f50':'';
 $('streak').textContent=G.streak?'회피 연속  × '+G.streak:'';
 $('pulse').style.opacity=G.stage==='special'?.32:1;
 $('energy').textContent=G.energy>=100?'발사':Math.floor(G.energy)+'%';
 $('pulse').classList.toggle('ready',G.energy>=100);
 $('pulse').style.setProperty('--charge',G.energy+'%');
 $('dodge').style.setProperty('--charge',100*(1-G.cool/(perk('time')?1.12:1.75))+'%');
 $('cool').textContent=G.cool?G.cool.toFixed(1):'';
 if(G.boss){let f=G.foes[0];$('armor').style.transform='scaleX('+clamp(f.hp/f.cap)+')'}
 if(hum)hum.frequency.value=G.roll>0?1080:310+abs(G.bank)*400;
}
function draw(){
 cameraRig();renderer.render(scene,cam);pen.clearRect(0,0,W,H);surface();indicators()
}
let last=0,samples=0,avg=0;
function frame(now){
 requestAnimationFrame(frame);
 const raw=(now-last)*.001;last=now;
 if(document.hidden||['help','pause','lost','pick','end'].includes(state))return;
 if(raw>0&&raw<1){
  samples++;avg+=raw;
  if(samples>=32){
   let fps=samples/avg;avg=samples=0;
   let q=clamp(quality+(fps<36?-.16:fps>56?.04:0),.52,1);
   if(abs(quality-q)>.01){quality=q;resolution()}
  }
 }
 let dt=clamp(raw,0,.075);if(stopTime>0){stopTime-=dt;dt*=.06}
 if(G.slow>0)dt*=.46;
 while(dt>0){let s=min(dt,1/60);tick(s);dt-=s}
 draw()
}
title();draw();$('loading').hidden=true;requestAnimationFrame(frame)
