import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const readJson = (path) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const writeJson = (path, value) => writeFileSync(resolve(root, path), `${JSON.stringify(value, null, 2)}\n`, 'utf8');
const lines = (path) => readFileSync(resolve(root, path), 'utf8').replace(/\r\n/g, '\n').split('\n');
const saveLines = (path, value) => writeFileSync(resolve(root, path), value.join('\n'), 'utf8');
const pack = 'data/research/2026-10-25-akb-milestones';
const sources = readJson(`${pack}/sources.json`);
const claims = readJson(`${pack}/claims.json`);
const events = readJson(`${pack}/events.json`);
const memberEvents = readJson(`${pack}/member-events.json`);
const coverage = readJson('data/research/2026-10-25-member-chronology/member-year-coverage.json');
const matrix = readJson('config/qa/history-interaction-matrix.json');
const validation = readJson('output/r15/research-validation.json');
const summary = readJson('output/r15-summary.json');
const syncSummaryPath = 'output/r15-h194-sync-summary.json';

const sourceIds = ['AKB15-S1009', 'AKB15-S1010', 'AKB15-S1011'];
const claimIds = ['AKB15-C1016', 'AKB15-C1017', 'AKB15-C1018'];
const eventIds = [
  'akb-2014-national-stadium-dvd-preorder-2014-04-30',
  'akb-2014-national-stadium-limited-dvd-presale-2014-06-05',
  'akb-2014-national-stadium-dvd-general-release-2014-06-13',
];
const matrixRow = matrix.rows.find((row) => row.id === 'H194');
const report = readFileSync(resolve(root, 'docs/research/akb-2014-national-stadium-home-video-h194.md'), 'utf8');
if (existsSync(resolve(root, syncSummaryPath)) ||
    sourceIds.some((id) => !sources.some((row) => row.id === id)) ||
    claimIds.some((id) => !claims.some((row) => row.id === id)) ||
    eventIds.some((id) => !events.some((row) => row.id === id)) || !matrixRow ||
    validation.passed !== 194 || validation.failed !== 0 || !report.includes('目前存貨與合法數碼觀看可得性仍是known unknown')) {
  throw new Error('H194 documentation sync guard failed: applied data or successful validator output is missing, or the sync summary already exists.');
}

const countText = `${sources.length}來源、${claims.length}主張、${events.length}團體事件、${memberEvents.length}成員事件候選；${coverage.counts.unified_member_cohort_rows}列cohort索引、${coverage.counts.known_verified_member_year_records}個已核人年，完整名冊與人年分母unknown。`;
const matrixText = `History matrix ${matrix.counts.rows}列（${matrix.counts.partial_mechanism}局部／${matrix.counts.gap}缺口／${matrix.counts.reference_study_only}參考／${matrix.counts.fully_verified_contracts}完整；計數欄${matrix.counts.checks}），研究validator ${validation.passed}/${validation.passed + validation.failed} PASS（研究資料引用、矩陣與0.11凍結雜湊；不代表runtime或遊戲實玩）。`;
const coverageText = `${coverage.counts.known_verified_member_year_records}個已核人年中，${coverage.counts.member_years_meeting_assigned_topic_target}達所屬非強制研究參考線，${coverage.counts.member_years_below_assigned_topic_target}低於參考線（不等於缺漏／待辦）；完整人年分母unknown，不報完成率。`;
const entry = `- H194（2026-10-29）：查證2014-03-29國立競技場AKB48單獨公演的官方DVD後看路徑。新增3個官方來源／3主張／3個團體時間點、0成員事件／0新人年：4月30日預約、6月5–10日選抜総選挙ミュージアム及6月7–8日味之素スタジアム限定版販售、6月13日普通版發售。普通版5,093円未稅、兩張DVD／20頁小冊子／隨機生寫真；普通及限定封面同影像、內容與價格，另有不同購買特典。保留日本指定販售渠道、庫存及終演後交通風險；不推海外配送、持票條件、玩家購買／觀看或現今串流。912人年不變、完整分母unknown。驗收${validation.passed}/${validation.passed + validation.failed} PASS；research-only，runtime／存檔／replay與0.11凍結不變。詳見[H194研究稿](docs/research/akb-2014-national-stadium-home-video-h194.md)。`;
function replaceStart(rows, prefix, replacement) {
  const index = rows.findIndex((line) => line.startsWith(prefix));
  if (index < 0) throw new Error(`Missing document anchor: ${prefix}`);
  rows[index] = replacement;
}
function replaceOrInsert(rows, prefix, beforePrefix, replacement) {
  const index = rows.findIndex((line) => line.startsWith(prefix));
  if (index >= 0) rows[index] = replacement;
  else {
    const before = rows.findIndex((line) => line.startsWith(beforePrefix));
    if (before < 0) throw new Error(`Missing insertion anchor: ${beforePrefix}`);
    rows.splice(before, 0, replacement);
  }
}

const progress = lines('PROGRESS.md');
replaceOrInsert(progress, '- H194（2026-10-29）：', '- H193（2026-10-29）：', entry);
replaceStart(progress, '- R15累積pack：', `- R15累積pack：${countText} H194新增3來源／3主張／3群體事件，0成員事件與新人年；完整分母unknown。`);
replaceStart(progress, '- History matrix ', `- ${matrixText} H173–H194均為research-only。`);
replaceStart(progress, '- R15當前可重跑資料整理：', `- R15當前可重跑資料整理：node scripts/build-member-year-coverage.mjs（${coverage.counts.known_verified_member_year_records}個已核人年）、node scripts/validate-r15-research.mjs（${validation.passed}/${validation.passed + validation.failed} PASS）、node scripts/sync-r15-h194-docs.mjs。H190–H194已套用；不要重跑其apply／repair／sync腳本；只改研究資料，沒有runtime改動。`);
replaceStart(progress, '- 研究資料驗收 **', `- 研究資料驗收 **${validation.passed}/${validation.passed + validation.failed} PASS**（研究資料、驗收矩陣與0.11凍結雜湊；不代表遊戲可玩）。`);
saveLines('PROGRESS.md', progress);

const tasks = lines('TASKS.md');
replaceOrInsert(tasks, '- [x] H194（2026-10-29）：', '- [x] H193（2026-10-29）：', `- [x] ${entry.slice(2)}`);
replaceStart(tasks, '- [x] 最新總數', `- [x] 最新總數：${countText} H194新增3來源／3主張／3群體事件、0成員事件與新人年。`);
replaceStart(tasks, '- [x] History matrix ', `- [x] ${matrixText}`);
replaceStart(tasks, '- [x] 覆蓋：', `- [x] 覆蓋：${coverageText}`);
replaceStart(tasks, '- [ ] 下一步：', '- [ ] 下一步：延伸既有2014-06-07第6回選抜総選挙事件，查官方投票權窗口、開票當日實際可接觸路徑、入榜／發言的同期報道及在地／遠方粉絲差異；先盤點已有claims與成員結果，避免重複記錄或將前一屆規則挪用。');
saveLines('TASKS.md', tasks);

for (const file of ['CODEX_HANDOFF.md', 'DEBUG_HANDOFF.md']) {
  const handoff = lines(file);
  replaceOrInsert(handoff, '- H194（2026-10-29）：', '- H193（2026-10-29）：', entry);
  const totalPrefix = file === 'CODEX_HANDOFF.md' ? '- 最新pack：' : '- 最新研究pack：';
  replaceStart(handoff, totalPrefix, `${totalPrefix}${countText} H194新增3來源／3主張／3群體事件；0成員事件／新人年。`);
  replaceStart(handoff, '- Coverage：', `- Coverage：${coverageText}`);
  replaceStart(handoff, '- History matrix ', `- ${matrixText} H173–H194均為research-only。`);
  replaceStart(handoff, '- 最近重跑的命令：', file === 'CODEX_HANDOFF.md'
    ? `- 最近重跑的命令：build-member-year-coverage（${coverage.counts.known_verified_member_year_records}個已核人年）、validate-r15-research（${validation.passed}/${validation.passed + validation.failed} PASS）及sync-r15-h194-docs；未跑build、遊戲或browser測試。不要重跑已套用的H190–H194 apply／repair／sync腳本。`
    : `- 最近重跑的命令：build-member-year-coverage ${coverage.counts.known_verified_member_year_records}個已核人年、validate-r15-research ${validation.passed}/${validation.passed + validation.failed} PASS、sync-r15-h194-docs；未跑build、遊戲、browser或runtime測試。`);
  replaceStart(handoff, '- 下一步：', '- 下一步：沿既有2014-06-07第6回選抜総選挙記錄補查官方投票期間及開票日的媒體／地域接觸路徑；先檢查現存claims、活動事件與成員topic，避免重複計數。');
  saveLines(file, handoff);
}

const readme = lines('README.md');
replaceStart(readme, '> 研究狀態：', `> 研究狀態：R15累積${countText} H194新增3來源／3主張／3群體事件，0成員事件及新人年。研究驗收${validation.passed}/${validation.passed + validation.failed} PASS；未接runtime／存檔。`);
replaceStart(readme, '研究資料更新至', `研究資料更新至2026-10-29，歷史事件資料截止2026-10-23；H194補上2014-03-29國立競技場AKB48單獨公演的歷史DVD路徑：4月預約、6月選抜総選挙會場限定版及6月13日普通版發售。記錄指定日本渠道、價格、套裝、特典、限量及晚間交通條件；不推海外配送、現今庫存／串流或玩家曾購買觀看。仍research-only。${matrixText}詳見[H194研究稿](docs/research/akb-2014-national-stadium-home-video-h194.md)、[H193研究稿](docs/research/akb-2014-national-stadium-first-day-h193.md)及[當前交接](CODEX_HANDOFF.md)。`);
saveLines('README.md', readme);

const inventory = lines('SOURCE_INVENTORY.md');
const intro = inventory.findIndex((line) => line.startsWith('此索引為R15累積來源'));
if (intro < 0) throw new Error('Missing source inventory introduction');
inventory[intro] = `此索引為R15累積來源及AKB48史實研究。最新資料：${countText} 探索姓名不是完整roster。H34／H97及H56–H194涵蓋劇場與成員活動、票務及參與者觀察、電視節目、歌曲與商品、握手地域路徑、Request Hour歌曲投票與回看、總選速報／最終／海外中繼、PV版本與媒體報道、地方活動、Team 8、新stage、直播回看、紅白、週刊AKB、銷量口徑、「フライングゲット」發售、「誰かのために」支援、AKBus後續及國立競技場公演後DVD路徑。來源不足時共享團體題材或保留缺口。${matrixText} 來源只存metadata與自寫摘要，不鏡像文章、歌詞、圖片或影片。`;
const h194Section = [
  '### 2014年國立競技場AKB48單獨公演的正式DVD後看路徑（H194；S1009–S1011／C1016–C1018）',
  '- [AKB48官方4月30日DVD預約公告](https://www.akb48.co.jp/news/detailpage/15879)列普通版4月30日至6月12日預約及6月13日起一般販售，2張DVD、20頁小冊子、隨機生寫真及5,093円未稅。［5月23日公告］(https://www.akb48.co.jp/news/detailpage/16246)補普通／會場限定封面及不同購入特典；商品宣傳亮點不當成完整cast或玩家已觀看。',
  '- [AKB48官方6月4日限定版販售公告](https://www.akb48.co.jp/news/detailpage/16393)列総選挙ミュージアム6月5–10日及味之素スタジアム6月7–8日販售、庫存有限，終演後銷售可能停止或延誤回家。公告未說明持票限制；不推定能否入場、買到或有海外配送。',
  '- H194新增3來源／3主張／3群體事件、0成員事件／人年；歷史實體DVD路徑已核，現今串流／存貨與玩家購買觀看仍unknown，全部research-only。詳見[H194研究稿](docs/research/akb-2014-national-stadium-home-video-h194.md)。',
].join('\n');
const h193Index = inventory.findIndex((line) => line.startsWith('### 2014年3月29日國立競技場AKB48單獨公演：'));
if (inventory.some((line) => line.startsWith('### 2014年國立競技場AKB48單獨公演的正式DVD後看路徑'))) throw new Error('H194 source inventory section already exists');
if (h193Index < 0) throw new Error('Missing H193 source inventory anchor');
inventory.splice(h193Index, 0, ...h194Section.split('\n'), '');
saveLines('SOURCE_INVENTORY.md', inventory);

Object.assign(summary, {
  date: '2026-10-29',
  sources: sources.length,
  claims: claims.length,
  group_event_research_rows: events.length,
  member_event_candidates: memberEvents.length,
  history_matrix_rows: matrix.counts.rows,
  history_matrix_checks: matrix.counts.checks,
  history_matrix_gaps: matrix.counts.gap,
  history_matrix_partial: matrix.counts.partial_mechanism,
  history_matrix_reference_study_only: matrix.counts.reference_study_only,
  research_validation_passed: validation.passed,
  research_validation_failed: validation.failed,
  latest_batch_member_event_rows: 0,
  latest_batch_new_member_years: 0,
  latest_batch_sources_added: 3,
  latest_batch_claims_added: 3,
  latest_batch_group_events_added: 3,
  latest_batch_group_events_updated: 0,
  latest_batch_duplicate_member_rows_removed: 0,
  research_validation_note: 'R15 research-data integrity and frozen-0.11 checks only; not simulation tests or browser playthrough.',
});
summary.implementation.early_group_event_research_rows = events.length;
summary.implementation.source_count = sources.length;
summary.implementation.claim_count = claims.length;
summary.implementation.early_member_event_candidates = memberEvents.length;
summary.implementation.member_years_verified = coverage.counts.known_verified_member_year_records;
summary.implementation.member_years_meeting_assigned_topic_target = coverage.counts.member_years_meeting_assigned_topic_target;
summary.implementation.member_years_below_assigned_topic_target = coverage.counts.member_years_below_assigned_topic_target;
summary.member_year_coverage = {
  ...summary.member_year_coverage,
  known_verified_member_year_records: coverage.counts.known_verified_member_year_records,
  verified_member_year_denominator: null,
  member_years_meeting_assigned_topic_target: coverage.counts.member_years_meeting_assigned_topic_target,
  member_years_below_assigned_topic_target: coverage.counts.member_years_below_assigned_topic_target,
};
summary.latest_research_batch = {
  id: 'H194', date: '2026-10-29', research_only: true, runtime_changed: false,
  sources_added: 3, claims_added: 3, group_events_added: 3, group_events_updated: 0,
  member_event_rows_added: 0, existing_member_rows_updated: 0, duplicate_draft_rows_removed: 0,
  counted_activity_topics_added: 0, member_years_added: 0, verified_member_year_denominator: null,
  artifact: 'docs/research/akb-2014-national-stadium-home-video-h194.md',
};
summary.latest_research_batch_note = 'H194 documents the official historical DVD path for the completed March 29 National Stadium solo concert: preorder, venue-limited package and June 13 general release. Current inventory/streaming and individual purchase/viewing remain unknown; no member topic or runtime/playthrough is inferred.';
summary.research_validation = { command: 'node scripts/validate-r15-research.mjs', result: 'PASS', passed: validation.passed, failed: validation.failed, artifact: 'output/r15/research-validation.json' };
writeJson('output/r15-summary.json', summary);

const syncSummary = {
  batch: 'H194', date: '2026-10-29', status: 'research-only', runtime_changed: false,
  added: { sources: 3, claims: 3, group_events: 3, member_event_rows: 0, matrix_rows: 1, unique_member_years: 0 },
  distinctions: ['4/30 preorder announcement vs 6/13 planned general release', 'June 5–10 election museum vs June 7–8 Ajinomoto Stadium limited sales', 'standard package vs limited jacket and different purchase benefits', 'random enclosed photo vs guaranteed product benefits', 'physical historical product route vs current stock or streaming availability unknown', 'named Japanese sales channels vs overseas shipping unknown', 'venue sale schedule vs unverified ticket-holder eligibility or buyer identity', 'home travel warning vs no reward for unsafe late-night return'],
  cumulative: { sources: sources.length, claims: claims.length, group_events: events.length, member_event_candidates: memberEvents.length, member_identities: coverage.counts.unique_member_identity_records, known_member_years: coverage.counts.known_verified_member_year_records, member_year_denominator: null, history_matrix: matrix.counts },
  validation: { passed: validation.passed, failed: validation.failed, frozen_011: 'PASS' },
  playability: 'Research-only. No runtime, save/replay, current legal-streaming access, overseas order, individual purchase/viewing or playthrough is established.',
};
writeJson(syncSummaryPath, syncSummary);
console.log(JSON.stringify(syncSummary, null, 2));
