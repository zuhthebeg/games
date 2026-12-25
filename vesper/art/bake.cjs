const {chromium}=require('playwright'),fs=require('node:fs')
;(async()=>{
 const key=process.env.MAUL?"maul":"warden"
 let b=await chromium.launch({args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']})
 try{
 const p=await b.newPage();p.on('pageerror',console.error);p.on('console',m=>{if(m.type()==='error')console.log(m.text().slice(0,440))})
 await p.goto((process.argv[2]||'http://127.0.0.1:18161')+'/vesper/art/atlas.html?'+key)
 await p.waitForFunction(()=>window.bake!==undefined)
 if(!process.env.SWEEPS)fs.writeFileSync('vesper/assets/'+key+'-portrait.webp',Buffer.from(await p.evaluate(()=>portrait()),'base64'))
 if(process.env.PORTRAIT)return
 if(!process.env.SWEEPS&&key==='maul')fs.writeFileSync('vesper/js/maul-arcs.mjs','// MAUL=1 node vesper/art/bake.cjs\nexport default '+JSON.stringify(await p.evaluate(()=>paths()))+'\n')
 if(process.env.ARCS)return
 let index=process.env.SWEEPS?JSON.parse(fs.readFileSync('vesper/assets/'+key+'.json')):{},i=0,frames=0
 for(let actions of [['idle','run','hurt','fall'],['slash','backhand'],['cleave','roll']]){
 if(process.env.SWEEPS&&i!==1){i++;continue}
 const {layout,h,clips,src}=await p.evaluate(a=>bake(a),actions)
 let file=key+i+'.webp';i++
 for(let [key,f] of Object.entries(layout)){frames+=f.length;index[key]={file,frames:f}}
 console.log(file,h,frames,clips)
 fs.writeFileSync('vesper/assets/'+file,Buffer.from(src,'base64'))
 }
 fs.writeFileSync('vesper/assets/'+key+'.json',JSON.stringify(index))
 }finally{await b.close()}
})()
