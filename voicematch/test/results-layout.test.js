import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';

const pages=['','ko/','en/','ja/','es/','pt/','tw/','id/'];
for(const locale of pages){
  const html=readFileSync(new URL('../'+locale+'index.html',import.meta.url),'utf8');
  const result=html.match(/<section id="s-result"[\s\S]*?<\/section>/)[0];
  test((locale||'root')+' prioritizes voice stats, songs and activity before daily and social',()=>{
    const order=['r-score','r-sharing','r-gaxis','r-report','r-setlist','r-rank','sl-songs','r-fantrack','r-daily','r-duetcta','r-duet','r-groupcta','r-group','r-req','btn-retry'];
    let end=-1;
    for(const id of order){
      const idx=result.indexOf('id="'+id+'"');
      assert.ok(idx>end,id);end=idx;
    }
    for(const id of ['r-duetcta','r-groupcta','r-duet','r-group'])assert.match(result,new RegExp('id="'+id+'" class="hidden"'));
  });
  test((locale||'root')+' leaves songs and activity accessible and preserves result controls',()=>{
    assert.match(result,/<div role="region" id="r-setlist"/);
    assert.match(result,/<div id="r-fantrack"/);
    assert.match(result,/<details id="r-req" class="result-secondary hidden"><\/details>/);
    const expected=['r-score','r-judge','r-sub','r-rank','r-duet','r-group','r-poolhint','mode-unit-result','mode-badge-result','btn-pool','r-gaxis','r-report','r-addtake','r-rankline','r-daily','r-fantrack','r-setlist','r-duetcta','r-groupcta','r-req','btn-share','btn-threads','btn-x','btn-save','btn-retry','btn-more','r-tip'];
    for(const id of expected)assert.equal([...result.matchAll(new RegExp('id="'+id+'"','g'))].length,1,id+' preserved exactly once');
  });
}
