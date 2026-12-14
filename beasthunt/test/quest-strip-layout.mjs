// Layout-only browser regression: real hub HTML/CSS, no game scripts or account data.
// PLAYWRIGHT_MODULE=/absolute/path/to/playwright/index.mjs node beasthunt/test/quest-strip-layout.mjs
import { readFile } from 'node:fs/promises';
import assert from 'node:assert/strict';
const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || 'playwright');
const source = process.env.HUB_HTML ? await readFile(process.env.HUB_HTML, 'utf8') : await readFile(new URL('../index.html', import.meta.url), 'utf8');
const html = source.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, '').replace(/<link\b[^>]*>/gi, '');
const texts = {
  'zh-TW': '打倒第五章的水晶巨像後，就能以更強的強化型態再次狩獵狩過的魔物。強化石只會在強化狩獵中掉落。',
  ko: '5장 수정 거상을 쓰러뜨리면, 한 번 잡은 몬스터를 더 강해진 모습으로 다시 사냥할 수 있어요. 강화석은 강화 사냥에서만 나와요.',
  en: 'Bring down the Prism Colossus (Ch.5) to hunt every monster again in a stronger elite form. Only elite hunts drop enhancement stones.',
};
const browser = await chromium.launch({ headless: true });
const failures = []; let count = 0; let first;
try {
 for (const [width,height] of [[320,640],[390,760],[412,800],[740,360],[1280,800]]) {
  const page = await browser.newPage({viewport:{width,height}});
  await page.route('**/*', r => r.abort());
  await page.setContent(html);
  for (const [lang,text] of Object.entries(texts)) for (const eliteOpen of [false,true]) {
   await page.evaluate(({lang,text,eliteOpen}) => {
    document.documentElement.lang=lang;
    document.querySelector('#hub').hidden=false;
    document.querySelector('#tabQuest').textContent='委託';
    document.querySelector('#tabForge').textContent='鍛造';
    document.querySelector('#heroName').textContent='根源燈籠';
    document.querySelector('#depart').textContent='出發';
    const quests=document.querySelector('#quests');
    quests.innerHTML=Array.from({length:24},(_,i)=>'<button class="q" data-q="q'+i+'"><span class="qr"><i>★★★★★</i></span><span class="qn">水晶巨像</span><span class="qm">15500 輝石</span></button>').join('')+'<div class="chh">強化狩獵</div>'+(eliteOpen?'<button class="q elite">強化水晶巨像</button>':'<div class="elk">🔒 '+text+'</div>');
    quests.onclick=e=>{const q=e.target.closest('[data-q]');if(q)quests.dataset.selected=q.dataset.q};
    document.querySelector('#panelQuest').scrollLeft=0;
   },{lang,text,eliteOpen});
   const dims=await page.evaluate(()=>{
    const rect=s=>{const r=document.querySelector(s)?.getBoundingClientRect();return r?{w:r.width,h:r.height,y:r.y,b:r.bottom}:null};
    const p=document.querySelector('#panelQuest');return {lock:rect('.elk'),card:rect('.q'),panel:rect('#panelQuest'),depart:rect('#depart'),wide:matchMedia('(min-width:761px) and (min-aspect-ratio:23/20)').matches,maxScroll:p.scrollWidth-p.clientWidth};
   });
   first??={width,height,lang,eliteOpen,...dims};
   try {
    if(!dims.wide){assert(dims.panel.h<180,'quest strip taller than 180px');if(!eliteOpen)assert(dims.lock.w>=150,'lock notice squeezed to a narrow column'); assert(dims.depart.b<=height+1,'Depart pushed below viewport');assert(dims.maxScroll>0,'quest strip not horizontally scrollable');}
    else {assert(dims.lock===null||dims.lock.h<140,'desktop lock notice is too tall');assert(dims.card.w>200,'desktop quest cards regressed');}
    await page.locator('[data-q="q23"]').scrollIntoViewIfNeeded();
    await page.locator('[data-q="q23"]').click({timeout:1500});
    assert.equal(await page.locator('#quests').getAttribute('data-selected'),'q23','last quest cannot be selected');
   } catch(e) {failures.push({width,height,lang,eliteOpen,error:e.message,dims});}
   count++;
  }
  await page.close();
 }
}finally{await browser.close();}
console.log(JSON.stringify({cases:count,passed:count-failures.length,failures,first}));
assert.equal(failures.length,0,'quest layout regression');
