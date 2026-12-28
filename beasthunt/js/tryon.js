// A temporary, non-persistent hunter on the same WebGL canvas as the hub.
import * as T from 'three';
import {buildHunter,syncHunterGS,syncHunterHammer,syncHunterLance,syncHunterDb,syncHunterBow} from 'bh/models';
import {dressTrophy,TROPHIES} from './trophy.js?v=20261229bh382';
import {t} from 'bh/i18n';

export function fittingRoom({renderer,weapon,look,armor,dye,id,owns,worn,onWear,onClose}) {
  const dialog=document.createElement('dialog');
  dialog.id='tryOn';
  dialog.setAttribute('aria-labelledby','tryName');
  dialog.innerHTML=`
    <header><span>${t('try_on')} · ${t('w_'+weapon)}</span><button id="tryClose" aria-label="${t('try_close')}" autofocus>✕</button></header>
    <div id="tryView"><span role="status">${t('model_loading')}</span></div>
    <footer>
      <div class="tryNav"><button id="tryPrev" aria-label="${t('try_prev')}">‹</button>
        <div aria-live="polite"><strong id="tryName"></strong><small></small></div>
        <button id="tryNext" aria-label="${t('try_next')}">›</button></div>
      <div class="tryTools"><button id="tryTurn">↻ ${t('try_turn')}</button><button id="tryZoom"></button><button id="tryWear"></button></div>
    </footer>`;
  const el=key=>dialog.querySelector(key),view=el('#tryView'),msg=el('[role=status]');
  const scene=new T.Scene(),cam=new T.OrthographicCamera(-1,1,1,-1,.01,12);
  scene.background=new T.Color(0x1c202b);
  scene.add(new T.HemisphereLight(0xfff6e6,0x9085a4,1.55));
  const key=new T.DirectionalLight(0xffead1,2.05),rim=new T.DirectionalLight(0x9cdcff,2.8);
  scene.add(key,rim);
  const H=buildHunter(weapon,look,armor,dye,id);
  scene.add(H.root);
  let frame=null,closed=false,closeUp=true,yaw=0,tilt=.085,drag=null,dirty=true;
  const center=new T.Vector3(),up=new T.Vector3(),forward=new T.Vector3(),orientation=new T.Quaternion();
  const canvas=renderer.domElement;
  function render(){
    if(!dirty||!frame||closed)return;
    const c=canvas.getBoundingClientRect(),r=view.getBoundingClientRect();
    if(!c.width||!r.width||r.height<2)return;
    // Frame the widest crest even when turned. The fox mask has a taller mount.
    const fox=weapon==='kt';
    const wide=closeUp ? (fox ? .86 : .61) : 1.28;
    const tall=closeUp ? (fox ? .97 : .79) : 1.62;
    const units=Math.max(wide/r.width,tall/r.height);
    const midX=r.x+r.width/2-c.x,midY=r.y+r.height/2-c.y;
    cam.left=-midX*units;cam.right=(c.width-midX)*units;cam.top=midY*units;cam.bottom=-(c.height-midY)*units;
    cam.updateProjectionMatrix();
    frame.getWorldPosition(center);frame.getWorldQuaternion(orientation);
    center.y+=closeUp ? (fox ? .13 : .087) : -.23;
    forward.set(Math.sin(yaw)*Math.cos(tilt),Math.sin(tilt),Math.cos(yaw)*Math.cos(tilt)).applyQuaternion(orientation);
    up.set(0,1,0).applyQuaternion(orientation);
    cam.position.copy(center).addScaledVector(forward,3);cam.up.copy(up);cam.lookAt(center);
    key.position.copy(forward).multiplyScalar(4).add(up).add(new T.Vector3(-1,2,0));
    rim.position.copy(forward).multiplyScalar(-3).add(new T.Vector3(1,3,1));
    renderer.render(scene,cam);dirty=false;
  }
  function labels(){
    el('#tryName').textContent=t(id==='plume'&&weapon==='hm'?'plume_hm':'tro_'+id);
    el('small').textContent=(TROPHIES.findIndex(a=>a.id===id)+1)+' / '+TROPHIES.length+' · '+t('try_drag');
    el('#tryZoom').textContent=t(closeUp?'try_bust':'try_face');
    el('#tryWear').disabled=!frame||!owns(id)||worn===id;
    el('#tryWear').textContent=t(worn===id?'try_worn':owns(id)?'tro_wear':'try_unowned');
    dirty=true;
  }
  function cycle(step){
    id=TROPHIES[(TROPHIES.findIndex(a=>a.id===id)+step+TROPHIES.length)%TROPHIES.length].id;
    if(frame) dressTrophy(frame,id);
    labels();
  }
  function exit(equip=false){
    if(closed)return;
    closed=true;observer.disconnect();
    if(dialog.open)dialog.close();
    dialog.remove();document.getElementById('stage').classList.remove('fitting');
    if(H.dispose)H.dispose();
    else H.ready.then(()=>{
      H.gs?.mixer.stopAllAction();
      const materials=new Set(),geos=new Set(),rigs=new Set();
      H.root.traverse(o=>{
        if(o.geometry)geos.add(o.geometry);
        if(o.skeleton)rigs.add(o.skeleton);
        for(const m of Array.isArray(o.material)?o.material:[o.material])if(m)materials.add(m);
      });
      for(const item of [...materials,...geos,...rigs])item.dispose();
    });
    onClose();
    if(equip)onWear(id);
  }
  const observer=new ResizeObserver(()=>{dirty=true;});
  observer.observe(view);observer.observe(canvas);
  dialog.oncancel=e=>{e.preventDefault();exit();};
  dialog.onclose=()=>exit();
  dialog.onkeydown=e=>{
    if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();cycle(e.key==='ArrowLeft'?-1:1);}
    e.stopPropagation();
  };
  el('#tryClose').onclick=()=>exit();
  el('#tryWear').onclick=()=>{if(frame && owns(id) && worn!==id)exit(true);};
  el('#tryNext').onclick=()=>cycle(1);el('#tryPrev').onclick=()=>cycle(-1);
  el('#tryZoom').onclick=()=>{closeUp=!closeUp;labels();};
  el('#tryTurn').onclick=()=>{yaw+=Math.PI/2;dirty=true;};
  view.onpointerdown=e=>{
    if(!e.isPrimary)return;
    view.setPointerCapture(e.pointerId);drag={x:e.clientX,y:e.clientY,yaw,tilt};
  };
  view.onpointermove=e=>{
    if(!drag||!view.hasPointerCapture(e.pointerId))return;
    yaw=drag.yaw-(e.clientX-drag.x)*.013;
    tilt=T.MathUtils.clamp(drag.tilt+(e.clientY-drag.y)*.009,-.25,.8);dirty=true;
  };
  view.onlostpointercapture=()=>{drag=null;};
  document.getElementById('stage').classList.add('fitting');
  document.body.append(dialog);labels();dialog.showModal();
  H.ready.then(()=>{
    if(closed)return;
    const sync={gs:syncHunterGS,hm:syncHunterHammer,bow:syncHunterBow,db:syncHunterDb,kt:syncHunterDb,ln:syncHunterLance}[weapon];
    const pose={weapon,state:'idle',t:0,x:0,z:0,yaw:0,spin:0,inv:0,moving:0};
    for(let i=1;i<=8;i++){pose.t=i/24;sync(pose,H,1/24,pose.t);}
    H.root.traverse(o=>{if(o.name.endsWith('hand-socket'))o.visible=false;});
    H.root.updateMatrixWorld(true);
    frame=H.root.getObjectByName('hunter-trophy');
    if(!frame)throw Error('no headwear socket');
    if(frame.userData.id!==id)dressTrophy(frame,id);
    labels();render();msg.hidden=true;dialog.dataset.loaded='1';
  }).catch(()=>{if(!closed){msg.textContent=t('model_failed');dialog.dataset.loaded='error';}});
  return {render,exit};
}
