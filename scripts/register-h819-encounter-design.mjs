import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const path = (p) => resolve(root, p);
const read = (p) => JSON.parse(readFileSync(path(p), 'utf8'));
const write = (p, value) => writeFileSync(path(p), `${JSON.stringify(value, null, 2)}\n`, 'utf8');
const sha = (bytes) => createHash('sha256').update(bytes).digest('hex').toUpperCase();
const archiveRoot = 'output/h819/prewrite-2026-11-26/';
const pre = read(`${archiveRoot}manifest.json`);
function readBefore(relative) {
  const entry = pre.files.find((file) => file.path === relative);
  if (!entry) throw new Error(`Missing H819 prewrite archive entry: ${relative}`);
  const bytes = readFileSync(path(`${archiveRoot}${entry.archive_name}`));
  if (sha(bytes) !== entry.sha256) throw new Error(`H819 prewrite SHA-256 mismatch: ${relative}`);
  return JSON.parse(bytes.toString('utf8'));
}

const designPath = 'data/research/2026-10-25-akb-milestones/akb-2016-yukirin-tour-encounter-design-h819.json';
const design = read(designPath);
const sourceTablePath = 'data/research/2026-10-25-akb-milestones/sources.json';
const claimTablePath = 'data/research/2026-10-25-akb-milestones/claims.json';
const eventTablePath = 'data/research/2026-10-25-akb-milestones/events.json';
const sources = read(sourceTablePath);
const claims = read(claimTablePath);
const events = read(eventTablePath);
if (design.id !== 'H819' || design.graph.start !== 'NOTICE' || Object.keys(design.graph.nodes).length !== 13) throw new Error('H819 design identity or graph size is not the expected 13-node draft.');
const source = sources.find((row) => row.id === 'AKB15-S2365');
const claim = claims.find((row) => row.id === 'AKB15-C2362');
const event = events.find((row) => row.id === design.existing_event_id);
if (!source || !claim || !event || !claim.source_ids.includes(source.id) || !event.source_ids.includes(source.id) || !event.claim_ids.includes(claim.id)) throw new Error('H819 must reuse its resolvable Avex source, claim, and canonical tour event.');

const matrixPath = 'config/qa/history-interaction-matrix.json';
const matrix = read(matrixPath);
const baselineMatrix = readBefore(matrixPath);
if (matrix.counts.rows !== 619 || matrix.counts.checks !== 618 || matrix.counts.reference_study_only !== 26 || JSON.stringify(matrix.rows) !== JSON.stringify(baselineMatrix.rows) || JSON.stringify(matrix.acceptance) !== JSON.stringify(baselineMatrix.acceptance) || matrix.research_design_notes.some((row) => row.id === 'H819')) throw new Error('Unexpected history-matrix baseline or H819 duplicate.');
matrix.research_design_notes.push({
  id: 'H819',
  title: '2016 柏木由紀 1st Tour：場次、假期、預算與抽選分支',
  status: 'design_only_not_playable',
  artifact: 'docs/research/akb-2016-yukirin-tour-encounter-design-h819.md',
  machine_graph: designPath,
  existing_event_id: design.existing_event_id,
  source_ids: design.existing_source_ids,
  claim_ids: design.existing_claim_ids,
  baseline: 'H818',
  graph_nodes: 13,
  source_event_families: 1,
  ticket_and_tour_rules_rechecked: true,
  numeric_historical_lottery_odds: null,
  regional_travel_and_leave_conditions: true,
  free_skip_late_discovery_routes: true,
  sources_added: 0,
  claims_added: 0,
  canonical_events_added: 0,
  member_event_rows_added: 0,
  member_year_rows_added: 0,
  playable_events_added: 0,
  acceptance_rows_added: 0,
  runtime_verified: false,
  note: 'Avex 2016-03-30 notice lists six shows across five cities, ticket price and application/draw dates. Encounter paths are fictional. Unknown application odds, capacities, travel expenses, payment/refund terms and overseas eligibility remain unknown.'
});
write(matrixPath, matrix);

const budgetPath = 'config/qa/content-budget-matrix.json';
const budget = read(budgetPath);
if (budget.latest_2016_yukirin_tour_encounter_h819) throw new Error('H819 content-budget entry already exists; refusing overwrite.');
budget.latest_2016_yukirin_tour_encounter_h819 = {
  id: 'H819',
  title: '2016 柏木由紀 solo tour conditional encounter design',
  status: 'design_only_not_playable',
  artifact: designPath,
  report: 'docs/research/akb-2016-yukirin-tour-encounter-design-h819.md',
  qa: 'docs/qa/h819-report.md',
  baseline: 'H818',
  anchor_families: 1,
  graph_nodes: 13,
  source_rechecks: 1,
  sources_added: 0,
  claims_added: 0,
  canonical_events_added: 0,
  member_event_rows_added: 0,
  member_year_rows_added: 0,
  research_design_notes_added: 1,
  acceptance_rows_added: 0,
  playable_events_added: 0,
  runtime_verified: false,
  unresolved: ['historical ticket draw odds and venue capacities', 'player-specific travel price and time', 'payment/refund rules', 'overseas ticket eligibility', 'individual exposure and attendance'],
  full_member_year_denominator: null,
  overall_completion_percent: null,
  note: 'One bounded official event was converted into a source-backed, life-sensitive design graph. It is one event family, not a quota of independent stories or a playable runtime entry.'
};
write(budgetPath, budget);

const summaryPath = 'output/r15-summary.json';
const summary = read(summaryPath);
if (summary.latest_research_batch !== 'H818') throw new Error(`Expected H818 to be latest baseline, found ${summary.latest_research_batch}.`);
summary.latest_research_batch = 'H819';
summary.latest_research_batch_note = 'H819 adds a 13-node research-only encounter design for 柏木由紀 2016 1st Tour, reusing one verified event/source/claim; canonical, playable, acceptance and runtime additions are zero.';
summary.h819_design = {
  status: 'design_only_not_playable',
  artifact: 'docs/research/akb-2016-yukirin-tour-encounter-design-h819.md',
  machine_graph: designPath,
  existing_event_id: design.existing_event_id,
  nodes: 13,
  sources_added: 0,
  claims_added: 0,
  events_added: 0,
  member_event_rows_added: 0,
  member_year_rows_added: 0,
  research_design_notes_added: 1,
  acceptance_rows_added: 0,
  playable_events_added: 0,
  runtime_verified: false
};
write(summaryPath, summary);

const sourceBlock = `<!-- H819-SOURCE-BEGIN -->\n## H819 official-source recheck｜柏木由紀 2016 1st Tour\n\n- AKB15-S2365／AKB15-C2362／event ${design.existing_event_id}｜[Avex Portal一般發售公告](https://www.avexnet.jp/contents/KAYUK-XXXX-XXXX/news/1034155)，2016-03-30；本輪直接重開。正文列新潟、大阪、愛知、東京兩場、鹿兒島共六場，逐場日期和開演時間，¥6,480、申請窗口、抽選及候補結果、每次最多4張、帳戶和身份核對規則。\n- 本設計重用既有source／claim／event，新增 canonical source／claim／event／owner／member-year 0；H819 13-node encounter graph 仍為 research-only。抽選率、容量、付款／退款、玩家旅費及海外資格 unknown。\n<!-- H819-SOURCE-END -->\n\n`;
const inventoryPath = 'SOURCE_INVENTORY.md';
let inventory = readFileSync(path(inventoryPath), 'utf8');
if (inventory.includes('H819-SOURCE-BEGIN')) throw new Error('H819 source inventory block already exists.');
inventory = sourceBlock + inventory;
writeFileSync(path(inventoryPath), inventory, 'utf8');

const encounterPath = 'docs/design/historical-encounters.md';
let encounterDoc = readFileSync(path(encounterPath), 'utf8');
if (!encounterDoc.includes('H819')) encounterDoc += `\n\n## H819｜2016巡演公告與生活可行性（研究設計）\n\nH819以Avex 2016-03-30公告作固定事件錨，依玩家地域、旅費估算、學業／班表／照顧、抽選與日後記憶分成13節點。事件事實、官方申請條件和虛構玩家軌跡分開；目前只有繁中設計稿，日文／英文完整在地化及runtime接入尚未完成。矩陣的既有acceptance row不變，詳見[研究稿](../research/akb-2016-yukirin-tour-encounter-design-h819.md)及[機讀圖](../../data/research/2026-10-25-akb-milestones/akb-2016-yukirin-tour-encounter-design-h819.json)。\n`;
writeFileSync(path(encounterPath), encounterDoc, 'utf8');

const statusBlock = `<!-- H819-STATUS-BEGIN -->\n# H819｜2016柏木由紀1st Tour：場次、假期、預算與抽選遭遇\n\n- **基線 → 新增 → 驗證 → 下一入口：**H818 final 695 checks／507 PASS／188 inherited FAIL → 直接重開Avex公告，以既有tour event／source／claim建13節點圖，新增1個research design note，canonical／playable／acceptance／runtime增量0 → 本輪R15驗證待跑；不宣稱已接入或實玩 → 下一入口盤點新版本encounter importer與存檔／replay相容後再決定runtime切片。\n- 六場五城、日期與時刻、¥6,480及申請／兩階段抽選規則有官方頁支持；個人交通成本、抽選率、付款／退款與海外資格未知。\n- 0.11 runtime凍結；完整人年母數及整體完成百分比仍unknown。資料：H819研究稿與QA。\n<!-- H819-STATUS-END -->\n`;
function insertBefore(file, marker, block) {
  let content = readFileSync(path(file), 'utf8');
  if (content.includes('H819-STATUS-BEGIN') || content.includes('H819-HANDOFF-BEGIN') || content.includes('H819-TASKS-BEGIN')) throw new Error(`H819 block already exists in ${file}.`);
  const index = content.indexOf(marker);
  if (index < 0) throw new Error(`Insertion marker missing from ${file}: ${marker}`);
  content = content.slice(0, index) + block + '\n' + content.slice(index);
  writeFileSync(path(file), content, 'utf8');
}
insertBefore('README.md', '<!-- H818-STATUS-BEGIN -->', statusBlock.replace('H819-STATUS', 'H819-STATUS'));
insertBefore('PROGRESS.md', '<!-- H818-STATUS-BEGIN -->', statusBlock);

const taskBlock = `<!-- H819-TASKS-BEGIN -->\n# H819｜2016柏木由紀1st Tour遭遇設計\n\n- [x] 直接核對Avex公告的六場五城、逐場時間、¥6,480、申請窗口、初回／候補抽選、年齡／帳戶／身份條件。\n- [x] 建13-node graph，含多種入坑時點、地理／生活可行性、免費／不申請／未中選／延期／略過分支；抽選率與旅行費不虛構。\n- [x] 新增matrix research note與budget record；canonical event rows、acceptance rows、playable events和runtime修改為0。\n- [ ] 執行指定R15 research validator，封存相對H818的tuple delta與postwrite hashes。\n- [ ] 完成後盤點runtime encounter importer與存檔／replay兼容，再接下一個可玩切片。\n<!-- H819-TASKS-END -->\n`;
insertBefore('TASKS.md', '<!-- H818-TASKS-BEGIN -->', taskBlock);

const handoffBlock = `<!-- H819-HANDOFF-BEGIN -->\n## H819 handoff｜2016 柏木由紀 1st Tour conditional encounter\n\n- H818 final baseline: 695 checks／507 PASS／188 inherited FAIL; H818 final raw output, delta and 30-file postwrite manifest are under output/h818/.\n- Reopened official Avex notice AKB15-S2365 on 2026-11-26; exact tour dates/times, six shows/five cities, ticket price and primary/cancellation waitlist timetable checked. No lottery odds, capacity, payment/refund, travel cost or overseas eligibility inferred.\n- H819 machine graph is 13 nodes, with only existing event/source/claim IDs. One research_design_note and one content-budget entry; no canonical or playable additions, no acceptance rows, runtime 0.11 frozen.\n- Prewrite hashes: output/h819/prewrite-2026-11-26/manifest.json. R15 validation and final evidence are pending.\n- Next: validate research graph and source links; then assess the smallest versioned runtime integration path and save/replay compatibility before editing runtime.\n<!-- H819-HANDOFF-END -->\n`;
insertBefore('CODEX_HANDOFF.md', '<!-- H818-HANDOFF-BEGIN -->', handoffBlock);
insertBefore('DEBUG_HANDOFF.md', '<!-- H818-HANDOFF-BEGIN -->', handoffBlock.replace('H819 handoff', 'H819 debug handoff'));

console.log(JSON.stringify({ status: 'registered_research_design_only', graph_nodes: 13, history_acceptance_rows: matrix.counts.rows, history_checks: matrix.counts.checks, history_reference_study_only: matrix.counts.reference_study_only, source: source.id, claim: claim.id, event: event.id, runtime_changed: false }, null, 2));
