import {createRequire} from 'module';const require=createRequire(import.meta.url);
import http from 'http';import fs from 'fs';import path from 'path';
const pw=require('playwright');
const [,,m,dir,spec,wk='1',size='1920x1080']=process.argv;fs.mkdirSync(dir,{recursive:true});
let fr=[];for(const s of spec.split(',')){const [a,b]=s.split('-').map(Number);for(let i=a;i<=(b??a);i++)fr.push(i)}
const T={'.js':'text/javascript','.html':'text/html','.jpg':'image/jpeg','.png':'image/png',".webp":"image/webp",".json":"application/json"};
const srv=http.createServer((q,r)=>{const p=path.join(process.cwd(),decodeURIComponent(q.url.split('?')[0]));fs.readFile(p,(e,d)=>{if(e){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':T[path.extname(p)]||'application/octet-stream'});r.end(d)})}).listen(0,'127.0.0.1');
await new Promise(r=>srv.once('listening',r));const port=srv.address().port;const t0=Date.now();let done=0;
await Promise.all([...Array(+wk)].map(async()=>{const b=await pw.chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});const p=await b.newPage();p.on('console',x=>['error','warning'].includes(x.type())&&!/GPU stall|GL Driver|favicon|404/.test(x.text())&&console.log(x.text().slice(0,900)));p.on('pageerror',e=>{console.log('ERR',e.stack.slice(0,500));});
 await p.goto(`http://127.0.0.1:${port}${m[0]=="/"?m:"/index.html?m="+m}`);await p.waitForFunction('window.ready',null,{timeout:90000});
 while(fr.length){const f=fr.shift();const u=await p.evaluate(f=>frame(f),f);fs.writeFileSync(`${dir}/${String(f).padStart(4,'0')}.jpg`,Buffer.from(u.split(',')[1],'base64'));done++}
 await b.close()}));console.log(done,'frames',((Date.now()-t0)/1000).toFixed(1),'s');srv.close();
