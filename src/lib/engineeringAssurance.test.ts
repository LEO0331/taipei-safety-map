import { localDiagnostics, recordOperation } from './operationTrace';
import { describe, it, expect } from 'vitest';
import { readFileSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { datasetSpecs, validateDatasetShape } from './datasetRepository';
import { assertDatasetFields, coordinateEvidence } from './datasetContracts';
import { strictCsv } from '../../scripts/sourceCsv';
import { atomicWrite } from '../../scripts/atomicWrite';
import { safeCsvCell, safePolicyCsvCell } from './csv';
import { parseCapacity } from './safetyData';
import { runScenario, DEFAULT_ELIGIBILITY, exportScenario } from './bridgePolicyScenarios';
import type { PolicySnapshot } from '../types/bridgePolicy';
describe('engineering contracts',()=>{
  it('records bounded local operation outcomes without request data',()=>{
    const prior=localDiagnostics().find(x=>x.kind==='offline-registration')?.completed??0;
    recordOperation('offline-registration','completed');
    expect(localDiagnostics().find(x=>x.kind==='offline-registration')).toEqual({kind:'offline-registration',completed:prior+1,unavailable:0});
  });
  it('validates all retained repository fields without fetching live sources',()=>{
    const roots = new Map<string, unknown>();
    for(const [key, spec] of Object.entries(datasetSpecs)) {
      if(!roots.has(spec.path)) roots.set(spec.path,JSON.parse(readFileSync('public/data/'+spec.path,'utf8')));
      const root=roots.get(spec.path);
      const value='member' in spec?(root as Record<string,unknown>)[spec.member]:root;
      validateDatasetShape(value,spec.kind);
      assertDatasetFields(key as keyof typeof datasetSpecs,value);
    }
  });
  it('rejects invalid coordinate and capacity claims',()=>{
    expect(coordinateEvidence(91,121).status).toBe('unavailable');
    expect(coordinateEvidence(25,121).status).toBe('verified');
    expect(coordinateEvidence(NaN,121).status).toBe('unavailable');
    expect(parseCapacity('-1')).toBeNull();
    expect(parseCapacity('0')).toBe(0);
    expect(()=>assertDatasetFields('shelters',[{id:'x',district:'x',address:'x',source:'x',coordinateStatus:'valid',latitude:null,longitude:121,capacity:0}])).toThrow();
  });
  it('seeded CSV roundtrip and malformed source admission',()=>{
    let seed=1729;
    const next=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed;};
    for(let i=0;i<500;i++){
      const values=Array.from({length:3},()=> 'x'+Array.from({length:next()%20},()=>['a','中','"',',','\n',' '][next()%6]).join(''));
      const text='a,b,c\r\n'+values.map(v=>safeCsvCell(v)).join(',');
      expect(strictCsv(text,['a','b','c'])[1]).toEqual(values);
    }
    for(const text of ['a,b\n1','a,b\n"bad,2','a,a\n1,2','a,b\n"x"z,2'])expect(()=>strictCsv(text)).toThrow();
    expect(safePolicyCsvCell('＝1')).toBe('"\'＝1"');
  });
  it('failed atomic publication retains old bytes; deterministic retry succeeds',async()=>{
    const dir=mkdtempSync(join(tmpdir(),'tsm-synthetic-'));
    const file=join(dir,'pointer.json');
    try {
      writeFileSync(file,'prior');
      await expect(atomicWrite(file,'new',async()=>{throw Error('synthetic failure');})).rejects.toThrow();
      expect(readFileSync(file,'utf8')).toBe('prior');
      await atomicWrite(file,'new');
      expect(readFileSync(file,'utf8')).toBe('new');
    } finally {rmSync(dir,{recursive:true,force:true});}
  });
  it('differential bridge selection and export invariant',()=>{
    const pointer=JSON.parse(readFileSync('public/data/bridge-policy/current.json','utf8'));
    const snapshot:PolicySnapshot=JSON.parse(readFileSync('public/data/bridge-policy/'+pointer.filename,'utf8'));
    for(const capacity of [5,10,'all'] as const){
      const result=runScenario(snapshot,capacity,'evidence-first',DEFAULT_ELIGIBILITY);
      const oracle=[...snapshot.inspections].sort((a,b)=>a.tier.localeCompare(b.tier)||a.id.localeCompare(b.id));
      expect(result.selected.length).toBe(capacity==='all'?oracle.length:capacity);
      expect(result.selected.map(x=>x.tier)).toEqual(oracle.slice(0,result.selected.length).map(x=>x.tier));
      expect(result.eligibleCount+result.excludedCount).toBe(snapshot.inspections.length);
      expect(()=>exportScenario(snapshot,{...result,selected:[...result.selected,{...result.selected[0],id:'forged'}]})).toThrow();
    }
  });
});
