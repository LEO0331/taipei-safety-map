import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { getExplorerGroups } from './explorerModel';
import ExplorerBoundary from './ExplorerBoundary';
import { getNavigationGroups, type Tab, type NavigationGroup } from './navigation';
import { translations } from './lib/translations';
import type { Language } from './types';
import { DatasetPanel } from './DatasetPanel';
import { SafetyMap, BurglaryRecords, BicycleTheftRecords, PoliceCctvInstallationLocations, VehicleTowingTopRoadSections, SmartTrafficEnforcementEquipment, FireDepartmentDonations, FireAccessRouteRegistry, FireRescueDifficultAreas, ManagedHikingTrails, HistoricalFloodingRecords, PublicHealth, NaturalDisasterSuspensions, SafetyOverview, DataNotes } from './LegacyFeatures';

const TobaccoControlInspectionResults = lazy(() => import('./TobaccoControlInspectionResults'));
const DomesticViolenceReportStatistics = lazy(() => import('./DomesticViolenceReportStatistics'));
const MajorOccupationalAccidents = lazy(() => import('./MajorOccupationalAccidents'));
const EmergencyOperationsCenterActivations = lazy(() => import('./EmergencyOperationsCenterActivations'));
const DoubleParkingEnforcementTopIntersections = lazy(() => import('./DoubleParkingEnforcementTopIntersections'));
const ReportedTrafficViolationEnforcement = lazy(() => import('./ReportedTrafficViolationEnforcement'));
const TrafficViolationAppealTrends = lazy(() => import('./TrafficViolationAppealTrends'));
const KindergartenChildTransportVehicles = lazy(() => import('./KindergartenChildTransportVehicles'));
const SoilWaterConservationViolations = lazy(() => import('./SoilWaterConservationViolations'));
const AlcoholTobaccoBusinessInspections = lazy(() => import('./AlcoholTobaccoBusinessInspections'));
const BusinessHygieneViolationCases = lazy(() => import('./BusinessHygieneViolationCases'));
const SwimmingBusinessHygieneAssessments = lazy(() => import('./SwimmingBusinessHygieneAssessments'));
const CosmeticsInspectionResults = lazy(() => import('./CosmeticsInspectionResults'));
const SurgicalMedicalInstitutions = lazy(() => import('./SurgicalMedicalInstitutions'));
const MedicalViolationCases = lazy(() => import('./MedicalViolationCases'));
const AntivenomStockpiles = lazy(() => import('./AntivenomStockpiles'));
const DisabilityWelfareServices = lazy(() => import('./DisabilityWelfareServices'));
const DiabetesHealthInstitutions = lazy(() => import('./DiabetesHealthInstitutions'));
const SmokingCessationProviders = lazy(() => import('./SmokingCessationProviders'));
const EntertainmentBusinessNoiseRecords = lazy(() => import('./EntertainmentBusinessNoiseRecords'));
const NarrowAlleyRegistry = lazy(() => import('./NarrowAlleyRegistry'));
const FireSafetyInspectionDeclarations = lazy(() => import('./FireSafetyInspectionDeclarations'));
const LpgFacilitiesAndGasRetailers = lazy(() => import('./LpgFacilitiesAndGasRetailers'));
const ElectricalInspectionMaintenanceBusinesses = lazy(() => import('./ElectricalInspectionMaintenanceBusinesses'));
const FireRescueAccessPolicyDashboard = lazy(() => import('./FireRescueAccessPolicyDashboard'));
const CivicExplorer = lazy(() => import('./CivicExplorer'));
const BridgePolicyDashboard = lazy(() => import('./BridgePolicyDashboard'));
const BridgeInspectionMaintenance = lazy(() => import('./BridgeInspectionMaintenance'));
const DashboardAdditions = lazy(() => import('./DashboardAdditions'));
const panelKeys = {
  "map": [
    "shelters",
    "aeds",
    "evacuationGates",
    "medicalFacilities",
    "emergencyShelters",
    "trafficCctvFacilities",
    "fireHydrantSummary",
    "districtSummaries",
    "burglaries",
    "dengueDistrictSummaries"
  ],
  "nearby": [
    "shelters",
    "aeds",
    "evacuationGates",
    "medicalFacilities",
    "emergencyShelters",
    "trafficCctvFacilities",
    "fireHydrantSummary",
    "districtSummaries",
    "burglaries",
    "dengueDistrictSummaries"
  ],
  "burglary": [
    "burglaries",
    "districtSummaries"
  ],
  "bike": [
    "streetRandomSnatchIncidents",
    "motorcycleThefts",
    "bicycleThefts",
    "streetRandomSnatchIncidentSummary",
    "motorcycleTheftSummary",
    "bicycleTheftSummary"
  ],
  "motorcycle": [
    "streetRandomSnatchIncidents",
    "motorcycleThefts",
    "bicycleThefts",
    "streetRandomSnatchIncidentSummary",
    "motorcycleTheftSummary",
    "bicycleTheftSummary"
  ],
  "streetSnatch": [
    "streetRandomSnatchIncidents",
    "motorcycleThefts",
    "bicycleThefts",
    "streetRandomSnatchIncidentSummary",
    "motorcycleTheftSummary",
    "bicycleTheftSummary"
  ],
  "policeCctv": [
    "policeCctvInstallationLocations",
    "policeCctvInstallationLocationSummary"
  ],
  "smartTrafficEnforcement": [
    "smartTrafficEnforcementEquipment",
    "smartTrafficEnforcementEquipmentSummary"
  ],
  "vehicleTowing": [
    "vehicleTowingTopRoadSections",
    "vehicleTowingTopRoadSectionsSummary",
    "conversionReport"
  ],
  "doubleParking": [
    "doubleParkingEnforcementTopIntersections"
  ],
  "noiseEnforcement": [
    "entertainmentBusinessNoiseRecords"
  ],
  "narrowAlleys": [
    "narrowAlleyRegistry"
  ],
  "fireSafetyDeclarations": [
    "fireSafetyInspectionDeclarations"
  ],
  "lpgFacilities": [
    "lpgFacilitiesAndGasRetailers"
  ],
  "electricalBusinesses": [
    "electricalInspectionMaintenanceBusinesses"
  ],
  "tobaccoControl": [
    "tobaccoControlInspectionResults",
    "tobaccoControlInspectionSummary"
  ],
  "domesticViolence": [
    "domesticViolenceReportSummary"
  ],
  "occupationalAccidents": [
    "majorOccupationalAccidents"
  ],
  "eocActivations": [
    "emergencyOperationsCenterActivations"
  ],
  "fireDonations": [
    "fireDepartmentDonationInKindRecords",
    "fireDepartmentDonationInKindSummary"
  ],
  "fireRescueAreas": [
    "fireRescueDifficultAreas",
    "fireRescueDifficultAreaSummary"
  ],
  "fireAccessRoutes": [
    "fireAccessRouteRegistry"
  ],
  "hikingTrails": [
    "managedHikingTrails",
    "managedHikingTrailSummary"
  ],
  "flooding": [
    "historicalFloodingRecords"
  ],
  "health": [
    "dengueRecords"
  ],
  "disaster": [
    "naturalDisasterSuspensionRecords",
    "naturalDisasterSuspensionEventGroups"
  ],
  "overview": [
    "shelters",
    "districtSummaries",
    "burglaries",
    "aeds",
    "medicalFacilities",
    "fireHydrantSummary",
    "emergencyShelterSummary",
    "trafficCctvSummary",
    "evacuationGates",
    "dengueDistrictSummaries",
    "dengueRecords",
    "naturalDisasterSuspensionSummary",
    "bicycleTheftSummary",
    "motorcycleTheftSummary",
    "policeCctvInstallationLocationSummary",
    "fireDepartmentDonationInKindSummary",
    "fireRescueDifficultAreaSummary",
    "managedHikingTrailSummary",
    "historicalFloodingSummary"
  ],
  "notes": [
    "conversionReport"
  ]
} as const;

function App() {
  const [language, setLanguage] = useState<Language>('zh');
  const [activeTab, setActiveTab] = useState<Tab>(() => new URLSearchParams(window.location.search).get('view') === 'fire-rescue-access-policy' ? 'fireRescueAccessPolicy' : 'map');
  const [activeNavigationGroup, setActiveNavigationGroup] = useState<NavigationGroup>(() => new URLSearchParams(window.location.search).get('view') === 'fire-rescue-access-policy' ? 'preparedness' : 'explore');
  const [exploring, setExploring] = useState(false);
  const explorerEntry = useRef<HTMLButtonElement>(null);
  const navigation = useRef<HTMLElement>(null);
  const [focusDestination, setFocusDestination] = useState(false);
  useEffect(() => {
    if (!focusDestination || exploring) return;
    navigation.current?.querySelector<HTMLButtonElement>('[aria-current="page"]')?.focus();
    setFocusDestination(false);
  }, [focusDestination, exploring, activeTab]);
  function closeExplorer() {
    setExploring(false);
    requestAnimationFrame(() => explorerEntry.current?.focus());
  }
  function navigateFromExplorer(destination: string) {
    const tab = getNavigationGroups(language).flatMap(group => group.items).find(([id]) => id === destination)?.[0];
    if (!tab) return;
    const group = getNavigationGroups(language).find(item => item.items.some(([id]) => id === tab));
    if (!group) return;
    setActiveNavigationGroup(group.id);
    setActiveTab(tab);
    setExploring(false);
    setFocusDestination(true);
  }
  const [visited, setVisited] = useState<string[]>([]);
  useEffect(() => { setVisited(items => items.includes(activeTab) ? items : [...items, activeTab]); }, [activeTab]);
  const t = translations[language];

  return (
    <div className="app-shell">
      <header className="topbar">
        <div>
          <p className="eyebrow">Public safety information</p>
          <h1>{t.appTitle}</h1>
          <p>{t.appSubtitle}</p>
        </div>
        <div className="topbar-actions">
        <button ref={explorerEntry} type="button" className="explorer-entry" aria-expanded={exploring} onClick={() => setExploring(true)}>{language === 'zh' ? '探索主題' : 'Explore Topics'}</button>
        <button
          className="language-toggle"
          type="button"
          onClick={() => setLanguage(language === 'zh' ? 'en' : 'zh')}
          aria-label="Toggle language"
        >
          {language === 'zh' ? 'EN' : '中文'}
        </button>
        </div>
      </header>

      {exploring && <div className="explorer-shell">
        <ExplorerBoundary onBack={closeExplorer} language={language}>
          <Suspense fallback={<div className="explorer-loading" role="status">{language === 'zh' ? '載入探索導覽…' : 'Loading Explorer…'} <button type="button" onClick={closeExplorer}>{language === 'zh' ? '返回儀表板' : 'Return to Dashboard'}</button></div>}>
            <CivicExplorer language={language} groups={getExplorerGroups(language)} onNavigate={navigateFromExplorer} onBack={closeExplorer} />
          </Suspense>
        </ExplorerBoundary>
      </div>}
      <div data-dashboard hidden={exploring}>
      <nav ref={navigation} className="main-navigation" aria-label={language === 'zh' ? '主要導覽' : 'Main navigation'}>
        {(() => {
          const groups = getNavigationGroups(language);
          const activeGroup = groups.find((group) => group.id === activeNavigationGroup) ?? groups[0];
          return <>
            <div className="navigation-groups" role="list" aria-label={language === 'zh' ? '資料分類' : 'Dataset categories'}>
              {groups.map((group) => <button key={group.id} type="button" aria-pressed={activeGroup.id === group.id} className={activeGroup.id === group.id ? 'active' : ''} onClick={() => { setActiveNavigationGroup(group.id); setActiveTab(group.items[0][0]); }}><span>{group.label}</span><small>{group.description}</small></button>)}
            </div>
            <div className="navigation-modules" aria-label={activeGroup.label}>
              <p>{activeGroup.description}</p>
              <div>{activeGroup.items.map(([tab, label]) => <button key={tab} type="button" className={activeTab === tab ? 'active' : ''} aria-current={activeTab === tab ? 'page' : undefined} onClick={() => setActiveTab(tab)}>{label}</button>)}</div>
            </div>
          </>;
        })()}
      </nav>

      {(activeTab === 'map' || visited.includes('map')) && <div hidden={activeTab !== 'map'}><DatasetPanel keys={panelKeys.map} language={language}>{data => <SafetyMap data={data} language={language} />}</DatasetPanel></div>}
      {(activeTab === 'fireRescueAccessPolicy' || visited.includes('fireRescueAccessPolicy')) && <div hidden={activeTab !== 'fireRescueAccessPolicy'}><Suspense fallback={<p>{language === 'zh' ? '載入…' : 'Loading…'}</p>}><FireRescueAccessPolicyDashboard language={language} /></Suspense></div>}
      {(activeTab === 'bridgePolicy' || visited.includes('bridgePolicy')) && <div hidden={activeTab !== 'bridgePolicy'}><Suspense fallback={<p>Loading…</p>}><BridgePolicyDashboard language={language} /></Suspense></div>}
      {(activeTab === 'bridgeDirectory' || visited.includes('bridgeDirectory')) && <div hidden={activeTab !== 'bridgeDirectory'}><Suspense fallback={<p>Loading…</p>}><BridgeInspectionMaintenance language={language} /></Suspense></div>}
      {activeTab === 'nearby' && <DatasetPanel keys={panelKeys.nearby} language={language}>{data => <SafetyMap data={data} language={language} nearbyMode />}</DatasetPanel>}
      {activeTab === 'burglary' && <DatasetPanel keys={panelKeys.burglary} language={language}>{data => <BurglaryRecords data={data} language={language} />}</DatasetPanel>}
      {activeTab === 'bike' && <DatasetPanel keys={panelKeys.bike} language={language}>{data => <BicycleTheftRecords data={data} language={language} />}</DatasetPanel>}
      {activeTab === 'motorcycle' && <DatasetPanel keys={panelKeys.motorcycle} language={language}>{data => <BicycleTheftRecords data={data} language={language} mode="motorcycle" />}</DatasetPanel>}
      {activeTab === 'streetSnatch' && <DatasetPanel keys={panelKeys.streetSnatch} language={language}>{data => <BicycleTheftRecords data={data} language={language} mode="streetSnatch" />}</DatasetPanel>}
      {activeTab === 'policeCctv' && <DatasetPanel keys={panelKeys.policeCctv} language={language}>{data => <PoliceCctvInstallationLocations data={data} language={language} />}</DatasetPanel>}
      {activeTab === 'hospitalBeds' && <Suspense fallback={<p role="status">{language === 'zh' ? '載入…' : 'Loading…'}</p>}><DashboardAdditions dataset="hospital-beds" language={language} /></Suspense>}
      {activeTab === 'monthlyFireStatistics' && <Suspense fallback={<p role="status">{language === 'zh' ? '載入…' : 'Loading…'}</p>}><DashboardAdditions dataset="monthly-fire-statistics" language={language} /></Suspense>}
      {activeTab === 'monthlyAirQuality' && <Suspense fallback={<p role="status">{language === 'zh' ? '載入…' : 'Loading…'}</p>}><DashboardAdditions dataset="monthly-air-quality" language={language} /></Suspense>}
      {activeTab === 'smartTrafficEnforcement' && <DatasetPanel keys={panelKeys.smartTrafficEnforcement} language={language}>{data => <SmartTrafficEnforcementEquipment data={data} language={language} />}</DatasetPanel>}
      {activeTab === 'vehicleTowing' && <DatasetPanel keys={panelKeys.vehicleTowing} language={language}>{data => <VehicleTowingTopRoadSections data={data} language={language} />}</DatasetPanel>}
      {activeTab === 'doubleParking' && <DatasetPanel keys={panelKeys.doubleParking} language={language}>{data => <Suspense fallback={<p role="status">{language === 'zh' ? '載入…' : 'Loading…'}</p>}><DoubleParkingEnforcementTopIntersections records={data.doubleParkingEnforcementTopIntersections} language={language} /></Suspense>}</DatasetPanel>}
      {activeTab === 'reportedViolations' && <Suspense fallback={<p role="status">{language === 'zh' ? '載入…' : 'Loading…'}</p>}><ReportedTrafficViolationEnforcement language={language} /></Suspense>}
      {activeTab === 'trafficViolationAppeals' && <Suspense fallback={<p role="status">{language === 'zh' ? '載入…' : 'Loading…'}</p>}><TrafficViolationAppealTrends language={language} /></Suspense>}
      {activeTab === 'kindergartenChildTransportVehicles' && <Suspense fallback={<p role="status">{language === 'zh' ? '載入…' : 'Loading…'}</p>}><KindergartenChildTransportVehicles language={language} /></Suspense>}
      {activeTab === 'soilWaterConservationViolations' && <Suspense fallback={<p role="status">{language === 'zh' ? '載入…' : 'Loading…'}</p>}><SoilWaterConservationViolations language={language} /></Suspense>}
      {activeTab === 'alcoholTobaccoBusinessInspections' && <Suspense fallback={<p role="status">{language === 'zh' ? '載入…' : 'Loading…'}</p>}><AlcoholTobaccoBusinessInspections language={language} /></Suspense>}
      {activeTab === 'businessHygieneViolationCases' && <Suspense fallback={<p role="status">{language === 'zh' ? '載入…' : 'Loading…'}</p>}><BusinessHygieneViolationCases language={language} /></Suspense>}
      {activeTab === 'swimmingBusinessHygieneAssessments' && <Suspense fallback={<p role="status">{language === 'zh' ? '載入…' : 'Loading…'}</p>}><SwimmingBusinessHygieneAssessments language={language} /></Suspense>}
      {activeTab === 'cosmeticsInspectionResults' && <Suspense fallback={<p role="status">{language === 'zh' ? '載入…' : 'Loading…'}</p>}><CosmeticsInspectionResults language={language} /></Suspense>}
      {activeTab === 'surgicalMedicalInstitutions' && <Suspense fallback={<p role="status">{language === 'zh' ? '載入…' : 'Loading…'}</p>}><SurgicalMedicalInstitutions language={language} /></Suspense>}
      {activeTab === 'medicalViolationCases' && <Suspense fallback={<p role="status">{language === 'zh' ? '載入…' : 'Loading…'}</p>}><MedicalViolationCases language={language} /></Suspense>}
      {activeTab === 'antivenomStockpiles' && <Suspense fallback={<p role="status">{language === 'zh' ? '載入…' : 'Loading…'}</p>}><AntivenomStockpiles language={language} /></Suspense>}
      {activeTab === 'diabetesHealthInstitutions' && <Suspense fallback={<p role="status">{language === 'zh' ? '載入…' : 'Loading…'}</p>}><DiabetesHealthInstitutions language={language} /></Suspense>}
      {activeTab === 'smokingCessationProviders' && <Suspense fallback={<p role="status">{language === 'zh' ? '載入…' : 'Loading…'}</p>}><SmokingCessationProviders language={language} /></Suspense>}
      {activeTab === 'disabilityWelfareServices' && <Suspense fallback={<p role="status">{language === 'zh' ? '載入…' : 'Loading…'}</p>}><DisabilityWelfareServices language={language} /></Suspense>}
      {activeTab === 'noiseEnforcement' && <DatasetPanel keys={panelKeys.noiseEnforcement} language={language}>{data => <Suspense fallback={<p role="status">{language === 'zh' ? '載入…' : 'Loading…'}</p>}><EntertainmentBusinessNoiseRecords records={data.entertainmentBusinessNoiseRecords} language={language} /></Suspense>}</DatasetPanel>}
      {activeTab === 'narrowAlleys' && <DatasetPanel keys={panelKeys.narrowAlleys} language={language}>{data => <Suspense fallback={<p role="status">{language === 'zh' ? '載入…' : 'Loading…'}</p>}><NarrowAlleyRegistry records={data.narrowAlleyRegistry} language={language} /></Suspense>}</DatasetPanel>}
      {activeTab === 'fireSafetyDeclarations' && <DatasetPanel keys={panelKeys.fireSafetyDeclarations} language={language}>{data => <Suspense fallback={<p role="status">{language === 'zh' ? '載入…' : 'Loading…'}</p>}><FireSafetyInspectionDeclarations records={data.fireSafetyInspectionDeclarations} language={language} /></Suspense>}</DatasetPanel>}
      {activeTab === 'lpgFacilities' && <DatasetPanel keys={panelKeys.lpgFacilities} language={language}>{data => <Suspense fallback={<p role="status">{language === 'zh' ? '載入…' : 'Loading…'}</p>}><LpgFacilitiesAndGasRetailers records={data.lpgFacilitiesAndGasRetailers} language={language} /></Suspense>}</DatasetPanel>}
      {activeTab === 'electricalBusinesses' && <DatasetPanel keys={panelKeys.electricalBusinesses} language={language}>{data => <Suspense fallback={<p role="status">{language === 'zh' ? '載入…' : 'Loading…'}</p>}><ElectricalInspectionMaintenanceBusinesses records={data.electricalInspectionMaintenanceBusinesses} language={language} /></Suspense>}</DatasetPanel>}
      {activeTab === 'tobaccoControl' && <DatasetPanel keys={panelKeys.tobaccoControl} language={language}>{data => <Suspense fallback={<p role="status">{language === 'zh' ? '載入…' : 'Loading…'}</p>}><TobaccoControlInspectionResults records={data.tobaccoControlInspectionResults} summary={data.tobaccoControlInspectionSummary} language={language} /></Suspense>}</DatasetPanel>}
      {activeTab === 'domesticViolence' && <DatasetPanel keys={panelKeys.domesticViolence} language={language}>{data => <Suspense fallback={<p role="status">{language === 'zh' ? '載入…' : 'Loading…'}</p>}><DomesticViolenceReportStatistics summary={data.domesticViolenceReportSummary} language={language} /></Suspense>}</DatasetPanel>}
      {activeTab === 'occupationalAccidents' && <DatasetPanel keys={panelKeys.occupationalAccidents} language={language}>{data => <Suspense fallback={<p role="status">{language === 'zh' ? '載入…' : 'Loading…'}</p>}><MajorOccupationalAccidents records={data.majorOccupationalAccidents} language={language} /></Suspense>}</DatasetPanel>}
      {activeTab === 'eocActivations' && <DatasetPanel keys={panelKeys.eocActivations} language={language}>{data => <Suspense fallback={<p role="status">{language === 'zh' ? '載入…' : 'Loading…'}</p>}><EmergencyOperationsCenterActivations records={data.emergencyOperationsCenterActivations} language={language} /></Suspense>}</DatasetPanel>}
      {activeTab === 'fireDonations' && <DatasetPanel keys={panelKeys.fireDonations} language={language}>{data => <FireDepartmentDonations data={data} language={language} />}</DatasetPanel>}
      {activeTab === 'fireRescueAreas' && <DatasetPanel keys={panelKeys.fireRescueAreas} language={language}>{data => <FireRescueDifficultAreas data={data} language={language} />}</DatasetPanel>}
      {activeTab === 'fireAccessRoutes' && <DatasetPanel keys={panelKeys.fireAccessRoutes} language={language}>{data => <FireAccessRouteRegistry data={data} language={language} />}</DatasetPanel>}
      {activeTab === 'hikingTrails' && <DatasetPanel keys={panelKeys.hikingTrails} language={language}>{data => <ManagedHikingTrails data={data} language={language} />}</DatasetPanel>}
      {activeTab === 'flooding' && <DatasetPanel keys={panelKeys.flooding} language={language}>{data => <HistoricalFloodingRecords data={data} language={language} />}</DatasetPanel>}
      {activeTab === 'health' && <DatasetPanel keys={panelKeys.health} language={language}>{data => <PublicHealth data={data} language={language} />}</DatasetPanel>}
      {activeTab === 'disaster' && <DatasetPanel keys={panelKeys.disaster} language={language}>{data => <NaturalDisasterSuspensions data={data} language={language} />}</DatasetPanel>}
      {activeTab === 'overview' && <DatasetPanel keys={panelKeys.overview} language={language}>{data => <SafetyOverview data={data} language={language} />}</DatasetPanel>}
      {activeTab === 'notes' && <DatasetPanel keys={panelKeys.notes} language={language}>{data => <DataNotes data={data} language={language} />}</DatasetPanel>}

      <footer>{t.footer}<p><a href={`${import.meta.env.BASE_URL}THIRD_PARTY_NOTICES.txt`} target="_blank" rel="noreferrer">{language === 'zh' ? '授權與第三方聲明' : 'Licenses and third-party notices'}</a></p></footer>
      </div>
    </div>
  );
}

export default App;
