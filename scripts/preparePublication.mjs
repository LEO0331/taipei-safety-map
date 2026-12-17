import { readdir, readFile, rm } from 'node:fs/promises';
import { join } from 'node:path';
const policy = JSON.parse(await readFile('config/publication-allowlist.json','utf8'));
const allowed = new Set(policy.allowed), excluded = new Set(policy.excluded);
async function files(dir, prefix = '') {
  const result = [];
  for (const entry of await readdir(dir, {withFileTypes:true})) {
    const path = prefix + entry.name;
    if (entry.isSymbolicLink()) throw Error('Unexpected publication symlink: '+path);
    if (entry.isDirectory()) result.push(...await files(join(dir,entry.name), path+'/'));
    else if (entry.isFile()) result.push(path);
    else throw Error('Unexpected publication entry: '+path);
  }
  return result.sort();
}
for (const path of await files('dist/data')) {
  if (excluded.has(path)) await rm(join('dist/data',path));
  else if (!allowed.has(path)) throw Error('Dataset not approved for publication: '+path);
}
const published = await files('dist/data');
if (published.length !== allowed.size || published.some(path => !allowed.has(path))) throw Error('Publication allowlist mismatch');
console.log('Publication allowlist verified: '+published.length+' assets; '+excluded.size+' excluded.');
