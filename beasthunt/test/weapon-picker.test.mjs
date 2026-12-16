import test from 'node:test';
import assert from 'node:assert/strict';
import {huntWeapon} from '../js/data.js';

function pick(mon, ids, wp={}, current=ids[0]){
  const save={we:{gs:current},wo:{gs:ids,bow:['fire15']},wp:{gs:wp,bow:{fire15:10}}};
  const snapshot=structuredClone(save);
  const n=huntWeapon(save,'gs',mon);
  assert.deepEqual(save,snapshot);
  return n.id;
}
test('only owned nodes in the tapped family: weakness beats even top raw',()=>{
  assert.equal(pick('bramble',['iron1','raw15','fire4','fire7']), 'fire7');
  assert.equal(pick('bramble',['iron1']), 'iron1');
});
test('both weak lines compete on multiplier and per-node reinforcement',()=>{
  const ids=['raw15','fire15','thunder15'];
  assert.equal(pick('mammoth',ids),'fire15');
  assert.equal(pick('mammoth',ids,{thunder15:10}),'thunder15');
  assert.equal(pick('hydra',['fire15','ice15','poison15'],{fire15:10}),'ice15');
});
test('no matching weakness: compare direct damage including raw and resistance; keep ties',()=>{
  assert.equal(pick('legacy_frost',['ice15','raw15'],{ice15:10}),'raw15');
  assert.equal(pick('bramble',['thunder15','ice15'],{},'ice15'),'ice15');
  assert.equal(pick('bramble',['thunder15','ice15'],{ice15:6}),'ice15');
});
