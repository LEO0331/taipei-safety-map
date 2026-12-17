import type { FireHydrant, SafetyDataBundle } from '../types';
import { datasetRepository, datasetSpecs, validateDatasetShape } from './datasetRepository';

/** Compatibility for callers needing every field; panels use field projections. */
export function loadSafetyData(): Promise<SafetyDataBundle> {
  return datasetRepository.fields(Object.keys(datasetSpecs) as (keyof SafetyDataBundle)[]);
}
export async function loadFireHydrants(): Promise<FireHydrant[]> {
  return validateDatasetShape(await datasetRepository.load('fire-hydrants.json'), 'array') as FireHydrant[];
}
