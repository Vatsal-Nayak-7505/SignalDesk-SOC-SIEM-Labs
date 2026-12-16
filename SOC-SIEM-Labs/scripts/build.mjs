import {mkdir,readFile,readdir,writeFile} from 'node:fs/promises';
import {extname} from 'node:path';
const types={'.html':'text/html','.css':'text/css','.js':'text/javascript'};
const assets={};
for(const file of await readdir('web')) assets['/'+file]=[types[extname(file)],await readFile('web/'+file,'utf8')];
await mkdir('dist/server',{recursive:true});
await writeFile('dist/server/index.js','const assets='+JSON.stringify(assets)+';\n'+await readFile('server/worker.mjs','utf8'));
