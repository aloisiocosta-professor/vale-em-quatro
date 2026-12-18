import assert from 'node:assert/strict';
import {mkdir, readFile, writeFile} from 'node:fs/promises';
import {execFileSync} from 'node:child_process';
import {resolve} from 'node:path';
import {makeProject} from '../vendor/ridge/nes.js';
import {heights, points, cell} from '../vendor/ridge/world.js';

/** Compila dois alvos distintos com ca65/ld65/cl65 no PATH. */
const temp=resolve('dist/retro-build'), deliver=resolve('dist/retro');
await mkdir(temp,{recursive:true}); await mkdir(deliver,{recursive:true});
const cmd=(ex,args)=>execFileSync(ex,args,{cwd:temp,stdio:'inherit'});
const project=makeProject();
for(const [file,data] of Object.entries(project.files))await writeFile(resolve(temp,file),data);
await writeFile(resolve(temp,'ridge.s'),project.asm);
await writeFile(resolve(temp,'ridge.cfg'),project.cfg);
cmd('ca65',['ridge.s','-o','ridge.o']);
cmd('ld65',['-C','ridge.cfg','ridge.o','-o',resolve(deliver,'expedicao-ridge-nes-mmc5.nes')]);
const rom=await readFile(resolve(deliver,'expedicao-ridge-nes-mmc5.nes'));
assert.equal(rom.subarray(0,4).toString('hex'),'4e45531a');
assert.equal((rom[6]>>4)|(rom[7]&240),5);
assert.equal(rom.length,16+64*16384+32*8192);

const terrain=Array.from(heights), goals=points.slice(1).map(cell);
const array=(name,values)=>'const unsigned char '+name+'[]={'+values.join(',')+'};';
await writeFile(resolve(temp,'terrain.c'),[
 array('terrain',terrain),array('gems_lo',goals.map(c=>c&255)),
 array('gems_hi',goals.map(c=>c>>8)),
 array('directions',Array.from({length:60},(_,v)=>4*Math.round(v*8/60))),
 'const unsigned int spawn_cell='+cell(points[0])+';',
].join('\n')+'\n');
await writeFile(resolve(temp,'sim.c'),await readFile('retro/sim.c'));
await writeFile(resolve(temp,'sim-core.s'),await readFile('retro/sim-core.s'));
cmd('cl65',['-t','sim6502','-O','-o',resolve(deliver,'expedicao-ridge-sim6502'),'sim.c','terrain.c','sim-core.s']);
console.log('NES MMC5 e sim6502 compilados.');
