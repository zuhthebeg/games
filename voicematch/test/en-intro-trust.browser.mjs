// Run: PLAYWRIGHT_MODULE=... CHROMIUM_PATH=... node voicematch/test/en-intro-trust.browser.mjs
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {resolve,extname} from 'node:path';
import assert from 'node:assert/strict';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||'playwright');
const root=resolve(new URL('../../',import.meta.url).pathname);
const types={'.html':'text/html','.js':'application/javascript','.json':'application/json','.svg':'image/svg+xml','.css':'text/css'};
const server=createServer(async(req,res)=>{try{const p=resolve(root,'.'+decodeURIComponent(new URL(req.url,'http://local').pathname).replace(/\/$/,'/index.html'));if(!p.startsWith(root+'/'))throw Error();res.setHeader('Content-Type',types[extname(p)]||'application/octet-stream');res.end(await readFile(p));}catch{res.writeHead(404).end();}});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const base='http://127.0.0.1:'+server.address().port;
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH||undefined,args:['--no-sandbox']});
const rows=[];let checks=0,clicks=0,blockedExternal=0,allowedExternal=0;
const EXPECT={'':/10초만/,'ko':/10초만/,'en':/no sign-up/i,'ja':/10秒/,'es':/10 segundos/,'pt':/10 segundos/,'tw':/免註冊/,'id':/10 detik/};
try{
  for(const lang of ['','ko','en','ja','es','pt','tw','id']){
    // root has no path marker, so detectLang falls through to navigator.language (i18n.js detectLang).
    const LOC={'':'ko-KR',ko:'ko-KR',en:'en-US',ja:'ja-JP',es:'es-ES',pt:'pt-BR',tw:'zh-TW',id:'id-ID'};
    const ctx=await browser.newContext({viewport:{width:390,height:844},isMobile:true,serviceWorkers:'block',locale:LOC[lang]});
    const page=await ctx.newPage(),errors=[];page.setDefaultTimeout(12000);
    page.on('pageerror',e=>errors.push(e.message));
    const reqs=[];
    await page.route('**/*',async route=>{const u=new URL(route.request().url());reqs.push(u.href);
      if(u.origin===base&&u.pathname.endsWith('/analyzer.js'))return route.fulfill({contentType:'application/javascript',body:'// isolated'});
      if(u.origin===base)return route.continue();
      blockedExternal++;return route.abort();});
    await page.addInitScript(()=>{window.__events=[];navigator.sendBeacon=(url,body)=>{body.text().then(t=>window.__events.push(JSON.parse(t)));return true;};window.__micCalls=0;const g=()=>{window.__micCalls++;return Promise.reject(Error('no microphone in test'));};if(navigator.mediaDevices)navigator.mediaDevices.getUserMedia=g;else Object.defineProperty(navigator,'mediaDevices',{value:{getUserMedia:g}});});
    await page.goto(base+'/voicematch/'+(lang?lang+'/':''),{waitUntil:'load'});
    await page.waitForFunction(()=>document.querySelector('#t-herosub').textContent.length>0);
    // i18n.js served with the bumped version only
    const i18nReqs=reqs.filter(u=>u.includes('i18n.js'));
    assert.equal(i18nReqs.length,1,lang+' i18n.js request count');checks++;
    assert.match(i18nReqs[0],/i18n\.js\?v=20261201r15$/,lang+' i18n.js version');checks++;
    const m=await page.evaluate(()=>{const s=document.querySelector('#t-herosub'),b=document.querySelector('#btn-start'),sr=s.getBoundingClientRect(),br=b.getBoundingClientRect();
      return{sub:s.textContent,subHTML:s.innerHTML,tip:document.querySelector('#t-tipintro').textContent,
        subBottom:sr.bottom,btnTop:br.top,btnText:b.textContent.trim(),btnW:br.width,
        width:innerWidth,scroll:document.documentElement.scrollWidth,
        subLines:Math.round(sr.height/parseFloat(getComputedStyle(s).lineHeight)),bold:s.querySelectorAll('b').length};});
    assert.ok(m.scroll<=m.width,lang+' horizontal overflow '+m.scroll+'>'+m.width);checks++;
    assert.ok(m.subBottom<=m.btnTop,lang+' subcopy must sit above the start button');checks++;
    assert.match(m.sub,EXPECT[lang],lang+' first-screen promise missing');checks++;
    assert.ok(m.btnText.length>0&&m.btnW>0,lang+' start button rendered');checks++;
    assert.equal(await page.evaluate(()=>window.__micCalls),0,lang+' mic before tap');checks++;
    if(lang==='en'){
      assert.match(m.sub,/no sign-up/i);assert.match(m.sub,/no upload/i);assert.match(m.sub,/10 seconds/i);checks+=3;
      assert.match(m.tip,/never leaves your device/i,'en tip keeps the device guarantee');checks++;
      assert.equal(m.bold,1,'en subcopy bolds the fact line');checks++;
      // the fact line must not cost the CTA any vertical space versus the pre-R15 copy
      assert.equal(m.subLines,3,'en subcopy must stay 3 lines at 390px: '+m.subLines);checks++;
    }
    // the first CTA still starts the flow (mic requested, denial path, no crash)
    await page.locator('#btn-start').click();clicks++;
    await page.waitForFunction(()=>window.__micCalls>0||!document.querySelector('#mic-sheet').classList.contains('hidden'));
    const sheet=await page.locator('#mic-sheet').isVisible();
    const mic=await page.evaluate(()=>window.__micCalls);
    assert.ok(sheet||mic>0,lang+' start button did not begin the flow');checks++;
    if(sheet){await page.locator('#mic-go').click();clicks++;await page.waitForFunction(()=>window.__micCalls>0);}
    assert.ok(await page.evaluate(()=>window.__micCalls)>0,lang+' mic never requested');checks++;
    assert.deepEqual(errors,[],lang+' page errors');checks++;
    rows.push({lang,width:m.width,scroll:m.scroll,subLines:m.subLines,btnText:m.btnText,subBottom:Math.round(m.subBottom),btnTop:Math.round(m.btnTop),micCalls:await page.evaluate(()=>window.__micCalls),events:await page.evaluate(()=>window.__events.map(e=>e.ev)),errors:errors.length});
    await ctx.close();
  }
  assert.equal(allowedExternal,0,'no request may leave the fixture');checks++;
  console.log(JSON.stringify({pass:rows.length+'/8',checks,clicks,allowedExternal,blockedExternal,rows},null,1));
}finally{await browser.close();await new Promise(r=>server.close(r));}
