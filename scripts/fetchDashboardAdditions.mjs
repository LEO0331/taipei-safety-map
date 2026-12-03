import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';

// Only explicitly selected sources; never fetch the whole portal or mutate policy editions.
const sources = [
  ['hospital-beds', '57080dc5-98da-4b5e-8f37-b10ca14d6ca2', ['5b1451b7-3be6-4d5e-97cd-97172d96ff3d']],
  ['monthly-fire-statistics', 'fddbf5f6-83e6-4505-af5e-0f0dd299df92', ['ffab4032-90e2-4493-bc08-0b06896ea761', 'a782ab12-3909-4dc3-afc6-da8406c5dd80']],
  ['monthly-air-quality', 'b31ac1ba-781a-4b8f-aef8-e92c2262abf4', ['2382aab0-6814-46bd-99e5-56a65eecace5']],
  ['dengue-refresh', '1ec5170f-8507-48ad-ad91-c50cb1493119', ['49bba5dd-5e65-4b2b-9417-54507640ab1b']],
  ['disaster-suspensions-refresh', '83b013c2-35f3-4470-98d7-03dd68a372cb', ['7a0b00b7-988e-4a45-9f4b-c1f910fea57c']],
];
const root = 'data/raw/dashboard-update-2026-12';
const sha256 = bytes => createHash('sha256').update(bytes).digest('hex');
async function download(url, limit = 2_000_000) {
  if (new URL(url).origin !== 'https://data.taipei') throw new Error('Unexpected host');
  const response = await fetch(url, { redirect: 'error', signal: AbortSignal.timeout(30_000) });
  if (!response.ok) throw new Error(`${response.status}: ${url}`);
  const chunks = []; let size = 0;
  for await (const chunk of response.body) {
    size += chunk.length;
    if (size > limit) throw new Error('Source exceeds size limit');
    chunks.push(chunk);
  }
  const bytes = Buffer.concat(chunks);
  if (!bytes.length) throw new Error('Empty source');
  return bytes;
}
if (!process.argv.includes('--refresh')) {
  const manifest = JSON.parse(await readFile(`${root}/sources.json`, 'utf8'));
  for (const source of manifest) {
    if (sha256(await readFile(source.path)) !== source.sha256) throw new Error(`Hash mismatch: ${source.path}`);
  }
  console.log(`Verified ${manifest.length} retained official CSVs. Use --refresh to stage a new edition for review.`);
} else {
  // Keep the released edition intact even if a later download or validation fails.
  const pendingRoot = `${root}/pending/${new Date().toISOString().replace(/[^0-9]/g, '-')}`;
  const manifest = [];
  for (const [key, datasetId, resourceIds] of sources) {
    const directory = `${pendingRoot}/${key}`;
    await mkdir(directory, { recursive: true });
    const catalogueUrl = `https://data.taipei/dataset/detail?id=${datasetId}`;
    const html = await download(catalogueUrl);
    const envelope = html.toString('utf8').match(/<script[^>]*id="__NUXT_DATA__"[^>]*>([\s\S]*?)<\/script>/);
    if (!envelope) throw new Error('Catalogue metadata envelope changed');
    const graph = JSON.parse(envelope[1]);
    const dataset = graph.find(node => node && typeof node === 'object' && graph[node.pid] === datasetId && 'resources' in node);
    if (!dataset) throw new Error('Dataset missing');
    await writeFile(`${directory}/catalogue.html`, html);
    for (const resourceId of resourceIds) {
      const resource = graph[dataset.resources].map(index => graph[index]).find(node => graph[node.rid] === resourceId);
      if (!resource || graph[resource.file_format]?.toUpperCase() !== 'CSV') throw new Error('Expected CSV resource missing from catalogue');
      const resourceUrl = `https://data.taipei/api/frontstage/tpeod/dataset/resource.download?rid=${resourceId}`;
      const bytes = await download(resourceUrl);
      const encoding = graph[resource.encoding];
      const decoded = new TextDecoder(encoding || 'utf-8', { fatal: true }).decode(bytes);
      if (/^\s*</.test(decoded)) throw new Error('Resource returned markup, not CSV');
      const path = `${directory}/${resourceId}.csv`;
      await writeFile(path, bytes);
      manifest.push({ key, datasetId, resourceId, title: graph[dataset.title], resourceTitle: graph[resource.name],
        publisher: graph[dataset.maintainer_organization_name] || graph[dataset.org_name], catalogueUrl, resourceUrl, encoding,
        resourceUpdatedAt: graph[resource.last_modified], catalogueUpdatedAt: graph[dataset.metadata_changed],
        coverageStart: graph[dataset.coverage_temporal_start], coverageEnd: graph[dataset.coverage_temporal_end],
        originalFilename: graph[resource.file_name], license: graph[dataset.license_name],
        acquiredAt: new Date().toISOString(), path, bytes: bytes.length, sha256: sha256(bytes) });
      console.log(`${key}: ${bytes.length} bytes; ${encoding}; ${decoded.split(/\r?\n/).length} lines`);
    }
  }
  await writeFile(`${pendingRoot}/sources.json`, JSON.stringify(manifest, null, 2) + '\n');
  console.log(`Staged ${pendingRoot}. Review schemas and source changes before replacing the retained edition.`);
}
