import assert from 'node:assert/strict';
import {test} from 'node:test';
import {readFile,readdir} from 'node:fs/promises';
import {heights,points,cell,route} from './vendor/ridge/world.js';
const {instance:{exports:g}}=await WebAssembly.instantiate(await readFile('dist/ridge.wasm'),{env:{abort(){throw new Error('Wasm abort');}}});
const gems=points.slice(1).map(cell);
function setup(){heights.forEach((h,i)=>g.loadHeight(i,h));gems.forEach((c,i)=>g.loadGoal(i,c));g.start(cell(points[0]));}
test('Wasm: 60 ângulos, volta completa e rotação reversa sem mudar a posição',()=>{
 setup();const start=g.cell();
 for(let i=0;i<60;i++){assert.equal(g.viewAngle(),i);g.tick(64);}
 assert.equal(g.viewAngle(),0);assert.equal(g.cell(),start);g.tick(66);assert.equal(g.viewAngle(),59);
});
test('Wasm: percorre a rota oficial, cruza água e coleta sete cristais uma vez',()=>{
 setup();const inputs={up:8,down:4,left:2,right:1};let river=false;
 for(const step of route()){
  const old=g.cell();g.tick(inputs[step]);assert.notEqual(g.cell(),old);
  river ||= g.heightAt(g.cell())===0;
  for(let i=0;i<7;i++)g.tick(0);
 }
 assert(river);assert.equal(g.gemMask(),127);assert.equal(g.cell(),gems.at(-1));
 g.reset();assert.equal(g.gemMask(),0);assert.equal(g.cell(),cell(points[0]));
});
test('Wasm: salto é transitório e obstáculos não movem a raposa',()=>{
 setup();const target=g.cell()+1;g.loadHeight(target,255);g.tick(1);assert.equal(g.cell(),target-1);
 g.tick(128);assert.equal(g.jumping(),32);for(let i=0;i<32;i++)g.tick(0);assert.equal(g.jumping(),0);
});
test('a saída web contém as 60 vistas da exportação NES, a raposa e atribuição',async()=>{
 assert.equal((await readdir('dist/site/ridge')).length,61);
 const scene=await readFile('dist/site/ridge/0.png');
 assert.equal(scene.readUInt32BE(16),768);assert.equal(scene.readUInt32BE(20),512);
 assert.notDeepEqual(scene,await readFile('dist/site/ridge/15.png'));
 assert.match(await readFile('dist/site/LICENCA-RIDGE.txt','utf8'),/Copyright \(c\) 2026 Luis Montes/);
});

test('o build publica só a versão de 60 vistas e o contexto canônico',async()=>{
 const published=await readdir('dist/site');
 assert.deepEqual(published.sort(),['LICENCA-RIDGE.txt','icon-192.png','icon-512.png','index.html','llms.txt','manifest.webmanifest','pwa-register.js','ridge','ridge-ui.js','sw.js']);
 const html=await readFile('dist/site/index.html','utf8');
 assert.match(html,/60 vistas/);
 assert.doesNotMatch(html,/prototipo\.html/);
 const guide=await readFile('dist/site/llms.txt','utf8');
 assert.match(guide,/60 vistas/);
 assert.match(guide,/sete cristais/);
 assert.match(guide,/aloisiocosta-professor\/vale-em-quatro/);
});
