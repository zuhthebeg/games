import test from 'node:test';
import assert from 'node:assert/strict';
import {register} from 'node:module';
register('./offline-loader.mjs',import.meta.url);
const T=await import('three');
const {attachTrophy,dressTrophy,TROPHIES}=await import('../js/trophy.js');
for(const skin of ['maria','arissa','erika','paladin']){
  test(skin+' headwear sits above the brow, scales to the skull and swaps in place',()=>{
    const model=new T.Group(),head=new T.Bone();
    head.name='mixamorigHead';head.position.y=1.55;head.rotation.x=.35;head.scale.setScalar(.01);
    model.add(head);
    const frame=attachTrophy(model,skin,'crown');
    assert.equal(frame.parent,head);
    for(const {id} of TROPHIES){
      assert.equal(dressTrophy(frame,id),true);
      assert.equal(frame.children.length,1);
      model.updateMatrixWorld(true);
      const box=new T.Box3().setFromObject(frame,true),size=box.getSize(new T.Vector3());
      assert.ok(box.min.y>1.62 && box.max.y<1.94,id+' height '+[box.min.y,box.max.y]);
      assert.ok(size.x<.45 && size.z<.39,id+' span '+[size.x,size.z]);
      assert.ok(Math.abs(box.getCenter(new T.Vector3()).x)<.15,id);
    }
    const last=frame.children[0];
    assert.equal(dressTrophy(frame,'unknown'),false);
    assert.equal(frame.children[0],last);
  });
}
