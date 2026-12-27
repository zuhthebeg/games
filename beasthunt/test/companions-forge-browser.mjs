import {chromium} from 'playwright';
import assert from 'node:assert/strict';
const url = process.argv[2] || 'http://127.0.0.1:19862/beasthunt/';
const browser = await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--autoplay-policy=no-user-gesture-required']});
const roles={atk:['reaper','bramble','rhino'],heal:['lantern','stag','basin'],ctl:['pangolin','penguin','shrimp']};
try {
  for (const [width,locale] of [[390,'ko-KR'],[320,'en-US'],[1280,'zh-TW']]) {
    const ctx=await browser.newContext({viewport:{width,height:width===320?660:800},locale,hasTouch:true});
    const p=await ctx.newPage(), errors=[];
    p.on('pageerror', e=>{errors.push(e.message); console.error(e.message)});
    p.setDefaultTimeout(12000);
    await p.addInitScript(()=>{
      const key='beasthunt_save_v1';
      if(!localStorage.getItem(key)) localStorage.setItem(key, JSON.stringify({
        v:1,shards:10000,mats:{b_horn:4,b_fang:10},w:{gs:1,hm:1,ln:1,bow:1,db:1},armor:1,weapon:'gs',
        clears:Object.fromEntries([9,12,17,19,23,53,54,69,71].map(n=>['q'+n,{n:1}])),
        open:[],pets:{reaper:63,lantern:89,pangolin:5}
      }));
    });
    const tap=selector=>p.locator(selector).first().tap();
    const enter=async()=>{
      await p.goto(url,{waitUntil:'domcontentloaded',timeout:40000});
      await p.waitForFunction(()=>window.__bh,null,{timeout:35000});
      if(await p.locator('#title').isVisible())await tap('#title');
      await p.locator('#tabPet').waitFor({state:'visible'});
    };
    const layout=async selector=>{
      const overflow=await p.locator(selector).evaluate(el=>el.scrollWidth-el.clientWidth);
      assert.ok(overflow<=2,selector+' horizontal '+overflow);
    };
    await enter();
    const save=()=>p.evaluate(()=>__bh.save);
    const a=await save();
    assert.equal(a.petCurve,2);assert.equal(a.pets.reaper,144);assert.equal(a.pets.lantern,170);
    await tap('#tabForge');
    for (const part of ['weapon','armor','dye','charm','trophy']) {
      await tap('[data-bench='+part+']');
      await layout('#panelForge');
      assert.equal(await p.locator('#forge .benchTabs [aria-pressed=true]').getAttribute('data-bench'),part);
      if(part==='weapon')assert.ok(await p.locator('#forge [data-fk]').count()>=5);
      if(part==='armor')assert.equal(await p.locator('#forge [data-up=armor]').count(),1);
      if(part==='dye')assert.ok(await p.locator('#forge [data-dye]').count());
      if(part==='charm'||part==='trophy'){
        assert.ok(await p.locator('.slotHint').innerText());
        const rows=p.locator('.slotNav select option');
        const last=await rows.count()-1;
        await tap('[data-page="1"]');await tap('[data-page="-1"]');
        await p.locator('.slotNav select').selectOption(String(last));
        await layout('#panelForge');
        await p.locator('.slotNav select').selectOption('0');
        const [key,id]=part==='charm'?['chm','tusk']:['tro','tusks'];
        await tap('[data-'+key+'m='+id+']');
        if((await save())[key].on!==id)await tap('[data-'+key+'='+id+']');
        assert.equal((await save())[key].on,id);
        console.log(width,part,await p.locator('.slotHint').innerText(),last+1);
      }
    }
    await tap('#tabBag');assert.equal(await p.locator('#bag .chm').count(),0);
    await tap('#tabPet');
    for (const [role,kinds] of Object.entries(roles)){
      await tap('[data-petrole='+role+']');await layout('#panelPet');
      assert.equal(await p.locator('#pets .pc').count(),3);
      assert.doesNotMatch(await p.locator('#pets').innerText(),/trait_|pet_|\{\d\}/);
      for(const kind of kinds){await tap('[data-pet='+kind+']');assert.equal((await save()).pet,kind);}
    }
    await enter(); const after=await save();
    assert.equal(after.chm.on,'tusk');assert.equal(after.tro.on,'tusks');
    assert.equal(after.pet,'shrimp');assert.equal(after.pets.reaper,144);
    if(width===390){
      await tap('#depart');await p.waitForFunction(()=>__bh.hunt?.G.status==='ready',null,{timeout:40000});
      assert.equal(await p.evaluate(()=>__bh.hunt.sim.pets[0].k),'shrimp');
      assert.equal(await p.evaluate(()=>__bh.hunt.sim.p.charm),'tusk');
      await p.evaluate(()=>{__bh.hunt.sim.finish(true,.05);__bh.step(1/60,30);});
      await p.waitForFunction(()=>__bh.save.pets.shrimp===3);
      const settled=await save();
      assert.equal(settled.pets.reaper,144);assert.equal(settled.pets.bramble,0);
      assert.equal(await p.evaluate(()=>JSON.parse(localStorage.getItem('beasthunt_save_v1')).pets.shrimp),3);
      console.log('win XP +3, reserve +0');
    }
    assert.deepEqual(errors,[]);console.log(width,'OK');await ctx.close();
  }
} finally {await browser.close();}
