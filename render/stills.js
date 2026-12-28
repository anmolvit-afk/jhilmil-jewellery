// node stills.js jobs.json outdir [part/of] [name,name]   Photographs each piece with the same renderer the website uses live
const fs=require('fs'),path=require('path'),{chromium}=require('playwright');
const[,,file,out,part='0/1',only]=process.argv,[k,n]=part.split('/').map(Number);fs.mkdirSync(out,{recursive:true});
const jobs=JSON.parse(fs.readFileSync(file)).filter(j=>!only||only.split(',').includes(j.name)).filter((_,i)=>i%n===k);
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']}),p=await b.newPage();p.on('pageerror',e=>console.log('ERR',e.message));p.on('console',m=>/Shader Error|INVALID/.test(m.text())&&console.log('ERR',m.text().slice(0,300)));
 await p.setContent('<body>');await p.addScriptTag({path:path.join(__dirname,'../jewel.bundle.js')});
 for(const j of jobs){const t=Date.now(),d=await p.evaluate(j=>Jewel.shot(j),j);fs.writeFileSync(path.join(out,j.name+(/png/.test(j.type)?'.png':'.webp')),Buffer.from(d.split(',')[1],'base64'));console.log('DONE',j.name,((Date.now()-t)/1000).toFixed(0))}
 await b.close()})();
