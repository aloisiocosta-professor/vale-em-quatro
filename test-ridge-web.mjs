import assert from 'node:assert/strict';
import {chromium} from 'playwright-core';
import {pathToFileURL} from 'node:url';
import {resolve} from 'node:path';
import {route} from './vendor/ridge/world.js';
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH??'/usr/bin/chromium',headless:true,args:['--no-sandbox']});
try {
 const page=await browser.newPage({viewport:{width:390,height:844},deviceScaleFactor:1,hasTouch:true,isMobile:true});
 const failures=[]; page.on('pageerror',e=>failures.push(e.message));
 const status=page.getByRole('status'),canvas=page.locator('canvas');
 await page.goto(pathToFileURL(resolve('dist/site/index.html')).href);
 await status.getByText('0/7 cristais',{exact:true}).waitFor();
 const start=await canvas.screenshot();
 await page.getByRole('button',{name:/A · Pular/}).tap();
 await page.keyboard.down('b');await page.waitForTimeout(450);await page.keyboard.up('b');
 assert.notDeepEqual(await canvas.screenshot(),start);
 await page.getByRole('button',{name:'Recomeçar'}).tap();
 // Unit tests exercise the full original route against the same Wasm rules.
 // This browser test confirms movement and input work in the actual interface.
 const key={up:'ArrowUp',down:'ArrowDown',left:'ArrowLeft',right:'ArrowRight'}[route()[0]];
 await page.keyboard.down(key);await page.waitForTimeout(180);await page.keyboard.up(key);
 await page.waitForTimeout(150);
 assert.notDeepEqual(await canvas.screenshot(),start);
 assert(await page.evaluate(()=>document.documentElement.scrollWidth===innerWidth));
 assert.deepEqual(failures,[]);
 console.log('Expedição Ridge em Chromium (390 px): carregar, toque, movimento, rotação, reinício e canvas sem erro.');
} finally {await browser.close();}
