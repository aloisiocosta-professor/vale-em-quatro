import './make.mjs';
import {readFile,writeFile,mkdir} from 'node:fs/promises';
const root = new URL('./',import.meta.resolve('romdevtools/package.json'));
const {buildAsm}=await import(new URL('src/toolchains/cc65/cc65.js',root));
const r=await buildAsm({target:'nes',source:await readFile('nes/main.s','utf8'),linkerConfig:await readFile('nes/nrom.cfg','utf8'),
 binaryIncludes:Object.fromEntries(await Promise.all(['views.bin','tiles.chr'].map(async n=>[n,await readFile('nes/'+n)])))});
if(r.exitCode!==0||!r.binary)throw Error(r.log);
await mkdir('dist',{recursive:true});
await writeFile('dist/vale-em-quatro.nes',r.binary);
console.log('ca65 / ld65:', r.binary.length,'bytes');
