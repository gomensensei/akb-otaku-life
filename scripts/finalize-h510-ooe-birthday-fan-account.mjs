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
  codexHandoff: 'CODEX_HANDOFF.md', debugHandoff: 'DEBUG_HANDOFF.md',
  inventory: 'SOURCE_INVENTORY.md', researchReport: 'RESEARCH_REPORT.md', qa: 'docs/qa/history-interactions.md',
};
const backupDir = 'output/r15/backups/H510-2026-11-18-prefinalize';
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
const check = validation.checks.find((row) => row.name.startsWith('H510 '));
const coverage = json('data/research/2026-10-25-member-chronology/member-year-coverage.json');
const matrix = json('config/qa/history-interaction-matrix.json');
must(summary.latest_research_batch === 'H510' && validation.passed === 517 && validation.failed === 0 && check?.status === 'PASS', 'H510 requires its 517/517 research validation pass before finalizing status documents.');
must(summary.sources === 2073 && summary.claims === 2187 && summary.group_event_research_rows === 1556 && summary.member_event_candidates === 5404, 'H510 corpus counters changed unexpectedly.');
must(coverage.counts.known_verified_member_year_records === 1298 && coverage.counts.verified_member_year_denominator === null && coverage.counts.member_years_meeting_assigned_topic_target === 695 && coverage.counts.member_years_below_assigned_topic_target === 603, 'H510 member-year counts changed unexpectedly.');
must(matrix.counts.rows === 497 && matrix.counts.checks === 496 && matrix.counts.gap === 479 && matrix.counts.runtime_verified_contracts === 0, 'H510 history matrix counts changed unexpectedly.');

const checkpointZh = `## H510｜大江朝美生日公演的一位觀眾售票／入場記憶（研究驗收517/517 PASS）

- 同期粉絲報告的舊頁直接開啟cache miss，只能從搜尋索引看到題名、時間及文摘；同一作者2007年回顧可直接開啟，提到2006-06-16 Team A大江朝美生日公演、觀眾舉起圖畫板及她顯得驚訝。這是同一人的同期／回顧文字，不是獨立見證或官方證實。
- 索引摘錄中的11:52售罄、原打算看螢幕轉播、熟人提供門票等只保留為一個作者的路徑，不當成官方購票時間、抽選率、轉票規則或所有粉絲的共同經驗。大江朝美新增1列未計數候選；她的2006題材數仍為6，沒有新增身份／人年／日期presence。
- 新增2來源／2主張／1個group-only事件／1項矩陣缺口。總索引2073來源／2187主張／1556群體事件／5404成員候選；421身份／1298已知人年（完整分母unknown）／3612日期presence；矩陣497列／496 checks／479 gaps。見[H510研究稿](docs/research/akb-2006-ooe-birthday-stage-and-fan-ticket-memory-h510.md)。
- 僅執行指定驗收器 node scripts/validate-r15-research.mjs：517/517 PASS、0 FAIL，範圍限研究資料與凍結版本完整性。runtime／存檔／replay／凍結v0.11未改；完整故事實玩驗收仍為0。

`;
const checkpointEn = `## Latest research checkpoint — H510 (validator 517/517 PASS)

H510 preserves one 2006 fan route around 大江朝美’s Team A birthday performance. The original same-day report can only be seen as a search-index excerpt after direct retrieval returned a cache miss; the same author’s 2007 retrospective is directly readable and recalls audience illustration boards. They are not independent sources or an official confirmation. The indexed 11:52 sellout, the writer’s monitor-view plan and an acquaintance’s ticket offer stay attributed to one author; no general ticket rule, odds, transfer policy or shared audience experience is inferred. One uncounted member candidate is added; 大江朝美’s existing 2006 topic count remains six. No identity, verified member-year or date-presence fact is added. Totals: 2,073 sources / 2,187 claims / 1,556 group events / 5,404 member candidates; 421 identities / 1,298 known source-backed member-years (complete denominator unknown) / 3,612 date facts; matrix 497 rows / 496 checks / 479 gaps. Research-only; runtime/save/replay/frozen v0.11 unchanged; playable story acceptance remains zero. See [H510 report](docs/research/akb-2006-ooe-birthday-stage-and-fan-ticket-memory-h510.md).

`;
const inventorySection = `## H510新增來源

| ID | 來源 | URL | 範圍 |
|---|---|---|---|
| AKB15-S2074 | AKB48＠メモリスト：おーぃえ誕生祭（6/16 Aチーム公演） | https://akb48.blog.fc2.com/blog-entry-163.html | C；搜尋索引於2026-11-18呈現2006-06-16 23:44題名與文摘；原文直讀cache miss。11:52售罄及作者個人入場路線只作一人摘要。 |
| AKB15-S2075 | AKB48＠メモリスト：2006年メンバー生誕祭一覧 | https://akb48.blog.fc2.com/blog-entry-617.html | C；2007-06-30直接開啟的同作者回顧，記錄6月16日生日公演與圖畫板記憶並連至同期文；非獨立見證或官方證實。 |

`;
const reportSummary = `# H510研究摘要｜大江朝美生日公演與一位粉絲的入場記憶

2006-06-16同期粉絲文標題列出大江朝美的Team A生日公演，搜尋索引顯示作者報告11:52售罄、原打算看螢幕轉播、其後熟人提供門票。原文目前cache miss，細節只保留成一人摘要。2007年同作者回顧則直接可讀，提到觀眾舉圖畫板及大江顯得驚訝；它連回同期文章，不構成獨立印證。沒有官方資料確認生誕祭、售票程序、轉票政策、螢幕觀賞或所有觀眾經驗。新增2來源／2主張／1群體事件／1未計數成員候選／1矩陣缺口；大江朝美2006題材數不變，無新增身份、人年或日期presence。索引2073來源／2187主張／1556群體事件／5404成員候選；421身份／1298已知人年（完整分母unknown）／3612日期presence；矩陣497列／496 checks／479 gaps。研究驗收517/517 PASS，research-only。詳見[H510研究稿](docs/research/akb-2006-ooe-birthday-stage-and-fan-ticket-memory-h510.md)。

`;

const prependOnce = (path, text, marker) => { const current = read(path); if (!current.includes(marker)) write(path, text + current); };
prependOnce(files.readme, checkpointEn, 'Latest research checkpoint — H510');
prependOnce(files.progress, checkpointZh, '## H510｜');
prependOnce(files.tasks, checkpointZh, '## H510｜');
prependOnce(files.codexHandoff, checkpointEn, 'Latest research checkpoint — H510');
prependOnce(files.debugHandoff, checkpointEn, 'Latest research checkpoint — H510');
prependOnce(files.inventory, inventorySection, '## H510新增來源');
prependOnce(files.researchReport, reportSummary, '# H510研究摘要');

let qa = read(files.qa);
must(qa.includes('496列／495項檢查／478項研究缺口') && qa.includes('H487–H509增補'), 'QA matrix baseline changed unexpectedly.');
qa = qa.replace('496列／495項檢查／478項研究缺口', '497列／496項檢查／479項研究缺口');
qa = qa.replace('H487–H509增補', 'H487–H510增補');
const oldTail = '[H508匿名觀眾事故與劇場售票政策](../research/akb-2006-theater-crowding-incident-and-ticket-cap-h508.md)、[H509 Team K CAFE／SHOP驚喜與錯過通知](../research/akb-2006-team-k-cafe-shop-surprise-and-one-fan-near-miss-h509.md)均屬研究／創作草案；尚無runtime';
must(qa.includes(oldTail), 'QA matrix H21 reference tail changed unexpectedly.');
qa = qa.replace(oldTail, '[H508匿名觀眾事故與劇場售票政策](../research/akb-2006-theater-crowding-incident-and-ticket-cap-h508.md)、[H509 Team K CAFE／SHOP驚喜與錯過通知](../research/akb-2006-team-k-cafe-shop-surprise-and-one-fan-near-miss-h509.md)、[H510大江朝美生日公演的一位觀眾記憶](../research/akb-2006-ooe-birthday-stage-and-fan-ticket-memory-h510.md)均屬研究／創作草案；尚無runtime');
write(files.qa, qa);

Object.assign(summary, {
  h510_validated: true,
  h510_validation_passed: validation.passed,
  h510_validation_failed: validation.failed,
  h510_validation_scope: validation.scope,
  research_validation_passed: validation.passed,
  research_validation_failed: validation.failed,
  research_validation_note: '517/517 PASS after H510; R15 research-data and frozen-v0.11 integrity only, not runtime, simulation, save/replay migration, or browser playthrough.',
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
  latest_batch_member_event_rows: 1,
  latest_batch_new_member_years: 0,
  latest_batch_sources_added: 2,
  latest_batch_claims_added: 2,
  latest_batch_group_events_added: 1,
  latest_batch_member_event_rows_promoted: 0,
  latest_batch_existing_member_rows_enriched: 0,
  latest_batch_completed_member_topics: 0,
  latest_batch_member_names: ['大江朝美'],
  latest_batch_member_year_pairs: [],
  latest_batch_member_years_added: 0,
  latest_batch_scheduled_only_member_candidates: 1,
});
put(files.summary, summary);
console.log(JSON.stringify({ batch: 'H510', validator: `${validation.passed}/${validation.passed + validation.failed}`, docsUpdated: Object.keys(files), matrix: { rows: 497, checks: 496, gaps: 479 }, backup: backupDir }, null, 2));
