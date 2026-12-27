// node run.js jobs.json outdir [workers]
const fs=require('fs'),http=require('http'),path=require('path'),{chromium}=require('playwright');
const jobs=JSON.parse(fs.readFileSync(process.argv[2])),out=process.argv[3],N=+process.argv[4]||2;fs.mkdirSync(out,{recursive:true});
const srv=http.createServer((q,r)=>{const u=q.url;if(u==='/'){r.setHeader('content-type','text/html');return r.end('<body><script type="module">import{shot}from"/jewel.js";window.shot=shot;window.ok=1</script>')}
 const f=path.join(__dirname,"..",path.normalize(u));r.setHeader('content-type','text/javascript');fs.createReadStream(f).on('error',()=>{r.statusCode=404;r.end()}).pipe(r)}).listen(0,async()=>{
 await Promise.all([...Array(N)].map(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']}),p=await b.newPage();p.on('pageerror',e=>console.log('ERR',e.message));p.on('console',m=>m.type()==='error'&&console.log(m.text()));await p.goto(`http://127.0.0.1:${srv.address().port}/`);await p.waitForFunction('window.ok');
  for(let j;j=jobs.shift();){const t=Date.now();try{const d=await p.evaluate(j=>shot(j),j);fs.writeFileSync(path.join(out,j.name+(j.type?'.png':'.webp')),Buffer.from(d.split(',')[1],'base64'));console.log(j.name,Date.now()-t)}catch(e){console.log('ERR',j.name,e.message.slice(0,300))}}
  await b.close()}));srv.close()});
