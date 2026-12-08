import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const readJson = (path) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const writeJson = (path, value) => writeFileSync(resolve(root, path), JSON.stringify(value, null, 2) + '\n', 'utf8');
const sources = readJson('data/research/2026-10-25-akb-milestones/sources.json');
const claims = readJson('data/research/2026-10-25-akb-milestones/claims.json');
const events = readJson('data/research/2026-10-25-akb-milestones/events.json');
const memberEvents = readJson('data/research/2026-10-25-akb-milestones/member-events.json');
const coverage = readJson('data/research/2026-10-25-member-chronology/member-year-coverage.json');
const matrix = readJson('config/qa/history-interaction-matrix.json');
const validation = readJson('output/r15/research-validation.json');
if (validation.failed !== 0 || validation.passed !== 177) throw new Error('Expected 177/177 research checks, got ' + validation.passed + '/' + validation.failed);
if (coverage.counts.known_verified_member_year_records !== 863 || coverage.counts.verified_member_year_denominator !== null) throw new Error('H177 expected 863 known member-years and unknown denominator');
if (sources.length !== 925 || claims.length !== 926 || events.length !== 748 || memberEvents.length !== 2860 || matrix.counts.rows !== 177) throw new Error('H177 counts do not match the validated batch');

const countText = sources.length + '來源、' + claims.length + '主張、' + events.length + '團體事件、' + memberEvents.length + '成員事件候選；' +
  coverage.counts.unique_member_identity_records + '個身份／候選記錄、' + coverage.counts.known_verified_member_year_records + '個已核人年、' + coverage.counts.unified_member_cohort_rows + '列cohort索引；完整名冊與人年分母unknown。';
const validationText = validation.passed + '/' + (validation.passed + validation.failed) + ' PASS';
const matrixText = 'History matrix ' + matrix.counts.rows + '列（' + matrix.counts.partial_mechanism + '局部／' + matrix.counts.gap + '缺口／' + matrix.counts.reference_study_only + '參考／' + matrix.counts.fully_verified_contracts + '完整；計數欄' + matrix.counts.checks + '），研究validator ' + validationText + '（研究資料引用、矩陣與0.11凍結雜湊；不代表runtime或遊戲實玩）。';
const coverageText = coverage.counts.known_verified_member_year_records + '個已核人年中，' + coverage.counts.member_years_meeting_assigned_topic_target + '達所屬非強制研究參考線，' + coverage.counts.member_years_below_assigned_topic_target + '低於參考線（不等於缺漏／待辦）；完整人年分母unknown，不報完成率。';
const entry = '- H177（2026-10-28）：研究2018 Request Hour歌曲投票及Team 8〈47の素敵な街へ〉2017第2、2018第2、2019第1的跨年回響。新增4來源／4主張／1團體事件，並擴充既有2019 Request Hour事件列（沒有造重複事件）；新增岡部麟與中野郁海各1筆公開講評題材。官方2018概要正文列2017投票期，但頁首年份矛盾，已標疑點；22條途徑不等於22票或海外普遍可用。新增兩個日期限定成員活動切片，去重新增1個已核人年（862→863）。驗收177/177 PASS；research-only，未改runtime／存檔／replay或0.11凍結。詳見[H177研究稿](docs/research/akb-2018-request-hour-team8-song-arc-h177.md)。';

function lines(path) { return readFileSync(resolve(root, path), 'utf8').replace(/\r\n/g, '\n').split('\n'); }
function save(path, rows) { writeFileSync(resolve(root, path), rows.join('\n'), 'utf8'); }
function setStart(rows, prefix, replacement) {
  const i = rows.findIndex((line) => line.startsWith(prefix));
  if (i < 0) { if (rows.includes(replacement)) return; throw new Error('Missing sync prefix: ' + prefix); }
  rows[i] = replacement;
}
function upsertLatest(rows, prefix, previousPrefix, replacement) {
  const i = rows.findIndex((line) => line.startsWith(prefix));
  if (i >= 0) rows[i] = replacement;
  else {
    const old = rows.findIndex((line) => line.startsWith(previousPrefix));
    if (old < 0) throw new Error('Missing previous handoff entry: ' + previousPrefix);
    rows.splice(old, 0, replacement);
  }
}

const progress = lines('PROGRESS.md');
upsertLatest(progress, '- H177（2026-10-28）：', '- H176（2026-10-28）：', entry);
setStart(progress, '- R15累積pack：', '- R15累積pack：' + countText + ' H177新增Request Hour規則、2018結果及2017–2019 Team 8歌曲回響；新增2筆具名講評題材，只新增1個去重人年。');
setStart(progress, '- History matrix ', '- ' + matrixText + ' H173–H177均為research-only。');
setStart(progress, '- R15當前可重跑資料整理：', '- R15當前可重跑資料整理：node scripts/apply-akb-2018-request-hour-team8-arc-h177.mjs、node scripts/build-member-year-coverage.mjs、node scripts/validate-r15-research.mjs及node scripts/sync-r15-h177-docs.mjs；新增1團體事件、更新既有2019事件列，2筆成員題材與1個去重人年，未實裝runtime。');
setStart(progress, '- 研究資料驗收 **', '- 研究資料驗收 **' + validationText + '**（研究資料、驗收矩陣與0.11凍結雜湊；不代表遊戲可玩）。');
save('PROGRESS.md', progress);

const tasks = lines('TASKS.md');
upsertLatest(tasks, '- [x] H177（2026-10-28）：', '- [x] H176（2026-10-28）：', '- [x] ' + entry.slice(2));
setStart(tasks, '- [x] 最新總數', '- [x] 最新總數' + countText + ' H177新增4來源／4主張、1個團體事件並擴充既有2019事件，另有2筆具名成員題材；去重增1個已核人年。');
setStart(tasks, '- [x] History matrix ', '- [x] ' + matrixText);
setStart(tasks, '- [x] 覆蓋：', '- [x] 覆蓋：' + coverageText + ' 8／5／至少2題參考層依各cohort目標另列；完整人年分母unknown，不報完成率。');
save('TASKS.md', tasks);

const handoff = lines('CODEX_HANDOFF.md');
upsertLatest(handoff, '- H177（2026-10-28）：', '- H176（2026-10-28）：', entry);
setStart(handoff, '- 最新pack：', '- 最新pack：' + countText + ' runtime仍沿用0.11凍結的36名成員；H177擴充歌曲投票路徑與跨年排名回響，2個公開講評只落到有來源的日期切片。');
setStart(handoff, '- Coverage：', '- Coverage：' + coverageText);
setStart(handoff, '- History matrix ', '- ' + matrixText + ' H173–H177為research-only。');
setStart(handoff, '- 最近重跑的命令：', '- 最近重跑的命令：H177 apply冪等重跑、member-year coverage builder、research validator ' + validationText + '及sync-r15-h177-docs；未跑build、遊戲或browser測試。');
setStart(handoff, '2. H69–H176', '2. H69–H176補入2018總選全100位報告中21位非Team 8 AKB48入榜者；H177串起既有2017結果、2018兩日四場歌曲投票與2019 Team 8登頂，所有敘事仍是research-only，不能當作玩家有投票或到場。');
save('CODEX_HANDOFF.md', handoff);

const debug = lines('DEBUG_HANDOFF.md');
upsertLatest(debug, '- H177（2026-10-28）：', '- H176（2026-10-28）：', entry);
setStart(debug, '- 最新研究pack：', '- 最新研究pack：' + countText + ' H177新增歌曲投票規則與2018結果資料，並把2019登頂和既有2017二位結果連成跨年題材；完整分母仍unknown。');
setStart(debug, '- Coverage：', '- Coverage：' + coverageText);
setStart(debug, '- History matrix ', '- ' + matrixText + ' H173–H177仍是research-only。');
setStart(debug, '- 最近重跑的命令：', '- 最近重跑的命令：H177 apply冪等重跑、member-year coverage builder、research validator ' + validationText + '、sync-r15-h177-docs；未跑build、遊戲、browser或runtime測試。');
setStart(debug, '- 下一步：拓展其他年份／成員題材時，', '- 下一步：沿年份、團體曲目、劇場、綜藝與成員公開工作繼續找相鄰／反例資料；先看已存在事件，避免同一結果重複建列，缺來源就留空。');
save('DEBUG_HANDOFF.md', debug);

const readme = lines('README.md');
setStart(readme, '> 研究狀態：', '> 研究狀態：R15累積' + countText + ' H177補入2018 Request Hour投票規則及Team 8歌曲2017–2019排名回響；新增2筆有來源的成員公開講評，去重新增1個人年，完整分母unknown。研究資料驗收' + validationText + '；未接runtime／存檔。');
setStart(readme, '研究資料更新至2026-10-28，歷史事件資料截止2026-10-23；', '研究資料更新至2026-10-28，歷史事件資料截止2026-10-23；H177新增4來源／4主張／1團體事件並擴充既有2019事件列，另增2筆日期限定成員公開講評。' + matrixText + '詳見[H177研究稿](docs/research/akb-2018-request-hour-team8-song-arc-h177.md)、[H176總選結果稿](docs/research/akb-2018-world-election-all-akb-ranked-results-h176.md)、[成員年度統一矩陣](docs/research/akb-member-generation-coverage.md)及[當前交接](CODEX_HANDOFF.md)。');
save('README.md', readme);

const inventory = lines('SOURCE_INVENTORY.md');
setStart(inventory, '此索引為R15累積來源及早期AKB48史實研究。最新資料：', '此索引為R15累積來源及早期AKB48史實研究。最新資料：' + countText + '探索姓名不是完整roster。H34／H97及H56–H177涵蓋劇場與成員活動、票務及參與者觀察、電視節目、歌曲、地域媒體、地方巡演、Team 8、新stage、直播回看、JKT48節假日、跨地投票渠道、世界總選結果及Request Hour投票。來源不足時共享團體題材或保留缺口。' + matrixText + ' 來源只存metadata與自寫摘要，不鏡像文章、歌詞、圖片或影片。');
setStart(inventory, '364/862個已核人年到達非強制研究參考線', coverage.counts.member_years_meeting_assigned_topic_target + '/' + coverage.counts.known_verified_member_year_records + '個已核人年到達非強制研究參考線，' + coverage.counts.member_years_below_assigned_topic_target + '低於參考線（不代表缺漏或待辦）；完整人年分母unknown，不報完成率。');
const heading = '### 2018 Request Hour及Team 8〈47の素敵な街へ〉2017–2019排名回響（H177；S922–S925／C923–C926）';
if (!inventory.includes(heading)) inventory.push('', heading,
  '- [AKB48官方2018活動概覽](https://www.akb48.co.jp/lp/request_hour/2018/about.html)列出歌曲投票、前100位現場演出、22條投票權途徑及正文投票窗；頁首年份與正文日期矛盾，已保留疑點。',
  '- ORICON 2018同期報導記錄四場演出、1,078首対象歌曲、NGT48第一及Team 8「47の素敵な街へ」第二；2017官方與2019官方／同期報導支持第二、第二、第一的跨年結果弧。',
  '- 岡部麟與中野郁海的公開講評各存一筆日期限定共享題材，沒有推定玩家投票、課金、到場、收看或所有粉絲的共同感受；新增1團體事件、擴充既有2019事件、增加2筆成員候選與1個去重已核人年。詳見[H177研究稿](docs/research/akb-2018-request-hour-team8-song-arc-h177.md)。');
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
  latest_batch: 'H177 added the 2018 official Request Hour voting overview and contemporaneous final-show report, then linked the existing 2017 runner-up topic to the existing 2019 first-place event. It added one 2018 group event, enriched the 2019 event, and added two source-attributed Team 8 member comments; one deduplicated member-year was added. No player voting, purchases, access or attendance is inferred.',
  latest_batch_sources_added: 4, latest_batch_claims_added: 4, latest_batch_group_events_added: 1,
  latest_batch_group_events_updated: 1, latest_batch_member_event_rows_added: 2,
  latest_batch_member_event_rows_counted: 2, latest_batch_member_years_added: 1,
});
delete summary.implementation.latest_batch_member_year_names;
summary.latest_research_batch = {
  id: 'H177', date: '2026-10-28', research_only: true, runtime_changed: false,
  sources_added: 4, claims_added: 4, group_events_added: 1, group_events_updated: 1,
  member_event_rows_added: 2, existing_member_rows_updated: 0, counted_activity_topics: 2,
  member_years_added: 1, verified_member_year_denominator: null,
  artifact: 'docs/research/akb-2018-request-hour-team8-song-arc-h177.md',
};
summary.latest_research_batch_note = 'The official 2018 overview defines song-level voting and lists access routes, but its header date conflicts with the explicit overview window. Contemporary and official records support Team 8’s 2017 second place, 2018 second place, and 2019 first place; event-level facts remain separate from fictional player voting, access, work leave and attendance.';
writeJson('output/r15-summary.json', summary);
writeJson('output/r15-h177-sync-summary.json', {
  batch: 'H177', files_updated: ['PROGRESS.md','TASKS.md','CODEX_HANDOFF.md','DEBUG_HANDOFF.md','README.md','SOURCE_INVENTORY.md','output/r15-summary.json'],
  sources: sources.length, claims: claims.length, group_events: events.length, member_event_candidates: memberEvents.length,
  known_verified_member_year_records: coverage.counts.known_verified_member_year_records,
  verified_member_year_denominator: coverage.counts.verified_member_year_denominator,
  history_matrix: matrix.counts, research_validation: { passed: validation.passed, failed: validation.failed },
  runtime_changed: false, research_only: true,
});
console.log(JSON.stringify({ batch: 'H177', validation: validationText, sources: sources.length, claims: claims.length,
  groupEvents: events.length, memberEventCandidates: memberEvents.length,
  knownVerifiedMemberYears: coverage.counts.known_verified_member_year_records,
  denominator: coverage.counts.verified_member_year_denominator, matrix: matrix.counts, filesUpdated: 7 }));
