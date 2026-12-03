import { createServer } from 'node:http';
import { readFile, mkdir, writeFile } from 'node:fs/promises';
import { resolve, extname, sep } from 'node:path';
import { pathToFileURL } from 'node:url';
import assert from 'node:assert/strict';

// Use an existing Playwright installation without adding a project dependency.
const { chromium } = await import(process.env.PLAYWRIGHT_MODULE
  ? pathToFileURL(resolve(process.env.PLAYWRIGHT_MODULE, 'index.mjs')).href : 'playwright');
const root = resolve('dist'), output = 'docs/evidence/dashboard-update-2026-12';
await mkdir(output, { recursive: true });
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.webmanifest': 'application/manifest+json' };
const server = createServer(async (request, response) => {
  try {
    const pathname = decodeURIComponent(new URL(request.url, 'http://localhost').pathname);
    const target = resolve(root, pathname === '/' ? 'index.html' : pathname.slice(1));
    if (!target.startsWith(root + sep)) throw new Error('Invalid path');
    const bytes = await readFile(target);
    response.writeHead(200, { 'Content-Type': `${types[extname(target)] || 'text/plain'}; charset=utf-8`, 'Cache-Control': 'no-cache' });
    response.end(bytes);
  } catch { response.writeHead(404); response.end('Not found'); }
});
await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
const url = `http://127.0.0.1:${server.address().port}/`;
const browser = await chromium.launch({ channel: 'msedge', headless: true });
const checks = [], errors = [], requests = [];
const check = (name, actual, expected) => { assert.deepEqual(actual, expected, name); checks.push({ name, passed: true }); };
try {
  const context = await browser.newContext({ viewport: { width: 1440, height: 1000 }, serviceWorkers: 'block' });
  await context.route('https://**/*', route => route.abort());
  const page = await context.newPage();
  page.on('pageerror', error => errors.push(error.message));
  page.on('request', request => requests.push(request.url()));
  await page.goto(url);
  await page.locator('.main-navigation').waitFor();
  await page.locator('.language-toggle').click();
  const additions = /\/data\/(hospital-beds|monthly-fire-statistics|monthly-air-quality)\//;
  check('new dataset JSON is not requested on default entry', requests.filter(value => additions.test(value)), []);
  const group = name => page.locator('.navigation-groups button').filter({ hasText: name }).click();
  const open = async name => {
    await page.getByRole('button', { name, exact: true }).click();
    await page.locator('.dashboard-additions .addition-records').waitFor();
  };
  const metrics = () => page.locator('.dashboard-additions > .summary-grid').first().locator('strong');
  await group('Health & facilities');
  await open('Hospital Bed Statistics');
  check('36 hospital rows', await metrics().first().innerText(), '36');
  check('hospital pagination shows 15 rows', await page.locator('.addition-records tbody tr').count(), 15);
  await page.locator('.addition-filters input').fill('和信');
  await page.waitForFunction(() => document.querySelector('.dashboard-additions .metric strong')?.textContent === '1');
  check('hospital search updates selected category subtotal', await metrics().nth(1).innerText(), '16');
  await page.getByText('Inspect', { exact: true }).click();
  check('hospital raw fields preserved', await page.locator('details[open] dt').count(), 26);
  await page.getByRole('button', { name: 'Reset filters', exact: true }).click();
  await page.getByRole('button', { name: 'Next', exact: true }).click();
  check('hospital next page', await page.locator('.addition-pagination span').innerText(), 'Page 2 / 3 · 36 rows');
  await page.screenshot({ path: `${output}/hospital-desktop.png`, fullPage: true });
  await open('Monthly Air Quality');
  check('air has one observation', await metrics().first().innerText(), '1');
  check('air PM2.5 is 9.99', await page.locator('.addition-air .metric').filter({ hasText: 'PM2.5' }).locator('strong').innerText(), '9.99');
  check('air six independent pollutants', await page.locator('.addition-air .metric').count(), 6);
  check('air source limitation visible', await page.getByText(/one monthly observation for October 2026/).isVisible(), true);
  await group('Preparedness');
  await open('Monthly Fire Statistics');
  check('fire has 120 published observations in selected report', await metrics().first().innerText(), '120');
  check('fire total counted once', await metrics().nth(1).innerText(), '862');
  const report = page.locator('.addition-filters select').nth(0);
  const month = page.locator('.addition-filters select').nth(2);
  check('fire excludes blank November/December options', await month.locator('option').allTextContents(), ['All published months', ...Array.from({ length: 10 }, (_, i) => `2026-${String(i + 1).padStart(2, '0')}`)]);
  await report.selectOption('fire-causes');
  check('complementary report does not double total', await metrics().nth(1).innerText(), '862');
  await month.selectOption('2026-10');
  check('fire monthly filter selects 12 district rows', await metrics().first().innerText(), '12');
  await page.locator('.addition-filters select').nth(1).selectOption('松山區');
  check('fire district filter selects one row', await metrics().first().innerText(), '1');
  const fire = JSON.parse(await readFile('public/data/monthly-fire-statistics/records.json', 'utf8'));
  const expected = fire.find(row => row.table === 'fire-causes' && row.month === '2026-10' && row.district === '松山區');
  check('filtered fire subtotal matches source', await metrics().nth(1).innerText(), String(expected.metrics['火災統計數值']));
  await page.getByRole('button', { name: 'Reset filters', exact: true }).click();
  await page.screenshot({ path: `${output}/fire-desktop.png`, fullPage: true });
  await page.getByRole('button', { name: 'Closure Records', exact: true }).click();
  await page.getByText('Natural Disaster Work/School Suspension Records', { exact: true }).waitFor();
  check('closure latest date visible', await page.getByText('2026-10-24', { exact: true }).first().isVisible(), true);
  await group('Health & facilities');
  await page.getByRole('button', { name: 'Public Health', exact: true }).click();
  check('dengue October month filter present', await page.locator('select option').filter({ hasText: /^10$/ }).count() > 0, true);
  check('dengue 263 survey rows visible', await page.locator('.summary-grid .metric strong').first().innerText(), '263');
  await open('Hospital Bed Statistics');
  await page.locator('.language-toggle').click();
  check('Chinese hospital heading', await page.locator('.dashboard-additions h2').innerText(), '醫院病床統計');
  await page.setViewportSize({ width: 390, height: 844 });
  for (const [name, screenshot] of [['醫院病床統計', 'hospital-mobile'], ['空氣品質月報', 'air-mobile']]) {
    await open(name);
    check(`${name} mobile no document overflow`, await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true);
    await page.screenshot({ path: `${output}/${screenshot}.png`, fullPage: true });
  }
  await group('防災與整備');
  await open('火災月報統計');
  check('Chinese fire mobile no document overflow', await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true);
  await page.screenshot({ path: `${output}/fire-mobile.png`, fullPage: true });
  // A failed local response must remain distinct from an empty dataset and offer recovery.
  await group('健康與設施');
  await page.route('**/data/hospital-beds/records.json', route => route.fulfill({ status: 503, body: 'temporarily unavailable' }));
  await page.getByRole('button', { name: '醫院病床統計', exact: true }).click();
  await page.locator('.dashboard-additions [role=alert]').waitFor();
  check('failed dataset has a retry action', await page.getByRole('button', { name: '重試', exact: true }).isVisible(), true);
  await page.unroute('**/data/hospital-beds/records.json');
  await page.getByRole('button', { name: '重試', exact: true }).click();
  await page.locator('.dashboard-additions .addition-records').waitFor();
  check('retry recovers all hospital records', await metrics().first().innerText(), '36');
  check('no runtime Taipei source API requests', requests.filter(value => /^https:\/\/data\.taipei\//.test(value)), []);
  check('no JavaScript page errors', errors, []);
  await context.close();
  const offlineContext = await browser.newContext({ viewport: { width: 1440, height: 1000 } });
  await offlineContext.route('https://**/*', route => route.abort());
  const offlinePage = await offlineContext.newPage();
  offlinePage.on('pageerror', error => errors.push(error.message));
  await offlinePage.goto(url);
  await offlinePage.locator('.main-navigation').waitFor();
  await offlinePage.locator('.language-toggle').click();
  await offlinePage.waitForFunction(() => Boolean(navigator.serviceWorker.controller));
  check('all six new JSON assets installed in the offline cache', await offlinePage.evaluate(async () => {
    const files = ['hospital-beds', 'monthly-fire-statistics', 'monthly-air-quality'].flatMap(key => ['records.json', 'metadata.json'].map(file => `data/${key}/${file}`));
    return (await Promise.all(files.map(file => caches.match(new URL(file, location.href))))).every(Boolean);
  }), true);
  await offlineContext.setOffline(true);
  await offlinePage.locator('.navigation-groups button').filter({ hasText: 'Health & facilities' }).click();
  await offlinePage.getByRole('button', { name: 'Hospital Bed Statistics', exact: true }).click();
  await offlinePage.locator('.addition-records').waitFor();
  check('previously unvisited hospital module opens offline', await offlinePage.locator('.dashboard-additions .metric strong').first().innerText(), '36');
  await offlinePage.getByRole('button', { name: 'Monthly Air Quality', exact: true }).click();
  await offlinePage.locator('.addition-records').waitFor();
  check('previously unvisited air module opens offline', await offlinePage.locator('.dashboard-additions .metric strong').first().innerText(), '1');
  await offlinePage.locator('.navigation-groups button').filter({ hasText: 'Preparedness' }).click();
  await offlinePage.locator('.addition-records').waitFor();
  check('previously unvisited fire module opens offline', await offlinePage.locator('.dashboard-additions .metric strong').nth(1).innerText(), '862');
  await offlinePage.reload();
  await offlinePage.locator('.main-navigation').waitFor();
  check('whole application reloads offline', await offlinePage.locator('.topbar h1').isVisible(), true);
  check('no JavaScript errors including offline use', errors, []);
  await offlineContext.close();
  await writeFile(`${output}/browser-results.json`, JSON.stringify({ checks, errors, scope: 'Production Edge; isolated profiles; worker blocked for request/lazy checks plus a separate real-worker install/offline/reload check; external map tiles aborted; desktop 1440px and mobile 390px; no field-device or screen-reader certification.', requests: requests.filter(value => value.startsWith(url)) }, null, 2) + '\n');
  console.log(`${checks.length} real Edge browser checks passed.`);
} finally {
  await browser.close();
  await new Promise(resolve => server.close(resolve));
}
