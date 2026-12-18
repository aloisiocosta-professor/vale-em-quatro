import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {resolve,sep} from 'node:path';
import {chromium} from 'playwright-core';
const root=resolve('dist/site');
const types={html:'text/html',png:'image/png',js:'text/javascript',webmanifest:'application/manifest+json',txt:'text/plain'};
const server=createServer(async(req,res)=>{
 try {
  const path=new URL(req.url,'http://localhost').pathname;
  if(!path.startsWith('/vale-em-quatro/'))throw Error('not found');
  const file=resolve(root,path.slice('/vale-em-quatro/'.length)||'index.html');
  if(!file.startsWith(root+sep))throw Error('not found');
  res.setHeader('Content-Type',types[file.split('.').at(-1)] || 'application/octet-stream');
  res.end(await readFile(file));
 } catch {res.writeHead(404).end();}
});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH??'/usr/bin/chromium',headless:true,args:['--no-sandbox']});
try {
 const context=await browser.newContext({viewport:{width:390,height:844},hasTouch:true,isMobile:true});
 const page=await context.newPage();
 const url='http://127.0.0.1:'+server.address().port+'/vale-em-quatro/';
 await page.goto(url);
 const manifest=await (await page.request.get(url+'manifest.webmanifest')).json();
 assert.equal(manifest.display,'standalone'); assert.equal(manifest.start_url,'./');
 for(const n of [192,512]){
  const icon=await (await page.request.get(url+'icon-'+n+'.png')).body();
  assert.equal(icon.readUInt32BE(16),n); assert.equal(icon.readUInt32BE(20),n);
 }
 await page.getByText('Pronto para jogar offline neste navegador.',{exact:true}).waitFor();
 await page.waitForFunction(()=>!!navigator.serviceWorker.controller);
 await context.setOffline(true);
 await page.reload();
 await page.getByText('0/7 cristais',{exact:true}).waitFor();
 const last=await page.evaluate(async()=> (await fetch('./ridge/59.png')).ok);
 assert(last);
 const before=await page.locator('canvas').screenshot();
 await page.keyboard.down('b');await page.waitForTimeout(330);await page.keyboard.up('b');
 assert.notDeepEqual(await page.locator('canvas').screenshot(),before);
 console.log('PWA: instala cache no subdiretório, recarrega offline e gira câmera offline.');
} finally {await browser.close();await new Promise(r=>server.close(r));}
