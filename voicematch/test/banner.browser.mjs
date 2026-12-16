import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const browser=await chromium.launch();
try{
for(const locale of ['', 'ko/','en/','ja/','es/','pt/','tw/','id/']){
 const page=await browser.newPage({viewport:{width:390,height:760},serviceWorkers:'block'});
 let requests=0;
 await page.route('**/*',r=>{
   const u=new URL(r.request().url());
   if(u.hostname==='pagead2.googlesyndication.com'){requests++;return r.fulfill({contentType:'application/javascript',headers:{'access-control-allow-origin':'*'},body:'/* no live ads */'});}
   const f=u.pathname.slice('/voicematch/'.length)+(u.pathname.endsWith('/')?'index.html':'');
   if(u.hostname==='game.cocy.io'&&u.pathname.startsWith('/voicematch/')&&fs.existsSync(f))return r.fulfill({path:f});
   return r.abort();
 });
 await page.goto('https://game.cocy.io/voicematch/'+locale);
 const box=page.locator('#vm-banner');
 await box.scrollIntoViewIfNeeded({timeout:3000});
 await page.waitForFunction(()=>window.adsbygoogle?.length===1,null,{timeout:3000});
 const slot=await box.locator('ins').boundingBox();assert.equal(slot.height,50);assert.ok(slot.width<=320&&slot.x>=0&&slot.x+slot.width<=390);
 for(const screen of ['s-rec','s-ana','s-result','s-err','s-intro']){
   await page.evaluate(id=>{show(id);if(id==='s-ana')drawTake(new Float32Array(16000).fill(.25),16000)},screen);
   assert.equal(await box.isVisible(),['s-intro','s-ana'].includes(screen));
   if(screen==='s-ana')assert.match(await page.locator('#take-duration').innerText(),/1\.0 s/);
 }
 assert.equal(requests,1);assert.equal(await page.evaluate(()=>window.adsbygoogle.length),1);await page.close();
}
console.log('PASS 8 routes / 40 transitions / one banner / mock only');
}finally{await browser.close()}
