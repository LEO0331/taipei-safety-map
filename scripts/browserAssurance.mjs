
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { readFile, mkdir, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { chromium } from 'playwright';
const require=createRequire(import.meta.url);
const url='http://127.0.0.1:4287/'+(process.env.GITHUB_ACTIONS?'taipei-safety-map/':'');
const server=spawn(process.execPath,['node_modules/vite/bin/vite.js','preview','--host','127.0.0.1','--port','4287','--strictPort'],{stdio:'ignore'});
const baseline=JSON.parse(await readFile('src/test-fixtures/navigation-baseline.json','utf8'));
let browser;
const missing=[];
try {
  for(let n=0;n<80;n++){try{if((await fetch(url)).ok)break;}catch{} await new Promise(r=>setTimeout(r,250));}
  browser=await chromium.launch({headless:true});
  for(const [language,width] of [['zh',390],['en',1440]]){
    const context=await browser.newContext({viewport:{width,height:900},deviceScaleFactor:1,serviceWorkers:'block',reducedMotion:'reduce',locale:language==='zh'?'zh-TW':'en-US'});
    const page=await context.newPage(), requests=[], errors=[];
    await context.route('https://**/*',route=>route.abort());
    page.on('request',r=>requests.push(r.url()));
    page.on('pageerror',e=>errors.push(e.message));
    await page.goto(url);await page.locator('.leaflet-container').waitFor();
    await page.waitForLoadState('networkidle');
    assert.ok(!requests.some(x=>x.includes('police-cctv-installation-locations.json')));
    const initial=[...new Set(requests.filter(x=>x.includes('/data/')))];
    assert.ok(initial.length<=10,'Initial dataset request budget');
    if(language==='en')await page.locator('.language-toggle').click();
    await page.locator('.explorer-entry').focus();
    await page.keyboard.press('Enter');
    await page.locator('.data-explorer h1').waitFor();
    const ids=await page.locator('[data-module]').evaluateAll(elements=>elements.map(e=>e.getAttribute('data-module')));
    // Baseline excludes later catalogue additions; require all original destinations.
    const expected=baseline[language].flatMap(g=>g.items.map(([id])=>id));
    assert.ok(expected.every(id=>ids.includes(id)));
    assert.equal(new Set(ids).size,ids.length);
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
    await page.addScriptTag({path:require.resolve('axe-core/axe.min.js')});
    const violations=await page.evaluate(async()=> (await window.axe.run('.data-explorer',{runOnly:{type:'rule',values:['button-name','aria-valid-attr','aria-valid-attr-value','aria-required-attr','aria-roles','label']}})).violations.map(v=>v.id));
    assert.deepEqual(violations,[]);
    await page.evaluate(()=>document.fonts.ready);
    const image=await page.locator('.data-explorer').screenshot({animations:'disabled',caret:'hide'});
    const name=language+'-'+width+'.png',path='test/goldens/'+name;
    try{assert.ok(image.equals(await readFile(path)),'Visual baseline mismatch: '+name);}
    catch(error){if(error.code!=='ENOENT')throw error;missing.push(name);const text=image.toString('base64');for(let i=0;i<text.length;i+=12000)console.log('GOLDEN_CHUNK '+name+' '+i+' '+text.slice(i,i+12000));console.log('GOLDEN_END '+name+' '+text.length);}
    // Fault isolation: failed module does not hide navigation, then retry.
    let fail=true;
    await page.route('**/data/police-cctv-installation-locations.json',route=>fail?route.fulfill({status:503,body:'synthetic'}):route.continue());
    await page.locator('[data-module="policeCctv"]').click();
    await page.getByRole('alert').filter({hasText:language==='zh'?'資料暫時無法載入':'Dataset temporarily unavailable'}).waitFor();
    assert.ok(await page.locator('.main-navigation').isVisible());
    fail=false;
    await page.getByRole('button',{name:language==='zh'?'重試':'Retry',exact:true}).click();
    await page.locator('[data-dashboard] main:visible').first().waitFor();
    assert.deepEqual(errors,[]);
    console.log('Browser '+language+'/'+width+': '+initial.length+' startup data requests; navigation, accessibility, lazy load and retry passed.');
    await context.close();
  }
  // Direct policy entry must not require the general map bundle.
  const context=await browser.newContext({serviceWorkers:'block'}),page=await context.newPage();
  await context.route('https://**/*',route=>route.abort());
  await page.route('**/data/air-raid-shelters.json',route=>route.abort());
  await page.goto(url+'?view=fire-rescue-access-policy');
  await page.locator('.fire-access-policy').waitFor();
  await context.close();
  // Real service worker installation and offline reload on a fresh context.
  const offline=await browser.newContext(), op=await offline.newPage();
  await offline.route('https://**/*',route=>route.abort());
  await op.goto(url);await op.locator('.leaflet-container').waitFor();
  await op.waitForFunction(()=>!!navigator.serviceWorker.controller,{},{timeout:90000});
  await offline.setOffline(true);await op.reload();await op.locator('.leaflet-container').waitFor();
  await op.locator('.explorer-entry').click();await op.locator('.data-explorer').waitFor();
  await offline.close();
  console.log('Direct policy isolation and real offline reload passed.');
  await mkdir('test-results',{recursive:true});
  await writeFile('test-results/browser-assurance.json',JSON.stringify({browser:browser.version(),missingGoldens:missing},null,2));
  if(missing.length)throw Error('Review and commit generated visual baselines: '+missing.join(', '));
} finally {await browser?.close();server.kill();}
