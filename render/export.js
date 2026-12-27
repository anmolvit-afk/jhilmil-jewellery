// node export.js jobs.json outdir  Writes each piece as plain geometry for photo.py
const fs=require('fs'),http=require('http'),path=require('path'),{chromium}=require('playwright');
const jobs=JSON.parse(fs.readFileSync(process.argv[2])),out=process.argv[3];fs.mkdirSync(out,{recursive:true});
const srv=http.createServer((q,r)=>{if(q.url==='/'){r.setHeader('content-type','text/html');return r.end('<body><script type="module">import*as J from"/jewel.js";window.J=J</script>')}
 r.setHeader('content-type','text/javascript');fs.createReadStream(path.join(__dirname,'..',path.normalize(q.url))).on('error',()=>{r.statusCode=404;r.end()}).pipe(r)}).listen(0,async()=>{
 const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']}),p=await b.newPage();p.on('pageerror',e=>console.log('ERR',e.message));await p.goto(`http://127.0.0.1:${srv.address().port}/`);await p.waitForFunction('window.J');
 for(const j of jobs){const d=await p.evaluate(j=>{const R=window.R||=J.renderer(),w=j.w||900,h=j.h||1125,s=J.build(R,{...j,w,h});s.aim(j.yaw,j.pitch,j.zoom);s.S.updateMatrixWorld(true);s.cam.updateMatrixWorld(true);
   const b64=a=>{const u=new Uint8Array(a.buffer,a.byteOffset,a.byteLength);let t='';for(let i=0;i<u.length;i+=32768)t+=String.fromCharCode(...u.subarray(i,i+32768));return btoa(t)};const parts=[];let cloth=null;const seen=new Map(),geo=[];
   const put=g=>{if(seen.has(g.id))return seen.get(g.id);const i=g.index?new Uint32Array(g.index.array):null;geo.push({p:b64(new Float32Array(g.attributes.position.array)),n:b64(new Float32Array(g.attributes.normal.array)),i:i&&b64(i),uv:g===cloth?.g?b64(new Float32Array(g.attributes.uv.array)):null});seen.set(g.id,geo.length-1);return geo.length-1};
   s.S.traverse(o=>{if(o.isInstancedMesh)parts.push({g:put(o.geometry),m:o.material.name,x:b64(new Float32Array(o.userData.mir?o.instanceMatrix.array.map((v,i)=>i%4?v:-v):o.instanceMatrix.array))});else if(o.isMesh&&o.material.map){cloth={g:o.geometry};const k=o.material;cloth={g:put(o.geometry),at:o.position.toArray(),map:k.map.image.toDataURL(),mask:k.metalnessMap.image.toDataURL()}}});
   const r={w,h,parts,geo,cloth,cam:s.cam.matrixWorld.toArray(),d:s.d/(j.zoom||1),q:s.q,c:[s.cx,-s.cy]};s.free();return r},j);
  fs.writeFileSync(path.join(out,j.name+'.json'),JSON.stringify({name:j.name,plain:!!j.plain,bg:j.bg,type:j.type,...d}));console.log(j.name,d.parts.length,d.geo.length)}
 await b.close();srv.close()});
