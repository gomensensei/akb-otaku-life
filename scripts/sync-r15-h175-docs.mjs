import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const readJson = (path) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const writeJson = (path, value) => writeFileSync(resolve(root, path), `${JSON.stringify(value, null, 2)}\n`, 'utf8');
const sources = readJson('data/research/2026-10-25-akb-milestones/sources.json');
const claims = readJson('data/research/2026-10-25-akb-milestones/claims.json');
const events = readJson('data/research/2026-10-25-akb-milestones/events.json');
const memberEvents = readJson('data/research/2026-10-25-akb-milestones/member-events.json');
const coverage = readJson('data/research/2026-10-25-member-chronology/member-year-coverage.json');
const matrix = readJson('config/qa/history-interaction-matrix.json');
const validation = readJson('output/r15/research-validation.json');
if (validation.failed !== 0 || validation.passed !== 175) throw new Error(`Expected 175/175 research checks, got ${validation.passed}/${validation.failed}`);
if (coverage.counts.known_verified_member_year_records !== 843 || coverage.counts.verified_member_year_denominator !== null) throw new Error('H175 must preserve 843 known years and the unknown denominator');
if (sources.length !== 920 || claims.length !== 921 || events.length !== 747 || memberEvents.length !== 2838 || matrix.counts.rows !== 175) throw new Error('H175 data counts do not match the accepted batch');

const countText = `${sources.length}來源、${claims.length}主張、${events.length}團體事件、${memberEvents.length}成員事件候選；` +
  `${coverage.counts.unique_member_identity_records}個身份／候選記錄、${coverage.counts.known_verified_member_year_records}個已核人年、${coverage.counts.unified_member_cohort_rows}列cohort索引；完整名冊與人年分母unknown。`;
const validationText = `${validation.passed}/${validation.passed + validation.failed} PASS`;
const matrixText = `History matrix ${matrix.counts.rows}列（${matrix.counts.partial_mechanism}局部／${matrix.counts.gap}缺口／${matrix.counts.reference_study_only}參考／${matrix.counts.fully_verified_contracts}完整；計數欄${matrix.counts.checks}），研究validator ${validationText}（研究資料引用、矩陣與0.11凍結雜湊；不代表runtime或遊戲實玩）。`;
const entry = '- H175（2026-10-28）：重讀AKB48 Team 8官方2018-06-16總選結果頁，補全九名入榜成員的名次、得票及代表都道府縣，九人共用一個團體結果topic，並各連一筆日期限定成員活動證據。沿用S119／C127與既有團體事件，新增0來源／0主張／0團體事件／9成員事件候選，其中僅本田仁美增加1個已核人年（842→843）。得票不等同獨立投票者、CD數或地域粉絲數；都道府縣不推作玩家身世；沒有推定九人以外名單或完整在籍期間。驗收175/175 PASS；research-only，未改runtime／存檔／replay或0.11凍結。詳見[H175研究稿](docs/research/akb-2018-team8-election-results-and-prefectures-h175.md)。';

function lines(path) { return readFileSync(resolve(root, path), 'utf8').replace(/\r\n/g, '\n').split('\n'); }
function save(path, rows) { writeFileSync(resolve(root, path), rows.join('\n'), 'utf8'); }
function setStart(rows, prefix, replacement) {
  const i = rows.findIndex((line) => line.startsWith(prefix));
  if (i < 0) { if (rows.includes(replacement)) return; throw new Error(`Missing line prefix in sync target: ${prefix}`); }
  rows[i] = replacement;
}
function upsertLatest(rows, prefix, previousPrefix, replacement) {
  const i = rows.findIndex((line) => line.startsWith(prefix));
  if (i >= 0) rows[i] = replacement;
  else {
    const old = rows.findIndex((line) => line.startsWith(previousPrefix));
    if (old < 0) throw new Error(`Missing previous handoff entry: ${previousPrefix}`);
    rows.splice(old, 0, replacement);
  }
}

const progress = lines('PROGRESS.md');
upsertLatest(progress, '- H175（2026-10-28）：', '- H174（2026-10-28）：', entry);
setStart(progress, '- R15累積pack：', `- R15累積pack：${countText} H175補全Team 8九位總選入榜者的共享topic；新增9筆成員事件列及1個已核人年。`);
setStart(progress, '- History matrix ', `- ${matrixText} H173–H175均為research-only。`);
setStart(progress, '- R15當前可重跑資料整理：', '- R15當前可重跑資料整理：node scripts/apply-akb-2018-team8-ranked-members-h175.mjs、node scripts/build-member-year-coverage.mjs、node scripts/validate-r15-research.mjs及node scripts/sync-r15-h175-docs.mjs；H175新增9筆日期限定成員事件、1個已核人年，沒有runtime玩法實裝。');
setStart(progress, '- 研究資料驗收 **', `- 研究資料驗收 **${validationText}**（研究資料、驗收矩陣與0.11凍結雜湊；不代表遊戲可玩）。`);
save('PROGRESS.md', progress);

const tasks = lines('TASKS.md');
upsertLatest(tasks, '- [x] H175（2026-10-28）：', '- [x] H174（2026-10-28）：', `- [x] ${entry.slice(2)}`);
setStart(tasks, '- [x] 最新總數', `- [x] 最新總數${countText} H175沿用來源／主張／團體事件並增加9筆成員題材列；只增加1個去重已核人年。`);
setStart(tasks, '- [x] History matrix ', `- [x] ${matrixText}`);
setStart(tasks, '- [x] 覆蓋：', `- [x] 覆蓋：${coverage.counts.known_verified_member_year_records}個已核人年中，${coverage.counts.member_years_meeting_assigned_topic_target}達所屬非強制研究參考線，${coverage.counts.member_years_below_assigned_topic_target}低於參考線（不等於缺漏／待辦）；8／5／至少2題參考層依各cohort目標另列，完整人年分母unknown，不報完成率。`);
setStart(tasks, '- [ ] 下一步：把地域限定的投票', '- [ ] 下一步：繼續追查2018總選結果與成員／團體公開活動的相鄰來源，逐項區分立候補、投票、結果公布、現場活動、媒體回看及跨團身份；只在原始來源能支持時新增姓名與日期。');
save('TASKS.md', tasks);

const handoff = lines('CODEX_HANDOFF.md');
upsertLatest(handoff, '- H175（2026-10-28）：', '- H174（2026-10-28）：', entry);
setStart(handoff, '- 最新pack：', `- 最新pack：${countText} runtime仍沿用0.11凍結的36名成員；H175以既有官方結果來源補全九位Team 8入榜者，新增1個日期限定已核人年。`);
setStart(handoff, '- Coverage：', `- Coverage：${coverage.counts.known_verified_member_year_records}個已核人年中，${coverage.counts.member_years_meeting_assigned_topic_target}達所屬非強制研究參考線，${coverage.counts.member_years_below_assigned_topic_target}低於參考線（不等於缺漏／待辦）；完整人年分母unknown，不報完成率。`);
setStart(handoff, '- History matrix ', `- ${matrixText} H173–H175為research-only。`);
setStart(handoff, '- 最近重跑的命令：', `- 最近重跑的命令：H175 apply冪等重跑、member-year coverage builder、research validator ${validationText}及sync-r15-h175-docs；未跑build、遊戲或browser測試。`);
setStart(handoff, '2. H69–H174', '2. H69–H175補入Team 8九位總選入榜結果，共用一個群體題材；只有本田仁美由此新增一個2018已核人年，其餘八人為已有該年證據的重複切片。');
save('CODEX_HANDOFF.md', handoff);

const debug = lines('DEBUG_HANDOFF.md');
upsertLatest(debug, '- H175（2026-10-28）：', '- H174（2026-10-28）：', entry);
setStart(debug, '- 最新研究pack：', `- 最新研究pack：${countText} H175重用Team 8官方結果頁，補全九名入榜者的地區與名次；只新增1個已核人年，完整分母仍unknown。`);
setStart(debug, '- Coverage：', `- Coverage：${coverage.counts.known_verified_member_year_records}個已核人年中，${coverage.counts.member_years_meeting_assigned_topic_target}達所屬非強制研究參考線，${coverage.counts.member_years_below_assigned_topic_target}低於參考線（不等於缺漏／待辦）；完整人年分母unknown，不報完成率。`);
setStart(debug, '- History matrix ', `- ${matrixText} H173–H175仍是research-only。`);
setStart(debug, '- 最近重跑的命令：', `- 最近重跑的命令：H175 apply冪等重跑、member-year coverage builder、research validator ${validationText}、sync-r15-h175-docs；未跑build、遊戲、browser或runtime測試。`);
setStart(debug, '- 下一步：接著追查不同年度', '- 下一步：查找2018總選結果的官方延伸材料與其後公開回顧，判斷哪些能形成另一個獨立事件topic；再對照同期成員／團體資料，不把票數推成粉絲人數或個人情緒。');
save('DEBUG_HANDOFF.md', debug);

const readme = lines('README.md');
setStart(readme, '> 研究狀態：', `> 研究狀態：R15累積${countText} H175補全Team 8九位總選入榜者的共享topic，新增9筆成員題材與1個已核人年；完整名冊與人年分母unknown。研究資料驗收${validationText}；仍未接runtime／存檔。`);
setStart(readme, '研究資料更新至2026-10-28，歷史事件資料截止2026-10-23；', `研究資料更新至2026-10-28，歷史事件資料截止2026-10-23；H175重用既有官方結果來源，新增9筆成員事件列與1個去重人年。${matrixText}詳見[H175研究稿](docs/research/akb-2018-team8-election-results-and-prefectures-h175.md)、[成員年度統一矩陣](docs/research/akb-member-generation-coverage.md)及[當前交接](CODEX_HANDOFF.md)。`);
save('README.md', readme);

const inventory = lines('SOURCE_INVENTORY.md');
setStart(inventory, '此索引為R15累積來源及早期AKB48史實研究。最新資料：', `此索引為R15累積來源及早期AKB48史實研究。最新資料：${countText}探索姓名不是完整roster。H34／H97及H56–H175涵蓋劇場與成員活動、票務及參與者觀察、電視節目、歌曲、地域媒體、地方巡演、Team 8、新stage、直播回看、JKT48節假日、跨地投票渠道與總選結果。來源不足時共享團體題材或保留缺口。${matrixText} 來源只存metadata與自寫摘要，不鏡像文章、歌詞、圖片或影片。`);
setStart(inventory, `${coverage.counts.member_years_meeting_assigned_topic_target - 7}/${coverage.counts.known_verified_member_year_records - 1}個已核人年`, `${coverage.counts.member_years_meeting_assigned_topic_target}/${coverage.counts.known_verified_member_year_records}個已核人年到達非強制研究參考線，${coverage.counts.member_years_below_assigned_topic_target}低於參考線（不代表缺漏或待辦）；完整人年分母unknown，不報完成率。`);
const heading = '### 2018年Team 8總選結果與代表都道府縣（H175；S119／C127）';
if (!inventory.includes(heading)) inventory.push('', heading,
  '- [AKB48 Team 8官方結果頁，2018-06-16](https://www.akb48team8.jp/news/list/20180616-882513360443653.php)列九位入榜者、名次、得票及代表都道府縣；九名成員共用一個團體結果topic。',
  '- 得票不是獨立投票者、CD數或粉絲地區分布；代表都道府縣不是玩家出生／居住地。新增9筆日期限定成員事件列，只有本田仁美新增1個去重已核人年。詳見[H175研究稿](docs/research/akb-2018-team8-election-results-and-prefectures-h175.md)。');
save('SOURCE_INVENTORY.md', inventory);

const summary = readJson('output/r15-summary.json');
summary.sources = sources.length; summary.claims = claims.length;
summary.group_event_research_rows = events.length; summary.member_event_candidates = memberEvents.length;
summary.history_matrix_rows = matrix.counts.rows; summary.history_matrix_checks = matrix.counts.checks;
summary.history_matrix_gaps = matrix.counts.gap; summary.history_matrix_partial = matrix.counts.partial_mechanism;
summary.history_matrix_full = matrix.counts.fully_verified_contracts;
summary.research_validation_passed = validation.passed; summary.research_validation_failed = validation.failed;
summary.member_years_before_rebuild = coverage.counts.known_verified_member_year_records;
Object.assign(summary.implementation, {
  source_count: sources.length, claim_count: claims.length, early_group_event_research_rows: events.length,
  early_member_event_candidates: memberEvents.length, member_years_verified: coverage.counts.known_verified_member_year_records,
  history_matrix_checks: matrix.counts.checks, history_matrix_rows: matrix.counts.rows,
  history_matrix_partial: matrix.counts.partial_mechanism, history_matrix_gaps: matrix.counts.gap,
  history_matrix_full: matrix.counts.fully_verified_contracts,
  latest_batch: 'H175 reused the official 2018-06-16 Team 8 election result, adding nine date-limited member-event rows under one shared topic and one deduplicated 2018 member-year; no voter counts or player geography inferred',
  latest_batch_sources_added: 0, latest_batch_claims_added: 0, latest_batch_group_events_added: 0,
  latest_batch_member_event_rows_added: 9, latest_batch_member_event_rows_counted: 9, latest_batch_member_years_added: 1,
});
delete summary.implementation.latest_batch_member_year_names;
summary.latest_research_batch = {
  id: 'H175', date: '2026-10-28', research_only: true, runtime_changed: false,
  sources_added: 0, claims_added: 0, group_events_added: 0, member_event_rows_added: 9,
  counted_activity_topics: 1, member_years_added: 1, verified_member_year_denominator: null,
  artifact: 'docs/research/akb-2018-team8-election-results-and-prefectures-h175.md',
};
summary.latest_research_batch_note = 'The official Team 8 result published on 2018-06-16 lists nine ranked members with vote totals and represented prefectures. Their rows share one group-result topic; vote totals are not unique voters, CD purchases, fan counts, or player geography. Only Honda Hitomi adds a deduplicated 2018 person-year in this batch. All rows remain research-only.';
writeJson('output/r15-summary.json', summary);
writeJson('output/r15-h175-sync-summary.json', {
  batch: 'H175', files_updated: ['PROGRESS.md','TASKS.md','CODEX_HANDOFF.md','DEBUG_HANDOFF.md','README.md','SOURCE_INVENTORY.md','output/r15-summary.json'],
  sources: sources.length, claims: claims.length, group_events: events.length, member_event_candidates: memberEvents.length,
  known_verified_member_year_records: coverage.counts.known_verified_member_year_records,
  verified_member_year_denominator: coverage.counts.verified_member_year_denominator,
  history_matrix: matrix.counts, research_validation: { passed: validation.passed, failed: validation.failed },
  runtime_changed: false, research_only: true,
});
console.log(JSON.stringify({ batch: 'H175', validation: validationText, sources: sources.length, claims: claims.length,
  groupEvents: events.length, memberEventCandidates: memberEvents.length,
  knownVerifiedMemberYears: coverage.counts.known_verified_member_year_records, denominator: coverage.counts.verified_member_year_denominator,
  matrix: matrix.counts, filesUpdated: 7 }));
