import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';import vm from 'node:vm';const root=new URL('../',import.meta.url),html=fs.readFileSync(new URL('index.html',root),'utf8');
test('Taiwan title description and OG include Chinese artists',()=>{const h=fs.readFileSync(new URL('tw/index.html',root),'utf8');for(const r of [/<title>([^<]+)</,/<meta name="description" content="([^"]+)"/,/<meta property="og:title" content="([^"]+)"/,/<meta property="og:description" content="([^"]+)"/])assert.match(h.match(r)[1],/華語/);});
test('lineup count derives from singers and Taiwan includes C-pop artists',()=>{const src=html.slice(html.indexOf('const PREVIEW='),html.indexOf('for(let i=0;i<14;i++)'));const box={},window={_singersCache:Array(601).fill({})},ctx=vm.createContext({LANG:'tw',window,$:()=>box,setTimeout(){},ensureSingers:async()=>window._singersCache});vm.runInContext(src,ctx);vm.runInContext('drawLineup()',ctx);assert.match(box.innerHTML,/Σ 601/);assert.match(box.innerHTML,/周杰倫|蔡依林/);window._singersCache=[];vm.runInContext('drawLineup()',ctx);assert.doesNotMatch(box.innerHTML,/Σ |\+400/);assert.doesNotMatch(src,/559|\+400/);});
test('Traditional Chinese match, image and share copy do not assume a K-pop result',()=>{
  const tw=vm.runInNewContext(fs.readFileSync(new URL('i18n.js',root),'utf8')+'\nI18N.tw');
  for(const label of [tw.judge,tw.cardJudge,tw.shareText('A-Lin',97)]){
    assert.doesNotMatch(label,/k[- ]?pop/i);
    assert.match(label,/聲音/);
  }
  assert.match(tw.shareText('A-Lin',97),/A-Lin.*97分/);
});
