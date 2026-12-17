
import { readFileSync, writeFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import assert from 'node:assert/strict';
const tests=['node_modules/vitest/vitest.mjs','run','src/lib/engineeringAssurance.test.ts','--reporter=verbose'];
const run=(args=[])=>spawnSync(process.execPath,[...tests,...args],{encoding:'utf8',timeout:120000});
assert.equal(run().status,0,'Baseline test failed');
const mutants=[
 ['src/lib/datasetContracts.ts','Math.abs(lat)<=90','Math.abs(lat)<=180','rejects invalid coordinate and capacity claims'],
 ['src/lib/safetyData.ts','value >= 0 ? value : null','value >= -1 ? value : null','rejects invalid coordinate and capacity claims'],
 ['scripts/sourceCsv.ts',"new Set(header).size!==header.length","false",'seeded CSV roundtrip and malformed source admission']
];
for(const [path,before,after,test] of mutants){
 const original=readFileSync(path,'utf8');
 assert.ok(original.includes(before),'Mutation target drift: '+path);
 try{
   writeFileSync(path,original.replace(before,after));
   const result=run(['-t',test]), output=result.stdout+result.stderr;
   assert.ok(result.status===1&&output.includes('AssertionError')&&output.includes(test),'Mutant survived or failed outside assertion: '+path+'\n'+output.slice(-1500));
   console.log('Killed: '+path);
 }finally{writeFileSync(path,original);}
}
console.log('3/3 selected mutants killed');
