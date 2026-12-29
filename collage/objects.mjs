import {createRequire} from 'module';const require=createRequire(import.meta.url);import http from 'http';import fs from 'fs';import path from 'path';const pw=require('playwright');
const srv=http.createServer((q,r)=>fs.readFile(path.join(process.cwd(),q.url.split('?')[0]),(e,d)=>{r.writeHead(e?404:200,{'content-type':/js$/.test(q.url)?'text/javascript':/html$/.test(q.url)?'text/html':'application/octet-stream'});r.end(d)})).listen(0,'127.0.0.1',async()=>{
const b=await pw.chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']}),p=await b.newPage();p.on('pageerror',e=>console.log(e.message));p.on('console',m=>m.type()=='error'&&console.log(m.text()));
await p.goto(`http://127.0.0.1:${srv.address().port}/collage/objects.html`);await p.waitForFunction('window.ready');
for(const n of (process.argv[2]||'camera,flowers,chair,bell,heartL,heartR').split(',')){const u=await p.evaluate(n=>shot(n),n);fs.writeFileSync(`out/c/obj/${n}.png`,Buffer.from(u.split(',')[1],'base64'))}
await b.close();srv.close()});
