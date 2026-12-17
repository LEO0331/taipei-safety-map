import { afterEach, describe, expect, it } from 'vitest';
import { runInNewContext } from 'node:vm';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const temporary: string[] = [];
afterEach(() => temporary.splice(0).forEach(path => rmSync(path, { recursive: true, force: true })));

describe('production offline asset generation', () => {
  it('activates by removing only old owned caches while retaining sibling applications', async () => {
    const source = readFileSync(new URL('../../public/sw.js', import.meta.url), 'utf8');
    const current = source.match(/const CACHE_NAME = '([^']+)'/)![1];
    const handlers: Record<string, (event: unknown) => void> = {};
    const deleted: string[] = [];
    const foreign = ['portfolio-v1', 'taipei-crash-map-v1', 'taipei-friendly-food-map-v1', 'taipei-safety-map-vendor', 'taipei-safety-map-v22-user-cache'];
    const old = ['taipei-safety-map-v1', 'taipei-safety-map-v21', 'taipei-safety-map-v22-072a3abbc8847290'];
    let task: Promise<unknown> | undefined;
    let claimed = false;
    runInNewContext(source, { URL, self: { registration: { scope: 'https://example.org/taipei-safety-map/' }, clients: { claim: async () => { claimed = true; } }, addEventListener: (name: string, handler: (event: unknown) => void) => { handlers[name] = handler; } },
      caches: { keys: async () => [current, ...old, ...foreign], delete: async (name: string) => { deleted.push(name); return true; } },
    });
    handlers.activate({ waitUntil: (promise: Promise<unknown>) => { task = promise; } });
    await task;
    expect(deleted).toEqual(old);
    expect(claimed).toBe(true);
    expect(source).toContain("cacheUrl('THIRD_PARTY_NOTICES.txt')");
  });
  it('serves the cached notice document for offline navigation instead of the HTML shell', async () => {
    const handlers: Record<string, (event: unknown) => void> = {};
    const requests: string[] = [];
    let response: Promise<unknown> | undefined;
    runInNewContext(readFileSync(new URL('../../public/sw.js', import.meta.url), 'utf8'), { URL,
      self: { registration: { scope: 'https://example.org/map/' }, location: { origin: 'https://example.org' }, addEventListener: (name: string, handler: (event: unknown) => void) => { handlers[name] = handler; } },
      caches: { open: async () => ({match: (request: { url: string }) => { requests.push(request.url); return Promise.resolve('exact notices'); }}) },
    });
    handlers.fetch({ request: { method: 'GET', mode: 'navigate', url: 'https://example.org/map/THIRD_PARTY_NOTICES.txt' }, respondWith: (value: Promise<unknown>) => { response = value; } });
    expect(await response).toBe('exact notices');
    expect(requests).toEqual(['https://example.org/map/THIRD_PARTY_NOTICES.txt']);
  });
  it('ignores Vary only for same-origin hashed build JS/CSS, never data or external requests', async () => {
    const handlers: Record<string, (event: unknown) => void> = {};
    const calls: unknown[][] = [];
    runInNewContext(readFileSync(new URL('../../public/sw.js', import.meta.url), 'utf8'), {
      URL, self: { registration: { scope: 'https://example.org/map/' }, location: { origin: 'https://example.org' }, addEventListener: (name: string, handler: (event: unknown) => void) => { handlers[name] = handler; } },
      caches: { open: async () => ({match: (...args: unknown[]) => { calls.push(args); return Promise.resolve('cached'); }}) },
    });
    for (const path of ['https://example.org/map/assets/view-a1B2.js', 'https://example.org/map/assets/view-a1B2.css', 'https://example.org/map/data/records.json', 'https://cdn.example.org/map/assets/view-a1B2.js', 'https://example.org/map/assets/plain.js']) {
      let response: Promise<unknown> | undefined;
      handlers.fetch({ request: { method: 'GET', mode: 'cors', url: path }, respondWith: (value: Promise<unknown>) => { response = value; } });
      await response;
    }
    expect(calls.slice(0, 2).map(call => call[1])).toEqual([{ ignoreVary: true }, { ignoreVary: true }]);
    expect(calls.slice(2).map(call => call[1])).toEqual([undefined, undefined]);
  });
  it('rejects interrupted installation and retains older caches', async () => {
    const handlers: Record<string, (event: unknown) => void> = {};
    const deleted: string[] = [];
    let task: Promise<unknown> | undefined;
    let calls = 0;
    const source = readFileSync(new URL('../../public/sw.js', import.meta.url), 'utf8');
    const current = source.match(/const CACHE_NAME = '([^']+)'/)![1];
    runInNewContext(source, { URL, self: {registration:{scope:'https://example.org/map/'},addEventListener:(name:string, handler:(event:unknown)=>void)=>{handlers[name]=handler;}},
      caches:{open:async()=>({add:async()=>{if(++calls===2)throw Error('synthetic quota failure');}}),delete:async(name:string)=>{deleted.push(name);return true;}}});
    handlers.install({waitUntil:(promise:Promise<unknown>)=>{task=promise;}});
    await expect(task).rejects.toThrow('Offline release incomplete');
    expect(deleted).toEqual([current]);
    expect(source).not.toContain('self.skipWaiting()');
  });
  it('commits policy pointer only after verified snapshot bytes and preserves prior on corrupt refresh', async () => {
    const handlers: Record<string,(event:unknown)=>void> = {};
    const stored = new Map<string,Response>();
    const scope='https://example.org/map/';
    const pointerUrl=scope+'data/bridge-policy/current.json';
    const id='bridge-policy-v1-'+'a'.repeat(64);
    const snapshotUrl=scope+'data/bridge-policy/'+id+'.json';
    const payload='{"synthetic":true}';
    const digest=[...new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(payload)))].map(x=>x.toString(16).padStart(2,'0')).join('');
    let good=false;
    const requests:string[]=[];
    const key=(request:Request|string)=>typeof request==='string'?request:request.url;
    runInNewContext(readFileSync(new URL('../../public/sw.js',import.meta.url),'utf8'), {
      URL, Response, TextDecoder, Uint8Array, crypto,
      self:{registration:{scope},location:{origin:'https://example.org'},addEventListener:(name:string,handler:(event:unknown)=>void)=>{handlers[name]=handler;}},
      caches:{open:async()=>({match:async(request:Request|string)=>stored.get(key(request))?.clone(),put:async(request:Request|string,response:Response)=>{stored.set(key(request),response.clone());}})},
      fetch:async(request:Request|string)=>{requests.push(key(request));return key(request)===pointerUrl?new Response(JSON.stringify({version:1,filename:id+'.json',snapshotId:id,sha256:good?digest:'b'.repeat(64)})):new Response(payload);}
    });
    async function get() {
      let response:Promise<Response>|undefined;
      handlers.fetch({request:new Request(pointerUrl),respondWith:(value:Promise<Response>)=>{response=value;}});
      return await response!;
    }
    expect((await get()).status).toBe(503);
    expect(stored.has(pointerUrl)).toBe(false);
    good=true;
    expect((await get()).status).toBe(200);
    expect([...stored.keys()]).toEqual([snapshotUrl,pointerUrl]);
    good=false;
    expect((await (await get()).json()).sha256).toBe(digest);
    expect(requests.length).toBeGreaterThan(2);
  });
  it('precaches every emitted JS/CSS file and changes cache identity with release bytes', () => {
    const root = mkdtempSync(join(tmpdir(), 'safety-offline-'));
    temporary.push(root);
    mkdirSync(join(root, 'dist/assets'), { recursive: true });
    const source = readFileSync(new URL('../../public/sw.js', import.meta.url), 'utf8');
    const script = fileURLToPath(new URL('../../scripts/buildOfflineAssets.mjs', import.meta.url));
    mkdirSync(join(root, 'dist/data'), {recursive:true});
    mkdirSync(join(root, 'dist/icons'), {recursive:true});
    writeFileSync(join(root, 'dist/index.html'), 'shell');
    writeFileSync(join(root, 'dist/manifest.webmanifest'), '{}');
    writeFileSync(join(root, 'dist/icons/icon.svg'), '<svg/>');
    writeFileSync(join(root, 'dist/data/sample.json'), '[]');
    writeFileSync(join(root, 'dist/THIRD_PARTY_NOTICES.txt'), 'license notices');
    writeFileSync(join(root, 'dist/assets/entry.js'), 'entry');
    writeFileSync(join(root, 'dist/assets/lazy.js'), 'lazy');
    writeFileSync(join(root, 'dist/assets/lazy.css'), 'styles');
    writeFileSync(join(root, 'dist/assets/source.js.map'), '{}');
    const build = () => {
      writeFileSync(join(root, 'dist/sw.js'), source);
      execFileSync(process.execPath, [script], { cwd: root });
      return readFileSync(join(root, 'dist/sw.js'), 'utf8');
    };
    const worker = build();
    expect(worker).toContain('["assets/entry.js","assets/lazy.css","assets/lazy.js"].map(cacheUrl)');
    expect(worker).not.toContain('source.js.map');
    expect(worker).toContain('...APP_SHELL, ...DATA_FILES, ...BUILD_ASSETS');
    expect(build()).toBe(worker);
    writeFileSync(join(root, 'dist/data/sample.json'), '[1]');
    expect(build()).not.toBe(worker);
    writeFileSync(join(root, 'dist/assets/lazy.js'), 'changed');
    const changed = build();
    expect(changed.match(/const CACHE_NAME = .*/)?.[0]).not.toBe(worker.match(/const CACHE_NAME = .*/)?.[0]);
    writeFileSync(join(root, 'dist/THIRD_PARTY_NOTICES.txt'), 'updated notices');
    expect(build().match(/const CACHE_NAME = .*/)?.[0]).not.toBe(changed.match(/const CACHE_NAME = .*/)?.[0]);
  });
});
