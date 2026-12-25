const {chromium}=require('playwright'),fs=require('node:fs')
;(async()=>{
 let b=await chromium.launch({args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']})
 try{
 const p=await b.newPage();p.on('pageerror',console.error);p.on('console',m=>{if(m.type()==='error')console.log(m.text().slice(0,440))})
 await p.goto((process.argv[2]||'http://127.0.0.1:18161')+'/vesper/art/atlas.html')
 await p.waitForFunction(()=>window.bake!==undefined)
 let index={},i=0,frames=0
 for(let actions of [['idle','run','hurt','fall'],['slash','backhand'],['cleave','roll']]){
 const {layout,h,clips,src}=await p.evaluate(a=>bake(a),actions)
 let file='warden'+i+'.webp';i++
 for(let [key,f] of Object.entries(layout)){frames+=f.length;index[key]={file,frames:f}}
 console.log(file,h,frames,clips)
 fs.writeFileSync('vesper/assets/'+file,Buffer.from(src,'base64'))
 }
 fs.writeFileSync('vesper/assets/warden.json',JSON.stringify(index))
 }finally{await b.close()}
})()
