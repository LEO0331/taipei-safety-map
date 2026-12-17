import { readdir, stat } from 'node:fs/promises';
const assets=await readdir('dist/assets');
const entry=assets.filter(x=>/^index-.*\.js$/.test(x));
if(entry.length!==1)throw Error('Expected one entry bundle');
const bytes=(await stat('dist/assets/'+entry[0])).size;
if(bytes>760000)throw Error('Entry bundle exceeds 760 kB baseline: '+bytes);
console.log('Entry JS: '+bytes+' bytes / 760000 budget (baseline, not field latency).');
