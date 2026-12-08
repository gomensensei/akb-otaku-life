import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const pack = 'data/research/2026-10-25-akb-milestones';
const readJson = (path) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const writeJson = (path, value) => writeFileSync(resolve(root, path), `${JSON.stringify(value, null, 2)}\n`, 'utf8');
const sources = readJson(`${pack}/sources.json`);
const claims = readJson(`${pack}/claims.json`);
const events = readJson(`${pack}/events.json`);
const memberEvents = readJson(`${pack}/member-events.json`);
const coverage = readJson('data/research/2026-10-25-member-chronology/member-year-coverage.json');
const matrix = readJson('config/qa/history-interaction-matrix.json');
const validation = readJson('output/r15/research-validation.json');
const report = readJson('output/r15-summary.json');

if (validation.failed !== 0 || validation.passed !== 180) throw new Error(`Expected 180/180 checks; got ${validation.passed}/${validation.failed}`);
if (sources.length !== 940 || claims.length !== 937 || events.length !== 757 || memberEvents.length !== 2870 || matrix.counts.rows !== 180 || matrix.counts.checks !== 179) {
  throw new Error('H180 source pack counts do not match the validated snapshot');
}
if (coverage.counts.known_verified_member_year_records !== 864 || coverage.counts.verified_member_year_denominator !== null) {
  throw new Error('H180 must preserve 864 known member-years and the unknown denominator');
}

const countText = `${sources.length}來源、${claims.length}主張、${events.length}團體事件、${memberEvents.length}成員事件候選；${coverage.counts.unique_member_identity_records}個身份／候選記錄、${coverage.counts.known_verified_member_year_records}個已核人年、${coverage.counts.unified_member_cohort_rows}列cohort索引；完整名冊與人年分母unknown。`;
const validationText = `${validation.passed}/${validation.passed + validation.failed} PASS`;
const matrixText = `History matrix ${matrix.counts.rows}列（${matrix.counts.partial_mechanism}局部／${matrix.counts.gap}缺口／${matrix.counts.reference_study_only}參考／${matrix.counts.fully_verified_contracts}完整；計數欄${matrix.counts.checks}），研究validator ${validationText}（研究資料引用、矩陣與0.11凍結雜湊；不代表runtime或遊戲實玩）。`;
const coverageText = `${coverage.counts.known_verified_member_year_records}個已核人年中，${coverage.counts.member_years_meeting_assigned_topic_target}達所屬非強制研究參考線，${coverage.counts.member_years_below_assigned_topic_target}低於參考線（不等於缺漏／待辦）；完整人年分母unknown，不報完成率。`;
const entry = `- H180（2026-10-28）：校正2007年首次紅白的兩段後來成員回憶。沿用既有S494／C480及2025回顧團體事件，更新2條H72成員topic列與1條群體事件列，刪除本輪草稿誤加的2條重複候選；新增0來源／主張／群體事件／成員事件列及0個去重人年。兩條資料的事件日期為2007、可知日期為2025-12-31；保留為2007年度topic候選，但不據此補造完整出場cast或2025現役身份。直接引用的2011／2015出版物未取得，整體仍research-only；驗收${validationText}，未改runtime／存檔／replay或0.11凍結。詳見[H180研究稿](docs/research/akb-2007-kohaku-retrospective-two-member-perspectives-h180.md)。`;

function lines(path) { return readFileSync(resolve(root, path), 'utf8').replace(/\r\n/g, '\n').split('\n'); }
function save(path, rows) { writeFileSync(resolve(root, path), rows.join('\n'), 'utf8'); }
function setStart(rows, prefix, replacement) {
  const i = rows.findIndex((line) => line.startsWith(prefix));
  if (i < 0) {
    if (rows.includes(replacement)) return;
    throw new Error(`Missing sync prefix in file: ${prefix}`);
  }
  rows[i] = replacement;
}
function upsertLatest(rows, prefix, previousPrefix, replacement) {
  const i = rows.findIndex((line) => line.startsWith(prefix));
  if (i >= 0) rows[i] = replacement;
  else {
    const previous = rows.findIndex((line) => line.startsWith(previousPrefix));
    if (previous < 0) throw new Error(`Missing previous handoff entry: ${previousPrefix}`);
    rows.splice(previous, 0, replacement);
  }
}

const progress = lines('PROGRESS.md');
upsertLatest(progress, '- H180（2026-10-28）：', '- H179（2026-10-28）：', entry);
setStart(progress, '- R15累積pack：', `- R15累積pack：${countText} H180只重用、校正兩段2007成員回憶資料；沒有新增來源、事件候選或去重人年。`);
setStart(progress, '- History matrix ', `- ${matrixText} H173–H180均為research-only。`);
setStart(progress, '- R15當前可重跑資料整理：', '- R15當前可重跑資料整理：node scripts/apply-akb-2007-kohaku-retrospective-member-perspectives-h180.mjs、node scripts/build-member-year-coverage.mjs、node scripts/validate-r15-research.mjs及node scripts/sync-r15-h180-docs.mjs；沒有runtime改動。');
setStart(progress, '- 研究資料驗收 **', `- 研究資料驗收 **${validationText}**（研究資料、驗收矩陣與0.11凍結雜湊；不代表遊戲可玩）。`);
save('PROGRESS.md', progress);

const tasks = lines('TASKS.md');
upsertLatest(tasks, '- [x] H180（2026-10-28）：', '- [x] H179（2026-10-28）：', `- [x] ${entry.slice(2)}`);
setStart(tasks, '- [x] 最新總數', `- [x] 最新總數${countText} H180新增0來源／主張／事件列及0去重人年；校正兩筆既有回憶題材，刪除兩筆重複候選。`);
setStart(tasks, '- [x] History matrix ', `- [x] ${matrixText}`);
setStart(tasks, '- [x] 覆蓋：', `- [x] 覆蓋：${coverageText} 1–7期及歷代神8的研究參考線不強制逐人補題；來源不足者可共享團體工作或保留缺口。`);
setStart(tasks, '- [ ] 下一步：', '- [ ] 下一步：繼續核對2006–2009相鄰的官方活動、媒體與成員共用題材，優先補來源可追溯且能形成不同生活入口的事件；未有個人材料時共享團體題材，不硬湊名場面。');
save('TASKS.md', tasks);

const handoff = lines('CODEX_HANDOFF.md');
upsertLatest(handoff, '- H180（2026-10-28）：', '- H179（2026-10-28）：', entry);
setStart(handoff, '- 最新pack：', `- 最新pack：${countText} runtime仍沿用0.11凍結的36名成員；H180校正2007紅白兩段後來回憶的事件／可知日期與重複列；完整roster與人年母數仍unknown。`);
setStart(handoff, '- Coverage：', `- Coverage：${coverageText}`);
setStart(handoff, '- History matrix ', `- ${matrixText} H173–H180為research-only。`);
setStart(handoff, '- 最近重跑的命令：', `- 最近重跑的命令：H180 apply、member-year coverage builder、research validator ${validationText}及sync-r15-h180-docs；未跑build、遊戲或browser測試。`);
const handoffArc = handoff.findIndex((line) => line.startsWith('2. H69–H178'));
if (handoffArc >= 0) handoff[handoffArc] = '2. H69–H180累積總選、劇場、電視、地域媒體、歌曲與2007–2009紅白研究；H180重用2025回顧所歸因的兩段2007成員回憶，沒有補造完整cast或新增人年。各批仍不推定玩家報考、投票、觀看、購買或到場。';
save('CODEX_HANDOFF.md', handoff);

const debug = lines('DEBUG_HANDOFF.md');
upsertLatest(debug, '- H180（2026-10-28）：', '- H179（2026-10-28）：', entry);
setStart(debug, '- 最新研究pack：', `- 最新研究pack：${countText} H180重用及校正兩條2007紅白回憶列，刪除兩條重複候選；完整分母仍unknown。`);
setStart(debug, '- Coverage：', `- Coverage：${coverageText}`);
setStart(debug, '- History matrix ', `- ${matrixText} H173–H180仍是research-only。`);
setStart(debug, '- 最近重跑的命令：', `- 最近重跑的命令：H180 apply、member-year coverage builder、research validator ${validationText}、sync-r15-h180-docs；未跑build、遊戲、browser或runtime測試。`);
setStart(debug, '- 下一步：', '- 下一步：沿2006–2009相鄰時間線繼續查官方事件、同期媒體與其他團體題材；核對事件日期和有效成員身份，若沒有獨立名場面就共享有來源的團體topic或留下缺口。');
save('DEBUG_HANDOFF.md', debug);

const readme = lines('README.md');
setStart(readme, '> 研究狀態：', `> 研究狀態：R15累積${countText} H180校正兩段2007紅白回憶資料並移除草稿重複列；沒有新增來源、事件候選或去重人年，完整分母unknown。研究資料驗收${validationText}；未接runtime／存檔。`);
setStart(readme, '研究資料更新至2026-10-28，歷史事件資料截止2026-10-23；', `研究資料更新至2026-10-28，歷史事件資料截止2026-10-23；H180重用既有二手回顧，分開2007事件日期與2025可知日期，沒有新增成員事件列。${matrixText}詳見[H180研究稿](docs/research/akb-2007-kohaku-retrospective-two-member-perspectives-h180.md)、[H179研究稿](docs/research/akb-2007-2009-kohaku-return-arc-h179.md)及[當前交接](CODEX_HANDOFF.md)。`);
save('README.md', readme);

const inventory = lines('SOURCE_INVENTORY.md');
inventory[0] = '# 來源與使用範圍：R15累積索引與2005–2026史實研究（2026-10-28）';
inventory[2] = `此索引為R15累積來源及AKB48史實研究。最新資料：${countText} 探索姓名不是完整roster。H34／H97及H56–H180涵蓋劇場與成員活動、票務及參與者觀察、電視節目、歌曲、地域媒體、地方巡演、Team 8、新stage、直播回看、JKT48節假日、跨地投票渠道、世界總選結果、Request Hour投票、センター試験及2007–2009紅白弧。來源不足時共享團體題材或保留缺口。${matrixText} 來源只存metadata與自寫摘要，不鏡像文章、歌詞、圖片或影片。`;
const h180Section = [
  '### 2007紅白回憶與2025年回顧日期校正（H180；既有S494／C480）',
  '- 文春オンライン2025-12-31文章分別把高橋みなみ的一段回憶歸因於2011年出版物，把宮澤佐江的另一段回憶歸因於2015年雜誌訪問；底層出版物未直接取得，保留二手來源層級。',
  '- H180新增0來源、0主張、0群體事件及0成員事件列；更新既有2025回顧事件與兩條H72成員topic列，移除兩條草稿重複列。`event_date=2007-12-31`、`known_since=2025-12-31`；計入2007 topic候選，不補造完整出場cast或2025在籍證據。',
  '- 玩家接觸、觀看、記得或如何理解回顧均未接runtime；詳見[H180研究稿](docs/research/akb-2007-kohaku-retrospective-two-member-perspectives-h180.md)。',
].join('\n');
const h179Index = inventory.findIndex((line) => line.startsWith('### 2007首次紅白、2008最終曲順缺席'));
const h180Index = inventory.findIndex((line) => line.startsWith('### 2007紅白回憶與2025年回顧日期校正'));
if (h180Index >= 0) inventory.splice(h180Index, 4, ...h180Section.split('\n'));
else if (h179Index >= 0) inventory.splice(h179Index, 0, ...h180Section.split('\n'), '');
else throw new Error('Missing H179 inventory entry for H180 placement');
save('SOURCE_INVENTORY.md', inventory);

report.sources = sources.length;
report.claims = claims.length;
report.group_event_research_rows = events.length;
report.member_event_candidates = memberEvents.length;
report.member_years_before_rebuild = coverage.counts.known_verified_member_year_records;
report.latest_batch_member_event_rows = 0;
report.latest_batch_new_member_years = 0;
report.latest_batch_sources_added = 0;
report.latest_batch_claims_added = 0;
report.latest_batch_group_events_added = 0;
report.latest_batch_group_events_updated = 1;
report.latest_batch_existing_member_rows_enriched = 2;
report.latest_batch_duplicate_member_rows_removed = 2;
report.history_matrix_gaps = matrix.counts.gap;
report.history_matrix_rows = matrix.counts.rows;
report.history_matrix_checks = matrix.counts.checks;
report.research_validation_passed = validation.passed;
report.research_validation_failed = validation.failed;
report.research_validation_note = 'R15 research-data integrity and frozen-0.11 checks only; not simulation tests or browser playthrough.';
Object.assign(report.implementation, {
  early_group_event_research_rows: events.length,
  source_count: sources.length,
  claim_count: claims.length,
  early_member_event_candidates: memberEvents.length,
  member_years_verified: coverage.counts.known_verified_member_year_records,
  history_matrix_checks: matrix.counts.checks,
  history_matrix_gap: matrix.counts.gap,
  history_matrix_partial: matrix.counts.partial_mechanism,
  history_matrix_reference_study_only: matrix.counts.reference_study_only,
  latest_batch: 'H180 corrects two existing H72 rows for retrospective memories of the 2007 first NHK Kohaku appearance, links them to the 2025 secondary retrospective, and removes two duplicate draft rows. No source, claim, group event, member-event row, unique member-year, or runtime content is added.',
  research_batch_2007_kohaku_retrospective_sources_added: 0,
  research_batch_2007_kohaku_retrospective_claims_added: 0,
  research_batch_2007_kohaku_retrospective_group_events_added: 0,
  research_batch_2007_kohaku_retrospective_member_rows_added: 0,
  research_batch_2007_kohaku_retrospective_existing_member_rows_corrected: 2,
  research_batch_2007_kohaku_retrospective_duplicate_rows_removed: 2,
  research_batch_2007_kohaku_retrospective_member_years_added: 0,
});
Object.assign(report.member_year_coverage, {
  known_verified_member_year_records: coverage.counts.known_verified_member_year_records,
  verified_member_year_denominator: null,
  member_years_meeting_assigned_topic_target: coverage.counts.member_years_meeting_assigned_topic_target,
  member_years_below_assigned_topic_target: coverage.counts.member_years_below_assigned_topic_target,
});
report.latest_research_batch = {
  id: 'H180', date: '2026-10-28', research_only: true, runtime_changed: false,
  sources_added: 0, claims_added: 0, group_events_added: 0, group_events_updated: 1,
  member_event_rows_added: 0, existing_member_rows_updated: 2, duplicate_draft_rows_removed: 2,
  counted_activity_topics_added: 0, member_years_added: 0, verified_member_year_denominator: null,
  artifact: 'docs/research/akb-2007-kohaku-retrospective-two-member-perspectives-h180.md',
};
report.latest_research_batch_note = 'H180 reuses two H72 retrospective member-topic rows with event_date=2007-12-31 and known_since=2025-12-31. The 2025 secondary article attributes the memories to 2011/2015 publications that were not directly reviewed. The rows do not establish the complete 2007 performance cast or 2025 membership status; no player branch is implemented.';
report.research_validation = { command: 'node scripts/validate-r15-research.mjs', result: 'PASS', passed: validation.passed, failed: validation.failed, artifact: 'output/r15/research-validation.json' };
writeJson('output/r15-summary.json', report);

const batchSummary = {
  batch: 'H180', date: '2026-10-28', status: 'research-only', runtime_changed: false,
  changes: {
    sources_added: 0, claims_added: 0, group_events_added: 0, group_events_updated: 1,
    member_event_candidates_added: 0, existing_member_rows_corrected: 2, duplicate_draft_rows_removed: 2,
    unique_member_years_added: 0,
  },
  cumulative: {
    sources: sources.length, claims: claims.length, group_events: events.length, member_event_candidates: memberEvents.length,
    member_identities: coverage.counts.unique_member_identity_records, known_member_years: coverage.counts.known_verified_member_year_records,
    member_year_denominator: null, history_matrix: matrix.counts,
  },
  validation: { passed: validation.passed, failed: validation.failed, frozen_011: 'PASS' },
  player_content: 'Research/design only; no runtime/save/replay integration or playtest.',
};
writeJson('output/r15-h180-sync-summary.json', batchSummary);
console.log(JSON.stringify(batchSummary, null, 2));
