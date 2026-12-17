// Textured frontal reliefs, not full 360-degree animal meshes.
// All landmarks are local to each cell of the 2172x724 fur atlas.
import * as T from '/beasthunt/vendor/three.module.min.js';
const breeds={
  cat:{cell:0,eyes:[262,456,362],nose:[361,486],mouth:[361,531],reach:.19,ear:.29},
  dog:{cell:1,eyes:[244,470,262],nose:[361,446],mouth:[361,537],reach:.34,ear:.42},
  fox:{cell:2,eyes:[275,466,396],nose:[373,572],mouth:[374,621],reach:.38,ear:.31}
};
const smooth=T.MathUtils.smoothstep;
let renderer,atlas;
export async function stage(id,ax) {
  if(!renderer){
    renderer=new T.WebGLRenderer({alpha:true,antialias:true,preserveDrawingBuffer:true});
    renderer.setSize(600,600,false);
  }
  if(!atlas)atlas=new T.TextureLoader().loadAsync('/animalface/img/fur-atlas.webp').catch(e=>{atlas=null;throw e});
  const tex=await atlas;tex.colorSpace=T.SRGBColorSpace;
  const b=breeds[id], dog=id==='dog';
  const scene=new T.Scene(),camera=new T.OrthographicCamera(-1.23,1.23,1.23,-1.23,.1,10);
  camera.position.z=5;
  const geo=new T.PlaneGeometry(2,2,108,100), pos=geo.attributes.position,uv=geo.attributes.uv;
  const mat=new T.MeshBasicMaterial({transparent:true,map:tex,side:T.DoubleSide,alphaTest:.035});
  const mesh=new T.Mesh(geo,mat);scene.add(mesh);
  const [l,r,e]=b.eyes.map(n=>n/362-1),[nx,ny]=b.nose.map(n=>n/362-1);
  const bell=(x,y,w,h)=>Math.exp(-(x*x/(w*w)+y*y/(h*h)));
  const basis=new Float32Array(pos.count*6);
  function shape(x,y){
    const sign=x<0?-1:1,dx=x-(x<0?l:r),dy=y-e;
    const eye=bell(dx,dy,.225,.16), snout=bell(x-nx,y-ny,.285,.27);
    const jaw=smooth(y,.12,.88);
    const ear=dog?smooth(Math.abs(x),.48,.82):smooth(-y,.16,.8)*smooth(Math.abs(x),.15,.42);
    const X=x*(1-.15*jaw*(ax.jawSharp-.5))+.084*sign*(ax.eyeGap-.5)*eye+
      .27*(ax.noseWidth-.5)*(x-nx)*snout;
    const Y=y*(1+.12*(ax.faceLength-.5))+
      eye*(.52*(ax.eyeSize-.5)*dy-.40*(ax.eyeSlant-.5)*sign*dx);
    const Z=.52*Math.sqrt(Math.max(0,1-.96*x*x-.92*(y-.04)**2))+
      b.reach*snout+.095*bell(x,y-ny*.48,.195,.36)-.042*eye-b.ear*ear;
    return [X,Y,Z,ear,eye,dy];
  }
  for(let i=0;i<pos.count;i++){
    const x=pos.getX(i)*(dog?1.065:.925),y=-pos.getY(i);
    basis.set(shape(x,y),6*i);
    uv.setX(i,(b.cell+.5+x/2)/3);
  }
  const anchors=[[l,e],[r,e],b.mouth.map(n=>n/362-1),[nx,ny]].map(([x,y])=>
    shape(x,y).slice(0,2).map(n=>.5+n/2.46));
  return {anchors,draw(t,yaw=0){
    const phase=smooth(t,.69,1),tilt=Math.sin(phase*2*Math.PI);
    const fold=(1-smooth(t,.26,.67))*.24+.035*tilt;
    const blink=.77*Math.exp(-(((t-.846)/.017)**2));
    for(let i=0,k=0;i<pos.count;i++,k+=6){
      const ear=basis[k+3];
      pos.setXYZ(i,basis[k]*(1-ear*fold*.46),
        -basis[k+1]-ear*fold+basis[k+4]*basis[k+5]*blink,basis[k+2]);
    }
    pos.needsUpdate=true;
    mesh.rotation.y=T.MathUtils.clamp(yaw+.31*tilt,-.31,.31);
    mesh.rotation.z=.07*Math.sin(phase*Math.PI);
    mesh.position.x=-.33*Math.sin(mesh.rotation.y);
    renderer.render(scene,camera);
    return renderer.domElement;
  },dispose(){geo.dispose();mat.dispose()}};
}
