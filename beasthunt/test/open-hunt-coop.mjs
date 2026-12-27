import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import {QUESTS,ELITE_QUESTS,PAIR,questOpen,eliteOpen,pairOpen} from '../js/data.js';
const base=process.argv[2]||'http://127.0.0.1:19870/beasthunt/';
const target=process.argv[3]||'q71';
const browser=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-background-timer-throttling','--disable-renderer-backgrounding','--disable-backgrounding-occluded-windows']});
const errors=[];
try {
  const [host,guest]=await Promise.all([0,1].map(async i=>{
    const ctx=await browser.newContext({viewport:{width:i?390:960,height:790},deviceScaleFactor:.5,isMobile:!!i,hasTouch:!!i,reducedMotion:'reduce'});
    const p=await ctx.newPage();p.setDefaultTimeout(55000);
    p.on('pageerror',e=>errors.push(e.message));
    await p.goto(base+'?lowfx=1',{waitUntil:'domcontentloaded'});
    await p.waitForFunction(()=>window.__bh);
    await p.click('#title');
    assert.equal(await p.evaluate(()=>Object.keys(__bh.save.clears).length),0);
    await p.evaluate(()=>__bh.start('q71'));
    assert.equal(await p.evaluate(()=>!!__bh.hunt),false,'solo gate retained');
    await p.click('#coop');await p.waitForSelector('#mpl-mode');return p;
  }));
  await host.evaluate(()=>__bh.coop.lobby._enterRoom());
  await host.waitForFunction(()=>__bh.coop.roster.players.length===1);
  const room=await host.evaluate(()=>__bh.coop.lobby.room);
  await guest.evaluate(room=>__bh.coop.lobby._enterRoom(room),room);
  const pages=[host,guest];
  await Promise.all(pages.map(p=>p.waitForFunction(()=>__bh.coop.roster.players.length===2 && __bh.coop.profiles.size===2)));
  const ids=await host.locator('#bh-quest option').evaluateAll(options=>options.map(o=>o.value));
  console.log('host options:',ids.length,'late:',ids.includes('q71'),'elite:',ids.includes('q71e'),'pair:',ids.includes('pair'));
  assert.equal(ids.length,QUESTS.length+ELITE_QUESTS.length+1);
  assert.deepEqual(new Set(ids),new Set(['pair',...QUESTS.map(q=>q.id),...ELITE_QUESTS.map(q=>q.id)]));
  assert.ok(!pairOpen({}) && !questOpen(QUESTS.at(-1),{},[],1) && !eliteOpen(ELITE_QUESTS.at(-1),{}));
  assert.ok(!await guest.locator('#bh-quest').isVisible());
  const qid=target==='pair'?PAIR[0]:target;
  await host.selectOption('#bh-quest',target);
  await guest.waitForFunction(qid=>__bh.coop.lobbyTargets()[0]?.id===qid,qid);
  assert.equal(await host.locator('#mpl-start').isDisabled(),true);
  await guest.click('#mpl-ready');
  await host.waitForFunction(()=>!document.querySelector('#mpl-start').disabled);
  await host.click('#mpl-start');
  await Promise.all(pages.map(p=>p.waitForFunction(qid=>__bh.hunt?.session?.initialized && __bh.input.enabled && __bh.hunt.G.status==='ready'&&__bh.hunt.sim.q.id===qid && __bh.hunt.sim.tick>5,qid)));
  for(const p of pages){
    const state=await p.evaluate(()=>[__bh.hunt.sim.q.id,!!__bh.hunt.paired,Object.keys(__bh.save.clears).length]);
    assert.deepEqual(state,[qid,target==='pair',0]);
  }
  assert.deepEqual(errors,[]);console.log(target,'PASS solo locked, both active without clears');
} finally {await browser.close();}
