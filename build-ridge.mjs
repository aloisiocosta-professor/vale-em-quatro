import {createHash} from 'node:crypto';
import {mkdir,readFile,writeFile,copyFile,rm} from 'node:fs/promises';
import {deflateSync,crc32} from 'node:zlib';
import {makeProject} from './vendor/ridge/nes.js';
import {heights,points,cell,fox} from './vendor/ridge/world.js';
/** Raiz regenerável do site; mantém somente arquivos desta compilação. */
const out='dist/site';
await rm(out,{recursive:true,force:true});
await mkdir(out+'/ridge',{recursive:true});
/**
 * Gera os bancos de tiles e de projeção com a fonte upstream.
 * O retorno também inclui código Assembly para cartucho, mas o build web
 * usa apenas os dados: não monta, publica nem executa uma ROM.
 */
const {files}=makeProject(), maps=files['maps.bin'], chr=files['tiles.chr'];
// NES palette IDs as used by upstream; analogue displays/emulators vary.
const palette=[
 '000000','003c00','168400','71cc3b', // $0F $09 $1A $2A
 '000000','168400','71cc3b','d9efae', // $0F $1A $2A $39
 '000000','1357c8','4189ff','9ac1ff', // $0F $11 $21 $31
 '000000','003c00','71cc3b','4189ff', // $0F $09 $2A $21
 '000000','a91e00','fffefe',         // fox outline, coat, highlights
 '4260c8',                           // alternate sprite at the feet
];
/**
 * Empacota um bloco PNG com tamanho, identificador e CRC32.
 * @param {string} name Identificador PNG de quatro bytes, por exemplo IHDR.
 * @param {Buffer} data Bytes do bloco.
 * @returns {Buffer}
 */
function chunk(name,data){
 const kind=Buffer.from(name), size=Buffer.alloc(4), crc=Buffer.alloc(4);
 size.writeUInt32BE(data.length);crc.writeUInt32BE(crc32(Buffer.concat([kind,data])));
 return Buffer.concat([size,kind,data,crc]);
}
/**
 * Gera um PNG indexado de 8 bits a partir de um byte por pixel.
 * @param {number} w Largura em pixels.
 * @param {number} h Altura em pixels.
 * @param {Buffer} pixels Índices de cor em ordem de linhas.
 * @param {boolean} [transparent=false] Usa o índice zero como transparência.
 * @returns {Buffer}
 */
function png(w,h,pixels,transparent=false){
 const hdr=Buffer.alloc(13);hdr.writeUInt32BE(w);hdr.writeUInt32BE(h,4);hdr[8]=8;hdr[9]=3;
 const rows=Buffer.alloc((w+1)*h);for(let y=0;y<h;y++)pixels.copy(rows,y*(w+1)+1,y*w,(y+1)*w);
 const colors=Buffer.from(palette.join(''),'hex');
 return Buffer.concat([Buffer.from('89504e470d0a1a0a','hex'),chunk('IHDR',hdr),chunk('PLTE',colors),
  ...(transparent?[chunk('tRNS',Buffer.from([0]))]:[]),chunk('IDAT',deflateSync(rows,{level:6})),chunk('IEND',Buffer.alloc(0))]);
}
/**
 * Índice no navegador: (vista * 1024 + célula) * 6.
 * Cada entrada contém x/y baixos, flags e três máscaras de oclusão.
 * As flags guardam os bits altos de x/y e a escala da raposa.
 */
const projection=Buffer.alloc(60*1024*6);
for(let v=0;v<60;v++){
 const bank=maps.subarray(v*16384,(v+1)*16384), pixels=Buffer.alloc(768*512);
 let p=12288;
 for(let i=0;i<1024;i++) if(heights[i]!==255){bank.copy(projection,(v*1024+i)*6,p,p+6);p+=6;}
 for(let tile=0;tile<6144;tile++){
  const ext=bank[tile+6144], slot=(bank[tile]|((ext&63)<<8))*16, color=(ext>>6)*4;
  const start=(tile%96)*8+Math.floor(tile/96)*6144;
  for(let y=0;y<8;y++) for(let x=0;x<8;x++){
   const shift=7-x;
   pixels[start+y*768+x]=color+(((chr[slot+y+8]>>shift)&1)*2)+((chr[slot+y]>>shift)&1);
  }
 }
 await writeFile(out+'/ridge/'+v+'.png',png(768,512,pixels));
}
/** Atlas de 8 direções × 3 poses × 16 escalas; célula de 24 × 40 pixels. */
const sprites=Buffer.alloc(192*1920);
for(let z=0;z<16;z++) for(let p=0;p<3;p++) for(let d=0;d<8;d++){
 const src=fox(z,p,d);
 for(let y=0;y<40;y++)for(let x=0;x<24;x++){const c=src[y*24+x];if(c)sprites[(z*120+p*40+y)*192+d*24+x]=y>=24&&c===2?19:15+c;}
}
await writeFile(out+'/ridge/fox.png',png(192,1920,sprites,true));
/** Dados serializados no HTML: projeções, terreno, posições e módulo Wasm. */
const payload={projection:projection.toString('base64'),heights:Buffer.from(heights).toString('base64'),
 spawn:cell(points[0]),gems:points.slice(1).map(cell),wasm:(await readFile('dist/ridge.wasm')).toString('base64')};
await writeFile(out+'/index.html',(await readFile('ridge.html','utf8')).replace('__RIDGE_DATA__',JSON.stringify(payload)));
await copyFile('ridge-ui.js',out+'/ridge-ui.js');
await copyFile('llms.txt',out+'/llms.txt');
await copyFile('vendor/ridge/LICENSE',out+'/LICENCA-RIDGE.txt');

/** Ícone pixelado original do pacote web, com uma raposa em fundo verde. */
const icon=[
 '................','................','...X........X...','..XXX......XXX..',
 '..XXXX....XXXX..','..XXXXXXXXXXXX..','..XXXXXXXXXXXX..','...XWXXXXWX...'.padEnd(16,'.'),
 '...XKXXXXKX...'.padEnd(16,'.'),'....WWXXWW....'.padEnd(16,'.'),'.....WKKW.....'.padEnd(16,'.'),
 '......WW......'.padEnd(16,'.'),'................','................','................','................',
];
for(const size of [192,512]){
 const pixel=Buffer.alloc(size*size); const colors={'.':1,X:17,W:18,K:16};
 for(let y=0;y<size;y++)for(let x=0;x<size;x++){
  const c=icon[Math.floor(y*16/size)]?.[Math.floor(x*16/size)]??'.';
  pixel[y*size+x]=colors[c];
 }
 await writeFile(out+'/icon-'+size+'.png',png(size,size,pixel));
}
await copyFile('pwa/pwa-register.js',out+'/pwa-register.js');
await copyFile('pwa/manifest.webmanifest',out+'/manifest.webmanifest');
const hash=createHash('sha256');
const sw=await readFile('pwa/sw.js','utf8');
hash.update(sw);
for(const path of ['index.html','ridge-ui.js','pwa-register.js','manifest.webmanifest','icon-192.png','icon-512.png','llms.txt','LICENCA-RIDGE.txt','ridge/fox.png',...Array.from({length:60},(_,i)=>'ridge/'+i+'.png')]){
 hash.update(await readFile(out+'/'+path));
}
await writeFile(out+'/sw.js',sw.replace('__BUILD_ID__',hash.digest('hex').slice(0,24)));
