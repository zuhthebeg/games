// Loopback only. Playwright + jsqr installed outside project. No screenshots or capability logs.
const { chromium }=require('playwright'), qr=require('jsqr'), assert=require('node:assert/strict');
const base=process.env.MJ_TEST_ORIGIN||'http://127.0.0.1:8917', api='/v1/mahjong-tv';
assert.match(base,/^http:\/\/(127\.0\.0\.1|localhost):\d+$/);
const bet=Number(process.env.MJ_TEST_BET??100);
assert.ok([100,1000,10000,100000].includes(bet));
const wait=(p,fn,arg)=>p.waitForFunction(fn,arg,{timeout:16000});
const log=s=>console.log('PASS '+s);
(async()=>{
  const {valid}=await import('./schema.mjs'); const b=await chromium.launch();
  try {
    // Seed settings for the game origin, not the opaque initial about:blank document.
    const phone=await b.newContext({locale:'ko-KR',viewport:{width:390,height:844},isMobile:true,hasTouch:true,
      storageState:{cookies:[],origins:[{origin:base,localStorage:[{name:'mahjong_set',value:JSON.stringify({turnTime:0,claimTime:8,sfx:false,tilecall:false})}]}]}});
    const tv=await b.newContext({locale:'ko-KR',viewport:{width:1920,height:1080}});
    let admission=0, viewerSends=0, frames=[], received=[], errors=[], disallowed=[];
    for(const [i,c] of [phone,tv].entries()){
      await c.route('**/*',r=>{const q=r.request(), u=new URL(q.url());
        if(u.origin!==base||!['GET','HEAD'].includes(q.method())&&!(i===0&&u.pathname===api&&['POST','DELETE'].includes(q.method()))){disallowed.push([q.method(),u.origin,u.pathname]);return r.abort();}
        if(q.method()==='POST')admission++; return r.continue();
      });
      await c.addInitScript(()=>{
        window.testSockets=[];
        const Original=window.WebSocket;
        window.WebSocket=class extends Original {constructor(...a){super(...a);testSockets.push(this);}};
      });
      c.on('page',p=>{
        p.on('pageerror',e=>errors.push({path:new URL(p.url()).pathname,message:e.message}));
        p.on('websocket',ws=>{
          ws.on('framesent',({payload:data})=>{if(i===0&&data!=='h')frames.push(JSON.parse(data));if(i)viewerSends++;});
          if(i)ws.on('framereceived',({payload:data})=>received.push(data));
        });
      });
    }
    await phone.addInitScript(origin=>{
      if(location.origin!==origin||location.pathname!=='/mahjong/')return;
      // Deterministic shuffle, ordinary game/AI actions, real touch. Timers unchanged except user setting.
      let x=0x34003; Math.random=()=>{x=(Math.imul(x,1664525)+1013904223)>>>0;return x/4294967296;};
      window.animated=[]; document.addEventListener('animationstart',e=>window.animated.push(e.animationName));
    },base);
    await tv.addInitScript(()=>{window.animated=[];document.addEventListener('animationstart',e=>window.animated.push(e.animationName));});
    const p=await phone.newPage();let v=await tv.newPage();
    await p.goto(base+'/mahjong/');
    await p.locator('[data-i18n="settings"]').tap();await p.locator(`#set-bet [data-v="${bet}"]`).tap();
    await p.locator('#settings-overlay [data-i18n="close"]').tap();
    await p.locator('[data-i18n="start"]').tap();
    await wait(p,()=>document.querySelectorAll('#player-hand-row .tface').length===17&&[...document.querySelectorAll('#player-hand-row .tface')].every(x=>x.complete&&x.naturalWidth));
    assert.equal(admission,0);assert.equal(await p.locator('#opponent-areas').isVisible(),true);
    assert.deepEqual(await p.evaluate(()=>[SET.turnTime,SET.claimTime,SET.sfx,SET.tilecall]),[0,8,false,false]);
    assert.equal(await p.evaluate(()=>curBet()),bet);
    const startingScores=await p.evaluate(()=>G.players.map(x=>x.score));
    assert.equal(await p.locator('[onclick="openMultiplayer()"]').count(),0);
    await p.locator('#tv-launch').tap(); await p.locator('#tv-qr').waitFor();
    const link=await p.locator('#tv-link').inputValue();
    const pixels=await p.locator('#tv-qr').evaluate(c=>({width:c.width,height:c.height,values:Array.from(c.getContext('2d').getImageData(0,0,c.width,c.height).data)}));
    assert.ok(qr(Uint8ClampedArray.from(pixels.values),pixels.width,pixels.height)?.data===link);
    assert.match(new URL(link).hash,/^#[a-f0-9]{32}$/);assert.equal(await p.locator('#opponent-areas').isVisible(),true);
    await p.locator('#tv-close').tap(); await v.goto(link);await wait(p,()=>document.body.classList.contains('tv-compact'));
    await v.locator('#tv-fullscreen').click();await wait(v,()=>!!document.fullscreenElement);await v.locator('#tv-fullscreen').click();
    const box=await v.evaluate(()=>{const out={};for(const id of ['area-p0','area-p1','area-p2','area-p3','center-area']){const r=document.getElementById(id).getBoundingClientRect();out[id]=[r.x,r.y,r.width,r.height];}return out;});
    assert.ok(box['area-p0'][1]>box['area-p2'][1]&&box['area-p1'][0]<box['center-area'][0]&&box['area-p3'][0]>box['center-area'][0]&&box['center-area'][2]>900&&box['center-area'][3]>500);
    assert.equal(await v.locator('.cpu-hand,#player-hand-row,#action-btns,#claim-overlay').count(),0);
    log('390×844 touch and independent 1920×1080 TV; opt-in, real QR, fullscreen, four seats');
    const first=p.locator('#player-hand-row .tile').first();const firstTile=await first.getAttribute('data-tile');await first.tap();assert.equal(await p.evaluate(()=>selTile),firstTile);
    const gameState=()=>p.evaluate(()=>JSON.stringify([G,selTile]));
    const beforeLoss=await gameState();
    await v.close();await wait(p,()=>!document.body.classList.contains('tv-compact'));
    assert.equal(await p.locator('#opponent-areas').isVisible(),true);
    assert.equal(await p.locator('#btn-discard').isEnabled(),true);
    assert.equal(await p.locator('#player-hand-row').isVisible(),true);
    assert.equal(await gameState(),beforeLoss);
    v=await tv.newPage();await v.goto(link);await wait(p,()=>document.body.classList.contains('tv-compact'));
    assert.equal(await gameState(),beforeLoss);
    await p.locator('#btn-discard').tap();
    log('last viewer closes; phone restores full table, selected tile and complete game state, then makes same touch discard');
    await wait(v,t=>document.querySelector('#dz-bottom img')?.src.endsWith('/'+t+'.svg'),firstTile);
    await wait(v,()=>animated.includes('discIn'));assert.ok(await p.locator('#dz-bottom .disc-anim').count());
    const late=await tv.newPage();await late.goto(link);await late.locator('#dz-bottom img').waitFor();
    assert.equal(await late.locator('.disc-anim,.meld-anim,.win-fanfare').count(),0);await late.evaluate(()=>testSockets[0].close()); await late.close();
    await v.evaluate(()=>testSockets[0].close(3001)); await wait(p,()=>!document.body.classList.contains('tv-compact'));
    await wait(p,()=>document.body.classList.contains('tv-compact'));await v.locator('#dz-bottom img').waitFor();
    assert.equal(await v.locator('#dz-bottom .disc-anim').count(),0);
    await p.evaluate(()=>testSockets[0].close(3001));await wait(p,()=>!document.body.classList.contains('tv-compact'));
    await wait(p,()=>document.body.classList.contains('tv-compact')); await v.locator('#dz-bottom img').waitFor();
    assert.equal(await v.locator('#dz-bottom .disc-anim').count(),0);assert.equal(admission,1);
    log('natural touch discard with original SVG and animation; late join and both socket reconnects use baseline');
    let humanCalls=0;
    for(let step=0;step<130;step++){
      await wait(p,()=>!!document.querySelector('#result-overlay.on,#claim-overlay.on,#chi-overlay.on,#btn-discard:enabled')).catch(async e=>{console.error("round stalled",step,await p.evaluate(()=>[G.phase,G.currentPlayer,G.wall.length,G.discards.map(a=>a.length)]),errors);throw e;});
      if(await p.locator('#result-overlay.on').count())break;
      if(await p.locator('#chi-overlay.on').count()){await p.locator('#chi-overlay .chi-opt').first().tap();continue;}
      if(await p.locator('#claim-overlay.on').count()){
        const btn=p.locator('#claim-btns .c-ron,#claim-btns .c-pon,#claim-btns .c-kan,#claim-btns .c-chi').first();
        if(await btn.count()){await btn.tap();humanCalls++;}else await p.locator('#claim-btns .c-pass').tap();continue;
      }
      if(await p.locator('#btn-tsumo:enabled').count()){await p.locator('#btn-tsumo').tap();continue;}
      if(await p.locator('#btn-kan:enabled').count()){await p.locator('#btn-kan').tap();continue;}
      await p.locator('#player-hand-row .tile').last().tap();await p.locator('#btn-discard').tap();
    }
    await p.locator('#result-overlay.on').waitFor();
    const scores=await p.evaluate(()=>G.players.map(x=>x.score));
    const delta=scores.map((score,i)=>score-startingScores[i]);
    const title=await p.locator('#result-title').textContent();
    assert.match(title,/완료!/);assert.ok(delta.some(d=>d>0));
    await v.locator('#result-overlay.on').waitFor({timeout:16000}).catch(()=>{
      assert.fail(`${bet}G phone win (${title}) did not settle on TV; publisher settlement frames: ${frames.filter(f=>f.result).length}`);
    });
    const final=frames.at(-1);assert.equal(final.result.bet,bet);assert.match(final.result.kind,/^(tsumo|ron)$/);
    assert.deepEqual(final.result.delta,delta);assert.deepEqual(final.seats.map(s=>s.score),scores);
    assert.equal(final.result.winner,delta.findIndex(d=>d>0));
    assert.match(await v.locator('#result-title').textContent(),new RegExp(`CPU ${final.result.winner} 완료!|^나 완료!`));
    assert.ok(humanCalls>0);assert.ok(await v.evaluate(()=>animated.includes('meldIn')||animated.includes('ankanReveal')));
    assert.ok(await p.evaluate(()=>animated.includes('meldIn')||animated.includes('ankanReveal')));
    assert.equal(await v.locator('#result-detail img').count(),0);
    const rows=(await v.locator('#result-detail > div').allTextContents()).slice(-4);
    rows.forEach((row,i)=>assert.ok(row.endsWith(`${scores[i].toLocaleString('ko')}G (${delta[i]>0?'+':''}${delta[i].toLocaleString('ko')}G)`),`seat ${i}: ${row}`));
    assert.ok((await v.locator('#result-detail').textContent()).includes(`판돈 ${bet.toLocaleString('ko')}G`));
    log(`${bet}G natural win (${title}; ${final.result.kind}, seat ${final.result.winner}); touch calls and original meld animation; four matching scores ${scores.join('/')} and deltas ${delta.join('/')}`);
    await p.locator('#result-next').tap();await v.locator('#result-overlay').waitFor({state:'hidden'});
    assert.equal(await p.locator('#result-overlay').isVisible(),false);
    const next=await p.evaluate(()=>({dealer:G.round.dealer,wind:G.round.windIdx,honba:G.round.honba,
      scores:G.players.map(x=>x.score),label:document.getElementById('ri-round').textContent}));
    assert.deepEqual(next.scores,scores);assert.equal(next.dealer,1);
    const nextFrame=frames.at(-1);
    assert.equal(nextFrame.result,null);assert.equal(nextFrame.handNo,final.handNo+1);
    assert.deepEqual([nextFrame.dealer,nextFrame.wind,nextFrame.honba,nextFrame.seats.map(s=>s.score)],[next.dealer,next.wind,next.honba,next.scores]);
    assert.equal(await v.locator('#ri-round').textContent(),next.label);
    assert.equal(await v.locator('#ri-honba').textContent(),String(next.honba));
    assert.match(await v.locator(`#name-p${next.dealer}`).textContent(),/◆/);
    await wait(v,expected=>expected.every((score,i)=>document.getElementById('name-p'+i).textContent.endsWith(' · '+score)),next.scores.map(s=>s.toLocaleString('ko')+'G'));
    log(`phone and TV advance together to hand ${nextFrame.handNo}, ${next.label}, honba ${next.honba}, same dealer and four carried scores`);
    await p.locator('#tv-launch').tap();await p.locator('#tv-end').tap();await wait(v,()=>document.querySelector('#tv-connection').textContent==='연결이 끝났습니다');
    assert.equal(await p.locator('#opponent-areas').isVisible(),true);
    assert.equal(await p.evaluate(()=>G.round.dealer),1);
    assert.equal(viewerSends,0);assert.equal(await v.evaluate(()=>localStorage.length+sessionStorage.length),0);
    assert.ok(frames.length>5&&frames.every(valid));
    assert.ok(received.filter(s=>/^[su]/.test(s)).length>5);
    const sent=new Set(frames.map(f=>JSON.stringify(f)));
    for(const state of received){
      // The relay also sends a wait marker and remaining session lifetime (ms).
      if(state==='w'||/^t\d{1,7}$/.test(state))continue;
      assert.ok(/^[su]/.test(state)&&sent.has(state.slice(1)),'TV received a frame outside the public publisher stream');
    }
    assert.deepEqual(errors,[]);assert.deepEqual(disallowed,[]);
    log(`manual TV off restores same playable next round; ${frames.length} validated frames, zero viewer writes, external requests or score posts`);
    if(process.env.MJ_FRAME_SAMPLE){const fs=require('node:fs');const f=frames.find(x=>x.seats.some(v=>v.melds.length));fs.writeFileSync(process.env.MJ_FRAME_SAMPLE,JSON.stringify([frames[0],f,final],null,2)+'\n');}
  } finally {await b.close();}
})().catch(e=>{console.error((e.stack||String(e)).replace(/#[a-f0-9]{32}/g,'#[redacted]'));process.exitCode=1;});
