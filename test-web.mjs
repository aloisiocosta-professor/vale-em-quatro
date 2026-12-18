import assert from 'node:assert/strict';
import {chromium} from 'playwright-core';
import {pathToFileURL} from 'node:url';
import {resolve} from 'node:path';
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH??'/usr/bin/chromium',headless:true,args:['--no-sandbox']});
try {
 const page=await browser.newPage({viewport:{width:390,height:844},deviceScaleFactor:1,hasTouch:true,isMobile:true});
 const errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 await page.goto(pathToFileURL(resolve('dist/vale-em-quatro.html')).href);
 const status=page.getByRole('status');
 const turn=page.getByRole('button',{name:/Girar/});
 const collect=page.getByRole('button',{name:/Coletar/});
 await turn.waitFor();
 await page.waitForFunction(()=>document.querySelector('#status').textContent.startsWith('Norte'));
 assert.match(await status.textContent(),/Norte.*0\/4/);
 const before=await page.locator('canvas').screenshot();
 await collect.tap();
 await collect.tap();
 assert.match(await status.textContent(),/Norte.*1\/4/);
 await turn.tap();
 await page.waitForFunction(()=>document.querySelector('#status').textContent.startsWith('Leste'));
 assert.notDeepEqual(await page.locator('canvas').screenshot(),before);
 for(let i=0;i<3;i++){await collect.tap();if(i<2)await turn.tap();}
 assert.match(await status.textContent(),/Oeste.*4\/4.*Vale completo/);
 await page.screenshot({path:'dist/web-vitoria.png'});
 await turn.tap();
 assert.match(await status.textContent(),/Norte.*4\/4/);
 await page.getByRole('button',{name:/Recomeçar/}).tap();
 assert.match(await status.textContent(),/Norte.*0\/4/);
 await page.locator('h1').click();
 await page.keyboard.press('b');
 assert.match(await status.textContent(),/Leste.*0\/4/);
 assert.deepEqual(errors,[]);
 assert(await page.evaluate(()=>document.documentElement.scrollWidth===innerWidth));
 console.log('Chromium mobile (390px): toque, teclado, vitória, reinício e mudança visual OK.');
} finally {await browser.close();}
