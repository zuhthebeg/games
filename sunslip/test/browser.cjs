const {chromium}=require('playwright'),assert=require('node:assert/strict');
const base=process.argv[2]||'http://127.0.0.1:8764/sunslip/';
(async()=>{
const browser=await chromium.launch({args:['--enable-unsafe-swiftshader']});
try{
for(const phone of [true,false]){
 const p=await browser.newPage({hasTouch:phone,viewport:phone?{width:390,height:844}:{width:1280,height:720}});
 const errors=[];
 p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,200))});
 await p.addInitScript(()=>{
  let events=[],t=0;window.requestAnimationFrame=f=>events.push(f);
  window.tick=(n=1)=>{for(let i=0;i<n;i++){t=Math.max(performance.now(),t)+110;const q=events;events=[];q.forEach(f=>f(t))}}
 });
 await p.goto(base,{waitUntil:'load',timeout:30000});const ev=(f,x)=>p.evaluate(f,x);
 const inspect=()=>ev(()=>{const els=[...document.querySelectorAll('button:not([hidden]),h1,#cue,#map,#dash,#clock,#tip')].filter(el=>el.offsetWidth&&el.offsetHeight&&(!document.querySelector('dialog[open]')||el.closest('dialog')));return els.flatMap(el=>{let r=el.getBoundingClientRect();return (r.left<-.1||r.top<-.1||r.right>innerWidth+.1||r.bottom>innerHeight+.1||el.tagName==='BUTTON'&&(r.width<44||r.height<44))?[el.id||el.tagName]:[]})});
 async function click(id){const {x,y}=await ev(id=>{let r=document.querySelector('#'+id).getBoundingClientRect();return{x:r.x+r.width*.5,y:r.y+r.height*.5}},id);if(phone)await p.touchscreen.tap(x,y);else await p.mouse.click(x,y)}
 const state=()=>ev(()=>document.body.dataset.state);
 for(const [width,height] of (phone?[[320,568],[844,390],[390,844]]:[[768,1024],[1280,720]])){
  await p.setViewportSize({width,height});await ev(()=>tick());assert.deepEqual(await inspect(),[]);
  await click('how');assert.equal(await ev(()=>document.querySelector('dialog').open),true);assert.deepEqual(await inspect(),[]);await click('home');
 }
 await click('sound');
 assert.equal(await p.locator('#sound').getAttribute('aria-pressed'),'false');
 await click('play');await ev(()=>tick(26));assert.equal(await state(),'race');assert.deepEqual(await inspect(),[]);
 await click('pause');assert.equal(await state(),'pause');
 const heldTime=await p.locator('#clock').textContent();await ev(()=>tick(10));
 assert.equal(await p.locator('#clock').textContent(),heldTime);await click('resume');assert.equal(await state(),'race');
 let down='',calls=0;
 const cdp=await p.context().newCDPSession(p);
 for(let frame=0;frame<950;frame+=2){
   const [status,cue]=await ev(()=>{tick(2);return[document.body.dataset.state,document.querySelector('#cue').hidden?'':document.querySelector('#cue span').textContent]});
   if(status==='result')break;
   const direction=cue.includes('꾹')?cue.includes('◀')?'Left':'Right':'';
   if(direction!==down){
    if(phone){
     if(down)await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
     if(direction)await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:direction==='Left'?50:340,y:770}]});
    }else{
     if(down)await p.keyboard.up('Arrow'+down);
     if(direction)await p.keyboard.down('Arrow'+direction);
    }
    if(direction)calls++;down=direction;
   }
 }
 console.log(phone?'touch':'keyboard',await state(),calls,(await p.locator('dialog').innerText()).replaceAll('\n',' '),errors);
 assert.equal(await state(),'result');assert.equal(calls,10);assert.match(await p.locator('#info').innerText(),/10 \/ 10/);
 assert.match(await p.locator('#heading').innerText(),/1위/);assert.deepEqual(errors,[]);
 await click('resume');assert.equal(await state(),'count');await ev(()=>tick(3));await click('pause');await click('home');
 await p.reload();assert.equal(await p.locator('#sound').getAttribute('aria-pressed'),'false');assert.match(await p.locator('#record').innerText(),/BEST/);await p.close()
}
}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
