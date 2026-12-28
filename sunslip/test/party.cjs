const {chromium}=require('playwright'),assert=require('node:assert/strict');
const url=process.argv[2]||'http://127.0.0.1:8764/sunslip/',n=+(process.argv[3]||4);
(async()=>{
 const browser=await chromium.launch({args:['--enable-unsafe-swiftshader','--disable-background-timer-throttling','--disable-renderer-backgrounding']});
 const pages=[],errors=[];
 const status=async()=>Promise.all(pages.map(p=>p.isClosed()?'-':p.evaluate(()=>[document.body.dataset.state,document.querySelector('dialog').innerText.slice(0,150),document.querySelector('#clock').textContent,window.ws?.readyState]).catch(()=>'-')));
 async function page(i,inv=''){
  const [width,height]=[[390,844],[720,360],[320,568],[768,500],[520,380]][i];
  const p=await browser.newPage({viewport:{width,height},hasTouch:i%2===0});
  pages.push(p);p.setDefaultTimeout(11000);
  p.on('pageerror',e=>{console.log('ERR',i,e.message);errors.push(e.message)});
  await p.addInitScript(delay=>{
   const W=window.WebSocket;
   window.WebSocket=class extends W{
    send(data){
     if(!delay||!data.includes('"rt"'))return super.send(data);
     setTimeout(()=>{if(this.readyState===1)super.send(data)},delay)
    }
    constructor(...args){super(...args);window.ws=this;window.opens=(window.opens||0)+1}};
   localStorage.setItem('ss.mute','yes');
  },i===1&&n===3?155:0);
  await p.goto(url+inv);await p.waitForSelector('#online',{state:'attached'});
  await p.waitForFunction(()=>document.getElementById('load').hidden);
  return p
 }
 const all=f=>Promise.all(pages.slice(0,n).map(f));
 try{
  const h=await page(0);
  await h.tap('#online');await h.tap('#resume');
  await h.waitForSelector('#grid b');
  const code=(await h.innerText('#heading')).split(' ')[1];
  for(let i=1;i<n;i++){
   const p=await page(i,i===1?'':'#join='+code);
   if(i===1){await p.click('#online');await p.fill('#pin',code)}
   await p.click('#join');await p.waitForSelector('#resume:enabled');
   await p.click('#resume');
  }
  await h.waitForFunction(n=>document.querySelectorAll('#grid div').length===n&&!document.querySelector('#resume').disabled,n);
  await all(async p=>assert.deepEqual(await p.evaluate(()=>[...document.querySelectorAll('dialog button')].filter(b=>{const r=b.getBoundingClientRect();return r.left<0||r.top<0||r.bottom>innerHeight||r.right>innerWidth||r.height<44}).map(b=>b.id)),[]));
  console.log('ready',n);
  if(n===4){
   const p=await page(4,'#join='+code);await p.click('#join');await p.waitForFunction(()=>/가득/.test(document.querySelector('#note')?.textContent));await p.close();console.log('5th rejected')
  }
  await h.tap('#resume');
  await all(p=>p.waitForFunction(()=>document.body.dataset.state==='race'));
  console.log('go',await all(p=>p.innerText('#clock')));
  await all((p,i)=>p.evaluate(i=>{
   let key='';window.turns=0;
   window.auto=setInterval(()=>{
    if(document.body.dataset.state!=='race')return;
    const cue=document.querySelector('#cue'),s=cue.hidden?'':cue.innerText;
    const next=i!==2&&s.includes('꾹')?(s.includes('◀')?'ArrowLeft':'ArrowRight'):'';
    if(next===key)return;
    if(i===0){
     const fire=(kind,x)=>document.querySelector('#road').dispatchEvent(new PointerEvent(kind,{bubbles:true,pointerId:1,pointerType:'touch',clientX:x}));
     if(key)fire('pointerup',22);
     if(next){fire('pointerdown',next==='ArrowLeft'?22:innerWidth-22);turns++}
     key=next;return
    }
    if(key)dispatchEvent(new KeyboardEvent('keyup',{code:key}));
    if(next){dispatchEvent(new KeyboardEvent('keydown',{code:next}));turns++}
    key=next;
   },20)
  },i));
  await h.waitForTimeout(6000);
  await pages[1].evaluate(()=>ws.close());
  await pages[1].waitForFunction(()=>opens>=2&&ws.readyState===1);
  console.log('reconnected');
  await all(p=>p.waitForFunction(()=>document.querySelector('#cap').textContent.includes('ROUND')&&document.querySelector('dialog').open,null,{timeout:125000}));
  const ranks=await all(p=>p.evaluate(()=>document.querySelector('#grid').innerText.replaceAll(' (나)','')));
  console.log('ranks',ranks[0],new Set(ranks).size,await all(p=>p.evaluate(()=>turns)));
  assert.equal(new Set(ranks).size,1);
  assert.ok(!ranks[0].includes('미완주'));
  await all(async(p,i)=>{if(i)await p.click('#resume')});
  await h.waitForSelector('#resume:enabled');await pages[1].click('#resume');await h.waitForSelector('#resume:disabled');
  await pages[1].click('#resume');await h.click('#resume:enabled');
  await all(p=>p.waitForFunction(()=>document.body.dataset.state==='race'));
  console.log('rematch PASS');
  h.once('dialog',d=>d.accept());await h.click('#exit');
  await pages[1].waitForSelector('#pin');assert.deepEqual(errors,[]);console.log('host left PASS')
 }catch(e){console.log(await status());throw e}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
