const {chromium}=require('playwright'),assert=require('node:assert/strict')
;(async()=>{
 let b=await chromium.launch({args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']})
 try{
 let p=await b.newPage({viewport:{width:1120,height:640}}),errors=[]
 p.on('pageerror',e=>errors.push(String(e)));p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,900))})
 await p.goto((process.argv[2]||'http://127.0.0.1:18161')+'/vesper/test/rig.html')
 await p.waitForFunction(()=>window.report,null,{timeout:5000}).catch(()=>{})
 let a=await p.evaluate(()=>window.report)
 console.log({a,errors});assert.deepEqual(errors,[]);assert.ok(a.lit>10000&&a.calls<=4&&a.minY>=0&&a.error<.001&&a.span.slash>2&&a.span.backhand>2&&a.gl===0)
 }finally{await b.close()}
})()
