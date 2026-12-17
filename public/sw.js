const CACHE_PREFIX = 'taipei-safety-map-v';
const CACHE_NAME = 'taipei-safety-map-v23';
const ownsCache = (key) => key.startsWith(CACHE_PREFIX) && /^\d+(?:-[a-f0-9]{16})?$/.test(key.slice(CACHE_PREFIX.length));
const cacheUrl = (path) => new URL(path, self.registration.scope).toString();
const BUILD_ASSETS = [];
const matchCurrent = (request, options) => caches.open(CACHE_NAME).then(cache => cache.match(request, options));
const APP_SHELL = [cacheUrl(''), cacheUrl('manifest.webmanifest'), cacheUrl('icons/icon.svg'), cacheUrl('THIRD_PARTY_NOTICES.txt')];
const DATA_FILES = [
  cacheUrl('data/hospital-beds/records.json'),
  cacheUrl('data/hospital-beds/metadata.json'),
  cacheUrl('data/monthly-fire-statistics/records.json'),
  cacheUrl('data/monthly-fire-statistics/metadata.json'),
  cacheUrl('data/monthly-air-quality/records.json'),
  cacheUrl('data/monthly-air-quality/metadata.json'),
  cacheUrl('data/fire-safety-equipment-inspection-declarations/records.json'),
  cacheUrl('data/narrow-alley-red-yellow-registry/records.json'),
  cacheUrl('data/air-raid-shelters.json'),
  cacheUrl('data/residential-burglary-records.json'),
  cacheUrl('data/residential-burglary-summary.json'),
  cacheUrl('data/bicycle-theft-records.json'),
  cacheUrl('data/bicycle-theft-summary.json'),
  cacheUrl('data/bicycle-theft-location-buckets.json'),
  cacheUrl('data/motorcycle-theft-records.json'),
  cacheUrl('data/motorcycle-theft-summary.json'),
  cacheUrl('data/motorcycle-theft-location-buckets.json'),
  cacheUrl('data/street-random-snatch-incidents.json'),
  cacheUrl('data/street-random-snatch-incident-summary.json'),
  cacheUrl('data/shelter-summary.json'),
  cacheUrl('data/safety-dashboard-summary.json'),
  cacheUrl('data/aed-locations.json'),
  cacheUrl('data/aed-summary.json'),
  cacheUrl('data/dengue-vector-density-records.json'),
  cacheUrl('data/dengue-vector-density-summary.json'),
  cacheUrl('data/evacuation-gates.json'),
  cacheUrl('data/evacuation-gate-summary.json'),
  cacheUrl('data/medical-facilities.json'),
  cacheUrl('data/medical-facility-summary.json'),
  cacheUrl('data/fire-hydrant-summary.json'),
  cacheUrl('data/emergency-shelters.json'),
  cacheUrl('data/emergency-shelter-summary.json'),
  cacheUrl('data/traffic-cctv-facilities.json'),
  cacheUrl('data/traffic-cctv-summary.json'),
  cacheUrl('data/smart-traffic-enforcement-equipment.json'),
  cacheUrl('data/smart-traffic-enforcement-equipment-summary.json'),
  cacheUrl('data/vehicle-towing-top-road-sections.json'),
  cacheUrl('data/vehicle-towing-top-road-sections-summary.json'),
  cacheUrl('data/police-cctv-installation-locations.json'),
  cacheUrl('data/police-cctv-installation-location-summary.json'),
  cacheUrl('data/fire-department-donation-in-kind-records.json'),
  cacheUrl('data/fire-department-donation-in-kind-summary.json'),
  cacheUrl('data/fire-department-donation-in-kind-latest.json'),
  cacheUrl('data/fire-rescue-difficult-areas.json'),
  cacheUrl('data/fire-rescue-difficult-area-summary.json'),
  cacheUrl('data/fire-access-route-registry.json'),
  cacheUrl('data/fire-access-route-registry-summary.json'),
  cacheUrl('data/managed-hiking-trails.json'),
  cacheUrl('data/managed-hiking-trail-summary.json'),
  cacheUrl('data/historical-flooding-records.json'),
  cacheUrl('data/historical-flooding-records.geojson'),
  cacheUrl('data/historical-flooding-summary.json'),
  cacheUrl('data/tobacco-control-inspection-results/records.json'),
  cacheUrl('data/tobacco-control-inspection-results/summary.json'),
  cacheUrl('data/tobacco-control-inspection-results/schema-report.json'),
  cacheUrl('data/tobacco-control-inspection-results/conversion-report.json'),
  cacheUrl('data/domestic-violence-report-statistics/summary.json'),
  cacheUrl('data/domestic-violence-report-statistics/conversion-report.json'),
  cacheUrl('data/major-occupational-accidents/records.json'),
  cacheUrl('data/major-occupational-accidents/conversion-report.json'),
  cacheUrl('data/emergency-operations-center-activations/records.json'),
  cacheUrl('data/double-parking-enforcement-top-intersections/records.json'),
  cacheUrl('data/reported-traffic-violation-enforcement/summary.json'),
  cacheUrl('data/reported-traffic-violation-enforcement/by-district.json'),
  cacheUrl('data/reported-traffic-violation-enforcement/by-category.json'),
  cacheUrl('data/reported-traffic-violation-enforcement/by-road.json'),
  cacheUrl('data/traffic-violation-appeal-top-clauses/records.json'),
  cacheUrl('data/traffic-violation-appeal-top-clauses/metadata.json'),
  cacheUrl('data/kindergarten-child-transport-vehicles/records.json'),
  cacheUrl('data/kindergarten-child-transport-vehicles/metadata.json'),
  cacheUrl('data/soil-water-conservation-violations/records.json'),
  cacheUrl('data/soil-water-conservation-violations/metadata.json'),
  cacheUrl('data/alcohol-tobacco-business-inspections/records.json'),
  cacheUrl('data/alcohol-tobacco-business-inspections/metadata.json'),
  cacheUrl('data/business-hygiene-violation-cases/records.json'),
  cacheUrl('data/business-hygiene-violation-cases/metadata.json'),
  cacheUrl('data/surgical-medical-institutions/records.json'),
  cacheUrl('data/surgical-medical-institutions/metadata.json'),
  cacheUrl('data/medical-violation-cases/records.json'),
  cacheUrl('data/medical-violation-cases/metadata.json'),
  cacheUrl('data/antivenom-stockpiles/records.json'),
  cacheUrl('data/disability-welfare-services/records.json'),
  cacheUrl('data/diabetes-health-institutions/records.json'),
  cacheUrl('data/swimming-business-hygiene-assessments/records.json'),
  cacheUrl('data/swimming-business-hygiene-assessments/metadata.json'),
  cacheUrl('data/entertainment-business-noise-enforcement-records/records.json'),
  cacheUrl('data/lpg-facilities-and-gas-retailers/records.json'),
  cacheUrl('data/lpg-facilities-and-gas-retailers/conversion-report.json'),
  cacheUrl('data/electrical-equipment-inspection-maintenance-businesses/records.json'),
  cacheUrl('data/electrical-equipment-inspection-maintenance-businesses/conversion-report.json'),
  cacheUrl('data/natural-disaster-work-school-suspension-records.json'),
  cacheUrl('data/natural-disaster-work-school-suspension-summary.json'),
  cacheUrl('data/natural-disaster-work-school-suspension-event-groups.json'),
  cacheUrl('data/conversion-report.json')
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then(async (cache) => {
        const urls = [...APP_SHELL, ...DATA_FILES, ...BUILD_ASSETS];
        for (let offset = 0; offset < urls.length; offset += 6) {
          await Promise.allSettled(urls.slice(offset, offset + 6).map(url => cache.add(url))).then(results => {
            if (results.some(result => result.status === 'rejected')) throw Error('Offline release incomplete');
          });
        }
      })
      .catch(async (error) => { await caches.delete(CACHE_NAME); throw error; })
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((key) => ownsCache(key) && key !== CACHE_NAME).map((key) => caches.delete(key))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);
  // Hashed public build assets have one representation; module requests can add Origin.
  if (url.origin === self.location.origin && url.pathname.startsWith(new URL('assets/', self.registration.scope).pathname) && /-[A-Za-z0-9_-]+\.(?:js|css)$/.test(url.pathname)) {
    event.respondWith(matchCurrent(event.request, { ignoreVary: true }).then((cached) => cached || fetch(event.request)));
    return;
  }
  // Policy payloads are acquired only on module entry, never during install.
  if (url.origin === self.location.origin && (url.pathname.includes('/data/bridge-policy/') || url.pathname.includes('/data/fire-rescue-access-policy/'))) {
    if (url.pathname.endsWith('/current.json')) {
      event.respondWith((async () => {
        const cache = await caches.open(CACHE_NAME);
        try {
          const response = await fetch(event.request, {cache:'no-cache'});
          if (!response.ok) throw Error('Policy pointer unavailable');
          const pointerBytes = await response.clone().arrayBuffer();
          if (pointerBytes.byteLength > 4096) throw Error('Policy pointer oversized');
          const pointer = JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(pointerBytes));
          const prefix = url.pathname.includes('/bridge-policy/') ? 'bridge-policy' : 'fire-rescue-access-policy';
          if (!pointer || typeof pointer.filename !== 'string' || !new RegExp('^'+prefix+'-v1-[a-f0-9]{64}\\.json
    } else if (/\/(?:bridge-policy|fire-rescue-access-policy)-v1-[a-f0-9]{64}\.json$/.test(url.pathname)) {
      event.respondWith(matchCurrent(event.request).then(cached => cached || fetch(event.request)));
    }
    return;
  }
  // A notice-file navigation must keep its own offline response, not the app shell.
  if (url.href === cacheUrl('THIRD_PARTY_NOTICES.txt')) {
    event.respondWith(matchCurrent(event.request).then((cached) => cached || fetch(event.request)));
    return;
  }
  if (event.request.mode === 'navigate') {
    if (url.origin === self.location.origin && url.pathname === new URL(self.registration.scope).pathname) {
      event.respondWith(matchCurrent(cacheUrl('')).then(cached => cached || fetch(event.request)));
    }
    return;
  }
  if (url.origin === self.location.origin && url.href.startsWith(self.registration.scope)) {
    event.respondWith(matchCurrent(event.request).then((cached) => cached || fetch(event.request)));
  }
});
).test(pointer.filename) || pointer.filename !== pointer.snapshotId+'.json' || !/^[a-f0-9]{64}$/.test(pointer.sha256)) throw Error('Invalid policy pointer');
          const snapshotUrl = new URL(pointer.filename, url).href;
          const snapshot = await cache.match(snapshotUrl) || await fetch(snapshotUrl);
          if (!snapshot.ok) throw Error('Policy snapshot unavailable');
          const bytes = await snapshot.clone().arrayBuffer();
          if (bytes.byteLength > 5000000 || (pointer.bytes !== undefined && pointer.bytes !== bytes.byteLength)) throw Error('Invalid policy size');
          const digest = [...new Uint8Array(await crypto.subtle.digest('SHA-256',bytes))].map(x=>x.toString(16).padStart(2,'0')).join('');
          if (digest !== pointer.sha256) throw Error('Policy integrity mismatch');
          await cache.put(snapshotUrl,snapshot);
          // Commit the pointer only once its referenced bytes are available.
          await cache.put(event.request,response.clone());
          return response;
        } catch {
          return await cache.match(event.request) || new Response('Policy unavailable',{status:503});
        }
      })());
    } else if (/\/(?:bridge-policy|fire-rescue-access-policy)-v1-[a-f0-9]{64}\.json$/.test(url.pathname)) {
      event.respondWith(matchCurrent(event.request).then(cached => cached || fetch(event.request).then(async (response) => {
        if (response.ok) { const cache = await caches.open(CACHE_NAME); await cache.put(event.request, response.clone()); }
        return response;
      })));
    }
    return;
  }
  // A notice-file navigation must keep its own offline response, not the app shell.
  if (url.href === cacheUrl('THIRD_PARTY_NOTICES.txt')) {
    event.respondWith(matchCurrent(event.request).then((cached) => cached || fetch(event.request)));
    return;
  }
  if (event.request.mode === 'navigate') {
    if (url.origin === self.location.origin && url.pathname === new URL(self.registration.scope).pathname) {
      event.respondWith(matchCurrent(cacheUrl('')).then(cached => cached || fetch(event.request)));
    }
    return;
  }
  if (url.origin === self.location.origin && url.href.startsWith(self.registration.scope)) {
    event.respondWith(matchCurrent(event.request).then((cached) => cached || fetch(event.request)));
  }
});
