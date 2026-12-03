import { useEffect, useMemo, useState } from 'react';
import type { Language } from './types';
import type {
  DashboardAdditionKind, DashboardAdditionMetadata, DashboardAdditionRecord, DashboardAdditionTable,
} from './types/dashboardAdditions';
import { selectAdditionRecords, summarizeAdditionMetric } from './lib/dashboardAdditions';
import './DashboardAdditions.css';

const PAGE_SIZE = 15;
const text = (language: Language, zh: string, en: string) => language === 'zh' ? zh : en;
const titles: Record<DashboardAdditionKind, [string, string]> = {
  'hospital-beds': ['醫院病床統計', 'Hospital bed statistics'],
  'monthly-fire-statistics': ['火災月報', 'Monthly fire statistics'],
  'monthly-air-quality': ['空氣品質月報', 'Monthly air quality'],
};
const fieldNames: Record<string, string> = {
  急性一般病床數: 'Acute general beds', 急性精神病床數: 'Acute psychiatric beds',
  慢性一般病床數: 'Chronic general beds', 慢性精神病床數: 'Chronic psychiatric beds',
  安寧病床數: 'Hospice beds', 加護病床: 'Intensive care beds', 亞急性呼吸照護病床: 'Subacute respiratory care beds',
  慢性呼吸照護病床: 'Chronic respiratory care beds', 燒傷病床: 'Burn beds', 急診觀察床: 'Emergency observation beds',
  其他觀察病床: 'Other observation beds', 手術恢復床: 'Postoperative recovery beds', 嬰兒床: 'Newborn bassinets',
  嬰兒病床: 'Infant beds', 血液透析病床: 'Hemodialysis beds', 腹膜透析病床: 'Peritoneal dialysis beds',
  精神科加護病床: 'Psychiatric intensive care beds', 燒傷加護病床: 'Burn intensive care beds', 普通隔離病床: 'General isolation beds',
  正壓隔離病床: 'Positive pressure isolation beds', 負壓隔離病床: 'Negative pressure isolation beds',
  骨髓移植病床: 'Bone marrow transplant beds', 整合醫學急診後送病床: 'Integrated emergency transfer beds',
  火災統計數值: 'Reported fires', 建築物: 'Buildings', 森林田野: 'Forest and fields', 車輛: 'Vehicles',
  船舶: 'Vessels', 航空器: 'Aircraft', 其他: 'Other', 男: 'Male', 女: 'Female',
  '財物損失金額（千元）': 'Property loss (NT$ thousands)', '5層以下': '5 storeys or fewer',
  '6至10層': '6–10 storeys', '11至20層': '11–20 storeys', '21至30層': '21–30 storeys', '31層以上': '31+ storeys',
  住宅: 'Residential', 營業場所: 'Business premises', 作業場所: 'Workplaces', 倉庫: 'Warehouses',
  空屋或修建中: 'Vacant or under construction', 公共設施: 'Public facilities', 客廰: 'Living rooms',
  餐廰: 'Dining rooms', 臥室: 'Bedrooms', 書房: 'Studies', 廚房: 'Kitchens', 浴廁: 'Bathrooms',
  神龕: 'Shrines', 陽台: 'Balconies', 庭院: 'Courtyards', 辦公室: 'Offices', 教室: 'Classrooms',
  機房: 'Equipment rooms', 攤位: 'Stalls', 工寮: 'Work sheds', 樓梯間: 'Stairwells', 電梯: 'Elevators',
  管道間: 'Service shafts', 走廊: 'Corridors', 停車場: 'Parking areas', 騎樓: 'Arcades', 路邊: 'Roadside', 墓地: 'Cemeteries',
  縱火: 'Arson', 自殺: 'Suicide', 燈燭: 'Lamps and candles', 爐火烹調: 'Cooking',
  敬神掃墓祭祖: 'Religious and ancestral observances', 菸蒂: 'Cigarette ends', 電氣因素: 'Electrical factors',
  機械設備: 'Mechanical equipment', 玩火: 'Playing with fire', 烤火: 'Warming fires', 施工不慎: 'Construction activity',
  易燃品自燃: 'Spontaneous ignition', 瓦斯漏氣或爆炸: 'Gas leakage or explosion', 化學物品: 'Chemicals',
  燃放爆竹: 'Fireworks', 交通事故: 'Traffic accidents', 天然災害: 'Natural disasters', 遺留火種: 'Residual embers',
  燃燒雜草或垃圾: 'Burning vegetation or waste', 原因不明: 'Unknown cause',
};
const prefixNames: Record<string, string> = {
  火災分類: 'Fire type', 起火時段: 'Time of fire', 死亡人數: 'Deaths', 受傷人數: 'Injuries',
  建物高度: 'Building height', 建物用途: 'Building use', 起火處: 'Place of origin', 起火原因: 'Recorded cause',
};
const airFields: Record<string, { name: string; unit: string }> = {
  '懸浮微粒數值（微克/立方公尺）': { name: 'PM10', unit: 'µg/m³' },
  'PM2.5數值（微克/立方公尺）': { name: 'PM2.5', unit: 'µg/m³' },
  '二氧化硫數值（ppb）': { name: 'SO₂', unit: 'ppb' },
  '一氧化碳數值（ppm）': { name: 'CO', unit: 'ppm' },
  '二氧化氮數值（ppb）': { name: 'NO₂', unit: 'ppb' },
  '臭氧數值（ppb）': { name: 'O₃', unit: 'ppb' },
};

function fieldLabel(field: string, language: Language): string {
  if (airFields[field]) return `${airFields[field].name} (${airFields[field].unit})`;
  const cleaned = field.replace(/統計數值$/, '');
  if (language === 'zh') return cleaned;
  if (fieldNames[field]) return fieldNames[field];
  const [prefix, item] = cleaned.split('_');
  if (prefixNames[prefix]) return `${prefixNames[prefix]} · ${fieldNames[item] ?? item.replace('時', 'h')}`;
  return fieldNames[cleaned] ?? cleaned;
}

function format(value: number | null, language: Language): string {
  return value === null ? text(language, '未提供', 'Unavailable') : value.toLocaleString(language === 'zh' ? 'zh-TW' : 'en-US', { maximumFractionDigits: 2 });
}

function defaultMetric(kind: DashboardAdditionKind): string {
  return kind === 'hospital-beds' ? '加護病床' : kind === 'monthly-fire-statistics' ? '火災統計數值' : 'PM2.5數值（微克/立方公尺）';
}

export default function DashboardAdditions({ dataset, language }: { dataset: DashboardAdditionKind; language: Language }) {
  // Each destination has its own request lifetime and filter state.
  return <DatasetView key={dataset} dataset={dataset} language={language} />;
}

function DatasetView({ dataset, language }: { dataset: DashboardAdditionKind; language: Language }) {
  const [loaded, setLoaded] = useState<{ records: DashboardAdditionRecord[]; metadata: DashboardAdditionMetadata } | null>(null);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    const controller = new AbortController();
    const base = `${import.meta.env.BASE_URL}data/${dataset}/`;
    setFailed(false);
    setLoaded(null);
    const get = async (filename: string) => {
      const response = await fetch(base + filename, { signal: controller.signal });
      if (!response.ok) throw new Error(`Data request failed: ${response.status}`);
      return response.json();
    };
    Promise.all([get('records.json'), get('metadata.json')]).then(([records, metadata]) => {
      if (!Array.isArray(records) || metadata.kind !== dataset || !Array.isArray(metadata.sources)) throw new Error('Unexpected data format');
      if (!controller.signal.aborted) setLoaded({ records, metadata });
    }).catch(() => { if (!controller.signal.aborted) setFailed(true); });
    return () => controller.abort();
  }, [dataset, attempt]);
  const title = text(language, ...titles[dataset]);
  if (!loaded) return <main className="overview dashboard-additions"><h2>{title}</h2><section className="panel">
    {failed ? <><p role="alert">{text(language, '無法載入此資料集。請重試。', 'Unable to load this dataset. Please try again.')}</p>
      <button type="button" onClick={() => setAttempt(value => value + 1)}>{text(language, '重試', 'Retry')}</button></>
      : <p role="status">{text(language, '載入官方資料快照…', 'Loading the official data snapshot…')}</p>}
  </section></main>;
  return <DatasetContent dataset={dataset} language={language} {...loaded} />;
}

function DatasetContent({ dataset, language, records, metadata }: {
  dataset: DashboardAdditionKind; language: Language; records: DashboardAdditionRecord[]; metadata: DashboardAdditionMetadata;
}) {
  const [table, setTable] = useState<DashboardAdditionTable>(dataset === 'hospital-beds' ? 'beds' : dataset === 'monthly-fire-statistics' ? 'fire-overview' : 'air');
  const [query, setQuery] = useState('');
  const [district, setDistrict] = useState('all');
  const [month, setMonth] = useState('all');
  const [metric, setMetric] = useState(defaultMetric(dataset));
  const [page, setPage] = useState(0);
  const label = (zh: string, en: string) => text(language, zh, en);
  const isHospital = dataset === 'hospital-beds';
  const isFire = dataset === 'monthly-fire-statistics';
  const isAir = dataset === 'monthly-air-quality';
  const fields = metadata.fieldsByTable[table] ?? [];
  const activeMetric = fields.includes(metric) ? metric : (fields[0] ?? '');
  const eligible = useMemo(() => selectAdditionRecords(records, table), [records, table]);
  const districts = [...new Set(eligible.flatMap(record => record.district ? [record.district] : []))].sort();
  const months = [...new Set(eligible.flatMap(record => record.month ? [record.month] : []))].sort();
  const rows = useMemo(() => selectAdditionRecords(records, table, month, district, isHospital ? '' : query)
    .filter(record => !isHospital || !query.trim() || [record.name, record.address, record.phone].join(' ').toLocaleLowerCase().includes(query.trim().toLocaleLowerCase())),
  [records, table, district, month, query, isHospital]);
  const numericSummary = summarizeAdditionMetric(rows, activeMetric);
  const latestRow = [...rows].sort((a, b) => (b.month ?? '').localeCompare(a.month ?? ''))[0];
  const pageCount = Math.max(1, Math.ceil(rows.length / PAGE_SIZE));
  const currentPage = Math.min(page, pageCount - 1);
  const visible = rows.slice(currentPage * PAGE_SIZE, (currentPage + 1) * PAGE_SIZE);
  const monthGroups = months.map(period => {
    const entries = rows.filter(record => record.month === period);
    const summary = summarizeAdditionMetric(entries, activeMetric);
    return { period, available: summary.known, count: entries.length, value: summary.sum };
  }).filter(item => item.count);
  const barMaximum = Math.max(...monthGroups.map(item => item.value ?? 0), 1);
  const updateFilter = (change: () => void) => { change(); setPage(0); };
  const reset = () => { setQuery(''); setDistrict('all'); setMonth('all'); setMetric(defaultMetric(dataset)); setPage(0); };
  return <main className="overview dashboard-additions">
    <header className="addition-heading">
      <p className="eyebrow">{label('臺北市官方資料快照', 'Taipei official data snapshot')}</p>
      <h2>{text(language, ...titles[dataset])}</h2>
      <p>{isHospital ? label('依機構查閱已發布的各類病床數量。', 'Explore published bed counts by institution and bed category.')
        : isFire ? label('依月份、行政區與統計項目查閱火災紀錄。', 'Explore reported fires by month, district and statistical field.')
          : label('查閱官方發布月份的污染物濃度。', 'View pollutant concentrations for the published reporting month.')}</p>
    </header>
    <section className="panel addition-limit" aria-label={label('資料解讀', 'Interpretation')}>
      <p>{isHospital ? label('這是發布版病床統計，並非即時空床或急診量能。機構可能包含多處院址；各類病床分別呈現，不加總為全院總床數。',
        'These are published bed statistics, not live vacancies or emergency capacity. Institutions may include multiple campuses. Bed categories are shown separately and are not combined into a hospital total.')
        : isFire ? label('本資料為歷史統計，不代表個人或地區的當前火災風險。兩份月報各自保留；共同的火災次數只計算目前選定的一份。空白未發布月份不納入分析，破折號與缺值均不當作零。',
          'These historical statistics do not establish current personal or district fire risk. The two reports remain separate; shared fire totals use only the selected report. Unpublished blank months are excluded. Dashes and missing values are not treated as zero.')
          : label('目前來源只提供 2026 年 10 月一筆月報，不提供歷史趨勢、測站點位或即時空氣品質。本模組不換算 AQI。',
            'The retained source contains one monthly observation for October 2026. It provides no historical trend, station locations or live air quality. This module does not calculate AQI.')}</p>
    </section>
    <section className="panel addition-filters" aria-label={label('篩選資料', 'Filter records')}>
      {isFire && <label>{label('月報內容', 'Report')}<select value={table} onChange={event => updateFilter(() => { setTable(event.target.value as DashboardAdditionTable); setMetric('火災統計數值'); })}>
        <option value="fire-overview">{label('月報 1：概況與損失', 'Report 1: overview and losses')}</option>
        <option value="fire-causes">{label('月報 2：起火處與原因', 'Report 2: origin and causes')}</option>
      </select></label>}
      {!isAir && <label>{label('搜尋', 'Search')}<input type="search" value={query} onChange={event => updateFilter(() => setQuery(event.target.value))}
        placeholder={isHospital ? label('機構、地址或電話', 'Institution, address or phone') : label('行政區或來源文字', 'District or source text')} /></label>}
      {!isAir && <label>{label('行政區（來源可辨識者）', 'District (where identifiable)')}<select value={district} onChange={event => updateFilter(() => setDistrict(event.target.value))}>
        <option value="all">{label('所有行政區', 'All districts')}</option>{districts.map(value => <option key={value}>{value}</option>)}
      </select></label>}
      {!isHospital && <label>{label('發布月份', 'Reporting month')}<select value={month} onChange={event => updateFilter(() => setMonth(event.target.value))}>
        <option value="all">{label('所有已發布月份', 'All published months')}</option>{months.map(value => <option key={value}>{value}</option>)}
      </select></label>}
      {!isAir && <label>{isHospital ? label('病床類別', 'Bed category') : label('統計項目', 'Statistical field')}<select value={activeMetric} onChange={event => updateFilter(() => setMetric(event.target.value))}>
        {fields.map(field => <option key={field} value={field}>{fieldLabel(field, language)}</option>)}
      </select></label>}
      <button type="button" onClick={reset}>{label('重設篩選', 'Reset filters')}</button>
    </section>
    <section className="summary-grid" aria-label={label('目前篩選摘要', 'Current selection summary')}>
      <article className="metric"><span>{isHospital ? label('符合的機構列數', 'Matching institution rows') : label('符合的已發布列數', 'Matching published rows')}</span><strong>{format(rows.length, language)}</strong></article>
      {!isAir && <><article className="metric"><span>{fieldLabel(activeMetric, language)} · {label('已知數值小計', 'published numeric subtotal')}</span><strong>{format(numericSummary.sum, language)}</strong>
        <small>{label('只加總目前篩選內的有效數值。', 'Adds only valid numeric values in this selection.')}</small></article>
        <article className="metric"><span>{label('數值完整度', 'Numeric coverage')}</span><strong>{numericSummary.known} / {rows.length}</strong>
          <small>{label('缺值列不計為零。', 'Missing cells are not zero.')}</small></article></>}
      <article className="metric"><span>{label('目前選取月份', 'Selected reporting months')}</span><strong className="addition-period">{isHospital
        ? label('依來源版本', 'Source edition') : [...new Set(rows.flatMap(record => record.month ? [record.month] : []))].sort().join(' · ') || '—'}</strong></article>
    </section>
    {isAir && <section className="summary-grid addition-air" aria-label={label('月報污染物濃度', 'Monthly pollutant concentrations')}>
      {fields.map(field => <article className="metric" key={field}><span>{airFields[field]?.name ?? fieldLabel(field, language)}</span>
        <strong>{format(latestRow?.metrics[field] ?? null, language)}</strong><small>{airFields[field]?.unit}</small>
      </article>)}
    </section>}
    {isFire && monthGroups.length > 0 && <section className="panel addition-chart">
      <h3>{fieldLabel(activeMetric, language)} · {label('逐月已知數值小計', 'monthly numeric subtotals')}</h3>
      <p>{label('僅顯示目前篩選範圍；各月旁列出有數值的列數／篩選列數。', 'Uses the current filters; each month shows numeric rows / matching rows.')}</p>
      <ul>{monthGroups.map(item => <li key={item.period}>
        <span>{item.period}</span><div aria-hidden="true"><i style={{ width: `${(item.value ?? 0) / barMaximum * 100}%` }} /></div>
        <span><b>{format(item.value, language)}</b><small>{item.available} / {item.count}</small></span>
      </li>)}</ul>
    </section>}
    <section className="panel addition-records">
      <h3>{label('來源紀錄', 'Published records')}</h3>
      <p>{label('展開任一筆紀錄可查看所有官方原始欄位。', 'Expand a record to inspect every original official field.')}</p>
      <div className="table-wrap"><table><thead><tr>
        {!isHospital && <th scope="col">{label('月份', 'Month')}</th>}
        {!isAir && <th scope="col">{isHospital ? label('機構', 'Institution') : label('行政區', 'District')}</th>}
        {isHospital && <><th scope="col">{label('地址', 'Published address')}</th><th scope="col">{label('電話', 'Phone')}</th></>}
        <th scope="col">{isAir ? label('月報數值', 'Published values') : fieldLabel(activeMetric, language)}</th>
        <th scope="col">{label('原始欄位', 'Original fields')}</th>
      </tr></thead><tbody>{visible.map(record => <tr key={record.id}>
        {!isHospital && <td>{record.month ?? '—'}</td>}
        {!isAir && <th scope="row">{isHospital ? record.name ?? '—' : record.district ?? '—'}</th>}
        {isHospital && <><td>{record.address ?? '—'}</td><td>{record.phone ?? '—'}</td></>}
        <td>{isAir ? fields.map(field => <div key={field}>{fieldLabel(field, language)}: {format(record.metrics[field] ?? null, language)}</div>)
          : format(record.metrics[activeMetric] ?? null, language)}</td>
        <td><details><summary>{label('檢視', 'Inspect')}</summary><dl className="addition-raw">
          {Object.entries(record.raw).map(([key, value]) => <div key={key}><dt>{key}</dt><dd>{value || label('（空白）', '(blank)')}</dd></div>)}
        </dl><small>{label('來源列', 'Source row')} {record.sourceRow}</small></details></td>
      </tr>)}</tbody></table></div>
      {!rows.length && <p role="status">{label('目前篩選沒有符合的紀錄。', 'No records match these filters.')}</p>}
      <nav className="addition-pagination" aria-label={label('紀錄分頁', 'Record pages')}>
        <button type="button" disabled={currentPage === 0} onClick={() => setPage(currentPage - 1)}>{label('上一頁', 'Previous')}</button>
        <span aria-live="polite">{label('第', 'Page')} {currentPage + 1} / {pageCount} · {rows.length} {label('筆', 'rows')}</span>
        <button type="button" disabled={currentPage + 1 >= pageCount} onClick={() => setPage(currentPage + 1)}>{label('下一頁', 'Next')}</button>
      </nav>
    </section>
    <section className="panel addition-provenance">
      <h3>{label('官方來源與版本', 'Official sources and edition')}</h3>
      <p>{label('資料以本地快照提供。下列檔案更新日與資料涵蓋期間是不同資訊。', 'Records are served from a local snapshot. File update dates and the periods represented by the records are separate facts.')}</p>
      {metadata.sources.map(source => <article key={source.resourceId}>
        <h4><a href={source.catalogueUrl} target="_blank" rel="noreferrer">{source.resourceTitle}</a></h4>
        <dl><div><dt>{label('發布機關', 'Publisher')}</dt><dd>{source.publisher}</dd></div>
          <div><dt>{label('檔案更新', 'File updated')}</dt><dd>{source.resourceUpdatedAt}</dd></div>
          <div><dt>{label('詮釋資料更新', 'Catalogue updated')}</dt><dd>{source.catalogueUpdatedAt}</dd></div>
          <div><dt>{label('目錄記載涵蓋期間', 'Catalogue coverage')}</dt><dd>{source.coverageStart || '—'} – {source.coverageEnd || label('未註明', 'Not specified')}</dd></div>
          <div><dt>{label('擷取時間（UTC）', 'Acquired (UTC)')}</dt><dd>{source.acquiredAt}</dd></div>
        </dl>
      </article>)}
      <p>{label('全部來源列數', 'All retained source rows')}: {metadata.recordCount} · {label('未發布空白列數', 'Unpublished blank rows')}: {metadata.quality.unpublishedRows} · {label('無法解析的數值', 'Unparseable numeric cells')}: {metadata.quality.invalidNumericValues}</p>
      {isHospital && <p>{label('跨行政區或無法明確辨識的院址保留完整地址，僅能由全部行政區或搜尋查閱。', 'Addresses spanning districts or without one clear district retain their full published text and remain available through All districts or search.')}</p>}
    </section>
  </main>;
}
