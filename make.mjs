import {writeFileSync} from 'node:fs';
import { maps, chr, colors, angles } from './scenes.mjs';
const tiles=new Uint8Array(8192);
chr.forEach((tile,i)=>tile.forEach((row,y)=>[0,1].forEach(bit=> {
 tiles[i*16+y+8*bit]=[...row].reduce((n,p)=>(n<<1)|((Number(p)>>bit)&1),0);
})));
writeFileSync('nes/tiles.chr',tiles);
writeFileSync('nes/views.bin',Buffer.from(maps.flat()));
