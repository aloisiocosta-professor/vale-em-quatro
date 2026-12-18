import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {resolve} from 'node:path';
const {instance:{exports:w}}=await WebAssembly.instantiate(await readFile('dist/core.wasm'),{env:{abort(){throw Error('Wasm abort');}}});
const root=new URL('./',import.meta.resolve('romdevtools/package.json'));
const {buildToolRegistry,runTool}=await import(new URL('src/http/tool-registry.js',root));
const {clearHost}=await import(new URL('src/mcp/state.js',root));
const session='vale-em-quatro', registry=buildToolRegistry(session);
const call=async(n,a)=>{const r=await runTool(registry.get(n),a,session);if(!r.ok)throw Error(r.error);return r.result;};
const frame=(frames,device={})=>({frames,input:{ports:[device]}});
const tests=[
 [null,0,0],['a',0,1],['a',0,1],['b',1,1],['a',1,3],['b',2,3],['a',2,7],['b',3,7],['a',3,15],['b',0,15],['start',0,0],
];
try {
 await call('loadMedia',{platform:'nes',path:resolve('dist/vale-em-quatro.nes')});
 await call('input',{op:'sequence',steps:[frame(100)]});
 for(const [key,angle,gems] of tests){
  if(key){
   w[{a:'collect',b:'turn',start:'reset'}[key]]();
   await call('input',{op:'sequence',steps:[frame(15,{[key]:true}),frame(8)]});
  }
  const as=[w.angle(),w.found()];
  const ramResult=await call('memory',{op:'read',region:'system_ram',offset:0,length:2});
  const nes=[...Buffer.from(ramResult.hex,'hex')];
  assert.deepEqual(as,[angle,gems],'Wasm: '+key);
  assert.deepEqual(nes,as,'NES: '+key);
  console.log(key??'boot',JSON.stringify(nes));
  if(!key)await call('frame',{op:'screenshot',path:resolve('dist/nes-norte.png')});
  if(key==='b'&&angle===1)await call('frame',{op:'screenshot',path:resolve('dist/nes-leste.png')});
 }
 console.log('11 estados idênticos no NES e Wasm');
} finally {await clearHost(session);}
