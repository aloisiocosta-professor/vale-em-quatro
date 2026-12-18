import {readFile,writeFile} from 'node:fs/promises';
import {maps,chr,colors,angles} from './scenes.mjs';
const data={maps,chr,colors,angles,wasm:(await readFile('dist/core.wasm')).toString('base64')};
const html=(await readFile('web.html','utf8')).replace('__DATA__',JSON.stringify(data));
await writeFile('dist/vale-em-quatro.html',html);
