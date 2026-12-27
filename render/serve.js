// Preview the site: node render/serve.js, then open http://localhost:8080
const h=require('http'),f=require('fs'),p=require('path'),r=p.join(__dirname,'..'),t={'.html':'text/html','.js':'text/javascript','.webp':'image/webp','.png':'image/png'};
h.createServer((q,s)=>{let u=p.normalize(decodeURIComponent(q.url.split('?')[0]));if(u.endsWith('/'))u+='index.html';s.setHeader('content-type',t[p.extname(u)]||'text/plain');f.createReadStream(p.join(r,u)).on('error',()=>{s.statusCode=404;s.end()}).pipe(s)}).listen(process.env.PORT||8080);
