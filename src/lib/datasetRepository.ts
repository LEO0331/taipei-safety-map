import { recordOperation } from './operationTrace';
import { assertDatasetFields } from './datasetContracts';
import type { SafetyDataBundle } from '../types';

type Spec = {path: string; member?: string; kind: 'array' | 'object'};
export const datasetSpecs = {
  "shelters": {
    "path": "air-raid-shelters.json",
    "kind": "array"
  },
  "electricalInspectionMaintenanceBusinesses": {
    "path": "electrical-equipment-inspection-maintenance-businesses/records.json",
    "kind": "array"
  },
  "fireSafetyInspectionDeclarations": {
    "path": "fire-safety-equipment-inspection-declarations/records.json",
    "kind": "array"
  },
  "lpgFacilitiesAndGasRetailers": {
    "path": "lpg-facilities-and-gas-retailers/records.json",
    "kind": "array"
  },
  "narrowAlleyRegistry": {
    "path": "narrow-alley-red-yellow-registry/records.json",
    "kind": "array"
  },
  "entertainmentBusinessNoiseRecords": {
    "path": "entertainment-business-noise-enforcement-records/records.json",
    "kind": "array"
  },
  "doubleParkingEnforcementTopIntersections": {
    "path": "double-parking-enforcement-top-intersections/records.json",
    "kind": "array"
  },
  "emergencyOperationsCenterActivations": {
    "path": "emergency-operations-center-activations/records.json",
    "kind": "array"
  },
  "majorOccupationalAccidents": {
    "path": "major-occupational-accidents/records.json",
    "kind": "array"
  },
  "domesticViolenceReportSummary": {
    "path": "domestic-violence-report-statistics/summary.json",
    "kind": "object"
  },
  "tobaccoControlInspectionResults": {
    "path": "tobacco-control-inspection-results/records.json",
    "kind": "array"
  },
  "tobaccoControlInspectionSummary": {
    "path": "tobacco-control-inspection-results/summary.json",
    "kind": "object"
  },
  "burglaries": {
    "path": "residential-burglary-records.json",
    "kind": "array"
  },
  "bicycleThefts": {
    "path": "bicycle-theft-records.json",
    "kind": "array"
  },
  "bicycleTheftSummary": {
    "path": "safety-dashboard-summary.json",
    "member": "bicycleTheftSummary",
    "kind": "object"
  },
  "motorcycleThefts": {
    "path": "motorcycle-theft-records.json",
    "kind": "array"
  },
  "motorcycleTheftSummary": {
    "path": "safety-dashboard-summary.json",
    "member": "motorcycleTheftSummary",
    "kind": "object"
  },
  "streetRandomSnatchIncidents": {
    "path": "street-random-snatch-incidents.json",
    "kind": "array"
  },
  "streetRandomSnatchIncidentSummary": {
    "path": "safety-dashboard-summary.json",
    "member": "streetRandomSnatchIncidentSummary",
    "kind": "object"
  },
  "policeCctvInstallationLocations": {
    "path": "police-cctv-installation-locations.json",
    "kind": "array"
  },
  "policeCctvInstallationLocationSummary": {
    "path": "safety-dashboard-summary.json",
    "member": "policeCctvInstallationLocationSummary",
    "kind": "object"
  },
  "fireDepartmentDonationInKindRecords": {
    "path": "fire-department-donation-in-kind-records.json",
    "kind": "array"
  },
  "fireDepartmentDonationInKindSummary": {
    "path": "safety-dashboard-summary.json",
    "member": "fireDepartmentDonationInKindSummary",
    "kind": "object"
  },
  "managedHikingTrails": {
    "path": "managed-hiking-trails.json",
    "kind": "array"
  },
  "managedHikingTrailSummary": {
    "path": "safety-dashboard-summary.json",
    "member": "managedHikingTrailSummary",
    "kind": "object"
  },
  "fireRescueDifficultAreas": {
    "path": "fire-rescue-difficult-areas.json",
    "kind": "array"
  },
  "fireRescueDifficultAreaSummary": {
    "path": "safety-dashboard-summary.json",
    "member": "fireRescueDifficultAreaSummary",
    "kind": "object"
  },
  "fireAccessRouteRegistry": {
    "path": "fire-access-route-registry.json",
    "kind": "array"
  },
  "fireAccessRouteRegistrySummary": {
    "path": "fire-access-route-registry-summary.json",
    "kind": "object"
  },
  "aeds": {
    "path": "aed-locations.json",
    "kind": "array"
  },
  "evacuationGates": {
    "path": "evacuation-gates.json",
    "kind": "array"
  },
  "medicalFacilities": {
    "path": "medical-facilities.json",
    "kind": "array"
  },
  "emergencyShelters": {
    "path": "emergency-shelters.json",
    "kind": "array"
  },
  "trafficCctvFacilities": {
    "path": "traffic-cctv-facilities.json",
    "kind": "array"
  },
  "fireHydrantSummary": {
    "path": "safety-dashboard-summary.json",
    "member": "fireHydrantSummary",
    "kind": "object"
  },
  "emergencyShelterSummary": {
    "path": "safety-dashboard-summary.json",
    "member": "emergencyShelterSummary",
    "kind": "object"
  },
  "trafficCctvSummary": {
    "path": "safety-dashboard-summary.json",
    "member": "trafficCctvSummary",
    "kind": "object"
  },
  "smartTrafficEnforcementEquipment": {
    "path": "smart-traffic-enforcement-equipment.json",
    "kind": "array"
  },
  "smartTrafficEnforcementEquipmentSummary": {
    "path": "safety-dashboard-summary.json",
    "member": "smartTrafficEnforcementEquipmentSummary",
    "kind": "object"
  },
  "vehicleTowingTopRoadSections": {
    "path": "vehicle-towing-top-road-sections.json",
    "kind": "array"
  },
  "vehicleTowingTopRoadSectionsSummary": {
    "path": "vehicle-towing-top-road-sections-summary.json",
    "kind": "object"
  },
  "naturalDisasterSuspensionRecords": {
    "path": "natural-disaster-work-school-suspension-records.json",
    "kind": "array"
  },
  "naturalDisasterSuspensionSummary": {
    "path": "safety-dashboard-summary.json",
    "member": "naturalDisasterSuspensionSummary",
    "kind": "object"
  },
  "naturalDisasterSuspensionEventGroups": {
    "path": "natural-disaster-work-school-suspension-event-groups.json",
    "kind": "array"
  },
  "historicalFloodingRecords": {
    "path": "historical-flooding-records.json",
    "kind": "array"
  },
  "historicalFloodingSummary": {
    "path": "safety-dashboard-summary.json",
    "member": "historicalFloodingSummary",
    "kind": "object"
  },
  "dengueRecords": {
    "path": "dengue-vector-density-records.json",
    "kind": "array"
  },
  "dengueDistrictSummaries": {
    "path": "safety-dashboard-summary.json",
    "member": "dengueDistrictSummaries",
    "kind": "array"
  },
  "districtSummaries": {
    "path": "safety-dashboard-summary.json",
    "member": "districtSummaries",
    "kind": "array"
  },
  "conversionReport": {
    "path": "conversion-report.json",
    "kind": "object"
  }
} satisfies Record<keyof SafetyDataBundle, Spec>;
const isObject = (x: unknown): x is Record<string, unknown> => typeof x === 'object' && x !== null && !Array.isArray(x);
export function validateDatasetShape(value: unknown, kind: Spec['kind']): unknown {
  if (kind === 'array' ? !Array.isArray(value) || !value.every(isObject) : !isObject(value)) throw new Error('Invalid dataset structure');
  return value;
}
export async function boundedJson(response: Response, limit = 40_000_000): Promise<unknown> {
  if (!response.ok || !response.body || Number(response.headers.get('content-length') ?? 0) > limit) throw new Error('Dataset unavailable or too large');
  const reader = response.body.getReader();
  const decoder = new TextDecoder('utf-8', {fatal: true});
  let size = 0, result = '';
  try {
    while (true) {
      const part = await reader.read();
      if (part.done) break;
      size += part.value.length;
      if (size > limit) throw new Error('Dataset too large');
      result += decoder.decode(part.value, {stream: true});
    }
    return JSON.parse(result + decoder.decode()) as unknown;
  } finally { await reader.cancel(); }
}
export function createDatasetRepository(fetcher: typeof fetch = fetch, base = `${import.meta.env.BASE_URL}data/`) {
  const pending = new Map<string, Promise<unknown>>();
  function load(path: string) {
    const existing = pending.get(path);
    if (existing) return existing;
    const request = fetcher(base + path, {signal: AbortSignal.timeout(30_000)}).then(response => boundedJson(response)).then(value => { recordOperation('dataset-load','completed'); return value; }).catch(error => {
      recordOperation('dataset-load','unavailable');
      pending.delete(path);
      throw error;
    });
    pending.set(path, request);
    return request;
  }
  async function fields<K extends keyof SafetyDataBundle>(keys: readonly K[]): Promise<Pick<SafetyDataBundle, K>> {
    const pairs = await Promise.all(keys.map(async key => {
      const spec: Spec = datasetSpecs[key];
      try {
        const root = await load(spec.path);
        const value = spec.member ? (isObject(root) ? root[spec.member] : undefined) : root;
        validateDatasetShape(value, spec.kind);
        assertDatasetFields(key, value);
        recordOperation('dataset-validation','completed');
        return [key, value] as const;
      } catch (error) {
        recordOperation('dataset-validation','unavailable');
        pending.delete(spec.path);
        throw error;
      }
    }));
    // Boundary: shape checked here; detailed field validation is incremental.
    return Object.fromEntries(pairs) as Pick<SafetyDataBundle, K>;
  }
  return {fields, load};
}
export const datasetRepository = createDatasetRepository();
