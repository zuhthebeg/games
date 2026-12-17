// Offer regression: real analyzePcm -> scroll -> alternate -> opt out, deterministic worker/API fixtures.
// PLAYWRIGHT_MODULE=/path/to/playwright-core/index.mjs CHROMIUM_PATH=/path/to/chrome node voicematch/test/results-layout.browser.mjs
import {readFile} from 'node:fs/promises';
import {resolve,extname} from 'node:path';
import assert from 'node:assert/strict';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||'playwright');
const root=resolve(new URL('../../',import.meta.url).pathname);
const singers=JSON.parse(await readFile(resolve(root,'voicematch/singers.json'),'utf8'));
const rank=singers.filter(s=>!s.intl).slice(0,4).map((s,i)=>({...s,pct:90-i*3}));
const fixture={rank,rankAll:rank,rankJp:rank,rankCp:rank,q:rank[0].emb,pitch:{lo:140,hi:420},takes:1,
  genres:[{key:'dance',pct:90},{key:'ballad',pct:85},{key:'rock',pct:80}],
  report:{cards:[{key:'range',score:80,val:'24'},{key:'stability',score:85,val:'85'}],dur:15}};
const types={'.mp4':'video/mp4','.webp':'image/webp','.html':'text/html','.js':'application/javascript','.json':'application/json','.svg':'image/svg+xml','.css':'text/css'};
// Serve the worktree through routing: no listening socket or HTTP server is needed.
const base=process.env.VM_HOST||'http://127.0.0.1';
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH||undefined,args:['--no-sandbox']});
const rows=[],failures=[];
async function rendered(page){
  // Keep the analysis alive in the page while the worker fixture responds.
  await page.evaluate(()=>{window.__testTask=analyzePcm(new Float32Array(16000),16000,false);});
  await page.waitForFunction(()=>!document.getElementById('s-result').classList.contains('hidden')&&document.querySelector('#r-setlist .sl-row')&&document.querySelector('#duet-make')&&document.querySelector('[data-grp]'));
  await page.evaluate(()=>window.__testTask);
  assert.equal(await page.locator('#r-score').textContent(),'90'+await page.evaluate(()=>t('pts')||'%'));
}
async function noOverflow(page){
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true,'390px overflow');
}
try{
  for(const lang of ['','ko','en','ja','es','pt','tw','id']){
    const ctx=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,serviceWorkers:'block'});
    const page=await ctx.newPage(),errors=[],external=[],posts=[];let group;
    page.setDefaultTimeout(8000);page.on('pageerror',e=>errors.push(e.message));
    try{
      // No external request is ever continued, including analytics, model/CDN, auth and API.
      await ctx.route('**/*',async route=>{
        const req=route.request(),u=new URL(req.url());
        const json=data=>route.fulfill({contentType:'application/json',body:JSON.stringify(data)});
        if(u.origin===base){
          if(process.env.VM_HOST && req.method()==='GET' && u.pathname.startsWith('/voicematch/')&&!u.pathname.endsWith('.onnx'))return route.continue();
          if(u.pathname.endsWith('.onnx'))return route.fulfill({body:Buffer.from([0])});
          if(u.pathname.endsWith('/analyzer.js'))return route.abort(); // Worker is replaced below.
          try{
            const p=resolve(root,'.'+decodeURIComponent(u.pathname).replace(/\/$/,'/index.html'));
            if(!p.startsWith(root+'/'))throw Error('outside fixture root');
            return route.fulfill({contentType:types[extname(p)]||'application/octet-stream',body:await readFile(p)});
          }catch{return route.fulfill({status:404,body:''});}
        }
        external.push({host:u.host,path:u.pathname,method:req.method()});
        if(u.hostname==='relay.cocy.io'){
          if(req.method()==='POST')posts.push({path:u.pathname,body:req.postDataJSON()});
          if(u.pathname.endsWith('/group')){
            const body=req.method()==='POST'?req.postDataJSON():null;
            if(body?.action==='create'){
              const members=await page.evaluate(k=>VM_GROUPS[k].members,body.target);
              group={id:'fixtureteam',target:body.target,teamName:body.teamName,status:'open',total:members.length,teamScore:82,members:[],assigned:members[0],assignedPct:82};
              return json({id:group.id});
            }
            if(body?.action==='join')group.members=[{member_slug:group.assigned,user_name:body.userName,pct:82}];
            if(u.searchParams.has('rankings'))return json({rankings:[]});
            return json(group);
          }
          if(u.pathname.endsWith('/request'))return json({ok:true,id:123});
          return json({success:true,rankings:[],entries:0,requests:[],day:new Date().toISOString().slice(0,10).replaceAll('-','')});
        }
        return route.abort();
      });
      await page.addInitScript(data=>{
        window.__fixtureResult=data;window.__workerMessages=[];window.__shares=[];window.__opens=[];window.__micCalls=0;window.__beacons=[];
        window.Worker=class{
          listeners=new Set();
          addEventListener(type,fn){if(type==='message')this.listeners.add(fn);}
          removeEventListener(type,fn){this.listeners.delete(fn);}
          postMessage(m){
            window.__workerMessages.push(m.type);
            const result=m.type==='init'?{type:'ready'}:m.type==='analyze'?{type:'result',...window.__fixtureResult}:null;
            if(result)setTimeout(()=>{for(const fn of this.listeners)fn({data:result});},0);
          }
        };
        navigator.sendBeacon=(url,body)=>{window.__beacons.push(url);return true;};
        Object.defineProperty(navigator,'canShare',{configurable:true,value:()=>true});
        Object.defineProperty(navigator,'share',{configurable:true,value:async data=>{window.__shares.push({text:data.text,files:data.files?.map(f=>f.name)});}});
        window.open=url=>{window.__opens.push(url);return null;};
        const getUserMedia=()=>{window.__micCalls++;throw Error('microphone forbidden');};
        Object.defineProperty(navigator,'mediaDevices',{configurable:true,value:{getUserMedia}});
      },fixture);
      await page.goto(base+'/voicematch/'+(lang?lang+'/':''),{waitUntil:'load'});
      const banners=page.locator('#more-games .xpromo:visible');
      async function checkBanners(){
        assert.equal(await banners.count(),3);
        const links=await banners.evaluateAll(nodes=>nodes.map(a=>[new URL(a.href).pathname,a.innerText.trim(),a.getBoundingClientRect().height]));
        assert.deepEqual(links.map(([path])=>path.split('/')[1]),['animalface','songquiz','footprints']);
        assert(links.every(([,text,h])=>text.length>3&&h>=44));
        return links.map(([path])=>path);
      }
      const intro=await checkBanners();
      for(const screen of ['s-rec','s-ana','s-err']){
        await page.evaluate(id=>show(id),screen);
        assert.equal(await banners.count(),0);
      }
      await page.evaluate(()=>show('s-intro'));
      await rendered(page);
      assert.deepEqual(await checkBanners(),intro);
      assert(await page.evaluate(()=>document.querySelector('#more-games').getBoundingClientRect().top>=document.querySelector('#btn-retry').getBoundingClientRect().bottom));
      const popup=page.locator('#result-offer');
      const top=async()=>{await page.evaluate(()=>scrollTo(0,0));await page.waitForTimeout(120)};
      const bottom=async()=>{
        await top();
        if(!lang){
          const c=await ctx.newCDPSession(page);
          for(let i=0;i<9;i++){
          if(await page.evaluate(()=>scrollY+innerHeight>=document.scrollingElement.scrollHeight-8))break;
          await c.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:165,y:620}]});
          for(let y=570;y>=60;y-=60)await c.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:165,y}]});
          await c.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
          await page.waitForTimeout(260);
          if(await popup.isVisible())break;
          }
        }else await page.mouse.wheel(0,8000);
      };
      assert(!await popup.isVisible());
      assert(!await page.locator('#offer-video').getAttribute('src'));
      await page.evaluate(()=>scrollTo(0,99999));await page.waitForTimeout(150);
      assert(!await popup.isVisible(),'no auto scroll popup');
      for(const kind of ['fox','travel']){
        if(kind==='travel'){await page.click('#btn-retry');await rendered(page)}
        await bottom();
        await popup.waitFor({state:'visible',timeout:3400});
        const file=await page.locator('#offer-video').getAttribute('src');
        assert(file.includes(kind),file);
        await page.waitForFunction(()=>document.querySelector('#offer-video').currentTime>0);
        const box=await popup.boundingBox();
        assert(box.width<=390 && box.y>=0 && box.y+box.height<=845);
        const url=new URL(await page.locator('#offer-go').getAttribute('href'));
        assert.equal(url.searchParams.get('utm_medium'),'result_video');
        assert.equal(url.hostname,kind==='fox'?new URL(base).hostname:'page.cocy.io');
        await page.tap(kind==='fox'?'#offer-close':'#offer-dismiss');
        await page.waitForTimeout(150);
        assert(!await page.locator('#offer-video').getAttribute('src'));
        await bottom();await page.waitForTimeout(250);assert(!await popup.isVisible());
      }
      await page.reload();await rendered(page);await bottom();await page.waitForTimeout(350);
      assert.deepEqual(await checkBanners(),intro);
      await banners.last().click({trial:true});
      assert(!await popup.isVisible());assert.equal(await page.evaluate(()=>localStorage.getItem('vm:next-offer')),'off');
      assert(!errors.length,errors.join(','));
      rows.push({lang,ok:true});
    }catch(e){failures.push({lang:lang||'root',error:e.stack});console.error('FAIL '+(lang||'root')+' '+e.message);}
    finally{await ctx.close();}
  }
  console.log(JSON.stringify({pass:rows.length,failures,mode:'Chromium; deterministic worker/API; no mic or screenshots',rows},null,2));
  assert.equal(failures.length,0,'eight offer flows');
}finally{await browser.close();}
