const http=require('node:http'),fs=require('node:fs'),path=require('node:path')
const root=path.resolve(__dirname,'..')
const server=http.createServer((req,res)=>{
 if(req.url==='/lib/multiplayer.js'){res.setHeader('Content-Type','text/javascript');fs.createReadStream(path.join(root,'../lib/multiplayer.js')).pipe(res);return}
 let file=path.resolve(root,'.'+new URL(req.url,'http://localhost').pathname.replace(/^\/vesper/,'').replace(/\/$/,'/index.html'))
 if(!file.startsWith(root+path.sep)||!fs.existsSync(file)){res.writeHead(404).end();return}
 res.setHeader('Content-Type',({'.css':'text/css','.html':'text/html; charset=utf-8','.mjs':'text/javascript','.webp':'image/webp','.json':'application/json'})[path.extname(file)]||'application/octet-stream')
 fs.createReadStream(file).pipe(res)
})
module.exports=server
