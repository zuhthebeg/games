const {chromium}=require('playwright'),path=require('node:path')
module.exports=async function local(task){
 const browser=await chromium.launch({args:['--enable-unsafe-swiftshader','--disable-background-timer-throttling','--disable-renderer-backgrounding']})
 const url='https://beacon.test/beacon/'
 async function page(opts){
  const p=await browser.newPage(opts)
  await p.route('**/*',route=>{
   let name=new URL(route.request().url()).pathname
   if(name.endsWith('/'))name+='index.html'
   if(!/^\/(beacon\/[\w./-]+|beasthunt\/vendor\/three(\.core|\.module)\.min\.js|lib\/multiplayer\.js)$/.test(name))return route.abort()
   const file=path.join(__dirname,'../..',name)
   return route.fulfill({path:file,contentType:({'.html':'text/html','.css':'text/css','.svg':'image/svg+xml','.mp3':'audio/mpeg'})[path.extname(name)]||'application/javascript'})
  })
  return p
 }
 try{await task({newPage:page},url)}finally{await browser.close()}
}
