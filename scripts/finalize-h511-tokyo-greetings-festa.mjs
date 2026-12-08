import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const read = (path) => readFileSync(resolve(root, path), 'utf8');
const write = (path, value) => writeFileSync(resolve(root, path), value, 'utf8');
const json = (path) => JSON.parse(read(path));
const put = (path, value) => write(path, `${JSON.stringify(value, null, 2)}\n`);
const must = (condition, message) => { if (!condition) throw new Error(message); };

const files = {
  summary: 'output/r15-summary.json', readme: 'README.md', progress: 'PROGRESS.md', tasks: 'TASKS.md',
  codexHandoff: 'CODEX_HANDOFF.md', debugHandoff: 'DEBUG_HANDOFF.md', inventory: 'SOURCE_INVENTORY.md',
  researchReport: 'RESEARCH_REPORT.md', qa: 'docs/qa/history-interactions.md',
};
const backupDir = 'output/r15/backups/H511-2026-11-18-prefinalize';
if (!existsSync(resolve(root, backupDir))) mkdirSync(resolve(root, backupDir), { recursive: true });
for (const path of Object.values(files)) {
  const destination = resolve(root, backupDir, path.replaceAll('/', '__'));
  if (!existsSync(destination)) {
    mkdirSync(dirname(destination), { recursive: true });
    copyFileSync(resolve(root, path), destination);
  }
}

const summary = json(files.summary);
const validation = json('output/r15/research-validation.json');
const coverage = json('data/research/2026-10-25-member-chronology/member-year-coverage.json');
const matrix = json('config/qa/history-interaction-matrix.json');
const check = validation.checks.find((row) => row.name.startsWith('H511 '));
must(summary.latest_research_batch === 'H511' && validation.passed === 518 && validation.failed === 0 && check?.status === 'PASS', 'H511 requires its 518/518 validation pass before finalizing documents.');
must(summary.sources === 2074 && summary.claims === 2189 && summary.group_event_research_rows === 1557 && summary.member_event_candidates === 5404, 'H511 corpus counters changed unexpectedly.');
must(coverage.counts.known_verified_member_year_records === 1298 && coverage.counts.verified_member_year_denominator === null, 'H511 must preserve the unknown complete member-year denominator.');
must(matrix.counts.rows === 498 && matrix.counts.checks === 497 && matrix.counts.gap === 480 && matrix.counts.runtime_verified_contracts === 0, 'H511 history matrix counts changed unexpectedly.');

const checkpointZh = `## H511｜第1回東京あいさつフェスタ的PC限定預先申請（研究驗收518/518 PASS）

- 官方AKB48 Blog公告2006-07-09於東京体育館舉行活動，12:30開場、14:00開始、預計16:00結束；免費但須預先網上登記，申請表只支援PC、不能用手機，額滿截止。公告列出20名預定あいさつサポーター；官方Chronicle另確認AKB48團體當日有參與，但沒有核實個別最終出席名單。
- 登記容量、確切截止日、申請成功率、walk-in規則、現場觀眾總數及玩家結果unknown。免費不代表無交通／時間成本。研究稿把借PC、學校／輪班／照顧與交通條件寫成原創玩家分支，未當作當年通用設備情況或活動規則。
- 新增1來源／重用1來源／2主張／1個group-only事件／1項矩陣缺口；0成員候選／身份／人年／日期presence。索引總數2074來源／2189主張／1557群體事件／5404成員候選；421身份／1298已知人年（完整分母unknown）／3612日期presence；矩陣498列／497 checks／480 gaps。見[H511研究稿](docs/research/akb-2006-tokyo-greetings-festa-pc-application-h511.md)。
- 指定驗收器 node scripts/validate-r15-research.mjs：518/518 PASS、0 FAIL，只驗研究資料與凍結版本完整性。runtime／存檔／replay／凍結v0.11未改；完整故事實玩驗收仍為0。

`;
const checkpointEn = `## Latest research checkpoint — H511 (validator 518/518 PASS)

H511 records the July 9, 2006 first Tokyo Greetings Festa. The directly opened AKB48 Official Blog notice specifies free admission with required advance website registration, a PC-only application form, mobile submission unavailable, and registration closing when capacity is reached. It lists 20 planned greeting supporters; the current official Chronicle confirms AKB48’s group participation but not the individual as-run cast. Exact capacity, deadline, application odds, walk-in access, audience count, and any fan’s result remain unknown. Added one official source, reused one Chronicle source, two claims, one group-only event, and one matrix gap; no member candidates, identities, member-years, or date-presence facts. Totals: 2,074 sources / 2,189 claims / 1,557 group events / 5,404 member candidates; 421 identities / 1,298 known source-backed member-years (complete denominator unknown) / 3,612 date facts; matrix 498 rows / 497 checks / 480 gaps. Research-only; runtime/save/replay/frozen v0.11 unchanged; playable story acceptance remains zero. See [H511 report](docs/research/akb-2006-tokyo-greetings-festa-pc-application-h511.md).

`;
const inventorySection = `## H511新增來源

| ID | 來源 | URL | 範圍 |
|---|---|---|---|
| AKB15-S2076 | AKB48 Official Blog：あいさつサポーター！ | https://ameblo.jp/akihabara48/entry-10014137762.html | A；原文直接開啟。免費、預先網上登記、PC限定表格、額滿截止與20人預定名單；刊登timestamp、容量、截止日及最終個別出席unknown。 |
| AKB15-S308（重用） | AKB48官方Chronicle現行年表 | https://www.akb48.co.jp/about/chronicle/ | A；重用已於H509重開來源，新增2006-07-09團體參與主張；不補個別到場名單。 |

`;
const reportSummary = `# H511研究摘要｜東京あいさつフェスタ的免費入場與PC申請門檻

AKB48 Official Blog直接公告2006-07-09東京体育館的第1回東京あいさつフェスタ：免費入場，但須透過網站預先申請；表格只支援PC且額滿截止。20名あいさつサポーター是預定名單；現行官方Chronicle確認AKB48團體參與，沒有確認個別最終陣容。容量、確切截止時間、walk-in規則及申請結果unknown。新增1來源、重用1官方年表、2主張、1個group-only事件及1項矩陣缺口；沒有成員候選、人年或日期presence。索引2074來源／2189主張／1557群體事件／5404成員候選；421身份／1298已知人年（完整分母unknown）／3612日期presence；矩陣498列／497 checks／480 gaps。驗收518/518 PASS，research-only。詳見[H511研究稿](docs/research/akb-2006-tokyo-greetings-festa-pc-application-h511.md)。

`;

const prependOnce = (path, text, marker) => { const current = read(path); if (!current.includes(marker)) write(path, text + current); };
prependOnce(files.readme, checkpointEn, 'Latest research checkpoint — H511');
prependOnce(files.progress, checkpointZh, '## H511｜');
prependOnce(files.tasks, checkpointZh, '## H511｜');
prependOnce(files.codexHandoff, checkpointEn, 'Latest research checkpoint — H511');
prependOnce(files.debugHandoff, checkpointEn, 'Latest research checkpoint — H511');
prependOnce(files.inventory, inventorySection, '## H511新增來源');
prependOnce(files.researchReport, reportSummary, '# H511研究摘要');

let qa = read(files.qa);
const qaHasBaseline = qa.includes('497列／496項檢查／479項研究缺口') && qa.includes('H487–H510增補');
const qaHasH511 = qa.includes('498列／497項檢查／480項研究缺口') && qa.includes('H487–H511增補');
must(qaHasBaseline || qaHasH511, 'QA matrix baseline changed unexpectedly.');
qa = qa.replace('497列／496項檢查／479項研究缺口', '498列／497項檢查／480項研究缺口');
qa = qa.replace('H487–H510增補', 'H487–H511增補');
const oldRef = '[H510大江朝美生日公演的一位觀眾記憶](../research/akb-2006-ooe-birthday-stage-and-fan-ticket-memory-h510.md)均屬研究／創作草案；尚無runtime';
if (qa.includes(oldRef)) qa = qa.replace(oldRef, '[H510大江朝美生日公演的一位觀眾記憶](../research/akb-2006-ooe-birthday-stage-and-fan-ticket-memory-h510.md)、[H511東京あいさつフェスタPC申請門檻](../research/akb-2006-tokyo-greetings-festa-pc-application-h511.md)均屬研究／創作草案；尚無runtime');
else must(qa.includes('[H511東京あいさつフェスタPC申請門檻]'), 'QA H511 reference missing.');
write(files.qa, qa);

const reportPath = 'docs/research/akb-2006-tokyo-greetings-festa-pc-application-h511.md';
let report = read(reportPath);
if (!report.includes('## H511增量與驗收界線')) report = report.replace('## 來源\n', `## H511增量與驗收界線\n\n新增1份官方公告、重用1份官方Chronicle、2項主張、1個group-only事件與1項矩陣缺口；未新增成員候選、人年或日期presence。索引2074來源／2189主張／1557群體事件／5404成員候選；421身份／1298已知人年（完整分母unknown）／3612日期presence；矩陣498列／497 checks／480 gaps。指定研究驗收器518/518 PASS，只驗資料完整性及凍結v0.11，不代表模擬、存檔／replay或瀏覽器實玩。\n\n## 來源\n`);
write(reportPath, report);

Object.assign(summary, {
  h511_validated: true,
  h511_validation_passed: validation.passed,
  h511_validation_failed: validation.failed,
  h511_validation_scope: validation.scope,
  research_validation_passed: validation.passed,
  research_validation_failed: validation.failed,
  research_validation_note: '518/518 PASS after H511; R15 research-data and frozen-v0.11 integrity only, not runtime, simulation, save/replay migration, or browser playthrough.',
  research_validation: { command: 'node scripts/validate-r15-research.mjs', result: 'PASS', passed: validation.passed, failed: validation.failed, artifact: 'output/r15/research-validation.json' },
  latest_research_validator_result: { command: 'node scripts/validate-r15-research.mjs', passed: validation.passed, failed: validation.failed, scope: validation.scope },
  research_validation_run_at: new Date().toISOString(),
});
summary.member_year_coverage ??= {};
Object.assign(summary.member_year_coverage, {
  known_verified_member_year_records: coverage.counts.known_verified_member_year_records,
  verified_member_year_denominator: null,
  member_years_meeting_assigned_topic_target: coverage.counts.member_years_meeting_assigned_topic_target,
  member_years_below_assigned_topic_target: coverage.counts.member_years_below_assigned_topic_target,
  unique_member_identity_records: coverage.counts.unique_member_identity_records,
  source_member_event_candidate_rows: coverage.counts.source_member_event_candidate_rows,
  latest_batch_member_event_rows: 0,
  latest_batch_new_member_years: 0,
  latest_batch_sources_added: 1,
  latest_batch_sources_reused: 1,
  latest_batch_claims_added: 2,
  latest_batch_group_events_added: 1,
  latest_batch_member_event_rows_promoted: 0,
  latest_batch_existing_member_rows_enriched: 0,
  latest_batch_completed_member_topics: 0,
  latest_batch_member_names: [],
  latest_batch_member_year_pairs: [],
  latest_batch_member_years_added: 0,
  latest_batch_scheduled_only_member_candidates: 0,
});
put(files.summary, summary);
console.log(JSON.stringify({ batch: 'H511', validator: `${validation.passed}/${validation.passed + validation.failed}`, docsUpdated: Object.keys(files), matrix: matrix.counts, backup: backupDir }, null, 2));
