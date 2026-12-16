import assert from 'node:assert/strict';
import { QUESTS, questStars } from '../js/data.js';
import { dayKey } from '../js/bounty.js';
const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || 'playwright');
const url = process.argv[2] || 'http://127.0.0.1:8817/beasthunt/';
const browser = await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
try {
 for (const [width,height,count] of [[390,760,10],[320,640,0],[1280,800,QUESTS.length]]) {
  const p=await browser.newPage({viewport:{width,height},hasTouch:true,locale:'ko-KR',reducedMotion:'reduce'});
  p.setDefaultTimeout(13000);
  const errors=[]; p.on('pageerror',e=>{errors.push(e.message);console.error(e.message)});
  const clears=Object.fromEntries(QUESTS.slice(0,count).map(q=>[q.id,{n:1,best:80}]));
  await p.addInitScript(save=>localStorage.setItem('beasthunt_save_v1',JSON.stringify(save)),{
   v:1,weapon:'gs',w:{gs:1,db:1,bow:1,hm:1,ln:1},armor:1,clears,open:[],mats:{},shards:0,bty:{d:dayKey(),m:1}});
  await p.goto(url+'?lowfx=1',{waitUntil:'domcontentloaded'});
  await p.tap('#title'); await p.waitForSelector('#questNav'); await p.waitForFunction(()=>!document.querySelector('#hub').classList.contains('away'));
  const pick=()=>p.locator('#quests .sel').getAttribute('data-q');
  const current=QUESTS[Math.min(count,QUESTS.length-1)].id;
  assert.equal(await pick(),current);
  const fit=async()=>assert.deepEqual(await p.evaluate(()=>[...document.querySelectorAll('#questNav>*,#depart,#quests .sel')].filter(el=>{
   const r=el.getBoundingClientRect();return r.top<0||r.bottom>innerHeight+1||r.left<0||r.right>innerWidth+1||!el.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2));
  }).map(el=>el.id||el.className)),[]);
  await fit();
  await p.tap('[data-board=daily]');await p.waitForSelector('#quests .bq.sel');
  assert.equal(await p.locator('#quests .bq').count(),3);
  assert.equal(await p.locator('#quests .done').count(),1);
  assert.equal(await p.locator('#quests .sel').getAttribute('data-slot'),'1');
  await fit();
  await p.tap('#quests [data-slot="2"]');
  assert.equal(await p.locator('#quests .sel').getAttribute('data-slot'),'2');
  if(count){
   await p.tap('[data-board=farm]');assert.equal(await pick(),QUESTS[count-1].id);
   await p.selectOption('#questFilter','ch1');assert.equal(await p.locator('#quests .q').count(),QUESTS.filter(q=>q.ch===1).length);
   await p.selectOption('#questFilter','rank2');
   const ranks=await p.locator('#quests .q').evaluateAll(els=>els.map(el=>el.dataset.q));
   assert.ok(ranks.length>1 && ranks.every(id=>questStars(QUESTS.find(q=>q.id===id))===2));
   await p.keyboard.press('ArrowRight');assert.equal(await pick(),ranks[1]);
   if(count===QUESTS.length){await p.selectOption('#questFilter','elite');await p.waitForSelector('#quests .elite.sel');}
  } else assert.ok(await p.isDisabled('[data-board=farm]'));
  await p.selectOption('#questFilter','all');
  assert.equal(await p.locator('#quests [data-q]').count(),QUESTS.length);
  assert.equal(await p.locator('#quests [data-q]:disabled').count(),Math.max(0,QUESTS.length-count-1));
  await p.tap('#tabBag');assert.ok(await p.isHidden('#questNav'));
  await p.tap('#tabQuest');await p.tap('[data-board=recent]');assert.equal(await pick(),current);
  if(width===390){
   await p.tap('#depart'); await p.waitForFunction(()=>window.__bh?.hunt?.sim?.q || window.__bh?.hunt?.sim?.quest);
   assert.equal(await p.evaluate(()=>{const s=__bh.hunt.sim;return (s.q||s.quest).id}),current);
  }
  assert.deepEqual(errors,[]);console.log('PASS',width,count,current);await p.close();
 }
} finally { await browser.close(); }
