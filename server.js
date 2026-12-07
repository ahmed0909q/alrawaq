// سيرفر محلي بسيط بدون مكتبات: node server.js ثم افتح http://localhost:3000
const http=require('http'),fs=require('fs'),path=require('path');
const ROOT=path.join(__dirname,'public');
const T={'.html':'text/html; charset=utf-8','.css':'text/css','.js':'text/javascript','.png':'image/png','.jpg':'image/jpeg','.jpeg':'image/jpeg','.webp':'image/webp','.svg':'image/svg+xml','.json':'application/json'};
http.createServer((q,r)=>{
  let u;try{u=decodeURIComponent(q.url.split('?')[0])}catch(e){r.writeHead(400);return r.end()}
  if(u.endsWith('/'))u+='index.html';
  const f=path.join(ROOT,path.normalize(u));
  if(!f.startsWith(ROOT)){r.writeHead(403);return r.end()}
  fs.readFile(f,(e,d)=>{if(e){r.writeHead(404);return r.end('404')}r.writeHead(200,{'Content-Type':T[path.extname(f)]||'application/octet-stream'});r.end(d)});
}).listen(process.env.PORT||3000,()=>console.log("running"));
