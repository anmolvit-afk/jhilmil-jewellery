// Copies the shop into www/ for the app, with its fonts, so it opens without a connection
const fs=require('fs'),path=require('path'),root=path.join(__dirname,'..'),out=path.join(__dirname,'www');
(async()=>{fs.rmSync(out,{recursive:true,force:true});fs.mkdirSync(out+'/fonts',{recursive:true});fs.cpSync(root+'/img',out+'/img',{recursive:true});fs.copyFileSync(root+'/jewel.bundle.js',out+'/jewel.bundle.js');fs.copyFileSync(root+'/privacy.html',out+'/privacy.html');
 let h=fs.readFileSync(root+'/index.html','utf8');const url=h.match(/https:\/\/fonts\.googleapis\.com\/css2[^"]+/)[0].replace(/&amp;/g,'&');
 const get=async u=>{const r=await fetch(u,{headers:{'user-agent':'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Safari/537.36'}});if(!r.ok)throw Error(r.status+' '+u);return r};
 let css=await(await get(url)).text(),i=0;const seen={};for(const u of new Set(css.match(/https:\/\/fonts\.gstatic\.com[^)]+/g))){const f='fonts/'+(i++)+'.woff2';fs.writeFileSync(path.join(out,f),Buffer.from(await(await get(u)).arrayBuffer()));css=css.split(u).join(f)}
 fs.writeFileSync(out+'/fonts.css',css);
 h=h.replace('width=device-width,initial-scale=1','width=device-width,initial-scale=1,viewport-fit=cover').replace(/<link rel="preconnect"[^>]*>\s*/g,'').replace(/<link[^>]*fonts\.googleapis\.com\/css2[^>]*>/,'<link rel="stylesheet" href="fonts.css"><link rel="stylesheet" href="app.css">').replace('</body>','<script src="app.js"></script></body>');
 if(/googleapis|gstatic/.test(h))throw Error('still loads fonts from the web');fs.writeFileSync(out+'/index.html',h);for(const f of['app.css','app.js'])fs.copyFileSync(path.join(__dirname,'src',f),path.join(out,f));console.log('www ready,',i,'fonts')})();
