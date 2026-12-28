// One reusable overlay for speed lines, spark flecks and the coast-to-jet transition.
export function rush(canvas){
 const c=canvas.getContext('2d');
 const seeds=Array.from({length:70},(_,i)=>[i*2.4,((i*31)%70)/70,(i*17%23)/23]);
 let lit=false;
 return (clock,boost,hit,lean)=>{
  if(!lit&&boost<.05&&hit<.52)return;
  const w=innerWidth,h=innerHeight;
  if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
  c.clearRect(0,0,w,h);lit=false;
  const impact=Math.max(0,(hit-.56)*2);
  if(boost<.05&&!impact)return;
  lit=true;
  const x=w*(.5+.08*lean),y=h*.455;
  c.save();c.translate(x,y);c.scale(w/2,h/2);
  const g=c.createRadialGradient(0,0,.57,0,0,1.42);
  g.addColorStop(0,'rgba(90,245,255,0)');g.addColorStop(1,impact?'rgba(255,82,35,.72)':'rgba(62,219,255,.45)');
  c.globalAlpha=impact||boost;c.fillStyle=g;c.fillRect(-2,-2,4,4);c.restore();
  for(const [a,p,v] of seeds){
   const t=(p+clock*(1.54+v))%1,f=.59+.89*t;
   const dx=Math.cos(a)*w*.53,dy=Math.sin(a)*h*.52;
   c.globalAlpha=(impact||boost)*Math.sin(t*Math.PI)*(.14+v*.46);
   c.beginPath();c.moveTo(x+dx*f,y+dy*f);c.lineTo(x+dx*(f+t*.42),y+dy*(f+t*.42));
   c.lineWidth=.56+v*1.53;c.strokeStyle=impact?'#ffb749':v>.4?'#ddfeff':'#66fbff';c.stroke()
  }
  c.globalAlpha=1
 }
}
