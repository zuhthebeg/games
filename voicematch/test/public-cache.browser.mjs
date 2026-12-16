import {chromium} from 'playwright';
import assert from 'node:assert/strict';
const live=process.env.VM_LIVE==='1',host='https://game.cocy.io';
const browser=await chromium.launch({args:['--no-proxy-server']});
try {
 for(const lang of ['','ko','tw','en','ja','es','id','pt']){
  const ctx=await browser.newContext({viewport:{width:390,height:760},serviceWorkers:'block'});
  const page=await ctx.newPage(),errors=[],raw=[],requests=[];
  page.on('pageerror',e=>errors.push(e.message));
  let mode='fresh',post=503;
  await page.route('**/*',async r=>{
    const u=new URL(r.request().url()),path=u.pathname;
    const json=(data,status=200)=>r.fulfill({status,headers:{'Access-Control-Allow-Origin':'*','Access-Control-Allow-Headers':'Content-Type','Access-Control-Allow-Methods':'POST, GET, OPTIONS'},json:data});
    if(u.origin===host&&path.startsWith('/voicematch/')){
      if(live)return r.continue();
      const f=path.slice(12).replace(/(^|\/)$/,'$1index.html');
      return r.fulfill({path:new URL('../'+f,import.meta.url).pathname}).catch(()=>r.abort());
    }
    if(u.hostname==='vm-daily-cache.zuhejbeg.workers.dev'){
      requests.push(path);
      assert.equal(r.request().method(),'GET');
      if(mode==='offline')return json({},503);
      if(live)return r.continue();
      return json({success:true,at:Date.now()-100,v:1,day:path.split('/').pop(),rankings:[{pct:91,nickname:'cache',country:'KR',user_id:'private'}],entries:1,myRank:25});
    }
    if(u.hostname==='relay.cocy.io'){
      if(path.startsWith('/api/rankings/'))raw.push(path);
      if(r.request().method()==='OPTIONS')return json({});
      if(path==='/api/voicematch/request')return json(post===201?{ok:true,id:1234}:{},post);
      return json({},503);
    }
    return r.abort();
  });
  const url=host+'/voicematch/'+(lang?lang+'/':'');
  await page.goto(url,{waitUntil:'load'});
  await page.waitForFunction(()=>document.querySelector('#entry-rank-list')?.getAttribute('aria-busy')==='false');
  assert.equal(await page.locator('#entry-ranking').isVisible(),true,lang+' no snapshot');
  await page.waitForFunction(()=>!!window._singersCache);
  assert.equal(requests.length,1);
  assert.deepEqual(raw,[]);
  const key='vm_public_daily_v1';
  const cached=await page.evaluate(k=>localStorage.getItem(k),key);
  assert.ok(cached);assert.doesNotMatch(cached,/user_id|myRank|myPct/);
  await page.evaluate(()=>showDailyBoard(true));
  assert.equal(requests.length,1);assert.deepEqual(raw,[]);
  assert.equal(await page.locator('#lb-modal').isVisible(),true);
  if(!lang||lang==='tw'){
    mode='offline';
    await page.reload({waitUntil:'load'});
    await page.waitForFunction(()=>document.querySelector('#entry-rank-list').getAttribute('aria-busy')==='false');
    assert.equal(requests.length,1);
    assert.ok(await page.locator('#entry-ranking').isVisible());
    await page.evaluate(k=>localStorage.removeItem(k),key);
    await page.reload({waitUntil:'load'});
    await page.waitForFunction(()=>document.querySelector('#entry-rank-list').getAttribute('aria-busy')==='false');
    assert.ok(!await page.locator('#entry-ranking').isVisible());
    assert.ok(await page.locator('#btn-start').isEnabled());assert.deepEqual(raw,[]);
    for(post of [503,200,409,429,201]){
      const val=await page.evaluate(async()=>{
        renderReqBox();const input=document.getElementById('req-in');input.value='Fixture';
        input.oninput();await document.getElementById('req-b').onclick();
        return [input.value,document.getElementById('req-m').textContent===t('reqOk')];
      });
      assert.deepEqual(val,post===201?['',true]:['Fixture',false]);
    }
  }
  assert.deepEqual(errors,[]);console.log(lang||'root','OK',raw.length,'origin rank calls');
  await ctx.close();
 }
}finally{await browser.close()}
