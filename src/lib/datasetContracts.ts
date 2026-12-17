import type { SafetyDataBundle } from '../types';
declare const coordinateBrand: unique symbol;
type VerifiedNumber = number & {readonly [coordinateBrand]: true};
export type CoordinateEvidence = {status:'verified'; latitude:VerifiedNumber; longitude:VerifiedNumber} | {status:'unavailable'};
export function coordinateEvidence(lat: unknown, lng: unknown): CoordinateEvidence {
  return typeof lat==='number' && typeof lng==='number' && Number.isFinite(lat) && Number.isFinite(lng) && Math.abs(lat)<=90 && Math.abs(lng)<=180
    ? {status:'verified',latitude:lat as VerifiedNumber,longitude:lng as VerifiedNumber} : {status:'unavailable'};
}
const idKeys = new Set<keyof SafetyDataBundle>(["tobaccoControlInspectionResults","shelters","burglaries","bicycleThefts","policeCctvInstallationLocations","fireDepartmentDonationInKindRecords","managedHikingTrails","fireRescueDifficultAreas","fireAccessRouteRegistry","aeds","evacuationGates","medicalFacilities","emergencyShelters","trafficCctvFacilities","smartTrafficEnforcementEquipment","vehicleTowingTopRoadSections","naturalDisasterSuspensionRecords","historicalFloodingRecords","dengueRecords"]);
const coordinateKeys = new Set<keyof SafetyDataBundle>(['shelters','aeds','evacuationGates','medicalFacilities','trafficCctvFacilities']);
const requiredStrings: Partial<Record<keyof SafetyDataBundle,readonly string[]>> = {
  shelters:['address','district','source'],aeds:['placeName','address','source'],evacuationGates:['gateName','source'],medicalFacilities:['facilityName','address','source'],trafficCctvFacilities:['source','sourceAgency'],burglaries:['caseType','occurredDateRaw','locationText','source']
};
export function assertDatasetFields(key:keyof SafetyDataBundle, value:unknown): void {
  if(Array.isArray(value)) for(const item of value) {
    if(!item||typeof item!=='object'||Array.isArray(item))throw Error('Invalid dataset row');
    const row=item as Record<string,unknown>;
    if(idKeys.has(key)&&(typeof row.id!=='string'||!row.id))throw Error('Invalid record identity: '+key);
    for(const field of requiredStrings[key]??[]) if(typeof row[field]!=='string')throw Error('Invalid required field: '+key+'.'+field);
    if(coordinateKeys.has(key)) {
      if(!['valid','missing','outlier','unparsed'].includes(String(row.coordinateStatus)))throw Error('Invalid coordinate status');
      if(row.coordinateStatus==='valid'&&coordinateEvidence(row.latitude,row.longitude).status!=='verified')throw Error('Invalid verified coordinates');
    }
    if(key==='shelters'&&row.capacity!==null&&(typeof row.capacity!=='number'||!Number.isFinite(row.capacity)||row.capacity<0))throw Error('Invalid shelter capacity');
    if(key==='districtSummaries'&&(typeof row.district!=='string'||coordinateEvidence(row.latitude,row.longitude).status!=='verified'||['shelterCount','shelterCapacity','burglaryRecordCount'].some(field=>typeof row[field]!=='number'||!Number.isFinite(row[field])||Number(row[field])<0)))throw Error('Invalid district summary');
  }
}
