export type DashboardAdditionKind = 'hospital-beds' | 'monthly-fire-statistics' | 'monthly-air-quality';
export type DashboardAdditionTable = 'beds' | 'fire-overview' | 'fire-causes' | 'air';

export type DashboardAdditionSource = {
  key: string;
  datasetId: string;
  resourceId: string;
  title: string;
  resourceTitle: string;
  publisher: string;
  catalogueUrl: string;
  resourceUrl: string;
  encoding: string;
  resourceUpdatedAt: string;
  catalogueUpdatedAt: string;
  coverageStart: string;
  coverageEnd: string;
  originalFilename: string;
  license: string;
  acquiredAt: string;
  path: string;
  bytes: number;
  sha256: string;
};

export type DashboardAdditionRecord = {
  id: string;
  sourceId: string;
  /** One-based CSV row, including the header. */
  sourceRow: number;
  table: DashboardAdditionTable;
  name: string | null;
  address: string | null;
  phone: string | null;
  district: string | null;
  /** Gregorian month; never a guessed day or a catalogue update date. */
  month: string | null;
  /** False for empty future rows, even though their month/district is prefilled. */
  published: boolean;
  metrics: Record<string, number | null>;
  raw: Record<string, string>;
};

export type DashboardAdditionMetadata = {
  kind: DashboardAdditionKind;
  title: string;
  sources: DashboardAdditionSource[];
  fields: string[];
  numericFields: string[];
  fieldsByTable: Partial<Record<DashboardAdditionTable, string[]>>;
  recordCount: number;
  publishedRecordCount: number;
  reportingMonths: string[];
  quality: {
    missingNumericValues: number;
    invalidNumericValues: number;
    unpublishedRows: number;
  };
  limitations: string[];
};
