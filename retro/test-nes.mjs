import assert from 'node:assert/strict';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {route,cell,points,heights} from '../vendor/ridge/world.js';
if(!process.env.ROMDEVTOOLS_DIR)throw Error('Indique ROMDEVTOOLS_DIR para a instalação externa de romdevtools.');
const tool=pathToFileURL(resolve(process.env.ROMDEVTOOLS_DIR)+'/');
const {buildToolRegistry,runTool}=await import(new URL('src/http/tool-registry.js',tool));
const {clearHost}=await import(new URL('src/mcp/state.js',tool));
const key='ridge-mmc5-ci', registry=buildToolRegistry(key);
async function call(name,args){const r=await runTool(registry.get(name),args,key);if(!r.ok)throw Error(r.error);return r.result;}
const step=(frames,...keys)=>({frames,input:{ports:[Object.fromEntries(keys.map(k=>[k,true]))]}});
const seq=(...steps)=>call('input',{op:'sequence',steps});
const state=async()=>Buffer.from((await call('memory',{op:'read',region:'system_ram',offset:0,length:8,inline:true})).hex,'hex');
try {
 await call('loadMedia',{platform:'nes',path:resolve('dist/retro/expedicao-ridge-nes-mmc5.nes')});
 await seq(step(150));
 const start=cell(points[0]);
 let b=await state();assert.equal(b.readUInt16LE(0),start);assert.equal(b[2],0);
 let last=0, turns=0;
 for(let i=0;i<500&&turns<60;i++){
  await seq(step(1,'b'));b=await state();
  if(b[2]!==last){assert.equal(b[2],(last+1)%60);last=b[2];turns++;}
 }
 assert.equal(turns,60);assert.equal(last,0);assert.equal(b.readUInt16LE(0),start);
 await seq(step(24));
 let expected=start, wet=false;
 for(const [i,d] of route().entries()){
  expected+={up:-32,down:32,left:-1,right:1}[d];
  await seq(step(8,d));b=await state();
  assert.equal(b.readUInt16LE(0),expected,'passo '+i+' '+d);
  wet ||= heights[expected]===0;
 }
 await seq(step(32));
 assert(wet);assert.equal((await state())[4],127);
 console.log('NES FCEUmm: ROM MMC5 inicializa, 60 ângulos e sete cristais pela rota original.');
}finally{await clearHost(key);}
